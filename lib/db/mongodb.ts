import { MongoClient, Db } from 'mongodb'

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

export async function connectDB(): Promise<Db> {
  if (cachedDb) {
    return cachedDb
  }

  const mongoUrl = process.env.MONGODB_URI
  if (!mongoUrl) {
    throw new Error('MONGODB_URI environment variable is not set')
  }

  const client = new MongoClient(mongoUrl)
  await client.connect()

  cachedClient = client
  cachedDb = client.db(process.env.MONGODB_DB_NAME || 'fintech-rural')

  return cachedDb
}

export async function closeDB(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close()
    cachedClient = null
    cachedDb = null
  }
}

export function getDB(): Db {
  if (!cachedDb) {
    throw new Error('Database not connected. Call connectDB first.')
  }
  return cachedDb
}
