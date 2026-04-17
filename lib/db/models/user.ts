import { ObjectId } from 'mongodb'
import { connectDB } from '../mongodb'

export interface User {
  _id?: ObjectId
  phone?: string
  email?: string
  emailVerified?: boolean
  accountStatus?: 'active' | 'suspended'
  preferredLanguage: 'hi' | 'ta' | 'gu' | 'te' | 'bn' | 'kn'
  name: string
  aadharHash?: string // Never store full Aadhar
  panHash?: string
  bankAccount?: {
    accountNumber: string
    ifsc: string
    holderName: string
  }
  upiId?: string
  profileCompletion: number // 0-100%
  createdAt: Date
  lastActive: Date
  onboardingStep: number // 0-5
  preferences: {
    voiceEnabled: boolean
    textSize: 'small' | 'medium' | 'large'
    highContrast: boolean
    autoplayAudio: boolean
  }
  kyc: {
    verified: boolean
    verificationMethod?: 'voice' | 'document' | 'manual'
    verifiedAt?: Date
  }
}

export async function createUser(userData: Omit<User, '_id' | 'createdAt' | 'lastActive'>): Promise<User> {
  const db = await connectDB()
  const collection = db.collection<User>('users')

  const newUser: User = {
    ...userData,
    createdAt: new Date(),
    lastActive: new Date(),
  }

  const result = await collection.insertOne(newUser)
  return { ...newUser, _id: result.insertedId }
}

export async function getUserByPhone(phone: string): Promise<User | null> {
  const db = await connectDB()
  const collection = db.collection<User>('users')
  return collection.findOne({ phone })
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const db = await connectDB()
  const collection = db.collection<User>('users')
  return collection.findOne({ email: email.toLowerCase().trim() })
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
  const db = await connectDB()
  const collection = db.collection<User>('users')

  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    {
      $set: {
        ...updates,
        lastActive: new Date(),
      },
    },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function getUserById(userId: string): Promise<User | null> {
  const db = await connectDB()
  const collection = db.collection<User>('users')
  return collection.findOne({ _id: new ObjectId(userId) })
}

export async function ensureUserByEmail(params: {
  email: string
  name?: string
  preferredLanguage?: User['preferredLanguage']
}): Promise<User> {
  const db = await connectDB()
  const collection = db.collection<User>('users')
  const normalizedEmail = params.email.toLowerCase().trim()

  const existingUser = await collection.findOne({ email: normalizedEmail })
  if (existingUser) {
    const nextName = params.name?.trim() || existingUser.name
    const nextLanguage = params.preferredLanguage || existingUser.preferredLanguage

    const updated = await collection.findOneAndUpdate(
      { _id: existingUser._id },
      {
        $set: {
          name: nextName,
          preferredLanguage: nextLanguage,
          lastActive: new Date(),
        },
      },
      { returnDocument: 'after' }
    )

    return updated.value || existingUser
  }

  const newUser: User = {
    name: params.name?.trim() || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    emailVerified: false,
    phone: undefined,
    accountStatus: 'active',
    preferredLanguage: params.preferredLanguage || 'hi',
    profileCompletion: 30,
    onboardingStep: 1,
    createdAt: new Date(),
    lastActive: new Date(),
    preferences: {
      voiceEnabled: true,
      textSize: 'medium',
      highContrast: false,
      autoplayAudio: true,
    },
    kyc: {
      verified: false,
    },
  }

  const result = await collection.insertOne(newUser)
  return { ...newUser, _id: result.insertedId }
}
