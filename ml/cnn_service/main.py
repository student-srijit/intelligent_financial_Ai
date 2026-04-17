from __future__ import annotations

import io
from typing import Any, Dict

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image

try:
    import torch
    import torchvision.transforms as transforms
    from torchvision.models import ResNet18_Weights, resnet18

    TORCH_AVAILABLE = True
except Exception:
    TORCH_AVAILABLE = False

app = FastAPI(title="FINA CNN Fraud Service", version="0.1.0")

_model = None
_transform = None
_model_mode = "heuristic"


def _load_model() -> None:
    global _model, _transform, _model_mode

    if not TORCH_AVAILABLE:
        _model_mode = "heuristic"
        return

    try:
        _model = resnet18(weights=ResNet18_Weights.DEFAULT)
        _model.eval()
        _transform = transforms.Compose(
            [
                transforms.Resize((224, 224)),
                transforms.ToTensor(),
                transforms.Normalize(
                    mean=[0.485, 0.456, 0.406],
                    std=[0.229, 0.224, 0.225],
                ),
            ]
        )
        _model_mode = "pretrained_resnet18"
    except Exception:
        _model = None
        _transform = None
        _model_mode = "heuristic"


_load_model()


def _heuristic_fraud_score(image: Image.Image) -> Dict[str, Any]:
    rgb = image.convert("RGB")
    arr = np.asarray(rgb).astype(np.float32) / 255.0

    std_score = float(np.clip(arr.std() / 0.3, 0.0, 1.0))

    gray = np.asarray(rgb.convert("L"))
    hist, _ = np.histogram(gray, bins=256, range=(0, 255), density=True)
    hist = np.clip(hist, 1e-12, None)
    entropy = float(-np.sum(hist * np.log2(hist)))
    entropy_score = float(np.clip(entropy / 8.0, 0.0, 1.0))

    naturalness = 0.6 * std_score + 0.4 * entropy_score
    label = "real" if naturalness >= 0.5 else "fake"
    confidence = float(np.clip(abs(naturalness - 0.5) * 2.0, 0.5, 0.99))

    return {
        "prediction": label,
        "confidence": round(confidence, 4),
        "score": round(naturalness, 4),
        "meta": {
            "std_score": round(std_score, 4),
            "entropy_score": round(entropy_score, 4),
        },
    }


def _resnet_demo_score(image: Image.Image) -> Dict[str, Any]:
    if _model is None or _transform is None or not TORCH_AVAILABLE:
        return _heuristic_fraud_score(image)

    tensor = _transform(image.convert("RGB")).unsqueeze(0)

    with torch.no_grad():
        logits = _model(tensor)
        probs = torch.softmax(logits, dim=1)
        top_prob = float(probs.max().item())

    # Demo rule: higher confidence on natural image classes tends to indicate real photos.
    is_real = top_prob >= 0.30
    confidence = float(np.clip(0.5 + abs(top_prob - 0.30), 0.5, 0.99))

    return {
        "prediction": "real" if is_real else "fake",
        "confidence": round(confidence, 4),
        "score": round(top_prob, 4),
        "meta": {
            "top_class_confidence": round(top_prob, 4),
            "rule_threshold": 0.30,
        },
    }


@app.get("/health")
def health() -> Dict[str, Any]:
    return {
        "ok": True,
        "service": "fina-cnn-fraud-service",
        "model_mode": _model_mode,
        "torch_available": TORCH_AVAILABLE,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> Dict[str, Any]:
    if file.content_type is None or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image uploads are allowed")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty image payload")

    try:
        image = Image.open(io.BytesIO(data))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}") from exc

    result = _resnet_demo_score(image) if _model_mode == "pretrained_resnet18" else _heuristic_fraud_score(image)

    return {
        "success": True,
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "model_mode": _model_mode,
        "score": result["score"],
        "meta": result["meta"],
        "warning": "Demo classifier only. Use a task-specific trained model before production.",
    }
