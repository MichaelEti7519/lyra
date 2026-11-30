import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  AudioLines,
  Check,
  Headphones,
  RotateCcw,
  Sliders,
  Smartphone,
  Trash2,
  User,
  Palette,
  WifiOff
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { UserPreferences, ActiveView } from '../types';
import { Switch } from '../components/ui/Switch';
import { Button } from '../components/ui/Button';
import { SectionHeader } from '../components/ui/SectionHeader';
import { pwaService } from '../services/pwa';
import { cn } from '../utils/cn';

interface ProfileSettingsPageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
}

const QUALITY_OPTIONS: Array<{ value: UserPreferences['audioQuality']; label: string; note: string }> = [
  { value: 'High (320 kbps)', label: 'High', note: '320 kbps · best for most connections' },
  { value: 'Standard (160 kbps)', label: 'Standard', note: '160 kbps · balanced data use' },
  { value: 'Data saver (96 kbps)', label: 'Data saver', note: '96 kbps · mobile networks' }
];

const settingCard = 'rounded-2xl border border-line bg-surface p-5';
const settingRow = 'flex items-start justify-between gap-4';

export const ProfileSettingsPage: React.FC<ProfileSettingsPageProps> = ({ onNavigate }) => {
  const {
    userPreferences,
    updatePreferences,
    userPlaylists,
    likedSongIds,
    followedArtistIds,
    isOfflineMode,
    toggleOfflineMode,
    downloadedSongIds,
    storageUsage,
    clearAllDownloads
  } = useLibrary();

  const { history } = usePlayer();
  const [toast, setToast] = useState<string | null>(null);
  const [canInstall, setCanInstall] = useState(() => pwaService.canInstall());
  const [isStandalone, setIsStandalone] = useState(() => pwaService.isStandalone());

  useEffect(() => {
    return pwaService.subscribe(() => {
      setCanInstall(pwaService.canInstall());
      setIsStandalone(pwaService.isStandalone());
    });
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const setQuality = (quality: UserPreferences['audioQuality']) => {
    updatePreferences({ audioQuality: quality });
    showToast(`Streaming quality: ${quality}`);
  };

  const setCrossfade = (seconds: number, announce = false) => {
    const clamped = Math.max(0, Math.min(12, Math.round(seconds)));
    updatePreferences({ crossfadeDuration: clamped });
    if (announce) {
      showToast(clamped === 0 ? 'Crossfade off' : `Crossfade ${clamped}s`);
    }
  };

  const resetPreferences = () => {
    updatePreferences({
      theme: 'dark',
      audioQuality: 'High (320 kbps)',
      autoplay: true,
      defaultShuffle: false,
      volume: 0.8,
      crossfadeDuration: 4
    });
    showToast('Preferences reset');
  };

  return (
    <div className="max-w-3xl space-y-10">
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 right-4 z-50 flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink shadow-floating animate-fade-in sm:right-6"
        >
          <Check size={14} className="text-accent" />
          {toast}
        </div>
      )}

      <header>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-faint">Settings</p>
        <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
          Your account
        </h1>
      </header>

      {/* Profile */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent">
            <User size={28} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-ink">Lyra listener</h2>
              <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">
                Free plan
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              Everything is stored locally on this device — no account required.
            </p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'Liked', value: likedSongIds.length },
            { label: 'Playlists', value: userPlaylists.length },
            { label: 'Following', value: followedArtistIds.length },
            { label: 'Plays', value: history.length }
          ].map(stat => (
            <div key={stat.label} className="rounded-xl bg-surface-2 px-3 py-2.5">
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums text-ink">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Customization Studio Banner */}
      <section className="rounded-2xl border border-accent/30 bg-gradient-to-r from-accent/15 via-surface to-surface p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast shadow-sm">
              <Palette size={20} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink">Customization Studio</h2>
              <p className="text-xs text-muted">
                Retro decks (vinyl, cassette, CD, winamp), color palettes, EQ mood presets & visualizers
              </p>
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={() => onNavigate('customization')}>
            Open studio
            <Sliders size={14} className="ml-1" />
          </Button>
        </div>
      </section>

      {/* Appearance */}
      <section className="space-y-4">
        <SectionHeader title="Appearance" subtitle="Choose how LYRA looks on this device" />
        <div className={settingCard}>
          <div className="flex flex-wrap items-center gap-2">
            {(['dark', 'light', 'oled'] as const).map(theme => (
              <button
                key={theme}
                type="button"
                onClick={() => updatePreferences({ theme })}
                aria-pressed={userPreferences.theme === theme}
                className={cn(
                  'flex-1 rounded-xl border px-4 py-3 text-left text-sm font-medium capitalize transition-colors',
                  userPreferences.theme === theme
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-line text-muted hover:border-line-strong hover:text-ink'
                )}
              >
                <span className="flex items-center justify-between">
                  {theme === 'oled' ? 'OLED black' : theme}
                  {userPreferences.theme === theme && <Check size={15} className="text-accent" />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Playback */}
      <section className="space-y-4">
        <SectionHeader title="Playback" subtitle="Audio quality and transition behaviour" />

        <div className={cn(settingCard, 'space-y-4')}>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-accent">
              <Headphones size={17} />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-ink">Streaming quality</h3>
              <p className="text-xs text-muted">Applies to new playback sessions</p>
            </div>
          </div>

          <div className="grid gap-2">
            {QUALITY_OPTIONS.map(option => {
              const isActive = userPreferences.audioQuality === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setQuality(option.value)}
                  aria-pressed={isActive}
                  className={cn(
                    'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                    isActive
                      ? 'border-accent bg-accent/10'
                      : 'border-line hover:border-line-strong hover:bg-surface-2'
                  )}
                >
                  <span>
                    <span className="block text-sm font-medium text-ink">{option.label}</span>
                    <span className="block text-xs text-muted">{option.note}</span>
                  </span>
                  {isActive && <Check size={16} className="shrink-0 text-accent" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className={cn(settingCard, 'space-y-4')}>
          <div className={settingRow}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-accent">
                <AudioLines size={17} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">Crossfade</h3>
                <p className="text-xs text-muted">Blend the end of one track into the next</p>
              </div>
            </div>
            <span className="rounded-md bg-surface-2 px-2 py-1 text-xs font-semibold tabular-nums text-ink">
              {userPreferences.crossfadeDuration === 0
                ? 'Off'
                : `${userPreferences.crossfadeDuration}s`}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={userPreferences.crossfadeDuration}
            onChange={event => setCrossfade(Number(event.target.value))}
            onPointerUp={() => setCrossfade(userPreferences.crossfadeDuration, true)}
            aria-label="Crossfade duration in seconds"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
          />

          <div className="flex flex-wrap gap-1.5">
            {[0, 2, 4, 8, 12].map(seconds => (
              <button
                key={seconds}
                type="button"
                onClick={() => setCrossfade(seconds, true)}
                aria-pressed={userPreferences.crossfadeDuration === seconds}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors',
                  userPreferences.crossfadeDuration === seconds
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line text-muted hover:text-ink'
                )}
              >
                {seconds === 0 ? 'Off' : `${seconds}s`}
              </button>
            ))}
          </div>
        </div>

        <div className={cn(settingCard, 'divide-y divide-line')}>
          <div className={cn(settingRow, 'pb-3.5')}>
            <div>
              <h3 className="text-sm font-semibold text-ink">Autoplay</h3>
              <p className="mt-0.5 text-xs text-muted">
                Keep playing similar tracks when a queue ends
              </p>
            </div>
            <Switch
              checked={userPreferences.autoplay}
              onChange={next => updatePreferences({ autoplay: next })}
              label="Toggle autoplay"
            />
          </div>

          <div className={cn(settingRow, 'pt-3.5')}>
            <div>
              <h3 className="text-sm font-semibold text-ink">Shuffle by default</h3>
              <p className="mt-0.5 text-xs text-muted">Start new queues in shuffled order</p>
            </div>
            <Switch
              checked={userPreferences.defaultShuffle}
              onChange={next => updatePreferences({ defaultShuffle: next })}
              label="Toggle default shuffle"
            />
          </div>
        </div>
      </section>

      {/* PWA App Installation */}
      <section className="space-y-4">
        <SectionHeader title="Application" subtitle="Progressive Web App installation & offline access" />

        <div className={cn(settingCard, 'space-y-4')}>
          <div className={settingRow}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-accent">
                <Smartphone size={17} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  {isStandalone ? 'Installed as App' : 'Install LYRA App'}
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {isStandalone
                    ? 'Running as standalone application with local storage access'
                    : 'Install on your phone or laptop home screen for full offline listening'}
                </p>
              </div>
            </div>

            {canInstall && (
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  const accepted = await pwaService.triggerInstallPrompt();
                  if (accepted) showToast('LYRA installed successfully!');
                }}
              >
                <ArrowDownToLine size={14} />
                Install App
              </Button>
            )}
            {isStandalone && (
              <span className="flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                <Check size={13} /> Active
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Offline */}
      <section className="space-y-4">
        <SectionHeader title="Offline" subtitle="Downloads stored on this device" />

        <div className={cn(settingCard, 'space-y-4')}>
          <div className={settingRow}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-warning">
                <WifiOff size={17} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">Offline mode</h3>
                <p className="mt-0.5 text-xs text-muted">
                  {isOfflineMode ? 'Only downloaded tracks can play' : 'Streaming everything'}
                </p>
              </div>
            </div>
            <Switch
              checked={isOfflineMode}
              onChange={next => toggleOfflineMode(next)}
              label="Toggle offline mode"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex items-center gap-2 text-sm text-muted">
              <ArrowDownToLine size={15} className="text-faint" />
              <span>
                <strong className="font-semibold text-ink">{downloadedSongIds.length}</strong>{' '}
                {downloadedSongIds.length === 1 ? 'track' : 'tracks'}{' '}
                {downloadedSongIds.length > 0 && `(${storageUsage})`} stored offline
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => onNavigate('library')}>
                Manage
              </Button>
              {downloadedSongIds.length > 0 && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    clearAllDownloads();
                    showToast('Downloads cleared');
                  }}
                >
                  <Trash2 size={14} />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-line pt-5">
        <p className="text-xs text-muted">Preferences are saved in this browser.</p>
        <Button variant="ghost" size="sm" onClick={resetPreferences}>
          <RotateCcw size={14} />
          Reset
        </Button>
      </div>
    </div>
  );
};
