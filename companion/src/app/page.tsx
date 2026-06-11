import Link from 'next/link';
import { getAllCharacters } from '@/lib/db';
import { getMoodEmoji, getMoodColor, getMoodLabel } from '@/lib/moodEngine';
import type { Mood } from '@/lib/constitution';

export const dynamic = 'force-dynamic';

function RelationshipBadge({ level }: { level: string }) {
  const labels: Record<string, string> = {
    stranger: 'Stranger',
    acquaintance: 'Acquaintance',
    friend: 'Friend',
    close_friend: 'Close Friend',
    partner: 'Partner',
    lover: 'Lover',
  };
  const colors: Record<string, string> = {
    stranger: '#6b7280',
    acquaintance: '#a78bfa',
    friend: '#60a5fa',
    close_friend: '#34d399',
    partner: '#f472b6',
    lover: '#ec4899',
  };
  const color = colors[level] || '#6b7280';
  const label = labels[level] || level;

  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        backgroundColor: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      {label}
    </span>
  );
}

export default function Home() {
  const characters = getAllCharacters();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-950/60 to-pink-950/60 border-b border-purple-800/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
              Companion
            </h1>
            <p className="text-gray-500 text-xs mt-0.5">Your AI companions</p>
          </div>
          <Link
            href="/create"
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-purple-900/30 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Companion
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10">
        {characters.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="text-7xl mb-6">💝</div>
            <h2 className="text-3xl font-bold text-gray-200 mb-3">No companions yet</h2>
            <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
              Create your first companion — a custom character or a fictional one you love — and start a conversation that remembers, feels, and grows.
            </p>
            <Link
              href="/create"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-2xl shadow-xl shadow-purple-900/30 transition-all text-lg"
            >
              Create Your First Companion
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-200">Your Companions</h2>
              <p className="text-gray-500 text-sm mt-1">{characters.length} companion{characters.length !== 1 ? 's' : ''}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {characters.map(character => {
                const mood = character.mood as Mood;
                const moodColor = getMoodColor(mood);
                const moodEmoji = getMoodEmoji(mood);
                const moodLabel = getMoodLabel(mood);

                return (
                  <Link
                    key={character.id}
                    href={`/chat/${character.id}`}
                    className="group relative bg-gray-900/60 border border-gray-800 hover:border-purple-700/50 rounded-2xl overflow-hidden transition-all hover:shadow-xl hover:shadow-purple-900/20 hover:-translate-y-0.5"
                  >
                    {/* Mood color accent bar */}
                    <div
                      className="absolute top-0 left-0 right-0 h-0.5"
                      style={{ backgroundColor: moodColor }}
                    />

                    {/* Avatar area */}
                    <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 aspect-[4/3] flex items-center justify-center overflow-hidden">
                      {character.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={character.imageUrl}
                          alt={character.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold text-white shadow-2xl"
                          style={{
                            background: `radial-gradient(circle at 30% 30%, ${moodColor}80, ${moodColor}20)`,
                            border: `2px solid ${moodColor}60`,
                          }}
                        >
                          {character.name[0].toUpperCase()}
                        </div>
                      )}

                      {/* Mood badge overlay */}
                      <div className="absolute bottom-2 right-2">
                        <span
                          className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium backdrop-blur-sm"
                          style={{
                            backgroundColor: `${moodColor}33`,
                            border: `1px solid ${moodColor}66`,
                            color: moodColor,
                          }}
                        >
                          <span>{moodEmoji}</span>
                          <span>{moodLabel}</span>
                        </span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-white text-lg leading-tight">
                            {character.name}
                          </h3>
                          <p className="text-gray-400 text-sm">
                            {character.age} years old
                            {character.isFictional && (
                              <span className="ml-2 text-xs text-purple-400">Fictional</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {character.personality.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {character.personality.slice(0, 3).map(trait => (
                            <span
                              key={trait}
                              className="text-xs px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-800/50"
                            >
                              {trait}
                            </span>
                          ))}
                        </div>
                      )}

                      {character.appearance && (
                        <p className="text-gray-500 text-xs line-clamp-2 mb-3">
                          {character.appearance}
                        </p>
                      )}

                      <div className="flex items-center justify-between">
                        <RelationshipBadge level="stranger" />
                        <span className="text-purple-400 text-sm font-medium group-hover:text-purple-300 transition-colors">
                          Chat →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
