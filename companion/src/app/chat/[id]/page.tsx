'use client';

import { useState, useEffect, useRef, use } from 'react';
import Link from 'next/link';
import ChatBubble, { TypingIndicator } from '@/components/ChatBubble';
import MoodIndicator from '@/components/MoodIndicator';
import type { Mood } from '@/lib/constitution';
import { getMoodColor } from '@/lib/moodEngine';

interface Message {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  mood_at_time?: Mood;
  created_at?: string;
}

interface Character {
  id: number;
  name: string;
  age: number;
  appearance: string;
  personality: string[];
  hobbies: string[];
  mood: Mood;
  libidobLevel: string;
  sexualPersonality: string;
  imageUrl: string | null;
  isFictional: boolean;
}

interface Relationship {
  level: string;
  milestones_json: string;
}

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [character, setCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [relationship, setRelationship] = useState<Relationship | null>(null);
  const [currentMood, setCurrentMood] = useState<Mood>('neutral');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const [userName, setUserName] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [tempName, setTempName] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load character data
  useEffect(() => {
    async function loadCharacter() {
      try {
        const res = await fetch(`/api/characters/${id}`);
        if (!res.ok) {
          setError('Character not found');
          return;
        }
        const data = await res.json();
        setCharacter(data.character);
        setCurrentMood(data.character.mood || 'neutral');
        setRelationship(data.relationship);
      } catch {
        setError('Failed to load character');
      }
    }
    loadCharacter();
  }, [id]);

  // Load message history
  useEffect(() => {
    async function loadMessages() {
      try {
        const res = await fetch(`/api/messages/${id}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch {
        // No messages yet, that's fine
      }
    }
    loadMessages();
  }, [id]);

  // Check if user has set their name
  useEffect(() => {
    const stored = localStorage.getItem('companion_user_name');
    if (stored) {
      setUserName(stored);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    // If no user name, prompt for it
    if (!userName && messages.length === 0) {
      setShowNamePrompt(true);
      return;
    }

    setInput('');
    setIsLoading(true);
    setError('');

    // Optimistically add user message
    const userMsg: Message = {
      role: 'user',
      content: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: id,
          message: trimmed,
          userName: userName || undefined,
        }),
      });

      const data = await res.json();
      setIsTyping(false);

      if (!res.ok) {
        setError(data.error || 'Failed to send message');
        // Remove the optimistic message on error
        setMessages(prev => prev.slice(0, -1));
        return;
      }

      // Add assistant response
      const assistantMsg: Message = {
        role: 'assistant',
        content: data.response,
        mood_at_time: data.newMood,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);

      // Update mood
      if (data.newMood) {
        setCurrentMood(data.newMood);
        if (character) {
          setCharacter(prev => prev ? { ...prev, mood: data.newMood } : prev);
        }
      }
    } catch {
      setIsTyping(false);
      setError('Network error. Please try again.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function saveName() {
    if (tempName.trim()) {
      const n = tempName.trim();
      setUserName(n);
      localStorage.setItem('companion_user_name', n);
      setShowNamePrompt(false);
      // Now actually send the message
      setTimeout(() => sendMessage(), 100);
    }
  }

  if (error && !character) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-400">
        <div className="text-center">
          <div className="text-5xl mb-4">😔</div>
          <p className="text-xl mb-4">{error}</p>
          <Link href="/" className="text-purple-400 hover:text-purple-300 underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  const moodColor = getMoodColor(currentMood);
  const relationshipLevel = relationship?.level || 'stranger';

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header
        className="flex items-center gap-4 px-4 py-3 border-b backdrop-blur-sm sticky top-0 z-10"
        style={{
          borderColor: `${moodColor}33`,
          background: `linear-gradient(135deg, rgba(17,10,30,0.95) 0%, rgba(30,10,40,0.95) 100%)`,
        }}
      >
        {/* Back button */}
        <Link
          href="/"
          className="text-gray-400 hover:text-gray-200 transition-colors flex-shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>

        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0 shadow-lg overflow-hidden"
          style={{
            background: character.imageUrl
              ? 'transparent'
              : `radial-gradient(circle at 30% 30%, ${moodColor}80, ${moodColor}20)`,
            border: `2px solid ${moodColor}60`,
          }}
        >
          {character.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={character.imageUrl} alt={character.name} className="w-full h-full object-cover" />
          ) : (
            character.name[0].toUpperCase()
          )}
        </div>

        {/* Name & info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-white truncate">{character.name}</h1>
            <span className="text-xs text-gray-500 flex-shrink-0">{character.age}</span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <MoodIndicator mood={currentMood} showLabel size="sm" />
            <span
              className="text-xs px-2 py-0.5 rounded-full capitalize"
              style={{
                backgroundColor: '#6b728022',
                color: '#9ca3af',
                border: '1px solid #6b728044',
              }}
            >
              {relationshipLevel.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Name indicator */}
        {userName && (
          <div className="text-xs text-gray-500 flex-shrink-0 hidden sm:block">
            You: {userName}
          </div>
        )}
      </header>

      {/* Messages area */}
      <main className="flex-1 overflow-y-auto px-4 py-6" style={{
        background: 'linear-gradient(180deg, #030712 0%, #0a0614 100%)',
      }}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-2xl overflow-hidden"
              style={{
                background: character.imageUrl
                  ? 'transparent'
                  : `radial-gradient(circle at 30% 30%, ${moodColor}80, ${moodColor}20)`,
                border: `2px solid ${moodColor}60`,
              }}
            >
              {character.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={character.imageUrl} alt={character.name} className="w-full h-full object-cover" />
              ) : (
                character.name[0].toUpperCase()
              )}
            </div>
            <h2 className="text-xl font-semibold text-gray-200 mb-2">{character.name}</h2>
            <p className="text-gray-500 text-sm mb-1">{character.age} years old</p>
            {character.personality.length > 0 && (
              <div className="flex flex-wrap gap-1.5 justify-center mb-6 max-w-xs">
                {character.personality.slice(0, 4).map(trait => (
                  <span
                    key={trait}
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: `${moodColor}22`,
                      color: moodColor,
                      border: `1px solid ${moodColor}44`,
                    }}
                  >
                    {trait}
                  </span>
                ))}
              </div>
            )}
            <p className="text-gray-600 text-sm">
              Say hello to start the conversation
            </p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {messages.map((msg, i) => (
              <ChatBubble
                key={i}
                role={msg.role}
                content={msg.content}
                mood={msg.mood_at_time || (msg.role === 'assistant' ? currentMood : undefined)}
                timestamp={msg.created_at}
                characterName={msg.role === 'assistant' ? character.name : undefined}
              />
            ))}
            {isTyping && (
              <TypingIndicator characterName={character.name} mood={currentMood} />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Error banner */}
      {error && (
        <div className="px-4 py-2 bg-red-900/30 border-t border-red-700/30 text-red-300 text-sm text-center">
          {error}
          <button
            onClick={() => setError('')}
            className="ml-3 text-red-400 hover:text-red-200"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Input area */}
      <div
        className="px-4 py-4 border-t"
        style={{
          borderColor: `${moodColor}22`,
          background: 'rgba(5, 5, 15, 0.95)',
        }}
      >
        <div className="max-w-2xl mx-auto">
          <form onSubmit={sendMessage} className="flex gap-3 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${character.name}...`}
              rows={1}
              disabled={isLoading}
              className="flex-1 bg-gray-900 border border-gray-700 focus:border-purple-600/50 rounded-2xl px-4 py-3 text-white placeholder-gray-600 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-purple-600/20 disabled:opacity-50 min-h-[48px] max-h-[200px] overflow-y-auto"
              style={{
                height: 'auto',
              }}
              onInput={e => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg"
              style={{
                background: `linear-gradient(135deg, #7c3aed, #db2777)`,
              }}
            >
              {isLoading ? (
                <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </button>
          </form>
          <p className="text-gray-600 text-xs mt-2 text-center">
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* Name prompt modal */}
      {showNamePrompt && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-gray-900 border border-purple-800/50 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-2">What&apos;s your name?</h3>
            <p className="text-gray-400 text-sm mb-4">
              {character.name} would like to know who they&apos;re talking to.
            </p>
            <input
              type="text"
              value={tempName}
              onChange={e => setTempName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveName()}
              placeholder="Your name..."
              autoFocus
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowNamePrompt(false);
                  setUserName('');
                  // Send without name
                  setTimeout(() => sendMessage(), 100);
                }}
                className="flex-1 py-2.5 border border-gray-700 rounded-xl text-gray-400 hover:text-gray-200 hover:border-gray-600 text-sm transition-all"
              >
                Skip
              </button>
              <button
                onClick={saveName}
                className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl text-sm transition-all hover:from-purple-500 hover:to-pink-500"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
