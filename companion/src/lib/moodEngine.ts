// moodEngine.ts — mood state machine for AI companions
import type { Mood } from './constitution';

// Keywords/patterns that nudge mood in various directions
const MOOD_TRIGGERS = {
  happy: [
    /\b(love|adore|amazing|wonderful|great|awesome|fantastic|beautiful|perfect|glad|happy|joy|smile|laugh|fun|exciting)\b/i,
    /[😊😄😁🥰❤️💕✨🎉]/,
  ],
  angry: [
    /\b(hate|stupid|idiot|shut up|leave me alone|whatever|don't care|liar|lied|cheated|betrayed|useless|pathetic)\b/i,
    /[😠😡🤬]/,
    /\b(why did you|how dare|i can't believe you)\b/i,
  ],
  romantic: [
    /\b(miss you|thinking of you|beautiful|gorgeous|kiss|hold you|love you|together|forever|heart|feeling for you)\b/i,
    /[💋💕💖💗💓🫦🥺]/,
  ],
  playful: [
    /\b(haha|lol|lmao|joke|tease|silly|funny|prank|bet you|dare|game|play)\b/i,
    /[😜😝🤪😂🙃]/,
  ],
  cold: [
    /\b(fine|ok|whatever|sure|yeah|k |don't bother|not now|busy|leave|go away)\b/i,
    /\b(i've been talking to|my ex|another girl|another guy|she said|he said)\b/i,
  ],
  aroused: [
    /\b(sexy|hot|turn(ed)? on|desire|want you|need you|body|touch|feel you|intimate|sensual|tonight)\b/i,
    /[🔥😈💦🫦]/,
  ],
  jealous: [
    /\b(she|he|my (ex|friend|classmate|coworker)|another (girl|guy|person)|talked to|hung out with|spent time with)\b/i,
    /\b(prettier|more fun|better than me|compared to)\b/i,
  ],
  neutral: [
    /\b(how are you|what's up|so |anyway|by the way|just checking|wanted to say)\b/i,
  ],
};

// Mood transition probabilities — some moods are "sticky"
const MOOD_STICKINESS: Record<Mood, number> = {
  neutral: 0.3,   // easy to change
  happy: 0.5,     // moderate stickiness
  angry: 0.6,     // hard to snap out of quickly
  romantic: 0.5,
  playful: 0.4,
  cold: 0.65,     // cold is stubborn
  aroused: 0.5,
  jealous: 0.6,   // jealousy lingers
};

// Mood "gravity" — what mood does this mood naturally drift toward over time
const MOOD_DRIFT: Record<Mood, Mood> = {
  neutral: 'neutral',
  happy: 'neutral',
  angry: 'cold',      // anger fades to coldness
  romantic: 'happy',
  playful: 'happy',
  cold: 'neutral',    // cold eventually warms up
  aroused: 'romantic',
  jealous: 'cold',    // jealousy hardens to coldness
};

function detectMoodFromText(text: string): Mood | null {
  // Count triggers for each mood
  const scores: Partial<Record<Mood, number>> = {};

  for (const [mood, patterns] of Object.entries(MOOD_TRIGGERS)) {
    let score = 0;
    for (const pattern of patterns) {
      if (pattern.test(text)) score += 1;
    }
    if (score > 0) {
      scores[mood as Mood] = score;
    }
  }

  if (Object.keys(scores).length === 0) return null;

  // Return the mood with the highest score
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0] as Mood;
}

/**
 * Update mood based on message content and time since last interaction
 */
export function updateMood(
  currentMood: Mood,
  messageContent: string,
  timeSinceLastMessageMs: number = 0,
  libidoBoost: boolean = false
): Mood {
  const stickiness = MOOD_STICKINESS[currentMood];

  // Apply time-based drift — if it's been a while, mood drifts toward natural state
  let effectiveMood = currentMood;
  const hoursApart = timeSinceLastMessageMs / (1000 * 60 * 60);

  if (hoursApart > 2 && Math.random() > 0.5) {
    // Drift toward the natural next state
    effectiveMood = MOOD_DRIFT[currentMood];
  }

  // Detect mood from message
  const detectedMood = detectMoodFromText(messageContent);

  if (!detectedMood) {
    return effectiveMood; // No trigger detected, keep current/drifted mood
  }

  // Apply stickiness — current mood resists change
  if (Math.random() < stickiness && detectedMood !== effectiveMood) {
    // Mood resists change this time
    return effectiveMood;
  }

  // Libido boost — if libido is high and conditions are right, lean toward aroused/romantic
  if (libidoBoost && (detectedMood === 'happy' || detectedMood === 'romantic') && Math.random() > 0.5) {
    return Math.random() > 0.5 ? 'aroused' : 'romantic';
  }

  return detectedMood;
}

/**
 * Parse mood from Claude's response text (for server-side mood inference)
 */
export function parseMoodFromResponse(response: string): Mood {
  const cleaned = response.trim().toLowerCase();
  const validMoods: Mood[] = ['neutral', 'happy', 'angry', 'romantic', 'playful', 'cold', 'aroused', 'jealous'];

  for (const mood of validMoods) {
    if (cleaned.includes(mood)) return mood;
  }

  return 'neutral';
}

/**
 * Get emoji representation of mood for UI
 */
export function getMoodEmoji(mood: Mood): string {
  const emojiMap: Record<Mood, string> = {
    neutral: '😐',
    happy: '😄',
    angry: '😠',
    romantic: '🥰',
    playful: '😜',
    cold: '🥶',
    aroused: '😈',
    jealous: '😒',
  };
  return emojiMap[mood];
}

/**
 * Get color class for mood indicator
 */
export function getMoodColor(mood: Mood): string {
  const colorMap: Record<Mood, string> = {
    neutral: '#9ca3af',    // gray
    happy: '#fbbf24',      // yellow
    angry: '#ef4444',      // red
    romantic: '#ec4899',   // pink
    playful: '#a78bfa',    // purple
    cold: '#60a5fa',       // blue
    aroused: '#f97316',    // orange
    jealous: '#84cc16',    // lime
  };
  return colorMap[mood];
}

/**
 * Get mood label for display
 */
export function getMoodLabel(mood: Mood): string {
  const labelMap: Record<Mood, string> = {
    neutral: 'Neutral',
    happy: 'Happy',
    angry: 'Angry',
    romantic: 'Romantic',
    playful: 'Playful',
    cold: 'Distant',
    aroused: 'Passionate',
    jealous: 'Jealous',
  };
  return labelMap[mood];
}
