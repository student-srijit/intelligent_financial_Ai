import { useState, useCallback } from 'react';

interface TransactionState {
  transactionId?: string;
  externalId?: string;
  status: 'idle' | 'initiating' | 'verification_pending' | 'verifying' | 'completed' | 'failed';
  recipientUPI?: string;
  amount?: number;
  referenceNumber?: string;
  error?: string;
}

export function useTransaction(userId: string, language = 'hi') {
  const [state, setState] = useState<TransactionState>({ status: 'idle' });
  const [verificationStep, setVerificationStep] = useState<'prompt' | 'response' | 'complete'>('prompt');

  const initiateTransaction = useCallback(
    async (recipientUPI: string, amount: number, description?: string) => {
      try {
        setState(prev => ({ ...prev, status: 'initiating', error: undefined }));

        const response = await fetch('/api/transactions/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            recipientUPI,
            amount,
            description: description || 'Payment',
            verificationMethod: 'voice'
          })
        });

        if (!response.ok) {
          throw new Error('Failed to initiate transaction');
        }

        const data = await response.json();

        setState(prev => ({
          ...prev,
          status: 'verification_pending',
          transactionId: data.transactionId,
          externalId: data.externalId,
          recipientUPI,
          amount
        }));

        setVerificationStep('prompt');

        return data;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setState(prev => ({
          ...prev,
          status: 'failed',
          error: errorMsg
        }));
        throw err;
      }
    },
    [userId]
  );

  const verifyTransaction = useCallback(
    async (verificationResponse: string) => {
      if (!state.transactionId) {
        throw new Error('No transaction to verify');
      }

      try {
        setState(prev => ({ ...prev, status: 'verifying' }));
        setVerificationStep('response');

        const response = await fetch('/api/transactions/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: state.transactionId,
            verificationResponse,
            language
          })
        });

        if (!response.ok) {
          throw new Error('Verification failed');
        }

        const data = await response.json();

        if (data.verified && data.success) {
          setState(prev => ({
            ...prev,
            status: 'completed',
            referenceNumber: data.referenceNumber,
            error: undefined
          }));
          setVerificationStep('complete');
        } else {
          setState(prev => ({
            ...prev,
            status: 'verification_pending',
            error: data.reason
          }));
          setVerificationStep('prompt');
        }

        return data;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setState(prev => ({
          ...prev,
          status: 'failed',
          error: errorMsg
        }));
        throw err;
      }
    },
    [state.transactionId, language]
  );

  const resetTransaction = useCallback(() => {
    setState({ status: 'idle' });
    setVerificationStep('prompt');
  }, []);

  return {
    state,
    verificationStep,
    initiateTransaction,
    verifyTransaction,
    resetTransaction
  };
}
