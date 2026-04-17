import { ObjectId } from 'mongodb'
import { connectDB } from '../mongodb'

export interface Transaction {
  _id?: ObjectId
  userId: string
  type: 'upi_send' | 'upi_receive' | 'dbt_receive' | 'bill_payment' | 'top_up'
  amount: number
  currency: 'INR'
  recipientUpi?: string
  recipientName?: string
  status: 'pending' | 'verification_pending' | 'verification_failed' | 'completed' | 'failed'
  transactionId: string
  externalTransactionId?: string
  gateway?: string
  referenceNumber?: string
  description: string
  timestamp: Date
  updatedAt?: Date
  completedAt?: Date
  verificationCode?: string
  failureReason?: string
  verificationMethod: 'voice' | 'pin' | 'biometric'
  voiceConfirmation?: {
    language: string
    confirmed: boolean
    confirmedAt?: Date
  }
  metadata?: {
    deviceId?: string
    ipAddress?: string
    location?: string
    source?: string
    language?: string
  }
}

export async function createTransaction(transactionData: Omit<Transaction, '_id' | 'timestamp'>): Promise<Transaction> {
  const db = await connectDB()
  const collection = db.collection<Transaction>('transactions')

  const newTransaction: Transaction = {
    ...transactionData,
    timestamp: new Date(),
    updatedAt: new Date(),
  }

  const result = await collection.insertOne(newTransaction)
  return { ...newTransaction, _id: result.insertedId }
}

export async function getTransactionHistory(
  userId: string,
  limit: number = 20,
  skip: number = 0
): Promise<Transaction[]> {
  const db = await connectDB()
  const collection = db.collection<Transaction>('transactions')

  return collection
    .find({ userId })
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(limit)
    .toArray()
}

export async function updateTransactionStatus(
  transactionId: string,
  status: Transaction['status']
): Promise<Transaction | null> {
  const db = await connectDB()
  const collection = db.collection<Transaction>('transactions')

  const result = await collection.findOneAndUpdate(
    { transactionId },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function updateTransaction(
  transactionId: string,
  updates: Partial<Omit<Transaction, '_id' | 'transactionId' | 'timestamp'>>
): Promise<Transaction | null> {
  const db = await connectDB()
  const collection = db.collection<Transaction>('transactions')

  const result = await collection.findOneAndUpdate(
    { transactionId },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after' }
  )

  return result.value || null
}

export async function getTransactionById(txId: string): Promise<Transaction | null> {
  const db = await connectDB()
  const collection = db.collection<Transaction>('transactions')
  return collection.findOne({ transactionId: txId })
}
