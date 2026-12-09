import {
  Bone,
  Brain,
  Droplets,
  Dumbbell,
  FlaskConical,
  Heart,
  Layers,
  ShieldPlus,
  Utensils,
  Waves,
  Wind,
  type LucideIcon,
} from 'lucide-react';

/**
 * Visual identity per anatomy system, keyed by the first segment of the API slug
 * (for example `skeletal-system` → `skeletal`).
 *
 * These are presentation tokens only. Every system name, description and topic
 * count on the dashboard still comes from the API.
 */
interface SystemVisual {
  color: string;
  icon: LucideIcon;
}

const visuals: Record<string, SystemVisual> = {
  skeletal: { color: '#f6c177', icon: Bone },
  muscular: { color: '#fb923c', icon: Dumbbell },
  nervous: { color: '#a78bfa', icon: Brain },
  cardiovascular: { color: '#f87171', icon: Heart },
  respiratory: { color: '#38bdf8', icon: Wind },
  digestive: { color: '#34d399', icon: Utensils },
  urinary: { color: '#fbbf24', icon: Droplets },
  reproductive: { color: '#f472b6', icon: Waves },
  integumentary: { color: '#fbbf24', icon: ShieldPlus },
  endocrine: { color: '#22d3ee', icon: FlaskConical },
  lymphatic: { color: '#60a5fa', icon: ShieldPlus },
};

const fallback: SystemVisual = { color: '#38bdf8', icon: Layers };

export const getSystemVisual = (slug: string | undefined): SystemVisual => {
  if (!slug) return fallback;
  const key = slug.split('-')[0].toLowerCase();
  return visuals[key] ?? fallback;
};
