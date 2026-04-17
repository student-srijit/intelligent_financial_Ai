# VYNX - Financial Inclusion for Rural India

A voice-powered, multi-language AI assistant designed for rural and semi-literate Indian users to safely make UPI payments, learn about government DBT schemes, and build financial literacy.

## Features

### 1. Voice-Based Transactions
- **Real-time speech-to-text** in 6 Indian languages (Hindi, Tamil, Telugu, Gujarati, Bengali, Kannada)
- **Voice confirmation** for payment verification
- **Text-to-speech responses** in user's preferred language
- Natural language understanding powered by Groq AI
- Multi-step verification flow with voice guidance

### 2. Government Schemes Education
- **DBT (Direct Benefit Transfer)** scheme information
- **PM-KISAN** details and eligibility
- **AEPS** and other banking services
- **MUDRA loans** and small business support
- Practical examples and real-world scenarios
- Eligibility checkers and application guides
- All content in regional languages

### 3. Secure UPI Payments
- Guided UPI payment process for first-time users
- Voice + text input options
- Multi-layer verification:
  - UPI address confirmation
  - Amount verification
  - Voice verification
  - OTP/code validation
- Real-time fraud detection
- Transaction history and receipts

### 4. Accessibility First
- **WCAG AAA compliance**
- Large fonts (16px+) and high contrast
- Large touch targets (48px+) for rural device holders
- Voice + visual redundancy
- Simplified UI for semi-literate users
- Support for feature phones transition

## Architecture

```
VYNX
├── Frontend (Next.js 16)
│   ├── Voice Recording & Playback
│   ├── Conversational UI
│   ├── Transaction Flows
│   └── Educational Content
├── Backend (Node.js API Routes)
│   ├── Voice Processing (ElevenLabs)
│   ├── AI Guidance (Groq)
│   ├── Transaction Management
│   ├── UPI Gateway Abstraction
│   └── Educational Content
├── Database (MongoDB)
│   ├── Users & Sessions
│   ├── Transactions & Audit Logs
│   ├── Voice Sessions
│   └── Educational Content
├── External Services
│   ├── ElevenLabs (Speech-to-Text & Text-to-Speech)
│   ├── Groq (LLM for Natural Language)
│   ├── Stripe (Payment Processing)
│   └── UPI Gateway (Pluggable)
```

## Setup Instructions

### Prerequisites
- Node.js 18+ and pnpm
- MongoDB Atlas account (free tier available)
- Groq API key
- ElevenLabs API key
- Stripe API keys (optional for production)

### 1. Environment Setup

```bash
# Clone and setup
git clone <repository>
cd fina-assistant
pnpm install

# Create .env.local from template
cp .env.example .env.local
```

### 2. Configure Environment Variables

Edit `.env.local`:

```env
# MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/fina-db

# Groq AI (get from https://console.groq.com)
GROQ_API_KEY=your_groq_key

# ElevenLabs (get from https://elevenlabs.io)
ELEVENLABS_API_KEY=your_elevenlabs_key
ELEVENLABS_VOICE_ID_HI=hindi_voice_id
ELEVENLABS_VOICE_ID_TA=tamil_voice_id
# ... other languages

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...

# Feature Flags
ENABLE_VOICE_TRANSACTIONS=true
ENABLE_DBT_EDUCATION=true
```

### 3. Database Setup

```bash
# Seed DBT content in multiple languages
pnpm exec ts-node scripts/seed-dbt-content.ts

# This populates PM-KISAN, AEPS, MUDRA information in:
# - Hindi, Tamil, Telugu, Gujarati, Bengali, Kannada
```

### 4. Start Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage Guide

### For Users

#### Voice Assistant
1. Click "🎤 Speak" to start recording
2. Ask in your preferred language:
   - "Help me send money to user@upi"
   - "Tell me about PM-KISAN"
   - "How do I use UPI?"
3. AI responds with voice + text guidance

#### Making a Payment
1. Go to "Make a Payment" section
2. Choose voice or text input
3. Say/type: "Send 500 rupees to recipient@bank"
4. Confirm the details
5. Complete voice verification
6. Transaction complete with reference number

#### Learning About Schemes
1. Go to "Government Schemes"
2. Select your language
3. Browse available schemes:
   - What is the scheme?
   - Who is eligible?
   - What are the benefits?
   - How to apply?
4. Real-world examples included

### For Developers

#### Adding New UPI Gateway Provider

The UPI gateway is abstracted and pluggable:

```typescript
// lib/services/upi-gateway.ts

class UPIGateway {
  async initiatePayment(details) {
    // Switch based on environment variable
    if (process.env.UPI_GATEWAY_PROVIDER === 'bhim') {
      return this.initiateBHIMPayment(details);
    } else if (process.env.UPI_GATEWAY_PROVIDER === 'phonpe') {
      return this.initiatePhonePePayment(details);
    }
    // Default implementation for testing
    return this.mockPayment(details);
  }
}
```

#### Adding New Languages

1. Update language list in `app/page.tsx`:
```typescript
const LANGUAGES = [
  // ... existing
  { code: 'ml', name: 'മലയാളം (Malayalam)' }
];
```

2. Add ElevenLabs voice ID:
```env
ELEVENLABS_VOICE_ID_ML=malayalam_voice_id
```

3. Seed DBT content in script:
```typescript
const DBT_CONTENT = {
  ml: [
    // Malayalam content...
  ]
}
```

#### Extending AI Guidance

Modify context-specific prompts in `app/api/assistant/guidance/route.ts`:

```typescript
const systemPrompts = {
  custom_context: `You are a specialized assistant for ${context}.
    Follow these guidelines...`,
  // ... other contexts
};
```

#### Adding New Features

1. Create feature flag in `.env.local`:
```env
ENABLE_NEW_FEATURE=true
```

2. Use in component:
```typescript
if (process.env.NEXT_PUBLIC_ENABLE_NEW_FEATURE === 'true') {
  // Render feature
}
```

## API Endpoints

### Voice
- `POST /api/voice/transcribe` - Convert speech to text
- `POST /api/voice/synthesize` - Convert text to speech

### Assistant
- `POST /api/assistant/guidance` - Get AI response with conversation history

### Transactions
- `POST /api/transactions/initiate` - Start UPI payment
- `POST /api/transactions/verify` - Verify and complete payment

### Education
- `GET /api/education/dbt?language=hi` - Get DBT schemes
- `POST /api/education/dbt` - Add new DBT content

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  phoneNumber: String,
  language: String,
  aadharLinked: Boolean,
  bankAccount: String,
  trustScore: Number,
  createdAt: Date,
  lastLogin: Date
}
```

### Transactions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  type: String, // 'UPI', 'AEPS'
  amount: Number,
  recipientUPI: String,
  status: String, // 'pending', 'completed', 'failed'
  verificationMethod: String,
  externalTransactionId: String,
  referenceNumber: String,
  createdAt: Date,
  completedAt: Date
}
```

### Educational Content Collection
```javascript
{
  _id: ObjectId,
  type: String, // 'dbt'
  language: String,
  schemeId: String,
  title: String,
  content: String,
  eligibility: [String],
  howToApply: String,
  benefits: [String],
  practicalExamples: [String],
  createdAt: Date
}
```

## Security

See [SECURITY.md](./SECURITY.md) for comprehensive security guidelines:
- Bank-level encryption
- Multi-factor verification
- PCI DSS compliance
- Data protection regulations
- Incident response procedures

Key Points:
- All transactions encrypted end-to-end
- Verification codes expire in 5 minutes
- Rate limiting on sensitive endpoints
- Real-time fraud detection
- Audit logs for all transactions

## Performance Optimizations

- Voice processing cached for 24 hours
- Groq API responses optimized for speed
- MongoDB indexes on frequently queried fields
- CDN for ElevenLabs audio synthesis
- Aggressive code splitting for mobile

## Monitoring & Analytics

### Metrics Tracked
- Transaction success rate
- Average payment completion time
- Voice recognition accuracy
- User language preferences
- Error rates by feature

### Alerting
- Transaction failure rate > 5%
- API response time > 2 seconds
- Voice recognition confidence < 70%
- Database errors

## Future Enhancements

- [ ] Biometric authentication (fingerprint)
- [ ] WhatsApp integration for low-bandwidth areas
- [ ] Offline transaction capability
- [ ] Integration with more UPI providers
- [ ] Advanced fraud detection with ML
- [ ] Blockchain verification layer
- [ ] Community verification mechanisms

## Troubleshooting

### Microphone Not Working
- Check browser permissions for microphone
- Grant access to http://localhost:3000
- Test microphone in browser settings

### Voice Not Recognized
- Speak clearly and slowly
- Check internet connection
- Ensure microphone is working
- Try English as fallback

### Transaction Fails
- Verify recipient UPI format (e.g., name@upi)
- Check internet connection
- Ensure sufficient balance
- Try verification again

### Database Connection Error
- Check MONGODB_URI format
- Verify IP whitelist in MongoDB Atlas
- Ensure cluster is running
- Check network connectivity

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Submit pull request

## License

This project is open source and licensed under the MIT License. See LICENSE file for details.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: support@fina.local
- Security issues: security@fina.local

## Acknowledgments

- Built with Next.js 16, MongoDB, Groq AI, ElevenLabs
- Icons and design patterns from shadcn/ui
- Inspired by financial inclusion initiatives in India
- Community feedback from rural user research

---

Made with ❤️ for financial inclusion in rural India
