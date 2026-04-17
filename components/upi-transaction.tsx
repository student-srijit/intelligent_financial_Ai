'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useTransaction } from '@/hooks/use-transaction';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';
import { useAIAssistant } from '@/hooks/use-ai-assistant';
import type { VoiceCommandResult } from '@/lib/services/intent-router';

const STEP_ORDER: Record<'input' | 'confirm' | 'verify', number> = {
  input: 1,
  confirm: 2,
  verify: 3,
};

function parsePaymentFields(text: string): { recipientUpi?: string; amount?: string } {
  const normalized = text.toLowerCase();
  const recipientMatch = normalized.match(/([a-z0-9._-]{2,}@[a-z]{2,})/i);
  const amountWithCurrency = normalized.match(
    /(?:₹|rs\.?|rupees?|रुपया|रुपये|रुपये|টাকা|રૂપિયા|రూపాయి|రూపాయలు|ರೂಪಾಯಿ|ரூபாய்)?\s*(\d{1,6}(?:\.\d{1,2})?)/i
  );

  return {
    recipientUpi: recipientMatch?.[1],
    amount: amountWithCurrency?.[1],
  };
}

interface UPITransactionProps {
  userId: string;
  language?: string;
  voicePayload?: {
    amount?: string;
    recipientUpi?: string;
  } | null;
  onVoicePayloadConsumed?: () => void;
}

export default function UPITransaction({
  userId,
  language = 'hi',
  voicePayload = null,
  onVoicePayloadConsumed,
}: UPITransactionProps) {
  const [recipientUPI, setRecipientUPI] = useState('');
  const [amount, setAmount] = useState('');
  const [inputMethod, setInputMethod] = useState<'voice' | 'text'>('voice');
  const [confirmationStep, setConfirmationStep] = useState<'input' | 'confirm' | 'verify'>('input');

  const transaction = useTransaction(userId, language);

  const canProceedToNext = Boolean(recipientUPI && amount && transaction.state.status === 'idle');

  async function handleVoiceInput(text: string) {
    const parsed = parsePaymentFields(text);

    if (parsed.recipientUpi) {
      setRecipientUPI(parsed.recipientUpi);
    }

    if (parsed.amount) {
      setAmount(parsed.amount);
    }

    await assistant.sendMessage(text);
  }

  const voiceRecorder = useVoiceRecorder({
    language: language === 'hi' ? 'hi-IN' : language,
    onTranscribed: (text) => {
      if (confirmationStep === 'input') {
        void handleVoiceInput(text);
      }
    },
  });

  const assistant = useAIAssistant({
    userId,
    language,
    context: 'upi_transaction',
    onCommand: (command) => {
      handleVoiceCommand(command);
    }
  });

  useEffect(() => {
    if (!voicePayload) {
      return;
    }

    if (voicePayload.recipientUpi) {
      setRecipientUPI(voicePayload.recipientUpi);
    }

    if (voicePayload.amount) {
      setAmount(voicePayload.amount);
    }

    setInputMethod('voice');
    onVoicePayloadConsumed?.();
  }, [onVoicePayloadConsumed, voicePayload]);

  function handleVoiceCommand(command: VoiceCommandResult) {
    if (command.action === 'fill_upi') {
      if (command.payload?.recipientUpi) {
        setRecipientUPI(command.payload.recipientUpi);
      }

      if (command.payload?.amount) {
        setAmount(command.payload.amount);
      }

      setInputMethod('voice');
      return;
    }

    if (command.action === 'confirm_payment') {
      if (confirmationStep === 'input' && recipientUPI && amount && transaction.state.status === 'idle') {
        void handleInitiateTransaction();
        return;
      }

      if (confirmationStep === 'confirm' && transaction.state.status === 'verification_pending') {
        setConfirmationStep('verify');
      }
      return;
    }

    if (command.action === 'cancel_payment') {
      transaction.resetTransaction();
      setConfirmationStep('input');
      setRecipientUPI('');
      setAmount('');
    }
  }

  async function handleInitiateTransaction() {
    if (!recipientUPI || !amount) {
      alert('Please enter both UPI and amount');
      return;
    }

    try {
      setConfirmationStep('confirm');
      await transaction.initiateTransaction(recipientUPI, parseFloat(amount));
    } catch (error) {
      console.error('[v0] Transaction error:', error);
    }
  }

  const handleVerifyAndConfirm = async (verificationText: string) => {
    try {
      setConfirmationStep('verify');
      await transaction.verifyTransaction(verificationText);
    } catch (error) {
      console.error('[v0] Verification error:', error);
      setConfirmationStep('confirm');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      {/* Title */}
      <Card className="bg-primary/10 border-primary/20 p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Make a Payment</h1>
        <p className="text-muted-foreground">
          Send money safely using UPI with voice guidance
        </p>
      </Card>

      {/* Step Indicator */}
      <div className="flex gap-2 mb-6 justify-between">
        {(['input', 'confirm', 'verify'] as const).map((step, idx) => (
          <div key={step} className="flex-1 flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                confirmationStep === step
                  ? 'bg-primary text-primary-foreground'
                  : STEP_ORDER[confirmationStep] > STEP_ORDER[step]
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {idx + 1}
            </div>
            {idx < 2 && <div className="flex-1 h-1 bg-muted mx-2" />}
          </div>
        ))}
      </div>

      {/* Input Stage */}
      {confirmationStep === 'input' && (
        <div className="space-y-4">
          {/* Input Method Toggle */}
          <div className="flex gap-2">
            <Button
              variant={inputMethod === 'voice' ? 'default' : 'outline'}
              onClick={() => setInputMethod('voice')}
              size="sm"
            >
              🎤 Voice
            </Button>
            <Button
              variant={inputMethod === 'text' ? 'default' : 'outline'}
              onClick={() => setInputMethod('text')}
              size="sm"
            >
              ⌨️ Text
            </Button>
          </div>

          {inputMethod === 'voice' ? (
            /* Voice Input Section */
            <div className="space-y-4">
              <Card className="p-6 bg-accent/5 border-accent/20">
                <p className="text-center text-lg font-semibold mb-4">
                  Say the payment details
                </p>
                <p className="text-center text-sm text-muted-foreground mb-6">
                  Example: "Send 500 rupees to user@upi"
                </p>

                <Button
                  size="lg"
                  onClick={
                    voiceRecorder.isRecording
                      ? voiceRecorder.stopRecording
                      : voiceRecorder.startRecording
                  }
                  className={`w-full ${
                    voiceRecorder.isRecording
                      ? 'bg-destructive hover:bg-destructive/90'
                      : 'bg-primary hover:bg-primary/90'
                  }`}
                >
                  {voiceRecorder.isRecording ? '⏹ Stop' : '🎤 Speak'}
                </Button>

                {voiceRecorder.isProcessing && (
                  <p className="text-center text-sm text-muted-foreground mt-3">
                    Processing...
                  </p>
                )}

                {voiceRecorder.error && (
                  <p className="text-center text-sm text-destructive mt-3">
                    {voiceRecorder.error}
                  </p>
                )}
              </Card>

              {voiceRecorder.transcript && (
                <Card className="p-4 bg-primary/10 border-primary/20">
                  <p className="text-sm font-medium mb-2">You said:</p>
                  <p className="text-base">{voiceRecorder.transcript}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Applied automatically. Edit in text mode if needed.
                  </p>
                </Card>
              )}
            </div>
          ) : (
            /* Text Input Section */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Recipient UPI Address
                </label>
                <input
                  type="text"
                  placeholder="username@bank"
                  value={recipientUPI}
                  onChange={(e) => setRecipientUPI(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-input bg-input text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Format: name@bank (e.g., john@upi)
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-input bg-input text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          )}

          {/* AI Assistant Chat */}
          <Card className="p-4 bg-muted/50">
            <p className="text-sm font-medium mb-2">Assistant</p>
            <div className="max-h-40 overflow-y-auto mb-3">
              {assistant.messages.length > 0 &&
                assistant.messages[assistant.messages.length - 1].role ===
                  'assistant' && (
                  <p className="text-base">
                    {
                      assistant.messages[assistant.messages.length - 1]
                        .content
                    }
                  </p>
                )}
            </div>
          </Card>

          {/* Next Button */}
          <Button
            size="lg"
            onClick={handleInitiateTransaction}
            disabled={!canProceedToNext}
            className="w-full"
          >
            Next Step
          </Button>

          {!canProceedToNext && (
            <p className="text-sm text-muted-foreground text-center">
              Add recipient UPI and amount to continue. Example: send 500 to user@upi.
            </p>
          )}
        </div>
      )}

      {/* Confirmation Stage */}
      {confirmationStep === 'confirm' && transaction.state.status === 'verification_pending' && (
        <div className="space-y-4">
          <Card className="p-6 border-2 border-accent">
            <h2 className="text-xl font-bold mb-4">Confirm Your Payment</h2>

            <div className="space-y-3 mb-6 bg-accent/5 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Recipient:</span>
                <span className="font-semibold">{transaction.state.recipientUPI}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Amount:</span>
                <span className="font-semibold text-lg">
                  ₹{transaction.state.amount}
                </span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              Please say YES or confirm to proceed. This is important for your security.
            </p>

            <Button
              size="lg"
              onClick={() => setConfirmationStep('verify')}
              className="w-full mb-2"
            >
              ✓ Confirm
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                transaction.resetTransaction();
                setConfirmationStep('input');
                setRecipientUPI('');
                setAmount('');
              }}
              className="w-full"
            >
              Cancel & Start Over
            </Button>
          </Card>
        </div>
      )}

      {/* Verification Stage */}
      {confirmationStep === 'verify' && (
        <div className="space-y-4">
          <Card className="p-6 border-2 border-primary">
            <h2 className="text-xl font-bold mb-4">Final Verification</h2>

            <p className="text-base font-semibold mb-4">
              Say "CONFIRM" or provide your verification code to complete the payment
            </p>

            <Button
              size="lg"
              onClick={
                voiceRecorder.isRecording
                  ? voiceRecorder.stopRecording
                  : voiceRecorder.startRecording
              }
              className={`w-full ${
                voiceRecorder.isRecording
                  ? 'bg-destructive hover:bg-destructive/90'
                  : 'bg-primary hover:bg-primary/90'
              }`}
            >
              {voiceRecorder.isRecording ? '⏹ Stop' : '🎤 Speak'}
            </Button>

            {voiceRecorder.transcript && (
              <Card className="p-4 bg-primary/10 border-primary/20 mt-4">
                <p className="text-sm font-medium mb-2">Verification response:</p>
                <p className="text-base">{voiceRecorder.transcript}</p>
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  onClick={async () => {
                    await handleVerifyAndConfirm(voiceRecorder.transcript);
                    voiceRecorder.clearTranscript();
                  }}
                >
                  Verify
                </Button>
              </Card>
            )}
          </Card>
        </div>
      )}

      {/* Success State */}
      {transaction.state.status === 'completed' && (
        <Card className="p-6 border-2 border-accent bg-accent/5">
          <div className="text-center">
            <p className="text-4xl mb-4">✅</p>
            <h2 className="text-2xl font-bold mb-4">Payment Successful!</h2>
            <div className="space-y-3 mb-6">
              <p className="text-base">
                <span className="text-muted-foreground">Amount: </span>
                <span className="font-semibold">₹{transaction.state.amount}</span>
              </p>
              <p className="text-base">
                <span className="text-muted-foreground">To: </span>
                <span className="font-semibold">{transaction.state.recipientUPI}</span>
              </p>
              {transaction.state.referenceNumber && (
                <p className="text-base">
                  <span className="text-muted-foreground">Reference: </span>
                  <span className="font-mono text-sm">
                    {transaction.state.referenceNumber}
                  </span>
                </p>
              )}
            </div>
            <Button
              size="lg"
              onClick={() => {
                transaction.resetTransaction();
                setConfirmationStep('input');
                setRecipientUPI('');
                setAmount('');
              }}
              className="w-full"
            >
              Make Another Payment
            </Button>
          </div>
        </Card>
      )}

      {/* Error State */}
      {transaction.state.status === 'failed' && (
        <Card className="p-6 border-2 border-destructive bg-destructive/5">
          <div className="text-center">
            <p className="text-4xl mb-4">❌</p>
            <h2 className="text-2xl font-bold mb-2 text-destructive">Payment Failed</h2>
            <p className="text-base text-muted-foreground mb-6">
              {transaction.state.error || 'Something went wrong'}
            </p>
            <Button
              size="lg"
              onClick={() => {
                transaction.resetTransaction();
                setConfirmationStep('input');
              }}
              className="w-full"
            >
              Try Again
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
