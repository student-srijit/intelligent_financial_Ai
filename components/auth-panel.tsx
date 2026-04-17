'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface SessionUser {
  id: string
  name: string
  email: string
  preferredLanguage: string
}

interface AuthPanelProps {
  language: string
  onAuthenticated: (user: SessionUser) => void
}

const AUTH_COPY: Record<string, {
  signup: string
  signin: string
  signupTitle: string
  signinTitle: string
  subtitleSignup: string
  subtitleSignin: string
  fullName: string
  email: string
  sendSignupOtp: string
  sendSigninOtp: string
  otpSent: string
  otpCode: string
  sendingOtp: string
  verifyingOtp: string
  verify: string
  changeEmail: string
}> = {
  hi: {
    signup: 'साइन अप',
    signin: 'साइन इन',
    signupTitle: 'अपना VYNX खाता बनाएं',
    signinTitle: 'वापसी पर स्वागत है',
    subtitleSignup: 'ईमेल OTP के साथ सुरक्षित ऑनबोर्डिंग।',
    subtitleSignin: 'OTP से जल्दी लॉगिन करें और आगे बढ़ें।',
    fullName: 'पूरा नाम',
    email: 'ईमेल पता',
    sendSignupOtp: 'OTP से खाता बनाएं',
    sendSigninOtp: 'लॉगिन OTP भेजें',
    otpSent: 'OTP भेज दिया गया है:',
    otpCode: 'OTP कोड',
    sendingOtp: 'OTP भेजा जा रहा है...',
    verifyingOtp: 'सत्यापित किया जा रहा है...',
    verify: 'सत्यापित करें और जारी रखें',
    changeEmail: 'ईमेल बदलें और दोबारा भेजें',
  },
  ta: {
    signup: 'பதிவு',
    signin: 'உள்நுழை',
    signupTitle: 'உங்கள் VYNX கணக்கை உருவாக்குங்கள்',
    signinTitle: 'மீண்டும் வருக',
    subtitleSignup: 'மின்னஞ்சல் OTP மூலம் பாதுகாப்பான பதிவு.',
    subtitleSignin: 'OTP மூலம் விரைவாக உள்நுழையுங்கள்.',
    fullName: 'முழு பெயர்',
    email: 'மின்னஞ்சல் முகவரி',
    sendSignupOtp: 'OTP மூலம் கணக்கு உருவாக்கு',
    sendSigninOtp: 'லாகின் OTP அனுப்பு',
    otpSent: 'OTP அனுப்பப்பட்டது:',
    otpCode: 'OTP குறியீடு',
    sendingOtp: 'OTP அனுப்புகிறது...',
    verifyingOtp: 'சரிபார்க்கப்படுகிறது...',
    verify: 'சரிபார்த்து தொடரவும்',
    changeEmail: 'மின்னஞ்சல் மாற்றி மீண்டும் அனுப்பு',
  },
  te: {
    signup: 'సైన్ అప్',
    signin: 'సైన్ ఇన్',
    signupTitle: 'మీ VYNX ఖాతాను సృష్టించండి',
    signinTitle: 'మళ్లీ స్వాగతం',
    subtitleSignup: 'ఈమెయిల్ OTP తో సురక్షిత నమోదు.',
    subtitleSignin: 'OTP తో వేగంగా లాగిన్ అవ్వండి.',
    fullName: 'పూర్తి పేరు',
    email: 'ఈమెయిల్ చిరునామా',
    sendSignupOtp: 'OTP తో ఖాతా సృష్టించండి',
    sendSigninOtp: 'లాగిన్ OTP పంపండి',
    otpSent: 'OTP పంపబడింది:',
    otpCode: 'OTP కోడ్',
    sendingOtp: 'OTP పంపుతోంది...',
    verifyingOtp: 'ధృవీకరిస్తోంది...',
    verify: 'ధృవీకరించి కొనసాగండి',
    changeEmail: 'ఈమెయిల్ మార్చి మళ్లీ పంపండి',
  },
  gu: {
    signup: 'સાઇન અપ',
    signin: 'સાઇન ઇન',
    signupTitle: 'તમારું VYNX એકાઉન્ટ બનાવો',
    signinTitle: 'ફરીથી સ્વાગત છે',
    subtitleSignup: 'ઇમેઇલ OTP સાથે સુરક્ષિત નોંધણી.',
    subtitleSignin: 'OTP થી ઝડપી લોગિન કરો.',
    fullName: 'પૂરૂં નામ',
    email: 'ઇમેઇલ સરનામું',
    sendSignupOtp: 'OTP થી એકાઉન્ટ બનાવો',
    sendSigninOtp: 'લોગિન OTP મોકલો',
    otpSent: 'OTP મોકલવામાં આવ્યો:',
    otpCode: 'OTP કોડ',
    sendingOtp: 'OTP મોકલાઈ રહ્યો છે...',
    verifyingOtp: 'ચકાસાઈ રહ્યું છે...',
    verify: 'ચકાસો અને આગળ વધો',
    changeEmail: 'ઇમેઇલ બદલો અને ફરી મોકલો',
  },
  bn: {
    signup: 'সাইন আপ',
    signin: 'সাইন ইন',
    signupTitle: 'আপনার VYNX অ্যাকাউন্ট তৈরি করুন',
    signinTitle: 'আবার স্বাগতম',
    subtitleSignup: 'ইমেইল OTP দিয়ে নিরাপদ রেজিস্ট্রেশন।',
    subtitleSignin: 'OTP দিয়ে দ্রুত লগইন করুন।',
    fullName: 'পূর্ণ নাম',
    email: 'ইমেইল ঠিকানা',
    sendSignupOtp: 'OTP দিয়ে অ্যাকাউন্ট তৈরি করুন',
    sendSigninOtp: 'লগইন OTP পাঠান',
    otpSent: 'OTP পাঠানো হয়েছে:',
    otpCode: 'OTP কোড',
    sendingOtp: 'OTP পাঠানো হচ্ছে...',
    verifyingOtp: 'যাচাই করা হচ্ছে...',
    verify: 'যাচাই করে এগিয়ে যান',
    changeEmail: 'ইমেইল বদলে আবার পাঠান',
  },
  kn: {
    signup: 'ಸೈನ್ ಅಪ್',
    signin: 'ಸೈನ್ ಇನ್',
    signupTitle: 'ನಿಮ್ಮ VYNX ಖಾತೆ ರಚಿಸಿ',
    signinTitle: 'ಮತ್ತೆ ಸ್ವಾಗತ',
    subtitleSignup: 'ಇಮೇಲ್ OTP ಮೂಲಕ ಸುರಕ್ಷಿತ ನೋಂದಣಿ.',
    subtitleSignin: 'OTP ಮೂಲಕ ವೇಗವಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ.',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    email: 'ಇಮೇಲ್ ವಿಳಾಸ',
    sendSignupOtp: 'OTP ಮೂಲಕ ಖಾತೆ ರಚಿಸಿ',
    sendSigninOtp: 'ಲಾಗಿನ್ OTP ಕಳುಹಿಸಿ',
    otpSent: 'OTP ಕಳುಹಿಸಲಾಗಿದೆ:',
    otpCode: 'OTP ಕೋಡ್',
    sendingOtp: 'OTP ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...',
    verifyingOtp: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    verify: 'ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಯಿರಿ',
    changeEmail: 'ಇಮೇಲ್ ಬದಲಿಸಿ ಮತ್ತೆ ಕಳುಹಿಸಿ',
  },
}

export default function AuthPanel({ language, onAuthenticated }: AuthPanelProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'request' | 'verify'>('request')
  const [maskedEmail, setMaskedEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const ui = AUTH_COPY[language] || AUTH_COPY.hi

  const requestOtp = async () => {
    try {
      setIsLoading(true)
      setError('')

      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: mode === 'signup' ? name : undefined,
          email,
          preferredLanguage: language,
          mode,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }

      setMaskedEmail(data.email || email)
      setStep('verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP')
    } finally {
      setIsLoading(false)
    }
  }

  const verifyOtp = async () => {
    try {
      setIsLoading(true)
      setError('')

      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: mode === 'signup' ? name : undefined,
          email,
          otp,
          preferredLanguage: language,
          mode,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'OTP verification failed')
      }

      onAuthenticated(data.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-[url('/auth-pattern.svg')] bg-cover bg-center p-4 md:p-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-200/55 via-cyan-100/25 to-amber-100/45" />

      <div className="relative mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <Card className="relative hidden overflow-hidden border-0 bg-gradient-to-br from-emerald-900 to-emerald-700 text-white shadow-2xl md:block">
          <img
            src="/auth-illustration.svg"
            alt="Digital payments illustration"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-950/60 via-transparent to-teal-900/25" />

          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="mb-4 inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
              Trusted Digital Payments
            </div>
            <h3 className="text-3xl font-extrabold leading-tight">
              Bank-like experience,
              <br />
              built for everyone.
            </h3>
            <p className="mt-3 max-w-md text-sm text-emerald-50/90">
              Create your account in minutes, verify with OTP, and use voice-guided payments safely in your language.
            </p>
          </div>
        </Card>

        <Card className="border border-emerald-700/20 bg-white/90 p-6 shadow-2xl backdrop-blur-sm md:p-8">
          <div className="mb-5 flex w-full rounded-xl bg-emerald-100 p-1.5">
            <button
              type="button"
              className={`w-1/2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-emerald-700 text-white shadow'
                  : 'text-emerald-900 hover:bg-emerald-200'
              }`}
              onClick={() => {
                setMode('signup')
                setStep('request')
                setOtp('')
                setError('')
              }}
            >
              {ui.signup}
            </button>
            <button
              type="button"
              className={`w-1/2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                mode === 'signin'
                  ? 'bg-emerald-700 text-white shadow'
                  : 'text-emerald-900 hover:bg-emerald-200'
              }`}
              onClick={() => {
                setMode('signin')
                setStep('request')
                setOtp('')
                setError('')
              }}
            >
              {ui.signin}
            </button>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950">
            {mode === 'signup' ? ui.signupTitle : ui.signinTitle}
          </h2>
          <p className="mt-2 mb-6 text-sm text-emerald-900/75">
            {mode === 'signup'
              ? ui.subtitleSignup
              : ui.subtitleSignin}
          </p>

          {step === 'request' ? (
            <div className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-emerald-950">{ui.fullName}</label>
                  <input
                    className="w-full rounded-xl border border-emerald-300/70 bg-emerald-50/40 px-4 py-3 text-base outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-300/60"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anubhab Das"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-emerald-950">{ui.email}</label>
                <input
                  className="w-full rounded-xl border border-emerald-300/70 bg-emerald-50/40 px-4 py-3 text-base outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-300/60"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  type="email"
                />
              </div>

              <Button
                size="lg"
                className="h-12 w-full rounded-xl bg-emerald-700 text-white hover:bg-emerald-800"
                onClick={requestOtp}
                disabled={isLoading || !email || (mode === 'signup' && !name)}
              >
                {isLoading ? ui.sendingOtp : mode === 'signup' ? ui.sendSignupOtp : ui.sendSigninOtp}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
                {ui.otpSent} {maskedEmail || email}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-emerald-950">{ui.otpCode}</label>
                <input
                  className="w-full rounded-xl border border-emerald-300/70 bg-emerald-50/40 px-4 py-3 text-center text-base tracking-[0.35em] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-300/60"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  inputMode="numeric"
                />
              </div>

              <Button
                size="lg"
                className="h-12 w-full rounded-xl bg-emerald-700 text-white hover:bg-emerald-800"
                onClick={verifyOtp}
                disabled={isLoading || otp.length < 6}
              >
                {isLoading ? ui.verifyingOtp : ui.verify}
              </Button>

              <Button
                variant="ghost"
                className="w-full rounded-xl text-emerald-900 hover:bg-emerald-100"
                onClick={() => {
                  setStep('request')
                  setOtp('')
                  setError('')
                }}
              >
                {ui.changeEmail}
              </Button>
            </div>
          )}

          {error && (
            <Card className="mt-4 border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">{error}</p>
            </Card>
          )}
        </Card>
      </div>
    </section>
  )
}
