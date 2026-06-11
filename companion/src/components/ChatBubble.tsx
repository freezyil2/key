'use client';

import { getMoodColor } from '@/lib/moodEngine';
import type { Mood } from '@/lib/constitution';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  mood?: Mood;
  timestamp?: string;
  characterName?: string;
}

function formatTime(timestamp?: string): string {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatBubble({
  role,
  content,
  mood,
  timestamp,
  characterName,
}: ChatBubbleProps) {
  const isUser = role === 'user';
  const moodColor = mood ? getMoodColor(mood) : '#9ca3af';

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="flex flex-col items-end max-w-[75%]">
          <div className="bg-purple-600/80 backdrop-blur-sm text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-lg">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
          </div>
          {timestamp && (
            <span className="text-xs text-gray-500 mt-1 mr-1">{formatTime(timestamp)}</span>
          )}
        </div>
      </div>
    );
  }

  // Assistant (character) bubble
  return (
    <div className="flex justify-start mb-4">
      <div className="flex flex-col items-start max-w-[75%]">
        {/* Character name with mood accent */}
        {characterName && (
          <span
            className="text-xs font-semibold mb-1 ml-1"
            style={{ color: moodColor }}
          >
            {characterName}
          </span>
        )}

        <div
          className="relative bg-gray-800/80 backdrop-blur-sm text-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-lg"
          style={{
            borderLeft: `2px solid ${moodColor}`,
          }}
        >
          {/* Mood accent glow */}
          <div
            className="absolute inset-0 rounded-2xl rounded-tl-sm pointer-events-none opacity-5"
            style={{ backgroundColor: moodColor }}
          />
          <p className="text-sm leading-relaxed whitespace-pre-wrap relative">{content}</p>
        </div>

        {timestamp && (
          <span className="text-xs text-gray-500 mt-1 ml-1">{formatTime(timestamp)}</span>
        )}
      </div>
    </div>
  );
}

// Typing indicator
export function TypingIndicator({ characterName, mood }: { characterName?: string; mood?: Mood }) {
  const moodColor = mood ? getMoodColor(mood) : '#9ca3af';

  return (
    <div className="flex justify-start mb-4">
      <div className="flex flex-col items-start max-w-[75%]">
        {characterName && (
          <span className="text-xs font-semibold mb-1 ml-1" style={{ color: moodColor }}>
            {characterName}
          </span>
        )}
        <div
          className="bg-gray-800/80 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3 shadow-lg"
          style={{ borderLeft: `2px solid ${moodColor}` }}
        >
          <div className="flex gap-1 items-center h-5">
            <div
              className="w-2 h-2 rounded-full animate-bounce"
              style={{ backgroundColor: moodColor, animationDelay: '0ms' }}
            />
            <div
              className="w-2 h-2 rounded-full animate-bounce"
              style={{ backgroundColor: moodColor, animationDelay: '150ms' }}
            />
            <div
              className="w-2 h-2 rounded-full animate-bounce"
              style={{ backgroundColor: moodColor, animationDelay: '300ms' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
