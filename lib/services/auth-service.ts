import crypto from 'crypto'
import nodemailer from 'nodemailer'
import { connectDB } from '../db/mongodb'

const OTP_TTL_MINUTES = Number(process.env.OTP_TTL_MINUTES || 5)
const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS || 5)
const SESSION_TTL_MINUTES = Number(process.env.SESSION_TTL_MINUTES || 30)

interface OtpRecord {
  _id?: unknown
  email: string
  otpHash: string
  attempts: number
  consumed: boolean
  createdAt: Date
  expiresAt: Date
  consumedAt?: Date
}

interface SessionRecord {
  _id?: unknown
  userId: string
  email: string
  tokenHash: string
  createdAt: Date
  expiresAt: Date
}

let cachedTransporter: nodemailer.Transporter | null = null

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function getOtpSecret(): string {
  return process.env.AUTH_OTP_SECRET || process.env.HOST_EMAIL_PASSWORD || 'dev-otp-secret'
}

function getSessionSecret(): string {
  return process.env.AUTH_SESSION_SECRET || process.env.HOST_EMAIL_PASSWORD || 'dev-session-secret'
}

function hashOtp(email: string, otp: string): string {
  return crypto.createHash('sha256').update(`${email}:${otp}:${getOtpSecret()}`).digest('hex')
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(`${token}:${getSessionSecret()}`).digest('hex')
}

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

function getSmtpTransporter(): nodemailer.Transporter {
  if (cachedTransporter) {
    return cachedTransporter
  }

  const hostEmail = process.env.HOST_EMAIL
  const hostPassword = process.env.HOST_EMAIL_PASSWORD

  if (!hostEmail || !hostPassword) {
    throw new Error('HOST_EMAIL and HOST_EMAIL_PASSWORD must be set for SMTP')
  }

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: hostEmail,
      pass: hostPassword.replace(/\s+/g, ''),
    },
  })

  return cachedTransporter
}

export async function sendOtpEmail(email: string, otp: string, name?: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email)
  const hostEmail = process.env.HOST_EMAIL

  if (!hostEmail) {
    throw new Error('HOST_EMAIL must be set for SMTP sending')
  }

  const transporter = getSmtpTransporter()
  const greetingName = name?.trim() || 'there'

  await transporter.sendMail({
    from: `VYNX <${hostEmail}>`,
    to: normalizedEmail,
    subject: 'Your VYNX OTP Code',
    text: `Hi ${greetingName}, your VYNX login OTP is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes.`,
    html: `<p>Hi ${greetingName},</p><p>Your VYNX login OTP is <strong>${otp}</strong>.</p><p>This OTP expires in ${OTP_TTL_MINUTES} minutes.</p>`,
  })
}

export async function createAndSendOtp(email: string, name?: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email)
  const otpCode = generateOtp()
  const otpHash = hashOtp(normalizedEmail, otpCode)

  const db = await connectDB()
  const otpCollection = db.collection<OtpRecord>('auth_otps')

  await otpCollection.deleteMany({ email: normalizedEmail })
  await otpCollection.insertOne({
    email: normalizedEmail,
    otpHash,
    attempts: 0,
    consumed: false,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  })

  await sendOtpEmail(normalizedEmail, otpCode, name)
}

export async function verifyOtp(email: string, otp: string): Promise<boolean> {
  const normalizedEmail = normalizeEmail(email)
  const db = await connectDB()
  const otpCollection = db.collection<OtpRecord>('auth_otps')

  const record = await otpCollection.findOne(
    { email: normalizedEmail, consumed: false },
    { sort: { createdAt: -1 } }
  )

  if (!record) {
    return false
  }

  if (record.expiresAt.getTime() < Date.now() || record.attempts >= OTP_MAX_ATTEMPTS) {
    await otpCollection.updateOne(
      { email: normalizedEmail, consumed: false },
      { $set: { consumed: true, consumedAt: new Date() } }
    )
    return false
  }

  const isValid = hashOtp(normalizedEmail, otp.trim()) === record.otpHash

  if (!isValid) {
    await otpCollection.updateOne(
      { email: normalizedEmail, consumed: false },
      { $inc: { attempts: 1 } }
    )
    return false
  }

  await otpCollection.updateOne(
    { email: normalizedEmail, consumed: false },
    { $set: { consumed: true, consumedAt: new Date() } }
  )

  return true
}

export async function createSession(userId: string, email: string): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashSessionToken(token)
  const expiresAt = new Date(Date.now() + SESSION_TTL_MINUTES * 60 * 1000)

  const db = await connectDB()
  const sessionCollection = db.collection<SessionRecord>('auth_sessions')

  await sessionCollection.deleteMany({ userId })
  await sessionCollection.insertOne({
    userId,
    email: normalizeEmail(email),
    tokenHash,
    createdAt: new Date(),
    expiresAt,
  })

  return { token, expiresAt }
}

export async function getSession(token: string): Promise<SessionRecord | null> {
  const db = await connectDB()
  const sessionCollection = db.collection<SessionRecord>('auth_sessions')

  const tokenHash = hashSessionToken(token)
  return sessionCollection.findOne({ tokenHash, expiresAt: { $gt: new Date() } })
}

export async function destroySession(token: string): Promise<void> {
  const db = await connectDB()
  const sessionCollection = db.collection<SessionRecord>('auth_sessions')
  const tokenHash = hashSessionToken(token)
  await sessionCollection.deleteOne({ tokenHash })
}

export function maskEmail(email: string): string {
  const [name, domain] = normalizeEmail(email).split('@')
  if (!name || !domain) {
    return email
  }

  if (name.length <= 2) {
    return `${name[0] || '*'}*@${domain}`
  }

  return `${name[0]}${'*'.repeat(Math.max(1, name.length - 2))}${name[name.length - 1]}@${domain}`
}
