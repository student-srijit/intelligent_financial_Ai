'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';
import { useAIAssistant } from '@/hooks/use-ai-assistant';
import type { VoiceCommandResult } from '@/lib/services/intent-router';

interface VoiceAssistantProps {
  userId: string;
  language?: string;
  context?: 'general' | 'upi_transaction' | 'dbt_education';
  onCommand?: (command: VoiceCommandResult) => void;
}

const LANGUAGE_NAMES: Record<string, string> = {
  hi: 'हिंदी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  gu: 'ગુજરાતી',
  bn: 'বাংলা',
  kn: 'ಕನ್ನಡ'
};

export default function VoiceAssistant({
  userId,
  language = 'hi',
  context = 'general',
  onCommand,
}: VoiceAssistantProps) {
  const [displayText, setDisplayText] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const voiceRecorder = useVoiceRecorder({
    language: language === 'hi' ? 'hi-IN' : language,
    onTranscribed: (text) => {
      setDisplayText(text);
      handleSendMessage(text);
    }
  });

  const assistant = useAIAssistant({
    userId,
    language,
    context,
    onCommand,
  });

  const handleSendMessage = async (message: string) => {
    try {
      const result = await assistant.sendMessage(message);
      setDisplayText('');

      // Auto-play audio response
      if (result.audio) {
        playAudio(result.audio);
      }
    } catch (error) {
      console.error('[v0] Message error:', error);
    }
  };

  const playAudio = (audioUrl: string) => {
    const audio = new Audio(audioUrl);
    setIsPlaying(true);
    audio.onended = () => setIsPlaying(false);
    audio.play().catch(err => console.error('[v0] Audio playback error:', err));
  };

  const lastMessage = assistant.messages[assistant.messages.length - 1];

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto p-4">
      {/* Language & Context Display */}
      <Card className="bg-primary/10 border-primary/20 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {context === 'upi_transaction' && 'UPI Payment Guidance'}
              {context === 'dbt_education' && 'DBT Schemes Information'}
              {context === 'general' && 'Financial Assistant'}
            </p>
            <p className="text-lg font-semibold">
              {LANGUAGE_NAMES[language] || language}
            </p>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            {assistant.ttsProvider === 'browser' && (
              <div>
                <span>Using free regional browser voice</span>
              </div>
            )}
            {voiceRecorder.isRecording && (
              <div className="flex items-center gap-2 animate-pulse">
                <div className="w-2 h-2 bg-destructive rounded-full" />
                <span>Listening...</span>
              </div>
            )}
            {assistant.isCloudTtsBlocked && (
              <div>
                <span>Cloud voice blocked by provider plan</span>
              </div>
            )}
            {isPlaying && (
              <div className="flex items-center gap-2 animate-pulse">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span>Playing...</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Conversation Display */}
      <div className="bg-card rounded-lg border p-4 min-h-64 max-h-96 overflow-y-auto space-y-4">
        {assistant.messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center">
            <p className="text-muted-foreground text-lg">
              {context === 'upi_transaction' && 'Ready to help you make a payment'}
              {context === 'dbt_education' && 'Ask about government schemes and benefits'}
              {context === 'general' && 'How can I help you with digital payments?'}
            </p>
          </div>
        ) : (
          <>
            {assistant.messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md rounded-lg p-4 ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                  }`}
                >
                  <p className="text-base leading-relaxed break-words">
                    {msg.content}
                  </p>
                  {msg.audio && msg.role === 'assistant' && (
                    <button
                      onClick={() => playAudio(msg.audio!)}
                      className="mt-2 text-sm opacity-75 hover:opacity-100 underline"
                    >
                      🔊 Play
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Input Display */}
      {displayText && (
        <Card className="bg-accent/10 border-accent/20 p-3">
          <p className="text-sm font-medium">{displayText}</p>
        </Card>
      )}

      {/* Error Display */}
      {voiceRecorder.error && (
        <Card className="bg-destructive/10 border-destructive/20 p-3">
          <p className="text-sm text-destructive">{voiceRecorder.error}</p>
        </Card>
      )}

      {assistant.error && (
        <Card className="bg-destructive/10 border-destructive/20 p-3">
          <p className="text-sm text-destructive">{assistant.error}</p>
        </Card>
      )}

      {/* Control Buttons */}
      <div className="flex gap-3 justify-center">
        <Button
          size="lg"
          onClick={
            voiceRecorder.isRecording
              ? voiceRecorder.stopRecording
              : voiceRecorder.startRecording
          }
          disabled={assistant.isLoading || voiceRecorder.isProcessing}
          className={`${
            voiceRecorder.isRecording
              ? 'bg-destructive hover:bg-destructive/90'
              : 'bg-primary hover:bg-primary/90'
          }`}
        >
          {voiceRecorder.isRecording ? '⏹ Stop' : '🎤 Speak'}
        </Button>

        {voiceRecorder.transcript && !voiceRecorder.isRecording && (
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              handleSendMessage(voiceRecorder.transcript);
              voiceRecorder.clearTranscript();
            }}
            disabled={assistant.isLoading}
          >
            Send
          </Button>
        )}

        {assistant.messages.length > 0 && (
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              assistant.clearMessages();
              voiceRecorder.clearTranscript();
            }}
          >
            Clear
          </Button>
        )}
      </div>

      {/* Processing Indicators */}
      {voiceRecorder.isProcessing && (
        <p className="text-center text-sm text-muted-foreground">
          Processing your voice...
        </p>
      )}

      {assistant.isLoading && (
        <p className="text-center text-sm text-muted-foreground">
          Getting response...
        </p>
      )}
    </div>
  );
}
