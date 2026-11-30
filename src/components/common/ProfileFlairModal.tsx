import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Check, User, Activity, Radio, Sliders } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { AvatarGlow, ListeningMood, BottomVisualizerStyle } from '../../types';
import { cn } from '../../utils/cn';

interface ProfileFlairModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GLOW_OPTIONS: { id: AvatarGlow; label: string; ringClass: string }[] = [
  { id: 'rainbow',   label: 'Rainbow Flow', ringClass: 'avatar-ring-rainbow' },
  { id: 'neon',      label: 'Cyber Neon',   ringClass: 'avatar-ring-neon' },
  { id: 'gold',      label: 'Aura Gold',    ringClass: 'avatar-ring-gold' },
  { id: 'fire',      label: 'Solar Fire',   ringClass: 'avatar-ring-fire' },
  { id: 'starlight', label: 'Starlight',    ringClass: 'avatar-ring-starlight' },
  { id: 'none',      label: 'Clean',        ringClass: 'bg-surface-3' },
];

const MOOD_OPTIONS: { id: ListeningMood; emoji: string; desc: string }[] = [
  { id: 'Locked In',        emoji: '🧠', desc: 'Focus & deep flow' },
  { id: 'Late Night Drive', emoji: '🌙', desc: 'Cruising through the dark' },
  { id: 'Chilling',         emoji: '☕', desc: 'Relaxing ambient vibes' },
  { id: 'In My Feels',      emoji: '🌧️', desc: 'Emotional deep dive' },
  { id: 'Coding Mode',      emoji: '💻', desc: 'Synthesizing features' },
  { id: 'Gym Beast',        emoji: '⚡', desc: 'High adrenaline beats' },
];

const VIZ_OPTIONS: { id: BottomVisualizerStyle; label: string; icon: string }[] = [
  { id: 'bars',      label: 'EQ Bars',   icon: '📊' },
  { id: 'wave',      label: 'Waveform',  icon: '〰️' },
  { id: 'vinyl',     label: 'Spin Vinyl',icon: '💿' },
  { id: 'particles', label: 'Particles', icon: '✨' },
];

export const ProfileFlairModal: React.FC<ProfileFlairModalProps> = ({ isOpen, onClose }) => {
  const { userPreferences, updatePreferences } = useLibrary();

  if (!isOpen) return null;

  const currentGlow = userPreferences.avatarGlow || 'rainbow';
  const currentMood = userPreferences.listeningMood || 'Locked In';
  const userName = userPreferences.userName || 'Alex Rivers';
  const currentViz = userPreferences.bottomVisualizerStyle || 'bars';

  const activeRingClass =
    GLOW_OPTIONS.find(g => g.id === currentGlow)?.ringClass || 'avatar-ring-rainbow';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-surface/95 p-6 shadow-2xl backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-contrast">
                <Sparkles size={18} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">Profile & Room Flair</h2>
                <p className="text-xs text-muted">Customize your avatar aura, mood badge & visualizer</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-5 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar pr-1">
            {/* Live Profile Card Preview */}
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2/60 p-4">
              {/* Avatar with animated gradient ring */}
              <div className="relative p-[3px] rounded-full overflow-hidden shrink-0">
                <div className={cn('absolute inset-0 rounded-full', activeRingClass)} />
                <div className="relative h-14 w-14 rounded-full bg-surface-3 flex items-center justify-center text-xl font-bold text-ink shadow-inner">
                  {userName.charAt(0).toUpperCase()}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userName}
                    onChange={e => updatePreferences({ userName: e.target.value })}
                    className="w-full bg-transparent text-sm font-bold text-ink focus:outline-none border-b border-line pb-0.5"
                    placeholder="Your listener name"
                  />
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold text-accent shadow-xs">
                  <span>{MOOD_OPTIONS.find(m => m.id === currentMood)?.emoji}</span>
                  <span>{currentMood}</span>
                </div>
              </div>
            </div>

            {/* Avatar Glow Ring Picker */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-faint mb-2.5">
                Animated Avatar Aura
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GLOW_OPTIONS.map(glow => {
                  const isActive = currentGlow === glow.id;
                  return (
                    <button
                      key={glow.id}
                      type="button"
                      onClick={() => updatePreferences({ avatarGlow: glow.id })}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-semibold transition-all',
                        isActive
                          ? 'border-accent bg-accent/15 text-accent shadow-xs'
                          : 'border-line text-muted hover:border-line-strong hover:text-ink'
                      )}
                    >
                      <div className="relative p-[2px] rounded-full overflow-hidden shrink-0">
                        <div className={cn('h-5 w-5 rounded-full', glow.ringClass)} />
                      </div>
                      <span className="truncate flex-1">{glow.label}</span>
                      {isActive && <Check size={14} className="text-accent shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Listening Status Mood Badge */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-faint mb-2.5">
                Listening Mood Badge
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MOOD_OPTIONS.map(mood => {
                  const isActive = currentMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => updatePreferences({ listeningMood: mood.id })}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border p-2.5 text-left transition-all',
                        isActive
                          ? 'border-accent bg-accent/15 text-ink shadow-xs'
                          : 'border-line text-muted hover:border-line-strong hover:text-ink'
                      )}
                    >
                      <span className="text-lg">{mood.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate text-ink">{mood.id}</p>
                        <p className="text-[10px] text-faint truncate">{mood.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Visualizer Style */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-faint mb-2.5">
                Bottom Bar Visualizer Style
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VIZ_OPTIONS.map(viz => {
                  const isActive = currentViz === viz.id;
                  return (
                    <button
                      key={viz.id}
                      type="button"
                      onClick={() => updatePreferences({ bottomVisualizerStyle: viz.id })}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-all text-center',
                        isActive
                          ? 'border-accent bg-accent/15 text-accent shadow-xs'
                          : 'border-line text-muted hover:border-line-strong hover:text-ink'
                      )}
                    >
                      <span className="text-xl">{viz.icon}</span>
                      <span>{viz.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-line pt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-accent px-5 py-2 text-xs font-bold text-accent-contrast shadow-md hover:bg-accent-hover transition-colors"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
