import { useState, useCallback } from 'react';
import type { VoiceCommandResult } from '@/lib/services/intent-router';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  audio?: string;
}

interface UseAIAssistantOptions {
  userId?: string;
  language?: string;
  context?: 'general' | 'upi_transaction' | 'dbt_education';
  onCommand?: (command: VoiceCommandResult) => void;
}

type TtsProvider = 'cloud' | 'browser';

const BROWSER_TTS_LOCALE_MAP: Record<string, string> = {
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  gu: 'gu-IN',
  bn: 'bn-IN',
  kn: 'kn-IN',
  en: 'en-IN',
};

const FREE_TTS_ONLY = (process.env.NEXT_PUBLIC_TTS_PROVIDER || 'browser').toLowerCase() === 'browser';
const ACTIONABLE_COMMANDS = new Set([
  'navigate',
  'fill_upi',
  'confirm_payment',
  'cancel_payment',
  'repeat_help',
]);

export function useAIAssistant(options: UseAIAssistantOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ttsProvider, setTtsProvider] = useState<TtsProvider>('browser');
  const [isCloudTtsBlocked, setIsCloudTtsBlocked] = useState(false);

  const speakWithBrowserTts = useCallback((text: string, language: string): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }

    try {
      const locale = BROWSER_TTS_LOCALE_MAP[language] || BROWSER_TTS_LOCALE_MAP.en;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = 0.95;

      const availableVoices = window.speechSynthesis.getVoices();
      const matchingVoice = availableVoices.find((voice) =>
        voice.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase())
      );

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      // Cancel stale utterances so the latest assistant response is always heard.
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (ttsError) {
      console.error('[v0] Browser TTS fallback failed:', ttsError);
      return false;
    }
  }, []);

  const sendMessage = useCallback(
    async (userMessage: string) => {
      try {
        setError(null);
        setIsLoading(true);

        // Add user message to chat
        const newUserMessage: Message = {
          role: 'user',
          content: userMessage
        };
        setMessages(prev => [...prev, newUserMessage]);

        const preferredLanguage = options.language || 'hi';

        let parsedCommand: VoiceCommandResult | null = null;
        try {
          const intentResponse = await fetch('/api/navigation/intent-to-route', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userMessage,
              language: preferredLanguage,
              context: options.context || 'general'
            })
          });

          if (intentResponse.ok) {
            const intentData = await intentResponse.json();
            parsedCommand = intentData.command as VoiceCommandResult;
          }
        } catch (intentError) {
          console.warn('[v0] Intent route unavailable:', intentError);
        }

        if (
          parsedCommand &&
          ACTIONABLE_COMMANDS.has(parsedCommand.action) &&
          parsedCommand.confidence >= 0.68
        ) {
          options.onCommand?.(parsedCommand);

          const commandReply = parsedCommand.spokenResponse || 'Done.';
          speakWithBrowserTts(commandReply, preferredLanguage);
          setTtsProvider('browser');

          const commandMessage: Message = {
            role: 'assistant',
            content: commandReply
          };
          setMessages(prev => [...prev, commandMessage]);

          return {
            response: commandReply,
            audio: undefined,
            sessionId: null,
            ttsProvider: 'browser' as const,
            command: parsedCommand
          };
        }

        // Get AI response
        const response = await fetch('/api/assistant/guidance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: options.userId || 'anonymous',
            userMessage,
            language: options.language || 'hi',
            context: options.context || 'general'
          })
        });

        if (!response.ok) {
          let errorText = 'Failed to get response';
          try {
            const errorData = await response.json();
            errorText = errorData.error || errorText;
          } catch {
            // No-op: keep generic message
          }
          throw new Error(errorText);
        }

        const data = await response.json();

        if (!data.response) {
          throw new Error('Assistant did not return a response');
        }

        let audioUrl = undefined;

        const shouldTryCloudTts = !FREE_TTS_ONLY && !isCloudTtsBlocked;
        if (shouldTryCloudTts) {
          const audioResponse = await fetch('/api/voice/synthesize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: data.response,
              language: preferredLanguage
            })
          });

          if (audioResponse.ok) {
            const audioData = await audioResponse.json();
            audioUrl = audioData.audio;
            setTtsProvider('cloud');
          } else {
            try {
              const audioError = await audioResponse.json();
              const errorCode = audioError?.code || audioResponse.status;
              console.warn('[v0] Audio synthesis unavailable:', errorCode);

              if (audioResponse.status === 402 || errorCode === 'ELEVENLABS_PAYMENT_REQUIRED') {
                setIsCloudTtsBlocked(true);
              }
            } catch {
              console.warn('[v0] Audio synthesis unavailable with non-JSON error response');
            }
          }
        }

        if (!audioUrl) {
          speakWithBrowserTts(data.response, preferredLanguage);
          setTtsProvider('browser');
        }

        // Add assistant message
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.response,
          audio: audioUrl
        };
        setMessages(prev => [...prev, assistantMessage]);

        return {
          response: data.response,
          audio: audioUrl,
          sessionId: data.sessionId,
          ttsProvider: audioUrl ? 'cloud' : 'browser',
          command: parsedCommand
        };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [options, speakWithBrowserTts]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    ttsProvider,
    isCloudTtsBlocked,
    sendMessage,
    clearMessages
  };
}
