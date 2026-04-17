const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const outputPath = path.join(process.cwd(), 'FINA_Project_Report.pdf');
const doc = new PDFDocument({
  size: 'A4',
  margins: {
    top: 50,
    bottom: 50,
    left: 50,
    right: 50,
  },
  info: {
    Title: 'FINA Assistant Project Report',
    Author: 'GitHub Copilot',
    Subject: 'Project overview, USP, scam context, and research references',
  },
});

doc.pipe(fs.createWriteStream(outputPath));

function addTitle(text) {
  doc.moveDown(0.2);
  doc.font('Helvetica-Bold').fontSize(20).fillColor('#0f172a').text(text, {
    align: 'left',
  });
  doc.moveDown(0.5);
}

function addSection(title) {
  doc.moveDown(0.6);
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#111827').text(title);
  doc.moveDown(0.25);
}

function addBody(text) {
  doc.font('Helvetica').fontSize(11).fillColor('#1f2937').text(text, {
    lineGap: 3,
    align: 'left',
  });
}

function addBullet(text) {
  doc.font('Helvetica').fontSize(11).fillColor('#1f2937').text(`• ${text}`, {
    indent: 14,
    lineGap: 3,
  });
}

const generatedAt = new Date().toLocaleString('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

addTitle('FINA Assistant - Project Report');
addBody(`Generated on: ${generatedAt}`);

addSection('1) Project Vision and What You Are Building');
addBody('FINA Assistant is a voice-powered financial inclusion platform designed for rural and semi-literate users in India. It combines secure UPI assistance, DBT education, and fraud-aware support into one multilingual workflow. The product is built to reduce fear and errors in digital finance by guiding users in their own language with simple, step-by-step interaction.');

addSection('2) Core Problem Being Solved');
addBullet('Language and literacy barriers in existing fintech apps.');
addBullet('Low trust and high anxiety during digital payments.');
addBullet('Risk of scams, social engineering, and accidental wrong transfers.');
addBullet('Low awareness of government DBT schemes and eligibility paths.');
addBullet('Lack of immediate guided support for first-time digital users.');

addSection('3) USP (Unique Selling Proposition)');
addBullet('Voice-first and vernacular-first experience across 6 Indian languages.');
addBullet('Security-oriented assisted UPI flow with explicit confirmation and verification.');
addBullet('Integrated DBT education alongside payments in the same interface.');
addBullet('Multiple support surfaces: in-app voice assistant and outbound help call support.');
addBullet('Accessibility-first UI patterns for rural and low-literacy usage conditions.');

addSection('4) Assistance Provided to Users');
addBullet('Email OTP based onboarding and session management.');
addBullet('Speech-to-text and text-to-speech interactions for guided use.');
addBullet('Intent-based routing for navigation, payment, confirmation, and cancellation commands.');
addBullet('UPI transaction initiation plus verification stage with confirmation safeguards.');
addBullet('DBT scheme discovery, eligibility guidance, and practical explanations.');
addBullet('Help-call workflow for conversational support over phone.');
addBullet('Image-based fraud classification endpoint for suspicious visual content checks.');

addSection('5) India Scam Loss Context (High-Level)');
addBody('Public reporting based on government-linked figures (commonly attributed to I4C updates cited in Parliament and media) indicates that losses from cyber fraud in India were around Rs 11,333 crore in the first 9 months of 2024. Exact totals vary by source because categories, reporting windows, and complaint registration methods differ across agencies.');

addSection('6) Why This Product Matters');
addBody('Even when payment rails are fast and available, many citizens remain excluded from safe usage due to language, trust, and confidence gaps. FINA addresses this adoption gap by combining education, assistance, and transaction safety in one journey tailored for real-world user behavior in Bharat.');

addSection('7) Relevant Research Literature');
addBullet('Baevski et al. (2020): wav2vec 2.0 for speech representation learning.');
addBullet('Radford et al. (2022): Whisper and robust multilingual speech recognition.');
addBullet('Khanuja et al. (2021): MuRIL for Indian-language NLP.');
addBullet('Indic NLP model work by AI4Bharat (IndicBERT and related efforts).');
addBullet('Dal Pozzolo et al. (2018): practical machine learning strategies for fraud detection.');
addBullet('Jack and Suri (2016): mobile money impacts on poverty and resilience.');
addBullet('Aker and Mbiti (2010): mobile phones and economic development foundations.');
addBullet('World Bank Global Findex reports for financial inclusion trends.');
addBullet('RBI annual reports and NPCI UPI datasets for India payment adoption and risk trends.');

addSection('8) Suggested One-Line Pitch');
addBody('FINA is a multilingual, voice-first trust layer for digital finance in rural India, helping users make safer UPI payments, access DBT benefits, and reduce scam risk through guided assistance.');

doc.moveDown(1.0);
doc.font('Helvetica-Oblique').fontSize(9).fillColor('#4b5563').text('Note: Scam loss figures are indicative and should be validated against latest official releases before external publication.');

doc.end();

console.log(`PDF generated: ${outputPath}`);
