import { NextRequest, NextResponse } from 'next/server';
import { createTransaction } from '@/lib/db/models/transaction';
import {
  getActiveUpiProvider,
  initiateUpiTransaction,
  validateUpi,
} from '@/lib/services/upi-gateway';
import { getAuthenticatedUserId } from '@/lib/services/auth-guard';

const ALLOWED_VERIFICATION_METHODS = ['voice', 'pin', 'biometric'] as const;
type VerificationMethod = (typeof ALLOWED_VERIFICATION_METHODS)[number];

function toVerificationMethod(value: string): VerificationMethod {
  if (ALLOWED_VERIFICATION_METHODS.includes(value as VerificationMethod)) {
    return value as VerificationMethod;
  }

  return 'voice';
}

export async function POST(request: NextRequest) {
  try {
    const authenticatedUserId = await getAuthenticatedUserId(request);
    if (!authenticatedUserId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const {
      userId,
      recipientUPI,
      amount,
      description = 'Payment via FINA Assistant',
      verificationMethod = 'voice' // voice, otp, biometric
    } = body as {
      userId?: string;
      recipientUPI?: string;
      amount?: number;
      description?: string;
      verificationMethod?: string;
    };

    if (!recipientUPI || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: recipientUPI, amount' },
        { status: 400 }
      );
    }

    const ownerUserId = authenticatedUserId;
    if (userId && userId !== authenticatedUserId) {
      return NextResponse.json({ error: 'User mismatch for transaction request' }, { status: 403 });
    }

    const normalizedAmount = Number(amount);
    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a valid number greater than 0' },
        { status: 400 }
      );
    }

    const isValidUpi = await validateUpi(recipientUPI);
    if (!isValidUpi) {
      return NextResponse.json(
        { error: 'Invalid UPI format. Use format: name@bank' },
        { status: 400 }
      );
    }

    const selectedMethod = toVerificationMethod(verificationMethod);
    const senderUpi = `${ownerUserId}@fina`;
    const gatewayTransaction = await initiateUpiTransaction(
      senderUpi,
      recipientUPI,
      normalizedAmount,
      description
    );

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const transaction = await createTransaction({
      userId: ownerUserId,
      type: 'upi_send',
      amount: normalizedAmount,
      currency: 'INR',
      recipientUpi: recipientUPI,
      description,
      status: 'verification_pending',
      transactionId: gatewayTransaction.transactionId,
      externalTransactionId: gatewayTransaction.id,
      gateway: getActiveUpiProvider(),
      verificationMethod: selectedMethod,
      verificationCode,
      metadata: {
        source: 'voice-assisted',
        language: 'multi',
      },
    });

    const isNonProduction = process.env.NODE_ENV !== 'production';

    return NextResponse.json({
      success: true,
      transactionId: transaction.transactionId,
      externalId: transaction.externalTransactionId,
      status: 'verification_pending',
      verificationMethod: selectedMethod,
      message: 'Payment request created. Please confirm to continue.',
      requiresConfirmation: true,
      verificationHint:
        selectedMethod === 'voice'
          ? 'Say CONFIRM to continue.'
          : 'Enter your verification code to continue.',
      demoVerificationCode: isNonProduction ? verificationCode : undefined,
    });
  } catch (error) {
    console.error('[v0] Transaction initiation error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate transaction' },
      { status: 500 }
    );
  }
}
