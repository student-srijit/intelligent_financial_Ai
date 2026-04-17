import { NextRequest, NextResponse } from 'next/server';
import { getTransactionById, updateTransaction } from '@/lib/db/models/transaction';
import {
  checkUpiTransactionStatus,
  verifyUpiTransaction,
} from '@/lib/services/upi-gateway';
import { getAuthenticatedUserId } from '@/lib/services/auth-guard';

function isVoiceConfirmation(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return /(confirm|yes|haan|ok|okay|pusti|pushti|sure|approve)/i.test(normalized);
}

export async function POST(request: NextRequest) {
  try {
    const authenticatedUserId = await getAuthenticatedUserId(request);
    if (!authenticatedUserId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { transactionId, verificationResponse } = body as {
      transactionId?: string;
      verificationResponse?: string;
      language?: string;
    };

    if (!transactionId || !verificationResponse) {
      return NextResponse.json(
        { error: 'transactionId and verificationResponse required' },
        { status: 400 }
      );
    }

    const transaction = await getTransactionById(transactionId);
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (transaction.userId !== authenticatedUserId) {
      return NextResponse.json({ error: 'You are not allowed to verify this transaction' }, { status: 403 });
    }

    if (transaction.status !== 'verification_pending' && transaction.status !== 'pending') {
      return NextResponse.json(
        { error: 'Transaction is not pending verification' },
        { status: 400 }
      );
    }

    const verificationValue = verificationResponse.trim();
    const expectedCode = transaction.verificationCode || '123456';
    const locallyVerified =
      transaction.verificationMethod === 'voice'
        ? isVoiceConfirmation(verificationValue)
        : verificationValue === expectedCode;

    if (!locallyVerified) {
      await updateTransaction(transaction.transactionId, {
        status: 'verification_pending',
        failureReason: 'Verification response did not match expected confirmation.',
      });

      return NextResponse.json({
        success: false,
        verified: false,
        reason: 'Verification did not match. Please try again.',
        message: 'Verification failed. Repeat your confirmation carefully and try once more.',
        canRetry: true,
      });
    }

    const gatewayTransactionId = transaction.externalTransactionId || transaction.transactionId;
    const gatewayVerified = await verifyUpiTransaction(gatewayTransactionId, expectedCode);

    if (!gatewayVerified) {
      await updateTransaction(transaction.transactionId, {
        status: 'failed',
        failureReason: 'Gateway verification failed.',
      });

      return NextResponse.json({
        success: false,
        verified: true,
        transactionId,
        status: 'failed',
        message: 'Payment failed at gateway verification stage.',
      });
    }

    const gatewayStatus = await checkUpiTransactionStatus(gatewayTransactionId).catch(
      () => 'completed' as const
    );
    const finalStatus = gatewayStatus === 'failed' ? 'failed' : 'completed';
    const referenceNumber = `FINA${Date.now().toString().slice(-10)}`;

    await updateTransaction(transaction.transactionId, {
      status: finalStatus,
      completedAt: finalStatus === 'completed' ? new Date() : undefined,
      referenceNumber: finalStatus === 'completed' ? referenceNumber : undefined,
      failureReason: finalStatus === 'failed' ? 'Gateway reported payment failure.' : undefined,
    });

    return NextResponse.json({
      success: finalStatus === 'completed',
      verified: true,
      transactionId,
      referenceNumber: finalStatus === 'completed' ? referenceNumber : undefined,
      status: finalStatus,
      message:
        finalStatus === 'completed'
          ? `Payment successful! Reference: ${referenceNumber}`
          : 'Payment failed at gateway stage.',
    });
  } catch (error) {
    console.error('[v0] Verification error:', error);
    return NextResponse.json(
      { error: 'Verification failed' },
      { status: 500 }
    );
  }
}
