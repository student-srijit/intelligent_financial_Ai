/**
 * UPI Gateway Abstraction Layer
 * Allows swapping between different UPI providers without changing business logic
 * Currently: Open-ended implementation ready for NPCI BHIM, PhonePe, Google Pay, etc.
 */

export interface UPITransaction {
  id: string
  senderUpi: string
  recipientUpi: string
  amount: number
  description: string
  transactionId: string
  status: 'pending' | 'completed' | 'failed'
  timestamp: Date
  verificationMethod?: 'voice' | 'pin' | 'biometric'
}

export interface UPIGatewayProvider {
  name: string
  initiate(transaction: Partial<UPITransaction>): Promise<UPITransaction>
  verify(transactionId: string, otp: string): Promise<boolean>
  getBalance(upiId: string): Promise<number>
  validateUpiId(upiId: string): Promise<boolean>
  getTransactionStatus(transactionId: string): Promise<UPITransaction['status']>
}

// Placeholder implementations for different providers
class BhimUpiProvider implements UPIGatewayProvider {
  name = 'BHIM_UPI'

  async initiate(transaction: Partial<UPITransaction>): Promise<UPITransaction> {
    // TODO: Implement NPCI BHIM API integration
    console.log('[BHIM] Initiating transaction:', transaction)
    return {
      id: Math.random().toString(36).substring(7),
      senderUpi: transaction.senderUpi || '',
      recipientUpi: transaction.recipientUpi || '',
      amount: transaction.amount || 0,
      description: transaction.description || '',
      transactionId: `BHIM${Date.now()}`,
      status: 'pending',
      timestamp: new Date(),
    }
  }

  async verify(transactionId: string, otp: string): Promise<boolean> {
    console.log('[BHIM] Verifying OTP for transaction:', transactionId)
    return true
  }

  async getBalance(upiId: string): Promise<number> {
    console.log('[BHIM] Fetching balance for:', upiId)
    return 0 // Placeholder
  }

  async validateUpiId(upiId: string): Promise<boolean> {
    const upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/
    return upiPattern.test(upiId)
  }

  async getTransactionStatus(transactionId: string): Promise<UPITransaction['status']> {
    console.log('[BHIM] Fetching status:', transactionId)
    return 'completed'
  }
}

class PhonePeUpiProvider implements UPIGatewayProvider {
  name = 'PHONEPE_UPI'

  async initiate(transaction: Partial<UPITransaction>): Promise<UPITransaction> {
    // TODO: Implement PhonePe API integration
    console.log('[PhonePe] Initiating transaction:', transaction)
    return {
      id: Math.random().toString(36).substring(7),
      senderUpi: transaction.senderUpi || '',
      recipientUpi: transaction.recipientUpi || '',
      amount: transaction.amount || 0,
      description: transaction.description || '',
      transactionId: `PHONEPE${Date.now()}`,
      status: 'pending',
      timestamp: new Date(),
    }
  }

  async verify(transactionId: string, otp: string): Promise<boolean> {
    console.log('[PhonePe] Verifying OTP:', transactionId)
    return true
  }

  async getBalance(upiId: string): Promise<number> {
    console.log('[PhonePe] Fetching balance:', upiId)
    return 0
  }

  async validateUpiId(upiId: string): Promise<boolean> {
    const upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/
    return upiPattern.test(upiId)
  }

  async getTransactionStatus(transactionId: string): Promise<UPITransaction['status']> {
    console.log('[PhonePe] Fetching status:', transactionId)
    return 'completed'
  }
}

class GooglePayUpiProvider implements UPIGatewayProvider {
  name = 'GOOGLEPAY_UPI'

  async initiate(transaction: Partial<UPITransaction>): Promise<UPITransaction> {
    console.log('[GooglePay] Initiating transaction:', transaction)
    return {
      id: Math.random().toString(36).substring(7),
      senderUpi: transaction.senderUpi || '',
      recipientUpi: transaction.recipientUpi || '',
      amount: transaction.amount || 0,
      description: transaction.description || '',
      transactionId: `GOOGLEPAY${Date.now()}`,
      status: 'pending',
      timestamp: new Date(),
    }
  }

  async verify(transactionId: string, otp: string): Promise<boolean> {
    console.log('[GooglePay] Verifying OTP:', transactionId)
    return true
  }

  async getBalance(upiId: string): Promise<number> {
    console.log('[GooglePay] Fetching balance:', upiId)
    return 0
  }

  async validateUpiId(upiId: string): Promise<boolean> {
    const upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/
    return upiPattern.test(upiId)
  }

  async getTransactionStatus(transactionId: string): Promise<UPITransaction['status']> {
    console.log('[GooglePay] Fetching status:', transactionId)
    return 'completed'
  }
}

// Gateway selector - can be configured via environment variable
function getUpiProvider(): UPIGatewayProvider {
  const provider = process.env.UPI_PROVIDER || 'bhim'

  switch (provider.toLowerCase()) {
    case 'phonepe':
      return new PhonePeUpiProvider()
    case 'googlepay':
      return new GooglePayUpiProvider()
    case 'bhim':
    default:
      return new BhimUpiProvider()
  }
}

export const upiGateway = getUpiProvider()

// Public API
export async function initiateUpiTransaction(
  senderUpi: string,
  recipientUpi: string,
  amount: number,
  description: string
): Promise<UPITransaction> {
  return upiGateway.initiate({
    senderUpi,
    recipientUpi,
    amount,
    description,
  })
}

export async function verifyUpiTransaction(transactionId: string, otp: string): Promise<boolean> {
  return upiGateway.verify(transactionId, otp)
}

export async function validateUpi(upiId: string): Promise<boolean> {
  return upiGateway.validateUpiId(upiId)
}

export async function getUpiBalance(upiId: string): Promise<number> {
  return upiGateway.getBalance(upiId)
}

export async function checkUpiTransactionStatus(transactionId: string): Promise<UPITransaction['status']> {
  return upiGateway.getTransactionStatus(transactionId)
}

export function getActiveUpiProvider(): string {
  return upiGateway.name
}
