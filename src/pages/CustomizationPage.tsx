import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  AudioLines,
  CassetteTape,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Disc3,
  Film,
  Headphones,
  Image,
  Layers3,
  Music2,
  Monitor,
  Palette,
  Sliders,
  LayoutDashboard,
  Tv2,
  SlidersHorizontal,
  House,
  RotateCcw,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { RetroDeck } from '../components/player/RetroDeck';
import { HERO_ALBUM_IMG } from '../data/musicData';
import { Switch } from '../components/ui/Switch';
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

const settingCard = 'rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-line-strong sm:p-6';

type SettingsCategory = 'appearance' | 'player' | 'audio' | 'home' | 'reset';

const SETTINGS_CATEGORIES: {
  id: SettingsCategory;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  { id: 'appearance', label: 'Appearance', description: 'Make LYRA feel like yours', icon: Palette },
  { id: 'player', label: 'Player', description: 'Deck, lyrics and visualizer', icon: Music2 },
  { id: 'audio', label: 'Audio', description: 'Playback and sound', icon: Headphones },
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
const DECK_MODES: { id: DeckMode; label: string; desc: string; icon: LucideIcon }[] = [
  { id: 'modern',   label: 'Modern',   desc: 'Clean album art', icon: Image },
  { id: 'vinyl',    label: 'Vinyl',    desc: 'Spinning record', icon: Disc3 },
  { id: 'cassette', label: 'Cassette', desc: 'Turning reels', icon: CassetteTape },
  { id: 'cd',       label: 'CD',       desc: 'Iridescent disc', icon: Disc3 },
  { id: 'winamp',   label: 'Winamp',   desc: 'Retro terminal', icon: Monitor },
];

// ─── Visualizer mode config ───────────────────────────────────────────────────
const VIZ_MODES: { id: VisualizerMode; label: string; icon: LucideIcon }[] = [
  { id: 'bars',    label: 'Bars',    icon: AudioLines },
  { id: 'wave',    label: 'Wave',    icon: Waves },
  { id: 'circle',  label: 'Circle',  icon: Circle },
  { id: 'minimal', label: 'Minimal', icon: SlidersHorizontal },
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
  { id: 'sans',  label: 'Sans',  previewClass: 'font-choice-sans',  sample: 'Aa LYRA' },
  { id: 'serif', label: 'Serif', previewClass: 'font-choice-serif', sample: 'Aa LYRA' },
  { id: 'mono',  label: 'Mono',  previewClass: 'font-choice-mono',  sample: 'Aa LYRA' },
];

const VIBE_PRESETS: {
  id: VibePreset;
  label: string;
  description: string;
  swatch: string;
  foreground: string;
  icon: LucideIcon;
}[] = [
  { id: 'midnight-glass', label: 'Midnight', description: 'Deep glass and violet light', swatch: '#201b2b', foreground: '#c4b5fd', icon: Circle },
  { id: 'retro-cassette', label: 'Cassette', description: 'Warm film and sunset tones', swatch: '#34241d', foreground: '#f0a77e', icon: CassetteTape },
  { id: 'cyber-neon', label: 'Cyber', description: 'Electric cyan on graphite', swatch: '#18282b', foreground: '#80d8df', icon: AudioLines },
  { id: 'paper-minimal', label: 'Paper', description: 'Soft, airy, and minimal', swatch: '#e8e5dd', foreground: '#57534e', icon: Layers3 },
];

const LYRIC_THEMES: { id: LyricTheme; label: string }[] = [
  { id: 'karaoke-spotlight', label: 'Spotlight' },
  { id: 'floating-bubbles', label: 'Bubbles' },
  { id: 'minimalist-subtitles', label: 'Subtitles' },
];

const BOTTOM_VISUALIZERS: { id: BottomVisualizerStyle; label: string; icon: LucideIcon }[] = [
  { id: 'bars', label: 'Bars', icon: AudioLines },
  { id: 'wave', label: 'Wave', icon: Waves },
  { id: 'vinyl', label: 'Vinyl', icon: Disc3 },
  { id: 'particles', label: 'Particles', icon: Circle },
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
  const { currentTrack, isPlaying, currentTime, duration, queue } = usePlayer();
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
    <div className="mx-auto max-w-6xl space-y-6 pb-8 sm:space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Your listening studio</p>
          <h1 className="text-serif mt-2 text-[34px] leading-none text-ink sm:text-[42px]">Make it yours.</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Tune the look, feel, and sound of your LYRA experience.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
          <Check size={13} className="text-accent" />
          Saved on this device
        </span>
      </header>

      <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-wide text-accent">PERSONALIZE YOUR PLAYER</p>
            <h2 className="mt-2 text-xl font-semibold leading-tight text-ink sm:text-2xl">
              Your music, your atmosphere.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Choose a mood or fine-tune the details. Your preferences stay on this device.
            </p>
          </div>
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-canvas p-3 md:w-[270px]">
            {currentTrack ? (
              <>
                <img
                  src={currentTrack.artwork}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">Live preview</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-ink">{currentTrack.title}</p>
                  <p className="truncate text-[11px] text-muted">{currentTrack.artistName}</p>
                </div>
                <span className="flex h-8 items-end gap-[3px]" aria-label={isPlaying ? 'Music playing' : 'Music paused'}>
                  {[10, 18, 12, 23, 14].map((height, index) => (
                    <span
                      key={index}
                      className={cn(
                        'w-[3px] rounded-full bg-accent/75',
                        isPlaying && 'lyra-studio-bar'
                      )}
                      style={{
                        height,
                        animationDelay: `${index * 90}ms`,
                      }}
                    />
                  ))}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted">Choose a track to preview your player.</span>
            )}
          </div>
        </div>
      </section>

      <nav
        aria-label="Customization categories"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
      >
        {SETTINGS_CATEGORIES.map(category => {
          const Icon = category.icon;
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'group flex min-h-[72px] items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-colors duration-200',
                isActive
                  ? 'border-accent/40 bg-accent/10 text-ink'
                  : 'border-line bg-surface/55 text-muted hover:border-line-strong hover:bg-surface'
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200',
                  isActive ? 'bg-accent text-accent-contrast' : 'bg-surface-2 text-faint group-hover:text-ink'
                )}
              >
                <Icon size={17} strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-ink">{category.label}</span>
                <span className="mt-0.5 block truncate text-[10px] text-faint">{category.description}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeCategory}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >

      {/* ── 1. THEME & COLORS ─────────────────────────────────────────── */}
      {activeCategory === 'appearance' && <HubSection icon={<Palette size={16} />} title="Appearance" subtitle="Set the visual tone of your listening space">

        {/* Light / Dark / OLED */}
        <div className={cn(settingCard, 'md:col-span-2')}>
          <p className="mb-4 text-sm font-semibold text-ink">Theme</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(['light', 'dark', 'oled'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => updatePreferences({ theme: t })}
                aria-pressed={userPreferences.theme === t}
                className={cn(
                  'flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-medium capitalize transition-colors duration-200',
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
        <div className={cn(settingCard, 'md:col-span-2')}>
          <p className="mb-4 text-sm font-semibold text-ink">Accent palette</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {PALETTES.map(p => {
              const active = userPreferences.themePalette === p.id && !userPreferences.customAccentColor;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => updatePreferences({ themePalette: p.id, customAccentColor: undefined })}
                  aria-pressed={active}
                  className={cn(
                    'flex min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left text-xs font-medium transition-colors duration-200',
                    active ? 'border-accent/40 bg-accent/10 text-ink' : 'border-line text-muted hover:border-line-strong hover:bg-surface-2/60 hover:text-ink'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 rounded-[4px] border border-black/10"
                      style={{ background: p.swatch }}
                    />
                    <span className="truncate">{p.label}</span>
                  </span>
                  {active && <Check size={14} className="shrink-0 text-accent" />}
                </button>
              );
            })}
          </div>

          {/* Custom accent color */}
          <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <label htmlFor="custom-accent" className="min-w-0 text-sm font-medium text-ink">
              Custom accent color
              <span className="mt-1 block text-xs font-normal text-muted">Choose a color that fits your setup.</span>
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
                className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-transparent p-1"
              />
            </div>
          </div>
        </div>

        {/* Font choice */}
        <div className={cn(settingCard, 'md:col-span-2')}>
          <p className="mb-4 text-sm font-semibold text-ink">Font style</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {FONTS.map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => updatePreferences({ fontChoice: f.id })}
                aria-pressed={userPreferences.fontChoice === f.id}
                className={cn(
                  'flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border py-3 text-sm transition-colors duration-200',
                  userPreferences.fontChoice === f.id
                    ? 'border-accent/40 bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:bg-surface-2/60 hover:text-ink'
                )}
              >
                <span className={cn('text-xl font-bold leading-none', f.previewClass)}>{f.sample}</span>
                <span className="text-xs">{f.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Experience presets */}
        <div className={cn(settingCard, 'md:col-span-2')}>
          <p className="mb-4 text-sm font-semibold text-ink">Experience preset</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {VIBE_PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => updatePreferences({ vibePreset: preset.id })}
                aria-pressed={userPreferences.vibePreset === preset.id}
                className={cn(
                  'overflow-hidden rounded-xl border text-left transition-colors duration-200',
                  userPreferences.vibePreset === preset.id
                    ? 'border-accent/45 bg-accent/5'
                    : 'border-line hover:border-line-strong'
                )}
              >
                <span
                  className="relative flex h-[76px] items-center justify-center border-b border-line"
                  style={{ backgroundColor: preset.swatch, color: preset.foreground }}
                >
                  <preset.icon size={28} strokeWidth={1.5} />
                </span>
                <span className="block p-3">
                  <span className="mb-1.5 flex items-center justify-between">
                    <span className="block text-xs font-semibold text-ink">{preset.label}</span>
                    {userPreferences.vibePreset === preset.id && <Check size={13} className="text-accent" />}
                  </span>
                  <span className="mt-1 block text-[10px] leading-tight text-muted">{preset.description}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Visual toggles */}
        <div className={cn(settingCard, 'divide-y divide-line space-y-0 md:col-span-2')}>
          <div className="flex items-center justify-between gap-4 pb-3.5">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Waves size={15} className="text-accent" />Reactive background</p>
              <p className="text-xs text-muted">Adds a soft album-art wash across the expanded and mini players</p>
            </div>
            <Switch
              checked={userPreferences.reactiveBackground}
              onChange={v => updatePreferences({ reactiveBackground: v })}
              label="Toggle reactive background"
            />
          </div>
          <div className="flex items-center justify-between gap-4 pt-3.5">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Film size={15} className="text-accent" />Film grain</p>
              <p className="text-xs text-muted">Subtle noise texture overlay</p>
            </div>
            <Switch
              checked={userPreferences.filmGrain}
              onChange={v => updatePreferences({ filmGrain: v })}
              label="Toggle film grain"
            />
          </div>
        </div>
      </HubSection>}

      {/* ── 2. NOW PLAYING SCREEN ──────────────────────────────────────── */}
      {activeCategory === 'player' && <HubSection icon={<Tv2 size={16} />} title="Player" subtitle="Shape the now-playing experience">

        {/* Deck mode */}
        <div className={cn(settingCard, 'md:col-span-2')}>
          <div className="mb-4">
            <p className="text-sm font-semibold text-ink">Player Deck</p>
            <p className="mt-1 text-xs text-muted">Choose the preferred deck for your player.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
            {DECK_MODES.map(d => {
              const selected = userPreferences.deckMode === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => updatePreferences({ deckMode: d.id })}
                  aria-pressed={selected}
                  className={cn(
                    'group/deck min-w-0 overflow-hidden rounded-lg border text-left transition-[border-color,background-color] duration-200',
                    selected
                      ? 'border-accent bg-accent/[0.07]'
                      : 'border-line bg-surface/50 text-muted hover:border-line-strong hover:bg-surface'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="relative flex h-[118px] items-center justify-center overflow-hidden border-b border-line bg-surface-2/60"
                  >
                    <span className="h-[104px] w-[104px] shrink-0 transition-transform duration-200 group-hover/deck:scale-[1.025]">
                      <RetroDeck
                        artwork={currentTrack?.artwork ?? HERO_ALBUM_IMG}
                        title={currentTrack?.title ?? 'Now playing'}
                        artistName={currentTrack?.artistName ?? 'LYRA'}
                        isPlaying={isPlaying && selected}
                        currentTime={currentTime}
                        duration={duration}
                        queue={queue}
                        visualizerMode={userPreferences.visualizerMode}
                        mode={d.id}
                      />
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className={cn('block text-xs font-semibold', selected ? 'text-ink' : 'text-muted')}>
                        {d.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-faint">{d.desc}</span>
                    </span>
                    {selected ? (
                      <CheckCircle2 size={15} className="shrink-0 text-accent" aria-hidden="true" />
                    ) : (
                      <d.icon size={14} className="shrink-0 text-faint" strokeWidth={1.7} aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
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
                  'flex flex-1 flex-col items-center gap-2 rounded-xl border py-3 text-xs font-medium transition-colors duration-200',
                  userPreferences.visualizerMode === v.id
                    ? 'border-accent/40 bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:bg-surface-2/60 hover:text-ink'
                )}
              >
                <v.icon size={18} strokeWidth={1.7} className={userPreferences.visualizerMode === v.id ? 'text-accent' : 'text-faint'} />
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
                  'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors duration-200',
                  userPreferences.bottomVisualizerStyle === style.id
                    ? 'border-accent/40 bg-accent/10 text-accent'
                    : 'border-line text-muted hover:border-line-strong hover:bg-surface-2/60 hover:text-ink'
                )}
              >
                <style.icon size={15} strokeWidth={1.7} className={userPreferences.bottomVisualizerStyle === style.id ? 'text-accent' : 'text-faint'} />
                {style.label}
              </button>
            ))}
          </div>
        </div>
      </HubSection>}

      {/* ── 3. AUDIO TWEAKS ───────────────────────────────────────────── */}
      {activeCategory === 'audio' && <HubSection icon={<Sliders size={16} />} title="Audio" subtitle="Set your playback speed and sound">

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
      </HubSection>}

      {/* ── 4. DASHBOARD LAYOUT ───────────────────────────────────────── */}
      {activeCategory === 'home' && <HubSection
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
      </HubSection>}

      {/* ── 5. QUICK ACTIONS ─────────────────────────────────────────── */}
      {activeCategory === 'reset' && <HubSection icon={<RotateCcw size={16} />} title="Reset preferences" subtitle="Restore defaults for a specific area">
        <div className={cn(settingCard, 'flex flex-wrap gap-2')}>
          <button
            type="button"
            onClick={() => updatePreferences({ themePalette: 'purple', customAccentColor: undefined, filmGrain: false, reactiveBackground: false, fontChoice: 'sans', theme: 'dark', vibePreset: 'midnight-glass' })}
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
            onClick={() => updatePreferences({ deckMode: 'modern', visualizerMode: 'bars', lyricTheme: 'karaoke-spotlight', lyricGlowIntensity: 0.8, bottomVisualizerStyle: 'bars' })}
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
      </HubSection>}

        </motion.div>
      </AnimatePresence>
    </div>
  );
};
