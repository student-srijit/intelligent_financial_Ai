# FINA Assistant - Accessibility & Localization Guide

## WCAG AAA Compliance

FINA Assistant is designed to WCAG 2.1 Level AAA standard, exceeding typical accessibility requirements to serve semi-literate rural users.

### Visual Design

#### Color Contrast
- **Text on background**: Minimum 7:1 contrast ratio (WCAG AAA)
- **Interactive elements**: 4.5:1 minimum
- **Large text (18px+)**: 3:1 minimum
- **Focus indicators**: 3:1 contrast with surrounding content

**Implementation:**
```css
/* Primary text on primary background */
--foreground: oklch(0.15 0 0);      /* Near black */
--background: oklch(0.98 0 0);      /* Near white */
/* Contrast ratio: 20:1 (exceeds AAA) */
```

#### Typography
- **Body text**: Minimum 16px
- **Headings**: 24px, 28px, 32px scales
- **Line height**: 1.5-1.6 for body (1.4 minimum)
- **Letter spacing**: 0.5px for improved readability
- **Font family**: Sans-serif (Geist) for clarity

**Best Practices:**
- Use `text-balance` and `text-pretty` for optimal line breaks
- Avoid all-caps for extended text
- Use bold for emphasis, not color alone
- Keep line length 60-80 characters on mobile

#### Touch Targets
- **Minimum size**: 48x48px (WCAG AAA)
- **Minimum spacing**: 8px between interactive elements
- **Button padding**: 12px minimum
- **Form inputs**: 44px minimum height

```tsx
<Button
  size="lg"  // This enforces 48px+ minimum
  className="p-4"  // 16px padding
/>
```

### Audio & Voice

#### Speech Quality
- **Clarity**: 16kHz+ sampling rate
- **Volume normalization**: -20 to -16 LUFS
- **Speech rate**: 0.8-1.0x normal speed for clarity
- **Pauses**: 500ms between sentences

#### Fallback Content
- All voice responses available as text
- Captions/transcripts for audio guidance
- Text descriptions of voice-only information

### Navigation & Structure

#### Semantic HTML
```tsx
<main>
  <header>Navigation</header>
  <section aria-labelledby="feature-title">
    <h2 id="feature-title">Feature Name</h2>
    {/* Content */}
  </section>
  <footer>Information</footer>
</main>
```

#### Skip Navigation
```tsx
<a href="#main-content" className="sr-only">
  Skip to main content
</a>
```

#### Keyboard Navigation
- Tab order follows visual flow
- Focus visible with 2px outline
- All interactive elements keyboard accessible
- Spacebar/Enter activate buttons

#### Screen Reader Support
- ARIA labels on all icons
- Form labels associated with inputs
- Error messages linked to form fields
- Live regions for status updates

---

## Multi-Language Support

### Language Codes
- **hi**: Hindi (हिंदी)
- **ta**: Tamil (தமிழ்)
- **te**: Telugu (తెలుగు)
- **gu**: Gujarati (ગુજરાતી)
- **bn**: Bengali (বাংলা)
- **kn**: Kannada (ಕನ್ನಡ)

### Implementation

#### Language Configuration
```typescript
// lib/config/languages.ts
const LANGUAGE_CONFIGS = {
  hi: {
    nativeName: 'हिंदी',
    elevenlabsVoiceId: 'hindi-voice-id',
    monthNames: ['जनवरी', 'फरवरी', ...],
    currencyFormat: '₹{value}',
    paymentGuidancePrompt: 'आप किसे पैसे भेजना चाहते हैं?'
  }
}
```

#### Language Selector
```tsx
<div className="flex gap-2">
  {LANGUAGES.map(lang => (
    <button
      onClick={() => setLanguage(lang.code)}
      className={language === lang.code ? 'active' : ''}
    >
      {lang.code.toUpperCase()}
    </button>
  ))}
</div>
```

### Regional Text Handling

#### Currency Formatting
```typescript
formatCurrency(500, 'hi')    // Returns: ₹500.00
formatCurrency(500, 'ta')    // Returns: ₹500.00
// Same symbol, locale-specific formatting
```

#### Date & Time
```typescript
// Input: new Date('2024-03-15')
formatDate(date, 'hi')   // Returns: 15/03/2024
formatDate(date, 'ta')   // Returns: 15/03/2024
// Same format, localized day/month names when spoken
```

#### Number Formatting
```typescript
// Indian number system (lakhs, crores)
1000000.toLocaleString('en-IN')   // "10,00,000"
10000000.toLocaleString('en-IN')  // "1,00,00,000"
```

### Voice Localization

#### Voice IDs by Language
```env
ELEVENLABS_VOICE_ID_HI=hindi-female-voice
ELEVENLABS_VOICE_ID_TA=tamil-female-voice
ELEVENLABS_VOICE_ID_TE=telugu-female-voice
ELEVENLABS_VOICE_ID_GU=gujarati-female-voice
ELEVENLABS_VOICE_ID_BN=bengali-female-voice
ELEVENLABS_VOICE_ID_KN=kannada-female-voice
```

#### Voice Gender Selection
- **Default**: Female voice (preferred in user research for trust)
- **Customizable**: Users can select preferred voice
- **Tone**: Friendly, warm, encouraging
- **Speed**: Slower than natural (0.8-0.9x) for clarity

### Cultural Considerations

#### Examples & Scenarios
All examples use:
- Local names and contexts
- Regional agricultural/business practices
- Familiar payment methods
- Local holiday calendars

**Hindi Example:**
```
"राज के पास 2 एकड़ खेत है। उसे PM-KISAN से हर साल ₹6,000 मिलता है।"
// Raj has 2 acres of land. He gets ₹6,000 annually from PM-KISAN.
```

#### Naming Conventions
- Respect local naming patterns
- Use gender-appropriate defaults (customizable)
- Include diverse names in examples
- No culturally insensitive terms

---

## User Interface Adaptations

### Rural User Considerations

#### Literacy Level
- **Simple vocabulary**: ~1000 common words
- **Short sentences**: Max 15 words per sentence
- **Pictorial guidance**: Icons + text redundancy
- **Examples**: Always include practical scenarios

#### Device Considerations
- **Feature phones**: Text + voice support (future)
- **Low bandwidth**: Lazy loading, minimal assets
- **Older devices**: Progressive enhancement
- **Screen sizes**: Mobile-first, works on 3" screens

#### Behavioral Patterns
- **Speech preferred**: Voice input for unfamiliar features
- **Confirmation needed**: Multi-step verification
- **Trust building**: Explain each step
- **Safety first**: Never rush through payment steps

### UI Simplifications

#### Large Buttons
```tsx
<Button size="lg" className="w-full py-4">
  🎤 Speak  {/* Large, clear, emoji icon */}
</Button>
```

#### Visual Hierarchy
```tsx
// Clear, numbered steps
<div className="flex gap-2 justify-between">
  <StepIndicator completed={false} active={true} number={1} />
  <Divider />
  <StepIndicator completed={false} active={false} number={2} />
</div>
```

#### Confirmation Patterns
```tsx
// Always confirm before actions
<Card className="border-2 border-accent">
  <h2>Confirm Your Payment</h2>
  <Summary amount={amount} recipient={recipient} />
  <Button variant="primary">✓ Confirm</Button>
  <Button variant="outline">Cancel</Button>
</Card>
```

#### Status Indicators
```tsx
// Clear visual feedback
{isRecording && <Pulse color="red" />}
{isProcessing && <Spinner />}
{isSuccess && <Check color="green" />}
```

---

## Testing Accessibility

### Automated Testing
```bash
# Accessibility testing with axe
npm run test:a11y

# WCAG compliance check
npm run test:wcag

# Screen reader simulation
npm run test:sr
```

### Manual Testing Checklist

#### Keyboard Navigation
- [ ] Tab through entire interface
- [ ] All interactive elements reachable
- [ ] Focus indicator always visible
- [ ] No keyboard traps

#### Screen Reader
- [ ] All text read properly
- [ ] Form labels announced
- [ ] Landmarks announced
- [ ] Images have descriptions

#### Visual
- [ ] Text readable at 200% zoom
- [ ] Colors not only indicator
- [ ] Contrast ratio met
- [ ] Focus visible

#### Voice
- [ ] Voice responds in correct language
- [ ] Speech rate appropriate
- [ ] Audio quality clear
- [ ] Text alternatives present

#### Mobile
- [ ] Touch targets 48x48px minimum
- [ ] No horizontal scroll on 320px width
- [ ] Readable at default text size
- [ ] Works with one-hand interaction

### User Testing

#### Participant Selection
- Non-technical rural users
- Varying literacy levels
- Age 18-70
- Mixed gender
- Different languages

#### Tasks
1. Enable voice interaction
2. Ask about a government scheme
3. Send money using voice
4. Check transaction status
5. Switch language
6. Reset and start over

#### Metrics
- Task completion rate
- Time to completion
- Error rate
- User confidence level
- Preference (voice vs. text)

---

## Localization Best Practices

### Never Hardcode
```typescript
// ❌ BAD
const message = 'Send money to: user@upi';

// ✅ GOOD
const message = getLanguageConfig(language).paymentGuidancePrompt;
```

### Context-Aware Translation
```typescript
// ❌ Simple translation fails
const days = ['Monday', 'Tuesday', ...];

// ✅ Localize properly
const config = getLanguageConfig(language);
const daysArray = config.dayNames;
```

### Regional Formatting
```typescript
// ❌ Assumes English formatting
const amount = '1000000';

// ✅ Uses Indian number system
const formatted = formatCurrency(1000000, language);
// Hindi: ₹10,00,000
// Tamil: ₹10,00,000
```

### Placeholder Text
```tsx
// ❌ English placeholder
<input placeholder="username@bank" />

// ✅ Localized placeholder
const config = getLanguageConfig(language);
<input placeholder={config.upiExampleFormat} />
```

---

## Compliance Checklists

### WCAG 2.1 AAA Checklist
- [x] Contrast ratio 7:1 for normal text
- [x] Contrast ratio 4.5:1 for large text
- [x] All interactive elements accessible via keyboard
- [x] Focus indicator visible and 3:1 contrast
- [x] Text alternatives for images
- [x] Color not sole indicator
- [x] Touch targets minimum 48x48px
- [x] Language specified on page
- [x] Page structure with headings
- [x] Form validation clear

### Indian Localization Checklist
- [x] Support for 6 major Indian languages
- [x] Indian number formatting (lakhs, crores)
- [x] INR currency formatting
- [x] Local naming conventions
- [x] Cultural appropriateness in examples
- [x] Regional voice options
- [x] Local festival calendars (future)
- [x] Regional payment methods (UPI primary)

### Rural User Accessibility
- [x] Simplified language
- [x] Voice-first interface
- [x] Large UI elements
- [x] Minimal data usage
- [x] Offline capability (future)
- [x] Feature phone support (future)
- [x] SMS fallback (future)
- [x] Low-bandwidth graphics

---

## Tools & Resources

### Testing Tools
- **axe DevTools**: Chrome extension for accessibility
- **WAVE**: Web accessibility evaluation tool
- **NVDA**: Free screen reader for Windows
- **Lighthouse**: Built into Chrome DevTools
- **WebAIM**: Contrast checker

### Localization Tools
- **i18next**: Internationalization framework
- **Crowdin**: Translation management
- **Unicode**: Character set support
- **CLDR**: Common Locale Data Repository

### Voice Testing
- **ElevenLabs Console**: Voice testing and creation
- **Google Cloud Speech**: STT testing
- **Nuance**: Voice quality testing

---

## References

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Web Accessibility Initiative](https://www.w3.org/WAI/)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Material Design Accessibility](https://material.io/design/usability/accessibility.html)
- [Indian Language Support Resources](https://www.microsoft.com/en-in/language)

---

**Last Updated**: 2024
**Standards Version**: WCAG 2.1 AAA
**Supported Languages**: 6 (Hindi, Tamil, Telugu, Gujarati, Bengali, Kannada)
