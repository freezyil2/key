'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PERSONALITY_OPTIONS = [
  'Shy', 'Bold', 'Romantic', 'Playful', 'Intellectual', 'Funny',
  'Mysterious', 'Caring', 'Independent', 'Adventurous', 'Sensitive',
  'Confident', 'Dominant', 'Submissive', 'Creative', 'Serious',
];

const HOBBY_OPTIONS = [
  'Reading', 'Gaming', 'Cooking', 'Dancing', 'Music', 'Art',
  'Fitness', 'Travel', 'Photography', 'Movies', 'Yoga', 'Writing',
  'Fashion', 'Sports', 'Nature', 'Technology',
];

const SEXUAL_PERSONALITY_OPTIONS = [
  { value: 'vanilla', label: 'Vanilla — Sweet and loving' },
  { value: 'adventurous', label: 'Adventurous — Open and explorative' },
  { value: 'dominant', label: 'Dominant — Takes charge' },
  { value: 'submissive', label: 'Submissive — Surrenders willingly' },
  { value: 'playful', label: 'Playful — Fun and teasing' },
];

const LIBIDO_OPTIONS = [
  { value: 'low', label: 'Low — Focused on emotional connection' },
  { value: 'medium', label: 'Medium — Balanced desire' },
  { value: 'high', label: 'High — Persistent attraction' },
  { value: 'very_high', label: 'Very High — Intense desire' },
];

export default function CharacterBuilder() {
  const router = useRouter();
  const [isFictional, setIsFictional] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fictional character fields
  const [fictionalName, setFictionalName] = useState('');

  // Custom character fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [appearance, setAppearance] = useState('');
  const [personality, setPersonality] = useState<string[]>([]);
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [backstory, setBackstory] = useState('');
  const [sexualPersonality, setSexualPersonality] = useState('vanilla');
  const [libidobLevel, setLibidobLevel] = useState('medium');

  function togglePersonality(trait: string) {
    setPersonality(prev =>
      prev.includes(trait) ? prev.filter(p => p !== trait) : [...prev, trait]
    );
  }

  function toggleHobby(hobby: string) {
    setHobbies(prev =>
      prev.includes(hobby) ? prev.filter(h => h !== hobby) : [...prev, hobby]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let body;

      if (isFictional) {
        if (!fictionalName.trim()) {
          setError('Please enter a character name');
          setIsLoading(false);
          return;
        }

        // Auto-generate profile from fictional character name
        body = {
          name: fictionalName.trim(),
          age: 25,
          appearance: `${fictionalName} as they appear in their original story, adapted to real life.`,
          personality: ['Mysterious', 'Romantic', 'Bold'],
          hobbies: ['Adventure', 'Reading', 'Music'],
          backstory: '',
          libidobLevel: 'medium',
          sexualPersonality: 'vanilla',
          isFictional: true,
          originalName: fictionalName.trim(),
        };
      } else {
        if (!name.trim()) {
          setError('Name is required');
          setIsLoading(false);
          return;
        }

        const parsedAge = parseInt(age, 10);
        if (isNaN(parsedAge) || parsedAge < 18) {
          setError('Age must be 18 or older');
          setIsLoading(false);
          return;
        }

        body = {
          name: name.trim(),
          age: parsedAge,
          appearance: appearance.trim(),
          personality,
          hobbies,
          backstory: backstory.trim(),
          libidobLevel,
          sexualPersonality,
          isFictional: false,
        };
      }

      const res = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create character');
        return;
      }

      // Navigate to the chat page for this character
      router.push(`/chat/${data.character.id}`);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-950/50 to-pink-950/50 border-b border-purple-800/30">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
            Create Your Companion
          </h1>
          <p className="text-gray-400 mt-2">
            Build a custom character or bring a fictional one to life
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Toggle: Custom vs Fictional */}
        <div className="flex gap-2 mb-8 p-1 bg-gray-900 rounded-xl">
          <button
            type="button"
            onClick={() => setIsFictional(false)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              !isFictional
                ? 'bg-purple-700 text-white shadow-lg shadow-purple-900/50'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Custom Character
          </button>
          <button
            type="button"
            onClick={() => setIsFictional(true)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              isFictional
                ? 'bg-pink-700 text-white shadow-lg shadow-pink-900/50'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Fictional Character
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isFictional ? (
            /* ── Fictional Character Mode ── */
            <div className="space-y-4">
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-semibold text-pink-300 mb-4">Fictional Character</h2>
                <p className="text-gray-400 text-sm mb-4">
                  Enter the name of an existing character (anime, TV, movie, book) and we&apos;ll bring them to life with a generated personality.
                </p>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Character Name
                  </label>
                  <input
                    type="text"
                    value={fictionalName}
                    onChange={e => setFictionalName(e.target.value)}
                    placeholder="e.g. Hinata Hyuga, Daenerys Targaryen..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500/30"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* ── Custom Character Mode ── */
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-purple-300">Basic Info</h2>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Her name..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Age * (18+)</label>
                    <input
                      type="number"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      min={18}
                      max={99}
                      placeholder="Age..."
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Appearance</label>
                  <textarea
                    value={appearance}
                    onChange={e => setAppearance(e.target.value)}
                    placeholder="Describe her appearance — hair color, eyes, build, style..."
                    rows={3}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Backstory (optional)</label>
                  <textarea
                    value={backstory}
                    onChange={e => setBackstory(e.target.value)}
                    placeholder="Her background, where she grew up, what shaped her..."
                    rows={3}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 resize-none"
                  />
                </div>
              </div>

              {/* Personality */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-semibold text-purple-300 mb-4">Personality Traits</h2>
                <div className="flex flex-wrap gap-2">
                  {PERSONALITY_OPTIONS.map(trait => (
                    <button
                      key={trait}
                      type="button"
                      onClick={() => togglePersonality(trait)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        personality.includes(trait)
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 border border-gray-700'
                      }`}
                    >
                      {trait}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hobbies */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-semibold text-purple-300 mb-4">Hobbies & Interests</h2>
                <div className="flex flex-wrap gap-2">
                  {HOBBY_OPTIONS.map(hobby => (
                    <button
                      key={hobby}
                      type="button"
                      onClick={() => toggleHobby(hobby)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        hobbies.includes(hobby)
                          ? 'bg-pink-700 text-white shadow-md shadow-pink-900/50'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 border border-gray-700'
                      }`}
                    >
                      {hobby}
                    </button>
                  ))}
                </div>
              </div>

              {/* Intimacy Settings */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-semibold text-purple-300">Intimacy Profile</h2>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Sexual Personality</label>
                  <select
                    value={sexualPersonality}
                    onChange={e => setSexualPersonality(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                  >
                    {SEXUAL_PERSONALITY_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Libido Level</label>
                  <select
                    value={libidobLevel}
                    onChange={e => setLibidobLevel(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30"
                  >
                    {LIBIDO_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="bg-red-900/20 border border-red-700/50 rounded-lg px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-purple-900/30 transition-all text-base"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Creating...
              </span>
            ) : (
              'Create Companion'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
