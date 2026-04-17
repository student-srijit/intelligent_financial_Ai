'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import VoiceAssistant from '@/components/voice-assistant';
import DBTEducation from '@/components/dbt-education';
import UPITransaction from '@/components/upi-transaction';
import AuthPanel from '@/components/auth-panel';
import ProfileSettings from '@/components/profile-settings';
import type { VoiceCommandResult } from '@/lib/services/intent-router';

type Page = 'home' | 'assistant' | 'dbt' | 'upi' | 'profile';
type SupportedLanguage = 'hi' | 'ta' | 'te' | 'gu' | 'bn' | 'kn';

const LANGUAGES = [
  { code: 'hi', name: 'हिंदी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' }
];

const HOME_COPY: Record<SupportedLanguage, {
  appSubtitle: string;
  welcomeTitle: string;
  welcomeDescription: string;
  heroPrimaryAction: string;
  heroSecondaryAction: string;
  checkingSession: string;
  logout: string;
  backHome: string;
  assistantTitle: string;
  assistantDescription: string;
  assistantCta: string;
  dbtTitle: string;
  dbtDescription: string;
  dbtCta: string;
  paymentTitle: string;
  paymentDescription: string;
  paymentCta: string;
  safetyTitle: string;
  securityTitle: string;
  securityDescription: string;
  verificationTitle: string;
  verificationDescription: string;
  languageTitle: string;
  languageDescription: string;
  footerLine1: string;
  footerLine2: string;
}> = {
  hi: {
    appSubtitle: 'ग्रामीण भारत के लिए वित्तीय समावेशन',
    welcomeTitle: 'VYNX में आपका स्वागत है',
    welcomeDescription: 'अपनी भाषा में सुरक्षित भुगतान करें, सरकारी योजनाएं जानें और डिजिटल पैसे को आसानी से संभालें।',
    heroPrimaryAction: 'पेमेंट शुरू करें',
    heroSecondaryAction: 'योजनाएं देखें',
    checkingSession: 'आपका सत्र जांचा जा रहा है...',
    logout: 'लॉगआउट',
    backHome: 'होम पर वापस',
    assistantTitle: 'वॉइस असिस्टेंट',
    assistantDescription: 'अपनी भाषा में बोलें और भुगतान तथा डिजिटल धन पर स्पष्ट मार्गदर्शन पाएं।',
    assistantCta: 'बातचीत शुरू करें',
    dbtTitle: 'सरकारी योजनाएं',
    dbtDescription: 'DBT योजनाओं की पात्रता, लाभ और आवेदन प्रक्रिया आसान भाषा में समझें।',
    dbtCta: 'योजनाएं देखें',
    paymentTitle: 'भुगतान करें',
    paymentDescription: 'आवाज मार्गदर्शन और चरण-दर-चरण सत्यापन के साथ सुरक्षित रूप से पैसे भेजें।',
    paymentCta: 'पैसे भेजें',
    safetyTitle: 'सुरक्षित, विश्वसनीय और सरल',
    securityTitle: 'बैंक स्तर की सुरक्षा',
    securityDescription: 'हर चरण पर आपका डेटा एन्क्रिप्टेड और सुरक्षित रहता है।',
    verificationTitle: 'मल्टी-स्टेप सत्यापन',
    verificationDescription: 'वॉइस पुष्टि और कोड सत्यापन से धोखाधड़ी का खतरा कम होता है।',
    languageTitle: 'आपकी भाषा',
    languageDescription: '6 भारतीय भाषाओं में सांस्कृतिक समझ के साथ सहायता।',
    footerLine1: 'VYNX • सभी के लिए डिजिटल वित्तीय सेवाएं',
    footerLine2: 'हमेशा लेनदेन विवरण जांचें। OTP या पासवर्ड किसी के साथ साझा न करें।'
  },
  ta: {
    appSubtitle: 'கிராமப்புற இந்தியாவுக்கான நிதி உள்ளீர்ப்பு',
    welcomeTitle: 'VYNX-க்கு வரவேற்கிறோம்',
    welcomeDescription: 'உங்கள் மொழியில் பாதுகாப்பான பணப்பரிவர்த்தனை செய்யவும், அரசுத் திட்டங்களை அறிந்து டிஜிட்டல் பணத்தை எளிதாக நிர்வகிக்கவும்.',
    heroPrimaryAction: 'பணம் அனுப்பு',
    heroSecondaryAction: 'திட்டங்கள் பாருங்கள்',
    checkingSession: 'உங்கள் அமர்வு சரிபார்க்கப்படுகிறது...',
    logout: 'வெளியேறு',
    backHome: 'முகப்புக்கு திரும்பு',
    assistantTitle: 'குரல் உதவியாளர்',
    assistantDescription: 'உங்கள் மொழியில் பேசுங்கள். பணம் மற்றும் டிஜிட்டல் நிதி குறித்து தெளிவான வழிகாட்டல் பெறுங்கள்.',
    assistantCta: 'உரையாடல் தொடங்கு',
    dbtTitle: 'அரசுத் திட்டங்கள்',
    dbtDescription: 'DBT திட்டங்களின் தகுதி, நன்மைகள் மற்றும் விண்ணப்ப முறையை எளிதாக அறிக.',
    dbtCta: 'திட்டங்கள் காண்க',
    paymentTitle: 'பணம் செலுத்து',
    paymentDescription: 'குரல் வழிகாட்டல் மற்றும் கட்டம் கட்டமாக சரிபார்ப்புடன் பாதுகாப்பாக பணம் அனுப்புங்கள்.',
    paymentCta: 'பணம் அனுப்பு',
    safetyTitle: 'பாதுகாப்பானது, நம்பகமானது, எளிமையானது',
    securityTitle: 'வங்கித் தர பாதுகாப்பு',
    securityDescription: 'ஒவ்வொரு கட்டத்திலும் உங்கள் தரவு குறியாக்கம் செய்யப்பட்டு பாதுகாக்கப்படுகிறது.',
    verificationTitle: 'பல-கட்ட சரிபார்ப்பு',
    verificationDescription: 'குரல் உறுதிப்பாடு மற்றும் குறியீட்டு சரிபார்ப்பு மோசடியைத் தடுக்க உதவும்.',
    languageTitle: 'உங்கள் மொழி',
    languageDescription: '6 இந்திய மொழிகளில் உள்ளூர் புரிதலுடன் உதவி.',
    footerLine1: 'VYNX • அனைவருக்கும் டிஜிட்டல் நிதி சேவைகள்',
    footerLine2: 'பரிவர்த்தனை விவரங்களை எப்போதும் சரிபார்க்கவும். OTP அல்லது கடவுச்சொல்லை பகிர வேண்டாம்.'
  },
  te: {
    appSubtitle: 'గ్రామీణ భారతదేశానికి ఆర్థిక చేరిక',
    welcomeTitle: 'VYNX కు స్వాగతం',
    welcomeDescription: 'మీ భాషలో సురక్షిత చెల్లింపులు చేయండి, ప్రభుత్వ పథకాలను తెలుసుకోండి, డిజిటల్ డబ్బును సులభంగా నిర్వహించండి.',
    heroPrimaryAction: 'పేమెంట్ ప్రారంభించండి',
    heroSecondaryAction: 'పథకాలు చూడండి',
    checkingSession: 'మీ సెషన్ తనిఖీ అవుతోంది...',
    logout: 'లాగ్ అవుట్',
    backHome: 'హోమ్‌కు తిరుగు',
    assistantTitle: 'వాయిస్ అసిస్టెంట్',
    assistantDescription: 'మీ భాషలో మాట్లాడండి. చెల్లింపులు మరియు డిజిటల్ డబ్బుపై స్పష్టమైన మార్గదర్శనం పొందండి.',
    assistantCta: 'చాట్ ప్రారంభించండి',
    dbtTitle: 'ప్రభుత్వ పథకాలు',
    dbtDescription: 'DBT పథకాల అర్హత, ప్రయోజనాలు మరియు దరఖాస్తు విధానాన్ని సులభంగా తెలుసుకోండి.',
    dbtCta: 'పథకాలు చూడండి',
    paymentTitle: 'పేమెంట్ చేయండి',
    paymentDescription: 'వాయిస్ మార్గదర్శనం మరియు దశలవారీ ధృవీకరణతో సురక్షితంగా డబ్బు పంపండి.',
    paymentCta: 'డబ్బు పంపండి',
    safetyTitle: 'సురక్షితం, నమ్మదగినది, సులభం',
    securityTitle: 'బ్యాంక్ స్థాయి భద్రత',
    securityDescription: 'ప్రతి దశలో మీ డేటా ఎన్‌క్రిప్ట్ చేయబడి రక్షించబడుతుంది.',
    verificationTitle: 'బహుళ-దశ ధృవీకరణ',
    verificationDescription: 'వాయిస్ నిర్ధారణ మరియు కోడ్ ధృవీకరణ మోసాన్ని తగ్గిస్తాయి.',
    languageTitle: 'మీ భాష',
    languageDescription: '6 భారతీయ భాషల్లో స్థానిక అవగాహనతో సహాయం.',
    footerLine1: 'VYNX • అందరికీ డిజిటల్ ఆర్థిక సేవలు',
    footerLine2: 'లావాదేవీ వివరాలను ఎప్పుడూ తనిఖీ చేయండి. OTP లేదా పాస్‌వర్డ్‌ను పంచుకోకండి.'
  },
  gu: {
    appSubtitle: 'ગ્રામીણ ભારત માટે નાણાકીય સમાવેશ',
    welcomeTitle: 'VYNX માં સ્વાગત છે',
    welcomeDescription: 'તમારી ભાષામાં સુરક્ષિત ચુકવણી કરો, સરકારી યોજનાઓ જાણો અને ડિજિટલ પૈસા સરળતાથી મેનેજ કરો.',
    heroPrimaryAction: 'પેમેન્ટ શરૂ કરો',
    heroSecondaryAction: 'યોજનાઓ જુઓ',
    checkingSession: 'તમારું સેશન ચકાસાઈ રહ્યું છે...',
    logout: 'લૉગઆઉટ',
    backHome: 'હોમ પર પાછા',
    assistantTitle: 'વૉઇસ આસિસ્ટન્ટ',
    assistantDescription: 'તમારી ભાષામાં બોલો. ચુકવણી અને ડિજિટલ નાણાં બાબતે સરળ માર્ગદર્શન મેળવો.',
    assistantCta: 'ચેટ શરૂ કરો',
    dbtTitle: 'સરકારી યોજનાઓ',
    dbtDescription: 'DBT યોજનાઓની પાત્રતા, લાભ અને અરજી પ્રક્રિયા સહેલાઈથી સમજો.',
    dbtCta: 'યોજનાઓ જુઓ',
    paymentTitle: 'ચુકવણી કરો',
    paymentDescription: 'વૉઇસ માર્ગદર્શન અને પગલું-દર-પગલું ચકાસણી સાથે સુરક્ષિત રીતે પૈસા મોકલો.',
    paymentCta: 'પૈસા મોકલો',
    safetyTitle: 'સુરક્ષિત, વિશ્વસનીય અને સરળ',
    securityTitle: 'બેંક-સ્તરની સુરક્ષા',
    securityDescription: 'દરેક પગલા પર તમારો ડેટા એન્ક્રિપ્ટેડ અને સુરક્ષિત રહે છે.',
    verificationTitle: 'મલ્ટી-સ્ટેપ ચકાસણી',
    verificationDescription: 'વૉઇસ કન્ફર્મેશન અને કોડ ચકાસણી છેતરપિંડી અટકાવવામાં મદદ કરે છે.',
    languageTitle: 'તમારી ભાષા',
    languageDescription: '6 ભારતીય ભાષાઓમાં સાંસ્કૃતિક સમજ સાથે મદદ.',
    footerLine1: 'VYNX • સૌ માટે ડિજિટલ નાણાકીય સેવાઓ',
    footerLine2: 'હંમેશા ટ્રાન્ઝેક્શન વિગતો ચકાસો. OTP અથવા પાસવર્ડ કોઈને ન આપો.'
  },
  bn: {
    appSubtitle: 'গ্রামীণ ভারতের জন্য আর্থিক অন্তর্ভুক্তি',
    welcomeTitle: 'VYNX-তে স্বাগতম',
    welcomeDescription: 'নিজের ভাষায় নিরাপদ পেমেন্ট করুন, সরকারি স্কিম জানুন এবং ডিজিটাল টাকা সহজে পরিচালনা করুন।',
    heroPrimaryAction: 'পেমেন্ট শুরু করুন',
    heroSecondaryAction: 'স্কিম দেখুন',
    checkingSession: 'আপনার সেশন যাচাই করা হচ্ছে...',
    logout: 'লগআউট',
    backHome: 'হোমে ফিরুন',
    assistantTitle: 'ভয়েস অ্যাসিস্ট্যান্ট',
    assistantDescription: 'নিজের ভাষায় কথা বলুন। পেমেন্ট ও ডিজিটাল অর্থ নিয়ে সহজ দিকনির্দেশনা পান।',
    assistantCta: 'চ্যাট শুরু করুন',
    dbtTitle: 'সরকারি স্কিম',
    dbtDescription: 'DBT স্কিমের যোগ্যতা, সুবিধা ও আবেদন প্রক্রিয়া সহজ ভাষায় জানুন।',
    dbtCta: 'স্কিম দেখুন',
    paymentTitle: 'পেমেন্ট করুন',
    paymentDescription: 'ভয়েস গাইডেন্স ও ধাপে ধাপে ভেরিফিকেশন সহ নিরাপদে টাকা পাঠান।',
    paymentCta: 'টাকা পাঠান',
    safetyTitle: 'নিরাপদ, নির্ভরযোগ্য ও সহজ',
    securityTitle: 'ব্যাংক-লেভেল সিকিউরিটি',
    securityDescription: 'প্রতিটি ধাপে আপনার ডেটা এনক্রিপ্টেড ও সুরক্ষিত থাকে।',
    verificationTitle: 'মাল্টি-স্টেপ ভেরিফিকেশন',
    verificationDescription: 'ভয়েস কনফার্মেশন ও কোড ভেরিফিকেশন প্রতারণা কমায়।',
    languageTitle: 'আপনার ভাষা',
    languageDescription: '৬টি ভারতীয় ভাষায় সাংস্কৃতিক বোঝাপড়াসহ সহায়তা।',
    footerLine1: 'VYNX • সবার জন্য ডিজিটাল আর্থিক সেবা',
    footerLine2: 'লেনদেনের তথ্য সবসময় যাচাই করুন। OTP বা পাসওয়ার্ড কারও সাথে শেয়ার করবেন না।'
  },
  kn: {
    appSubtitle: 'ಗ್ರಾಮೀಣ ಭಾರತದಿಗಾಗಿ ಹಣಕಾಸು ಒಳಗೊಳ್ಳಿಕೆ',
    welcomeTitle: 'VYNX ಗೆ ಸ್ವಾಗತ',
    welcomeDescription: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಸುರಕ್ಷಿತ ಪಾವತಿಗಳನ್ನು ಮಾಡಿ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ತಿಳಿದು ಡಿಜಿಟಲ್ ಹಣವನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಿ.',
    heroPrimaryAction: 'ಪಾವತಿ ಆರಂಭಿಸಿ',
    heroSecondaryAction: 'ಯೋಜನೆಗಳನ್ನು ನೋಡಿ',
    checkingSession: 'ನಿಮ್ಮ ಸೆಷನ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    logout: 'ಲಾಗ್‌ಔಟ್',
    backHome: 'ಹೋಮ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    assistantTitle: 'ವಾಯ್ಸ್ ಸಹಾಯಕ',
    assistantDescription: 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ. ಪಾವತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ಹಣದ ಬಗ್ಗೆ ಸ್ಪಷ್ಟ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.',
    assistantCta: 'ಚಾಟ್ ಪ್ರಾರಂಭಿಸಿ',
    dbtTitle: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    dbtDescription: 'DBT ಯೋಜನೆಗಳ ಅರ್ಹತೆ, ಲಾಭಗಳು ಮತ್ತು ಅರ್ಜಿ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಸುಲಭವಾಗಿ ತಿಳಿಯಿರಿ.',
    dbtCta: 'ಯೋಜನೆಗಳನ್ನು ನೋಡಿ',
    paymentTitle: 'ಪಾವತಿ ಮಾಡಿ',
    paymentDescription: 'ವಾಯ್ಸ್ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಹಂತ ಹಂತದ ಪರಿಶೀಲನೆಯೊಂದಿಗೆ ಸುರಕ್ಷಿತವಾಗಿ ಹಣ ಕಳುಹಿಸಿ.',
    paymentCta: 'ಹಣ ಕಳುಹಿಸಿ',
    safetyTitle: 'ಸುರಕ್ಷಿತ, ವಿಶ್ವಾಸಾರ್ಹ ಮತ್ತು ಸರಳ',
    securityTitle: 'ಬ್ಯಾಂಕ್ ಮಟ್ಟದ ಭದ್ರತೆ',
    securityDescription: 'ಪ್ರತಿ ಹಂತದಲ್ಲೂ ನಿಮ್ಮ ಡೇಟಾ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಆಗಿ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
    verificationTitle: 'ಬಹು-ಹಂತ ಪರಿಶೀಲನೆ',
    verificationDescription: 'ವಾಯ್ಸ್ ದೃಢೀಕರಣ ಮತ್ತು ಕೋಡ್ ಪರಿಶೀಲನೆ ಮೋಸವನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.',
    languageTitle: 'ನಿಮ್ಮ ಭಾಷೆ',
    languageDescription: '6 ಭಾರತೀಯ ಭಾಷೆಗಳಲ್ಲಿ ಸಾಂಸ್ಕೃತಿಕ ಅರಿವಿನೊಂದಿಗೆ ಸಹಾಯ.',
    footerLine1: 'VYNX • ಎಲ್ಲರಿಗೂ ಡಿಜಿಟಲ್ ಹಣಕಾಸು ಸೇವೆಗಳು',
    footerLine2: 'ವಹಿವಾಟಿನ ವಿವರಗಳನ್ನು ಯಾವಾಗಲೂ ಪರಿಶೀಲಿಸಿ. OTP ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಬೇಡಿ.'
  }
};

interface SessionUser {
  id: string;
  name: string;
  email: string;
  preferredLanguage: string;
}

const ONBOARDING_MESSAGES: Record<SupportedLanguage, string> = {
  hi: 'नमस्ते। मैं आपका वॉइस गाइड हूं। आप कह सकते हैं: मुझे पेमेंट करना है, योजनाएं दिखाओ, या होम पर वापस।',
  ta: 'வணக்கம். நான் உங்கள் குரல் வழிகாட்டி. நீங்கள் இப்படி சொல்லலாம்: பணம் அனுப்ப வேண்டும், திட்டங்கள் காண்பி, முகப்புக்கு போ.',
  te: 'నమస్కారం. నేను మీ వాయిస్ గైడ్. మీరు ఇలా చెప్పండి: నాకు పేమెంట్ చేయాలి, పథకాలు చూపించు, హోమ్‌కు వెళ్ళు.',
  gu: 'નમસ્તે. હું તમારો વૉઇસ ગાઇડ છું. તમે કહી શકો: મને પેમેન્ટ કરવું છે, યોજનાઓ બતાવો, હોમ પર જાઓ.',
  bn: 'নমস্কার। আমি আপনার ভয়েস গাইড। আপনি বলতে পারেন: আমার পেমেন্ট করতে হবে, স্কিম দেখাও, হোমে যাও।',
  kn: 'ನಮಸ್ಕಾರ. ನಾನು ನಿಮ್ಮ ವಾಯ್ಸ್ ಗೈಡ್. ನೀವು ಹೀಗೆ ಹೇಳಬಹುದು: ನನಗೆ ಪಾವತಿ ಮಾಡಬೇಕು, ಯೋಜನೆಗಳನ್ನು ತೋರಿಸು, ಹೋಮ್‌ಗೆ ಹೋಗು.',
}

const LANGUAGE_LOCALES: Record<SupportedLanguage, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  gu: 'gu-IN',
  bn: 'bn-IN',
  kn: 'kn-IN',
}

const PROFILE_CARD_COPY: Record<SupportedLanguage, { title: string; description: string; cta: string }> = {
  hi: {
    title: 'प्रोफाइल सेटिंग्स',
    description: 'भाषा, वॉइस, सुरक्षा और व्यक्तिगत प्राथमिकताएं एक जगह से नियंत्रित करें।',
    cta: 'प्रोफाइल खोलें',
  },
  ta: {
    title: 'ப்ரொஃபைல் அமைப்புகள்',
    description: 'மொழி, குரல், பாதுகாப்பு மற்றும் விருப்பங்களை ஒரே இடத்தில் நிர்வகிக்கவும்.',
    cta: 'ப்ரொஃபைல் திறக்கவும்',
  },
  te: {
    title: 'ప్రొఫైల్ సెట్టింగ్స్',
    description: 'భాష, వాయిస్, భద్రత మరియు వ్యక్తిగత అభిరుచులను ఒకేచోట మార్చుకోండి.',
    cta: 'ప్రొఫైల్ తెరవండి',
  },
  gu: {
    title: 'પ્રોફાઇલ સેટિંગ્સ',
    description: 'ભાષા, વોઇસ, સુરક્ષા અને વ્યક્તિગત પસંદગીઓ એક જગ્યાએ મેનેજ કરો.',
    cta: 'પ્રોફાઇલ ખોલો',
  },
  bn: {
    title: 'প্রোফাইল সেটিংস',
    description: 'ভাষা, ভয়েস, সিকিউরিটি ও পছন্দগুলো এক জায়গায় নিয়ন্ত্রণ করুন।',
    cta: 'প্রোফাইল খুলুন',
  },
  kn: {
    title: 'ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್ಸ್',
    description: 'ಭಾಷೆ, ವಾಯ್ಸ್, ಭದ್ರತೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಆಯ್ಕೆಗಳನ್ನು ಒಂದೇ ಜಾಗದಲ್ಲಿ ನಿರ್ವಹಿಸಿ.',
    cta: 'ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ',
  },
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [language, setLanguage] = useState<SupportedLanguage>('hi');
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [helpCallLoading, setHelpCallLoading] = useState(false);
  const [helpCallStatus, setHelpCallStatus] = useState<string | null>(null);
  const [hasSpokenOnboarding, setHasSpokenOnboarding] = useState(false);
  const [pendingUpiVoicePayload, setPendingUpiVoicePayload] = useState<{
    amount?: string;
    recipientUpi?: string;
  } | null>(null);

  const selectedLanguage = LANGUAGES.some((lang) => lang.code === language)
    ? language
    : 'hi';
  const t = HOME_COPY[selectedLanguage];
  const profileCard = PROFILE_CARD_COPY[selectedLanguage];

  useEffect(() => {
    const loadSession = async () => {
      try {
        const response = await fetch('/api/auth/session', { cache: 'no-store' });
        if (!response.ok) {
          setSessionUser(null);
          return;
        }

        const data = await response.json();
        if (data.authenticated && data.user) {
          setSessionUser(data.user);
          if (data.user.preferredLanguage && LANGUAGES.some((lang) => lang.code === data.user.preferredLanguage)) {
            setLanguage(data.user.preferredLanguage as SupportedLanguage);
          }
        } else {
          setSessionUser(null);
        }
      } catch (error) {
        console.error('[auth] session load error:', error);
        setSessionUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    if (!sessionUser || authLoading || hasSpokenOnboarding || currentPage !== 'home') {
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setHasSpokenOnboarding(true);
      return;
    }

    const onboardingText = ONBOARDING_MESSAGES[selectedLanguage] || ONBOARDING_MESSAGES.hi;
    const utterance = new SpeechSynthesisUtterance(onboardingText);
    utterance.lang = LANGUAGE_LOCALES[selectedLanguage] || 'hi-IN';
    utterance.rate = 0.95;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setHasSpokenOnboarding(true);
  }, [authLoading, currentPage, hasSpokenOnboarding, selectedLanguage, sessionUser]);

  const handleVoiceCommand = (command: VoiceCommandResult) => {
    if (command.action === 'navigate' && command.targetPage) {
      if (command.targetPage === 'upi') {
        setPendingUpiVoicePayload(command.payload || null);
      }
      setCurrentPage(command.targetPage);
      return;
    }

    if (command.action === 'fill_upi') {
      setPendingUpiVoicePayload(command.payload || null);
      setCurrentPage('upi');
      return;
    }

    if (command.action === 'cancel_payment') {
      setCurrentPage('home');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('[auth] logout error:', error);
    } finally {
      setSessionUser(null);
      setCurrentPage('home');
      setPendingUpiVoicePayload(null);
      setHasSpokenOnboarding(false);
      setHelpCallStatus(null);
    }
  };

  const handleGetHelpCall = async () => {
    if (!sessionUser) {
      return;
    }

    const phone = window.prompt('Enter your phone number in +91XXXXXXXXXX format')?.trim();
    if (!phone) {
      return;
    }

    try {
      setHelpCallLoading(true);
      setHelpCallStatus('Starting your AI help call...');

      const response = await fetch('/api/help/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toPhoneNumber: phone,
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to start help call');
      }

      setHelpCallStatus('Help call started. You will receive a call shortly.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start help call';
      setHelpCallStatus(`Call failed: ${message}`);
    } finally {
      setHelpCallLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
              ₹
            </div>
            <div>
              <h1 className="text-xl font-bold">VYNX</h1>
              <p className="text-xs text-muted-foreground">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Language Selector */}
          <div className="flex w-full items-center gap-2 md:w-auto md:justify-end">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="w-36 rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-primary"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.code.toUpperCase()} · {lang.name}
                </option>
              ))}
            </select>
            {sessionUser && (
              <>
                <Button
                  size="sm"
                  onClick={handleGetHelpCall}
                  disabled={helpCallLoading}
                  className="ml-2"
                >
                  {helpCallLoading ? 'Calling...' : 'Get Help Call'}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setCurrentPage('profile')}
                >
                  Profile
                </Button>
                <span className="ml-1 text-xs text-muted-foreground max-w-20 truncate">
                  {sessionUser.name}
                </span>
                <Button size="sm" variant="outline" onClick={handleLogout}>
                  {t.logout}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={sessionUser ? 'max-w-7xl mx-auto' : ''}>
        {sessionUser && helpCallStatus && (
          <div className="px-4 pt-4">
            <Card className="border border-emerald-300/60 bg-emerald-50 p-3">
              <p className="text-sm text-emerald-900">{helpCallStatus}</p>
            </Card>
          </div>
        )}

        {authLoading && (
          <div className="min-h-[calc(100vh-120px)] flex items-center justify-center p-4">
            <Card className="p-8 text-center max-w-md w-full">
              <p className="text-muted-foreground">{t.checkingSession}</p>
            </Card>
          </div>
        )}

        {!authLoading && !sessionUser && (
          <AuthPanel
            language={language}
            onAuthenticated={(user) => {
              setSessionUser(user);
              setLanguage(user.preferredLanguage || language);
              setCurrentPage('home');
              setHasSpokenOnboarding(false);
            }}
          />
        )}

        {!authLoading && sessionUser && currentPage === 'home' && (
          <div className="space-y-8 p-4 md:p-8">
            <Card className="relative overflow-hidden border-0 shadow-2xl">
              <img
                src="/home/hero-finance.jpg"
                alt="Digital finance hero"
                className="h-[280px] w-full object-cover md:h-[360px]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/80 via-emerald-900/55 to-transparent" />

              <div className="absolute inset-0 flex items-center">
                <div className="max-w-2xl px-6 text-white md:px-10">
                  <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">
                    {t.welcomeTitle}
                  </h2>
                  <p className="mt-4 text-sm text-emerald-50/95 md:text-lg">
                    {t.welcomeDescription}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button
                      size="lg"
                      onClick={() => setCurrentPage('upi')}
                      className="bg-white text-emerald-900 hover:bg-emerald-100"
                    >
                      {t.heroPrimaryAction}
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={() => setCurrentPage('dbt')}
                      className="border-white/70 bg-transparent text-white hover:bg-white/15"
                    >
                      {t.heroSecondaryAction}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              <Card
                className="group overflow-hidden border border-emerald-200/70 bg-white shadow-lg transition-transform hover:-translate-y-1"
                onClick={() => setCurrentPage('assistant')}
              >
                <img
                  src="/home/voice-assistant.svg"
                  alt="Voice assistant guidance"
                  className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="p-5">
                  <h3 className="mb-2 text-2xl">🎤</h3>
                  <h3 className="text-2xl font-bold mb-2">{t.assistantTitle}</h3>
                  <p className="min-h-20 text-muted-foreground">{t.assistantDescription}</p>
                  <Button className="mt-4 w-full">{t.assistantCta}</Button>
                </div>
              </Card>

              <Card
                className="group overflow-hidden border border-emerald-200/70 bg-white shadow-lg transition-transform hover:-translate-y-1"
                onClick={() => setCurrentPage('dbt')}
              >
                <img
                  src="/home/gov-schemes.jpg"
                  alt="Government schemes"
                  className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="p-5">
                  <h3 className="mb-2 text-2xl">🏛️</h3>
                  <h3 className="text-2xl font-bold mb-2">{t.dbtTitle}</h3>
                  <p className="min-h-20 text-muted-foreground">{t.dbtDescription}</p>
                  <Button className="mt-4 w-full">{t.dbtCta}</Button>
                </div>
              </Card>

              <Card
                className="group overflow-hidden border border-emerald-200/70 bg-white shadow-lg transition-transform hover:-translate-y-1"
                onClick={() => setCurrentPage('upi')}
              >
                <img
                  src="/home/make-payment.jpg"
                  alt="Digital payment"
                  className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="p-5">
                  <h3 className="mb-2 text-2xl">💳</h3>
                  <h3 className="text-2xl font-bold mb-2">{t.paymentTitle}</h3>
                  <p className="min-h-20 text-muted-foreground">{t.paymentDescription}</p>
                  <Button className="mt-4 w-full">{t.paymentCta}</Button>
                </div>
              </Card>

              <Card
                className="group overflow-hidden border border-emerald-200/70 bg-white shadow-lg transition-transform hover:-translate-y-1"
                onClick={() => setCurrentPage('profile')}
              >
                <div className="h-40 w-full bg-gradient-to-br from-teal-700 via-emerald-700 to-lime-700 p-4 flex items-end">
                  <div className="text-4xl">⚙️</div>
                </div>
                <div className="p-5">
                  <h3 className="mb-2 text-2xl">👤</h3>
                  <h3 className="text-2xl font-bold mb-2">{profileCard.title}</h3>
                  <p className="min-h-20 text-muted-foreground">{profileCard.description}</p>
                  <Button className="mt-4 w-full">{profileCard.cta}</Button>
                </div>
              </Card>
            </div>

            <Card className="border border-emerald-300/60 bg-white p-4 shadow-md">
              <h3 className="text-xl font-semibold mb-2">{t.assistantTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t.assistantDescription}</p>
              <VoiceAssistant
                userId={sessionUser.id}
                language={language}
                context="general"
                onCommand={handleVoiceCommand}
              />
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-xl">
              <img
                src="/home/security-bg.jpg"
                alt="Security"
                className="h-[360px] w-full object-cover md:h-[330px]"
              />
              <div className="absolute inset-0 bg-emerald-950/75" />
              <div className="absolute inset-0 p-6 md:p-8">
                <h3 className="text-center text-3xl font-bold text-white">{t.safetyTitle}</h3>
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                    <div className="text-3xl">🔒</div>
                    <h4 className="mt-2 font-semibold text-white">{t.securityTitle}</h4>
                    <p className="mt-2 text-sm text-emerald-50/90">{t.securityDescription}</p>
                  </div>
                  <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                    <div className="text-3xl">✅</div>
                    <h4 className="mt-2 font-semibold text-white">{t.verificationTitle}</h4>
                    <p className="mt-2 text-sm text-emerald-50/90">{t.verificationDescription}</p>
                  </div>
                  <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                    <img
                      src="/home/language-support.jpg"
                      alt="Regional language support"
                      className="h-16 w-full rounded-lg object-cover"
                    />
                    <h4 className="mt-2 font-semibold text-white">{t.languageTitle}</h4>
                    <p className="mt-2 text-sm text-emerald-50/90">{t.languageDescription}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {!authLoading && sessionUser && currentPage === 'assistant' && (
          <div className="py-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="mb-6"
            >
              ← {t.backHome}
            </Button>
            <VoiceAssistant
              userId={sessionUser.id}
              language={language}
              context="general"
              onCommand={handleVoiceCommand}
            />
          </div>
        )}

        {!authLoading && sessionUser && currentPage === 'dbt' && (
          <div className="py-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="mb-6"
            >
              ← {t.backHome}
            </Button>
            <DBTEducation language={language} />
          </div>
        )}

        {!authLoading && sessionUser && currentPage === 'upi' && (
          <div className="py-12">
            <Button
              variant="ghost"
              onClick={() => setCurrentPage('home')}
              className="mb-6"
            >
              ← {t.backHome}
            </Button>
            <UPITransaction
              userId={sessionUser.id}
              language={language}
              voicePayload={pendingUpiVoicePayload}
              onVoicePayloadConsumed={() => setPendingUpiVoicePayload(null)}
            />
          </div>
        )}

        {!authLoading && sessionUser && currentPage === 'profile' && (
          <div className="py-10">
            <ProfileSettings
              language={language}
              onBack={() => setCurrentPage('home')}
              onProfileUpdated={({ name, preferredLanguage }) => {
                setSessionUser((prev) =>
                  prev
                    ? {
                        ...prev,
                        name,
                        preferredLanguage,
                      }
                    : prev
                )
                setLanguage(preferredLanguage)
              }}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            {t.footerLine1}
          </p>
          <p className="mt-2">
            {t.footerLine2}
          </p>
        </div>
      </footer>
    </div>
  );
}
