import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Music2,
  Palette,
  Sliders,
  LayoutDashboard,
  Tv2,
  Zap,
  Sparkles,
  Mic,
  SlidersHorizontal,
  House,
  RotateCcw,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { Switch } from '../components/ui/Switch';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  DeckMode,
  VisualizerMode,
  FontChoice,
  ThemePalette,
  AudioPreset,
  DashboardSectionConfig,
  VibePreset,
  LyricTheme,
  BottomVisualizerStyle
} from '../types';
import { cn } from '../utils/cn';

const settingCard = 'rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-line-strong';

type SettingsCategory = 'appearance' | 'player' | 'audio' | 'home' | 'reset';

const SETTINGS_CATEGORIES: {
  id: SettingsCategory;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
}[] = [
  { id: 'appearance', label: 'Appearance', description: 'Make LYRA feel like yours', icon: Palette },
  { id: 'player', label: 'Player', description: 'Deck, lyrics and visualizer', icon: Music2 },
  { id: 'audio', label: 'Audio', description: 'Playback and sound', icon: SlidersHorizontal },
  { id: 'home', label: 'Home screen', description: 'Arrange your dashboard', icon: House },
  { id: 'reset', label: 'Reset', description: 'Restore your defaults', icon: RotateCcw },
];

// ─── Palette config ──────────────────────────────────────────────────────────
const PALETTES: { id: ThemePalette; label: string; swatch: string }[] = [
  { id: 'purple',     label: 'Purple',     swatch: '#8b5cf6' },
  { id: 'emerald',    label: 'Emerald',    swatch: '#10b981' },
  { id: 'amber',      label: 'Amber',      swatch: '#f59e0b' },
  { id: 'cyan',       label: 'Cyan',       swatch: '#06b6d4' },
  { id: 'rose',       label: 'Rose',       swatch: '#f43f5e' },
  { id: 'monochrome', label: 'Mono',       swatch: '#94a3b8' },
];

// ─── Deck mode config ─────────────────────────────────────────────────────────
const DECK_MODES: { id: DeckMode; label: string; emoji: string; desc: string }[] = [
  { id: 'modern',   label: 'Modern',   emoji: '🖼️', desc: 'Clean album art' },
  { id: 'vinyl',    label: 'Vinyl',    emoji: '🎵', desc: 'Spinning record' },
  { id: 'cassette', label: 'Cassette', emoji: '📼', desc: 'Turning reels' },
  { id: 'cd',       label: 'CD',       emoji: '💿', desc: 'Iridescent disc' },
  { id: 'winamp',   label: 'Winamp',   emoji: '🖥️', desc: 'Retro terminal' },
];

// ─── Visualizer mode config ───────────────────────────────────────────────────
const VIZ_MODES: { id: VisualizerMode; label: string; emoji: string }[] = [
  { id: 'bars',    label: 'Bars',    emoji: '📊' },
  { id: 'wave',    label: 'Wave',    emoji: '〰️' },
  { id: 'circle',  label: 'Circle',  emoji: '🔵' },
  { id: 'minimal', label: 'Minimal', emoji: '➖' },
];

// ─── Audio preset config ──────────────────────────────────────────────────────
const AUDIO_PRESETS: { id: AudioPreset; label: string; desc: string }[] = [
  { id: 'flat',       label: 'Flat',        desc: 'No EQ adjustments' },
  { id: 'late-night', label: 'Late Night',  desc: 'Warm bass, smooth highs' },
  { id: 'lofi',       label: 'Lo-Fi',       desc: 'Cozy & muffled vibe' },
  { id: 'bass-boost', label: 'Bass Boost',  desc: 'Deep low-end punch' },
  { id: 'vocal-air',  label: 'Vocal Air',   desc: 'Crisp mids & presence' },
];

// ─── Font config ───────────────────────────────────────────────────────────────
const FONTS: { id: FontChoice; label: string; previewClass: string; sample: string }[] = [
  { id: 'sans',  label: 'Sans',  previewClass: 'font-sans',  sample: 'Aa LYRA' },
  { id: 'serif', label: 'Serif', previewClass: 'font-serif', sample: 'Aa LYRA' },
  { id: 'mono',  label: 'Mono',  previewClass: 'font-mono',  sample: 'Aa LYRA' },
];

const VIBE_PRESETS: { id: VibePreset; label: string; description: string; swatch: string }[] = [
  { id: 'midnight-glass', label: 'Midnight', description: 'Deep glass and violet light', swatch: 'linear-gradient(135deg,#111827,#7c3aed)' },
  { id: 'retro-cassette', label: 'Cassette', description: 'Warm film and sunset tones', swatch: 'linear-gradient(135deg,#3f2a20,#e88a5a)' },
  { id: 'cyber-neon', label: 'Cyber', description: 'Electric cyan on graphite', swatch: 'linear-gradient(135deg,#071c24,#10d7d7)' },
  { id: 'paper-minimal', label: 'Paper', description: 'Soft, airy, and minimal', swatch: 'linear-gradient(135deg,#f7f4ee,#cbd5e1)' },
];

const LYRIC_THEMES: { id: LyricTheme; label: string }[] = [
  { id: 'karaoke-spotlight', label: 'Spotlight' },
  { id: 'floating-bubbles', label: 'Bubbles' },
  { id: 'minimalist-subtitles', label: 'Subtitles' },
];

const BOTTOM_VISUALIZERS: { id: BottomVisualizerStyle; label: string }[] = [
  { id: 'bars', label: 'Bars' },
  { id: 'wave', label: 'Wave' },
  { id: 'vinyl', label: 'Vinyl' },
  { id: 'particles', label: 'Particles' },
];

// ─── Speed stops ─────────────────────────────────────────────────────────────
const SPEED_STOPS = [
  { value: 0.75, label: '0.75×' },
  { value: 0.85, label: 'Slowed' },
  { value: 1.0,  label: 'Normal' },
  { value: 1.25, label: '1.25×' },
  { value: 1.5,  label: 'Nightcore' },
];

// ─── Collapsible section wrapper ──────────────────────────────────────────────
const HubSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}> = ({ icon, title, subtitle, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  const shouldReduceMotion = useReducedMotion();
  return (
    <section className="space-y-4">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface/65 p-4 text-left transition-colors duration-200 hover:border-line-strong hover:bg-surface"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/15 bg-accent/10 text-accent">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <p className="text-xs text-muted">{subtitle}</p>
        </div>
        <span className="text-[11px] font-medium text-faint">{open ? 'Hide' : 'Show'}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex text-faint"
        >
          <ChevronDown size={16} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="section-content"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-3 overflow-hidden md:grid-cols-2"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export const CustomizationPage: React.FC = () => {
  const { userPreferences, updatePreferences } = useLibrary();
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>('appearance');
  const shouldReduceMotion = useReducedMotion();

  // ── Dashboard section reorder helpers ────────────────────────────────────
  const moveSection = (index: number, dir: 'up' | 'down') => {
    const sections = [...userPreferences.dashboardSections];
    const swap = dir === 'up' ? index - 1 : index + 1;
    if (swap < 0 || swap >= sections.length) return;
    [sections[index], sections[swap]] = [sections[swap], sections[index]];
    updatePreferences({ dashboardSections: sections });
  };

  const toggleSection = (id: DashboardSectionConfig['id']) => {
    const sections = userPreferences.dashboardSections.map(s =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    updatePreferences({ dashboardSections: sections });
  };

  return (
    <div className="max-w-2xl space-y-10">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-faint">Settings</p>
        <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">Customize</h1>
        <p className="mt-2 text-sm text-muted">Shape how LYRA looks, sounds, and feels.</p>
      </header>

      {/* ── 1. THEME & COLORS ─────────────────────────────────────────── */}
      <HubSection icon={<Palette size={16} />} title="Theme & Colors" subtitle="Palettes, accent and visual texture">

        {/* Light / Dark / OLED */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Theme</p>
          <div className="flex flex-wrap gap-2">
            {(['light', 'dark', 'oled'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => updatePreferences({ theme: t })}
                aria-pressed={userPreferences.theme === t}
                className={cn(
                  'flex flex-1 items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium capitalize transition-colors',
                  userPreferences.theme === t
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:text-ink'
                )}
              >
                {t === 'oled' ? 'OLED Black' : t}
                {userPreferences.theme === t && <Check size={14} className="text-accent" />}
              </button>
            ))}
          </div>
        </div>

        {/* Color palette */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Accent palette</p>
          <div className="flex flex-wrap gap-2">
            {PALETTES.map(p => {
              const active = userPreferences.themePalette === p.id && !userPreferences.customAccentColor;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => updatePreferences({ themePalette: p.id, customAccentColor: undefined })}
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors',
                    active ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:border-line-strong hover:text-ink'
                  )}
                >
                  <span
                    className="h-7 w-7 rounded-full border-2 border-white/20 shadow-sm"
                    style={{ background: p.swatch }}
                  />
                  {p.label}
                  {active && <Check size={11} className="text-accent" />}
                </button>
              );
            })}
          </div>

          {/* Custom accent color */}
          <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
            <label htmlFor="custom-accent" className="flex-1 text-sm font-medium text-ink">
              Custom accent color
              <span className="ml-2 text-xs text-muted">hex or any CSS color</span>
            </label>
            <div className="flex items-center gap-2">
              {userPreferences.customAccentColor && (
                <button
                  type="button"
                  onClick={() => updatePreferences({ customAccentColor: undefined })}
                  className="text-xs text-muted underline"
                >
                  Clear
                </button>
              )}
              <input
                id="custom-accent"
                type="color"
                value={userPreferences.customAccentColor ?? '#8b5cf6'}
                onChange={e => updatePreferences({ customAccentColor: e.target.value })}
                className="h-9 w-16 cursor-pointer rounded-lg border border-line bg-transparent p-1"
              />
            </div>
          </div>
        </div>

        {/* Font choice */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Font style</p>
          <div className="flex gap-2">
            {FONTS.map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => updatePreferences({ fontChoice: f.id })}
                aria-pressed={userPreferences.fontChoice === f.id}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-xl border py-3 text-sm transition-colors',
                  userPreferences.fontChoice === f.id
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-line text-muted hover:text-ink'
                )}
              >
                <span className={cn('text-xl font-bold leading-none', f.previewClass)}>{f.sample}</span>
                <span className="text-xs">{f.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Experience presets */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Experience preset</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {VIBE_PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => updatePreferences({ vibePreset: preset.id })}
                aria-pressed={userPreferences.vibePreset === preset.id}
                className={cn(
                  'overflow-hidden rounded-2xl border text-left transition-all',
                  userPreferences.vibePreset === preset.id
                    ? 'border-accent ring-2 ring-accent/15'
                    : 'border-line hover:-translate-y-0.5 hover:border-line-strong'
                )}
              >
                <span
                  className="block h-16 border-b border-white/10"
                  style={{ background: preset.swatch }}
                />
                <span className="block p-3">
                  <span className="block text-xs font-semibold text-ink">{preset.label}</span>
                  <span className="mt-1 block text-[10px] leading-tight text-muted">{preset.description}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Visual toggles */}
        <div className={cn(settingCard, 'divide-y divide-line space-y-0')}>
          <div className="flex items-center justify-between pb-3.5">
            <div>
              <p className="text-sm font-semibold text-ink">Reactive background</p>
              <p className="text-xs text-muted">Canvas shifts with album art colors</p>
            </div>
            <Switch
              checked={userPreferences.reactiveBackground}
              onChange={v => updatePreferences({ reactiveBackground: v })}
              label="Toggle reactive background"
            />
          </div>
          <div className="flex items-center justify-between pt-3.5">
            <div>
              <p className="text-sm font-semibold text-ink">Film grain</p>
              <p className="text-xs text-muted">Subtle noise texture overlay</p>
            </div>
            <Switch
              checked={userPreferences.filmGrain}
              onChange={v => updatePreferences({ filmGrain: v })}
              label="Toggle film grain"
            />
          </div>
        </div>
      </HubSection>

      {/* ── 2. NOW PLAYING SCREEN ──────────────────────────────────────── */}
      <HubSection icon={<Tv2 size={16} />} title="Now Playing Screen" subtitle="Deck style and visualizer">

        {/* Deck mode */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Deck mode</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DECK_MODES.map(d => (
              <button
                key={d.id}
                type="button"
                onClick={() => updatePreferences({ deckMode: d.id })}
                aria-pressed={userPreferences.deckMode === d.id}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium transition-colors',
                  userPreferences.deckMode === d.id
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:text-ink'
                )}
              >
                <span className="text-2xl leading-none">{d.emoji}</span>
                <span className="font-semibold">{d.label}</span>
                <span className="text-[10px] text-faint">{d.desc}</span>
                {userPreferences.deckMode === d.id && <Check size={11} className="text-accent" />}
              </button>
            ))}
          </div>
        </div>

        {/* Visualizer mode */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Visualizer style</p>
          <div className="flex gap-2">
            {VIZ_MODES.map(v => (
              <button
                key={v.id}
                type="button"
                onClick={() => updatePreferences({ visualizerMode: v.id })}
                aria-pressed={userPreferences.visualizerMode === v.id}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-xl border py-3 text-xs font-medium transition-colors',
                  userPreferences.visualizerMode === v.id
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:text-ink'
                )}
              >
                <span className="text-xl leading-none">{v.emoji}</span>
                <span>{v.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Lyrics style</p>
          <div className="grid grid-cols-3 gap-2">
            {LYRIC_THEMES.map(theme => (
              <button
                key={theme.id}
                type="button"
                onClick={() => updatePreferences({ lyricTheme: theme.id })}
                aria-pressed={userPreferences.lyricTheme === theme.id}
                className={cn(
                  'rounded-xl border px-3 py-3 text-xs font-semibold transition-colors',
                  userPreferences.lyricTheme === theme.id
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line text-muted hover:text-ink'
                )}
              >
                {theme.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="min-w-24">
              <p className="text-sm font-semibold text-ink">Lyric glow</p>
              <p className="text-xs text-muted">{Math.round(userPreferences.lyricGlowIntensity * 100)}%</p>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={userPreferences.lyricGlowIntensity}
              onChange={e => updatePreferences({ lyricGlowIntensity: Number(e.target.value) })}
              aria-label="Lyric glow intensity"
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
            />
          </div>
        </div>

        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Mini-player visualizer</p>
          <div className="grid grid-cols-4 gap-2">
            {BOTTOM_VISUALIZERS.map(style => (
              <button
                key={style.id}
                type="button"
                onClick={() => updatePreferences({ bottomVisualizerStyle: style.id })}
                aria-pressed={userPreferences.bottomVisualizerStyle === style.id}
                className={cn(
                  'rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors',
                  userPreferences.bottomVisualizerStyle === style.id
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line text-muted hover:text-ink'
                )}
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>
      </HubSection>

      {/* ── 3. AUDIO TWEAKS ───────────────────────────────────────────── */}
      <HubSection icon={<Sliders size={16} />} title="Audio Tweaks" subtitle="Speed, EQ presets and playback effects">

        {/* Playback speed */}
        <div className={settingCard}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-widest text-faint">Playback speed</p>
            <span className="rounded-md bg-surface-2 px-2 py-1 text-xs font-semibold tabular-nums text-ink">
              {userPreferences.playbackSpeed.toFixed(2)}×
            </span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={userPreferences.playbackSpeed}
            onChange={e => updatePreferences({ playbackSpeed: parseFloat(e.target.value) })}
            aria-label="Playback speed"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
          />
          <div className="mt-2 flex justify-between gap-1">
            {SPEED_STOPS.map(s => (
              <button
                key={s.value}
                type="button"
                onClick={() => updatePreferences({ playbackSpeed: s.value })}
                aria-pressed={Math.abs(userPreferences.playbackSpeed - s.value) < 0.01}
                className={cn(
                  'flex-1 rounded-full border px-1 py-1 text-[10px] font-medium text-center transition-colors',
                  Math.abs(userPreferences.playbackSpeed - s.value) < 0.01
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line text-muted hover:text-ink'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* EQ / Audio preset */}
        <div className={settingCard}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-faint">Sound preset</p>
          <div className="flex flex-wrap gap-2">
            {AUDIO_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => updatePreferences({ audioPreset: p.id })}
                aria-pressed={userPreferences.audioPreset === p.id}
                title={p.desc}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                  userPreferences.audioPreset === p.id
                    ? 'border-accent bg-accent text-accent-contrast'
                    : 'border-line text-muted hover:border-line-strong hover:text-ink'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {AUDIO_PRESETS.find(p => p.id === userPreferences.audioPreset)?.desc}
          </p>
        </div>

        {/* Vinyl stop + crossfade */}
        <div className={cn(settingCard, 'divide-y divide-line space-y-0')}>
          <div className="flex items-center justify-between pb-3.5">
            <div>
              <p className="text-sm font-semibold text-ink">Vinyl stop effect</p>
              <p className="text-xs text-muted">Slows playback on pause like a turntable</p>
            </div>
            <Switch
              checked={userPreferences.vinylStopEffect}
              onChange={v => updatePreferences({ vinylStopEffect: v })}
              label="Toggle vinyl stop effect"
            />
          </div>
          <div className="pt-3.5">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">Crossfade</p>
                <p className="text-xs text-muted">Blend end of track into the next</p>
              </div>
              <span className="rounded-md bg-surface-2 px-2 py-1 text-xs font-semibold tabular-nums text-ink">
                {userPreferences.crossfadeDuration === 0 ? 'Off' : `${userPreferences.crossfadeDuration}s`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              step={1}
              value={userPreferences.crossfadeDuration}
              onChange={e => updatePreferences({ crossfadeDuration: Number(e.target.value) })}
              aria-label="Crossfade duration in seconds"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
            />
            <div className="mt-2 flex gap-1.5">
              {[0, 2, 4, 8, 12].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updatePreferences({ crossfadeDuration: s })}
                  aria-pressed={userPreferences.crossfadeDuration === s}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors',
                    userPreferences.crossfadeDuration === s
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line text-muted hover:text-ink'
                  )}
                >
                  {s === 0 ? 'Off' : `${s}s`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </HubSection>

      {/* ── 4. DASHBOARD LAYOUT ───────────────────────────────────────── */}
      <HubSection
        icon={<LayoutDashboard size={16} />}
        title="Dashboard Layout"
        subtitle="Reorder and toggle home screen sections"
      >
        <div className={settingCard}>
          <p className="mb-1 text-xs text-muted">Drag via arrows to reorder. Toggle to show/hide.</p>
          <ul className="mt-3 space-y-1.5">
            {userPreferences.dashboardSections.map((section, i) => (
              <li
                key={section.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2.5"
              >
                <span className={cn('flex-1 text-sm font-medium', section.enabled ? 'text-ink' : 'text-muted line-through')}>
                  {section.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(i, 'up')}
                    disabled={i === 0}
                    aria-label={`Move ${section.label} up`}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-faint transition-colors hover:bg-surface-3 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(i, 'down')}
                    disabled={i === userPreferences.dashboardSections.length - 1}
                    aria-label={`Move ${section.label} down`}
                    className="flex h-6 w-6 items-center justify-center rounded-md text-faint transition-colors hover:bg-surface-3 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>
                <Switch
                  checked={section.enabled}
                  onChange={() => toggleSection(section.id)}
                  label={`Toggle ${section.label}`}
                />
              </li>
            ))}
          </ul>
        </div>
      </HubSection>

      {/* ── 5. QUICK ACTIONS ─────────────────────────────────────────── */}
      <HubSection icon={<Zap size={16} />} title="Quick Resets" subtitle="Restore defaults for any category" defaultOpen={false}>
        <div className={cn(settingCard, 'flex flex-wrap gap-2')}>
          <button
            type="button"
            onClick={() => updatePreferences({ themePalette: 'purple', customAccentColor: undefined, filmGrain: false, reactiveBackground: false, fontChoice: 'sans', theme: 'dark' })}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            Reset theme
          </button>
          <button
            type="button"
            onClick={() => updatePreferences({ audioPreset: 'flat', playbackSpeed: 1.0, vinylStopEffect: false, crossfadeDuration: 4 })}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            Reset audio
          </button>
          <button
            type="button"
            onClick={() => updatePreferences({ deckMode: 'modern', visualizerMode: 'bars' })}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            Reset now-playing
          </button>
          <button
            type="button"
            onClick={() => {
              const defaults: DashboardSectionConfig[] = [
                { id: 'spotlight',        label: 'Spotlight',          enabled: true },
                { id: 'made-for-you',     label: 'Made For You',       enabled: true },
                { id: 'because-listened', label: 'Because You Listened', enabled: true },
                { id: 'jump-back',        label: 'Jump Back In',       enabled: true },
                { id: 'podcasts',         label: 'Podcasts',           enabled: true },
                { id: 'editorial',        label: 'Editorial',          enabled: true },
                { id: 'artists',          label: 'Artists',            enabled: true },
              ];
              updatePreferences({ dashboardSections: defaults });
            }}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            Reset dashboard
          </button>
        </div>
      </HubSection>

      <p className="pb-6 text-center text-xs text-faint">All preferences are saved automatically on this device.</p>
    </div>
  );
};
