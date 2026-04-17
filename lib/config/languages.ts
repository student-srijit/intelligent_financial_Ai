/**
 * Comprehensive language configuration for FINA Assistant
 * Supports 6 Indian languages with cultural and linguistic customization
 */

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  elevenlabsVoiceId: string;
  googleSpeechCode: string;
  direction: 'ltr' | 'rtl';
  currencyFormat: string;
  dateFormat: string;
  timeFormat: string;
  decimalSeparator: string;
  thousandsSeparator: string;
  monthNames: string[];
  dayNames: string[];
  // Payment-specific
  upiExampleFormat: string;
  paymentGuidancePrompt: string;
  verificationPrompt: string;
  successMessage: string;
  failureMessage: string;
  // Education-specific
  schemeExplanationStyle: 'detailed' | 'concise' | 'narrative';
}

export const LANGUAGE_CONFIGS: Record<string, LanguageConfig> = {
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_HI || 'default-hi',
    googleSpeechCode: 'hi-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल',
      'मई', 'जून', 'जुलाई', 'अगस्त',
      'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
    ],
    dayNames: ['सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार', 'रविवार'],
    upiExampleFormat: 'नाम@बैंक (उदाहरण: राज@upi)',
    paymentGuidancePrompt: 'आप किसे पैसे भेजना चाहते हैं? UPI पता बताएं।',
    verificationPrompt: 'कृपया अपने भुगतान की पुष्टि करने के लिए "पुष्टि" कहें।',
    successMessage: 'आपका भुगतान सफल हो गया!',
    failureMessage: 'भुगतान विफल हो गया। कृपया फिर से प्रयास करें।',
    schemeExplanationStyle: 'narrative'
  },

  ta: {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_TA || 'default-ta',
    googleSpeechCode: 'ta-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'ஜனவரி', 'பிப்ரவரி', 'மார்চ', 'ஏப்ரல்',
      'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்',
      'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
    ],
    dayNames: ['திங்கட்கிழமை', 'செவ்வாய்கிழமை', 'புதன்கிழமை', 'வியாழக்கிழமை', 'வெள்ளிக்கிழமை', 'சனிக்கிழமை', 'ஞாயிற்றுக்கிழமை'],
    upiExampleFormat: 'பெயர்@வங்கி (எடுத்துக்காட்டு: राज@upi)',
    paymentGuidancePrompt: 'நீங்கள் யாருக்கு பணம் அனுப்ப விரும்புகிறீர்கள்? UPI முகவரি சொல்லவும்.',
    verificationPrompt: 'உங்கள் கொடுப்பனவை உறுதிப்படுத்த "உறுதிப்படுத்து" என்று சொல்லவும்.',
    successMessage: 'உங்கள் கொடுப்பனவு வெற்றிகரமாக இருந்தது!',
    failureMessage: 'கொடுப்பனவு தோல்வியடைந்தது. மீண்டும் முயற்சி செய்யவும்.',
    schemeExplanationStyle: 'concise'
  },

  te: {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_TE || 'default-te',
    googleSpeechCode: 'te-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'జనవరి', 'ఫిబ్రవరి', 'మార్చ్', 'ఏప్రిల్',
      'మే', 'జూన్', 'జూలై', 'ఆగస్టు',
      'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'
    ],
    dayNames: ['సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం', 'ఆదివారం'],
    upiExampleFormat: 'పేరు@బ్యాంకు (ఉదాహరణ: raja@upi)',
    paymentGuidancePrompt: 'మీరు ఎవరికి డబ్బు పంపాలనుకుంటున్నారు? UPI చిరునామాను చెప్పండి.',
    verificationPrompt: 'మీ చెల్లింపును నిర్ధారించడానికి "నిర్ధారించు" అని చెప్పండి.',
    successMessage: 'మీ చెల్లింపు విజయవంతమైంది!',
    failureMessage: 'చెల్లింపు విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    schemeExplanationStyle: 'detailed'
  },

  gu: {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_GU || 'default-gu',
    googleSpeechCode: 'gu-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ',
      'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ',
      'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'
    ],
    dayNames: ['સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર', 'રવિવાર'],
    upiExampleFormat: 'નામ@બેંક (ઉદાહરણ: raj@upi)',
    paymentGuidancePrompt: 'તમે કોને પૈસા મોકલવા માગો છો? UPI સરનામું કહો.',
    verificationPrompt: 'તમારા ચુકવણીની પુષ્ટિ કરવા માટે "પુષ્ટિ" કહો.',
    successMessage: 'તમારી ચુકવણી સફળ થઈ!',
    failureMessage: 'ચુકવણી નિષ્ફળ થઈ. કૃપया ફરી પ્રયાસ કરો.',
    schemeExplanationStyle: 'concise'
  },

  bn: {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_BN || 'default-bn',
    googleSpeechCode: 'bn-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল',
      'মে', 'জুন', 'জুলাই', 'আগস্ট',
      'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ],
    dayNames: ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'],
    upiExampleFormat: 'নাম@ব্যাংক (উদাহরণ: raj@upi)',
    paymentGuidancePrompt: 'আপনি কাকে অর্থ পাঠাতে চান? UPI ঠিকানা বলুন।',
    verificationPrompt: 'আপনার পেমেন্ট নিশ্চিত করতে "নিশ্চিত" বলুন।',
    successMessage: 'আপনার পেমেন্ট সফল হয়েছে!',
    failureMessage: 'পেমেন্ট ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    schemeExplanationStyle: 'narrative'
  },

  kn: {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID_KN || 'default-kn',
    googleSpeechCode: 'kn-IN',
    direction: 'ltr',
    currencyFormat: '₹{value}',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:MM',
    decimalSeparator: '.',
    thousandsSeparator: ',',
    monthNames: [
      'ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್',
      'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್',
      'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'
    ],
    dayNames: ['ಸೋಮವಾರ', 'ಮಂಗಳವಾರ', 'ಬುಧವಾರ', 'ಗುರುವಾರ', 'ಶುಕ್ರವಾರ', 'ಶನಿವಾರ', 'ರವಿವಾರ'],
    upiExampleFormat: 'ಹೆಸರು@ಬ್ಯಾಂಕ್ (ಉದಾಹರಣೆ: raj@upi)',
    paymentGuidancePrompt: 'ನೀವು ಯಾರಿಗೆ ಹಣ ಕಳುಹಿಸಲು ಬಯಸುತ್ತೀರಿ? UPI ವಿಳಾಸ ಹೇಳಿ.',
    verificationPrompt: 'ನಿಮ್ಮ ಪಾವತಿಯನ್ನು ದೃಢೀಕರಿಸಲು "ದೃಢೀಕರಿಸು" ಎಂದು ಹೇಳಿ.',
    successMessage: 'ನಿಮ್ಮ ಪಾವತಿ ಯಶಸ್ವಿ ಆಯಿತು!',
    failureMessage: 'ಪಾವತಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪುನಃ ಪ್ರಯತ್ನಿಸಿ.',
    schemeExplanationStyle: 'detailed'
  }
};

export function getLanguageConfig(languageCode: string): LanguageConfig {
  const config = LANGUAGE_CONFIGS[languageCode];
  if (!config) {
    console.warn(`Language ${languageCode} not found, defaulting to Hindi`);
    return LANGUAGE_CONFIGS.hi;
  }
  return config;
}

export function getAvailableLanguages(): Array<{ code: string; name: string; nativeName: string }> {
  return Object.values(LANGUAGE_CONFIGS).map(config => ({
    code: config.code,
    name: config.name,
    nativeName: config.nativeName
  }));
}

export function formatCurrency(amount: number, languageCode: string): string {
  const config = getLanguageConfig(languageCode);
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return config.currencyFormat.replace('{value}', formatted);
}

export function formatDate(date: Date, languageCode: string): string {
  const config = getLanguageConfig(languageCode);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return config.dateFormat
    .replace('DD', day)
    .replace('MM', month)
    .replace('YYYY', String(year));
}
