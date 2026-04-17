'use client'

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

type SupportedLanguage = 'hi' | 'ta' | 'te' | 'gu' | 'bn' | 'kn'
type TextSize = 'small' | 'medium' | 'large'

interface ProfileSettingsProps {
  language: SupportedLanguage
  onBack: () => void
  onProfileUpdated: (payload: { name: string; preferredLanguage: SupportedLanguage }) => void
}

interface ProfileData {
  id: string
  name: string
  email: string
  phone: string
  preferredLanguage: SupportedLanguage
  emailVerified: boolean
  accountStatus: 'active' | 'suspended'
  profileCompletion: number
  kycVerified: boolean
  lastActive: string
  preferences: {
    voiceEnabled: boolean
    autoplayAudio: boolean
    highContrast: boolean
    textSize: TextSize
  }
}

const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
]

const COPY: Record<SupportedLanguage, {
  title: string
  subtitle: string
  back: string
  account: string
  accountHint: string
  fullName: string
  email: string
  phone: string
  language: string
  settings: string
  settingsHint: string
  voiceEnabled: string
  autoplayAudio: string
  highContrast: string
  textSize: string
  security: string
  save: string
  saving: string
  saved: string
  profileCompletion: string
}> = {
  hi: {
    title: 'प्रोफाइल और सेटिंग्स',
    subtitle: 'अपने खाते, भाषा और अनुभव को अपने अनुसार सेट करें।',
    back: 'होम पर वापस',
    account: 'खाता जानकारी',
    accountHint: 'यह जानकारी आपके व्यक्तिगत अनुभव के लिए उपयोग होती है।',
    fullName: 'पूरा नाम',
    email: 'ईमेल',
    phone: 'फोन नंबर',
    language: 'पसंदीदा भाषा',
    settings: 'अनुभव सेटिंग्स',
    settingsHint: 'वॉइस, ऑडियो और पढ़ने की सेटिंग्स बदलें।',
    voiceEnabled: 'वॉइस गाइडेंस चालू',
    autoplayAudio: 'ऑटो-प्ले ऑडियो',
    highContrast: 'हाई कॉन्ट्रास्ट मोड',
    textSize: 'टेक्स्ट आकार',
    security: 'सुरक्षा स्थिति',
    save: 'सेटिंग्स सेव करें',
    saving: 'सेव हो रहा है...',
    saved: 'सेटिंग्स सफलतापूर्वक सेव हो गईं।',
    profileCompletion: 'प्रोफाइल पूर्णता',
  },
  ta: {
    title: 'ப்ரொஃபைல் மற்றும் அமைப்புகள்',
    subtitle: 'உங்கள் கணக்கு, மொழி மற்றும் அனுபவத்தை தனிப்பயனாக்குங்கள்.',
    back: 'முகப்புக்கு திரும்பு',
    account: 'கணக்கு தகவல்',
    accountHint: 'இந்த தகவல் உங்களுக்கு தனிப்பயன் அனுபவம் வழங்க உதவும்.',
    fullName: 'முழு பெயர்',
    email: 'மின்னஞ்சல்',
    phone: 'தொலைபேசி எண்',
    language: 'விருப்ப மொழி',
    settings: 'அனுபவ அமைப்புகள்',
    settingsHint: 'குரல், ஆடியோ மற்றும் வாசிப்பு அமைப்புகளை மாற்றுங்கள்.',
    voiceEnabled: 'குரல் வழிகாட்டல் செயல்படுத்தப்பட்டது',
    autoplayAudio: 'ஆடியோ தானாக இயக்கம்',
    highContrast: 'உயர் கான்ட்ராஸ்ட்',
    textSize: 'எழுத்து அளவு',
    security: 'பாதுகாப்பு நிலை',
    save: 'அமைப்புகளை சேமிக்கவும்',
    saving: 'சேமிக்கப்படுகிறது...',
    saved: 'அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டது.',
    profileCompletion: 'ப்ரொஃபைல் நிறைவு',
  },
  te: {
    title: 'ప్రొఫైల్ మరియు సెట్టింగ్స్',
    subtitle: 'మీ ఖాతా, భాష మరియు అనుభవాన్ని మీకు తగ్గట్టు మార్చుకోండి.',
    back: 'హోమ్‌కు తిరుగు',
    account: 'ఖాతా వివరాలు',
    accountHint: 'ఈ సమాచారం మీ వ్యక్తిగత అనుభవానికి ఉపయోగపడుతుంది.',
    fullName: 'పూర్తి పేరు',
    email: 'ఈమెయిల్',
    phone: 'ఫోన్ నంబర్',
    language: 'ప్రాధాన్య భాష',
    settings: 'అనుభవ సెట్టింగ్స్',
    settingsHint: 'వాయిస్, ఆడియో మరియు చదవు సెట్టింగ్స్ మార్చుకోండి.',
    voiceEnabled: 'వాయిస్ గైడెన్స్ ఆన్',
    autoplayAudio: 'ఆటోప్లే ఆడియో',
    highContrast: 'హై కాంట్రాస్ట్ మోడ్',
    textSize: 'టెక్స్ట్ సైజ్',
    security: 'భద్రతా స్థితి',
    save: 'సెట్టింగ్స్ సేవ్ చేయండి',
    saving: 'సేవ్ అవుతోంది...',
    saved: 'సెట్టింగ్స్ విజయవంతంగా సేవ్ అయ్యాయి.',
    profileCompletion: 'ప్రొఫైల్ పూర్తితనం',
  },
  gu: {
    title: 'પ્રોફાઇલ અને સેટિંગ્સ',
    subtitle: 'તમારું એકાઉન્ટ, ભાષા અને અનુભવ કસ્ટમાઇઝ કરો.',
    back: 'હોમ પર પાછા',
    account: 'એકાઉન્ટ માહિતી',
    accountHint: 'આ માહિતી તમારા વ્યક્તિગત અનુભવ માટે ઉપયોગી છે.',
    fullName: 'પૂરું નામ',
    email: 'ઇમેઇલ',
    phone: 'ફોન નંબર',
    language: 'પસંદગીની ભાષા',
    settings: 'અનુભવ સેટિંગ્સ',
    settingsHint: 'વોઇસ, ઓડિયો અને વાંચન સેટિંગ્સ બદલો.',
    voiceEnabled: 'વોઇસ માર્ગદર્શન ચાલુ',
    autoplayAudio: 'ઓટોપ્લે ઓડિયો',
    highContrast: 'હાઈ કોન્ટ્રાસ્ટ મોડ',
    textSize: 'ટેક્સ્ટ સાઇઝ',
    security: 'સુરક્ષા સ્થિતિ',
    save: 'સેટિંગ્સ સેવ કરો',
    saving: 'સેવ થઈ રહ્યું છે...',
    saved: 'સેટિંગ્સ સફળતાપૂર્વક સેવ થઈ.',
    profileCompletion: 'પ્રોફાઇલ પૂર્ણતા',
  },
  bn: {
    title: 'প্রোফাইল ও সেটিংস',
    subtitle: 'আপনার অ্যাকাউন্ট, ভাষা ও অভিজ্ঞতা নিজের মতো সাজান।',
    back: 'হোমে ফিরুন',
    account: 'অ্যাকাউন্ট তথ্য',
    accountHint: 'এই তথ্য আপনার ব্যক্তিগত অভিজ্ঞতা উন্নত করে।',
    fullName: 'পূর্ণ নাম',
    email: 'ইমেইল',
    phone: 'ফোন নম্বর',
    language: 'পছন্দের ভাষা',
    settings: 'অভিজ্ঞতা সেটিংস',
    settingsHint: 'ভয়েস, অডিও ও পড়ার সেটিংস পরিবর্তন করুন।',
    voiceEnabled: 'ভয়েস গাইডেন্স চালু',
    autoplayAudio: 'অটোপ্লে অডিও',
    highContrast: 'হাই কনট্রাস্ট মোড',
    textSize: 'টেক্সট সাইজ',
    security: 'সিকিউরিটি স্ট্যাটাস',
    save: 'সেটিংস সেভ করুন',
    saving: 'সেভ হচ্ছে...',
    saved: 'সেটিংস সফলভাবে সেভ হয়েছে।',
    profileCompletion: 'প্রোফাইল সম্পূর্ণতা',
  },
  kn: {
    title: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
    subtitle: 'ನಿಮ್ಮ ಖಾತೆ, ಭಾಷೆ ಮತ್ತು ಅನುಭವವನ್ನು ನಿಮ್ಮಂತೆ ಹೊಂದಿಸಿ.',
    back: 'ಹೋಮ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    account: 'ಖಾತೆ ಮಾಹಿತಿ',
    accountHint: 'ಈ ಮಾಹಿತಿ ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಅನುಭವಕ್ಕೆ ಉಪಯುಕ್ತ.',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    email: 'ಇಮೇಲ್',
    phone: 'ಫೋನ್ ಸಂಖ್ಯೆ',
    language: 'ಆದ್ಯತೆ ಭಾಷೆ',
    settings: 'ಅನುಭವ ಸೆಟ್ಟಿಂಗ್ಸ್',
    settingsHint: 'ವಾಯ್ಸ್, ಆಡಿಯೋ ಮತ್ತು ಓದು ಸೆಟ್ಟಿಂಗ್ಸ್ ಬದಲಿಸಿ.',
    voiceEnabled: 'ವಾಯ್ಸ್ ಮಾರ್ಗದರ್ಶನ ಆನ್',
    autoplayAudio: 'ಆಡಿಯೋ ಆಟೋಪ್ಲೇ',
    highContrast: 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಮೋಡ್',
    textSize: 'ಪಠ್ಯ ಗಾತ್ರ',
    security: 'ಭದ್ರತಾ ಸ್ಥಿತಿ',
    save: 'ಸೆಟ್ಟಿಂಗ್ಸ್ ಉಳಿಸಿ',
    saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
    saved: 'ಸೆಟ್ಟಿಂಗ್ಸ್ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
    profileCompletion: 'ಪ್ರೊಫೈಲ್ ಪೂರ್ಣತೆ',
  },
}

export default function ProfileSettings({
  language,
  onBack,
  onProfileUpdated,
}: ProfileSettingsProps) {
  const copy = COPY[language] || COPY.hi

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [profile, setProfile] = useState<ProfileData | null>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('hi')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [autoplayAudio, setAutoplayAudio] = useState(true)
  const [highContrast, setHighContrast] = useState(false)
  const [textSize, setTextSize] = useState<TextSize>('medium')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/profile', { cache: 'no-store' })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load profile')
        }

        const p = data.profile as ProfileData
        setProfile(p)
        setName(p.name)
        setPhone(p.phone || '')
        setPreferredLanguage(p.preferredLanguage)
        setVoiceEnabled(p.preferences.voiceEnabled)
        setAutoplayAudio(p.preferences.autoplayAudio)
        setHighContrast(p.preferences.highContrast)
        setTextSize(p.preferences.textSize)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const initials = useMemo(() => {
    const trimmed = name.trim()
    if (!trimmed) {
      return 'U'
    }

    const parts = trimmed.split(/\s+/)
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }, [name])

  const saveProfile = async () => {
    try {
      setSaving(true)
      setError(null)
      setSuccessMessage('')

      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          preferredLanguage,
          preferences: {
            voiceEnabled,
            autoplayAudio,
            highContrast,
            textSize,
          },
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save profile')
      }

      const p = data.profile as ProfileData
      setProfile(p)
      setSuccessMessage(copy.saved)
      onProfileUpdated({ name: p.name, preferredLanguage: p.preferredLanguage })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          ← {copy.back}
        </Button>
      </div>

      <Card className="border-0 overflow-hidden shadow-2xl bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-700 text-white">
        <div className="p-6 md:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-wider text-emerald-100">VYNX</p>
            <h1 className="text-3xl md:text-4xl font-extrabold mt-2">{copy.title}</h1>
            <p className="mt-2 text-emerald-100/95">{copy.subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-lg">{name || 'User'}</p>
              <p className="text-sm text-emerald-100/90">{profile?.email || '-'}</p>
            </div>
          </div>
        </div>
      </Card>

      {loading && (
        <Card className="p-6">
          <p className="text-muted-foreground">Loading profile...</p>
        </Card>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 p-6 border border-emerald-200/70 shadow-lg">
            <h2 className="text-xl font-bold mb-1">{copy.account}</h2>
            <p className="text-sm text-muted-foreground mb-5">{copy.accountHint}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">{copy.fullName}</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-input bg-input px-4 py-3 text-base outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">{copy.email}</label>
                <input
                  value={profile?.email || ''}
                  disabled
                  className="w-full rounded-xl border border-input bg-muted px-4 py-3 text-base text-muted-foreground"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">{copy.phone}</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91XXXXXXXXXX"
                  className="w-full rounded-xl border border-input bg-input px-4 py-3 text-base outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">{copy.language}</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
                  className="w-full rounded-xl border border-input bg-input px-4 py-3 text-base outline-none focus:ring-2 focus:ring-primary"
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          <Card className="p-6 border border-emerald-200/70 shadow-lg">
            <h2 className="text-xl font-bold mb-4">{copy.security}</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                <span>Account</span>
                <span className="font-semibold text-emerald-700">{profile?.accountStatus || 'active'}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                <span>Email</span>
                <span className="font-semibold text-emerald-700">{profile?.emailVerified ? 'Verified' : 'Unverified'}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                <span>KYC</span>
                <span className="font-semibold text-emerald-700">{profile?.kycVerified ? 'Verified' : 'Pending'}</span>
              </div>
              <div className="rounded-lg border border-emerald-200 p-3 mt-4">
                <p className="text-xs text-muted-foreground mb-1">{copy.profileCompletion}</p>
                <p className="text-2xl font-bold text-emerald-700">{profile?.profileCompletion || 0}%</p>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-3 p-6 border border-emerald-200/70 shadow-lg">
            <h2 className="text-xl font-bold mb-1">{copy.settings}</h2>
            <p className="text-sm text-muted-foreground mb-5">{copy.settingsHint}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="rounded-xl border border-input p-4 flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={voiceEnabled} onChange={(e) => setVoiceEnabled(e.target.checked)} className="mt-1" />
                <span className="text-sm font-medium">{copy.voiceEnabled}</span>
              </label>

              <label className="rounded-xl border border-input p-4 flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={autoplayAudio} onChange={(e) => setAutoplayAudio(e.target.checked)} className="mt-1" />
                <span className="text-sm font-medium">{copy.autoplayAudio}</span>
              </label>

              <label className="rounded-xl border border-input p-4 flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} className="mt-1" />
                <span className="text-sm font-medium">{copy.highContrast}</span>
              </label>

              <div className="rounded-xl border border-input p-4">
                <p className="text-sm font-medium mb-2">{copy.textSize}</p>
                <select
                  value={textSize}
                  onChange={(e) => setTextSize(e.target.value as TextSize)}
                  className="w-full rounded-lg border border-input bg-input px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
            </div>
          </Card>
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
      {successMessage && <p className="text-sm text-emerald-700">{successMessage}</p>}

      <div className="flex justify-end">
        <Button onClick={saveProfile} disabled={saving || loading} size="lg" className="min-w-56">
          {saving ? copy.saving : copy.save}
        </Button>
      </div>
    </div>
  )
}
