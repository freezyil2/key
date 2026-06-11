'use client';

import { getMoodEmoji, getMoodColor, getMoodLabel } from '@/lib/moodEngine';
import type { Mood } from '@/lib/constitution';

interface MoodIndicatorProps {
  mood: Mood;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function MoodIndicator({ mood, showLabel = true, size = 'md' }: MoodIndicatorProps) {
  const emoji = getMoodEmoji(mood);
  const color = getMoodColor(mood);
  const label = getMoodLabel(mood);

  const sizeClasses = {
    sm: { dot: 'w-2 h-2', emoji: 'text-base', text: 'text-xs' },
    md: { dot: 'w-3 h-3', emoji: 'text-xl', text: 'text-sm' },
    lg: { dot: 'w-4 h-4', emoji: 'text-2xl', text: 'text-base' },
  };

  const classes = sizeClasses[size];

  return (
    <div className="flex items-center gap-2">
      {/* Pulsing dot */}
      <div className="relative flex items-center justify-center">
        <div
          className={`${classes.dot} rounded-full animate-pulse`}
          style={{ backgroundColor: color }}
        />
        <div
          className={`absolute ${classes.dot} rounded-full opacity-40 animate-ping`}
          style={{ backgroundColor: color }}
        />
      </div>

      {/* Emoji */}
      <span className={classes.emoji} role="img" aria-label={label}>
        {emoji}
      </span>

      {/* Label */}
      {showLabel && (
        <span
          className={`${classes.text} font-medium`}
          style={{ color }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

// Compact version just for inline use
export function MoodBadge({ mood }: { mood: Mood }) {
  const color = getMoodColor(mood);
  const label = getMoodLabel(mood);
  const emoji = getMoodEmoji(mood);

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        backgroundColor: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      <span>{emoji}</span>
      <span>{label}</span>
    </span>
  );
}
