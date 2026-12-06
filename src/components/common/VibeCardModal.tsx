/**
 * Shareable "Vibe Card" — a styled card generated from the current track
 * with current artwork, lyric snippet, and color theme.
 * Users can copy to clipboard or download as an image.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Share2, X, Copy, Check } from 'lucide-react';
import { Song } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { cn } from '../../utils/cn';

interface VibeCardModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
  lyricSnippet?: string;
}

const CARD_STYLES = [
  { id: 'gradient-dark', label: 'Dark Vibes', bg: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 50%, #0a1a2e 100%)', text: '#f4f4f8' },
  { id: 'gradient-purple', label: 'Purple Haze', bg: 'linear-gradient(135deg, #1e0a3c 0%, #3b1f6e 50%, #2d1b4e 100%)', text: '#e9d5ff' },
  { id: 'gradient-amber', label: 'Golden Hour', bg: 'linear-gradient(135deg, #1a0a00 0%, #3d1a00 50%, #2a1200 100%)', text: '#fde68a' },
  { id: 'gradient-teal', label: 'Ocean Deep', bg: 'linear-gradient(135deg, #021a1a 0%, #0a3330 50%, #021520 100%)', text: '#a7f3d0' },
  { id: 'gradient-rose', label: 'Rose Gold', bg: 'linear-gradient(135deg, #1a0a0f 0%, #3d1a28 50%, #250a1a 100%)', text: '#fecdd3' },
  { id: 'minimal-white', label: 'Clean', bg: '#f8f8fc', text: '#15151f' },
];

export const VibeCardModal: React.FC<VibeCardModalProps> = ({
  song,
  isOpen,
  onClose,
  lyricSnippet
}) => {
  const { userPreferences } = useLibrary();
  const [selectedStyle, setSelectedStyle] = useState(CARD_STYLES[0]);
  const [customText, setCustomText] = useState(lyricSnippet ?? '');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) setCustomText(lyricSnippet ?? '');
  }, [isOpen, lyricSnippet, song?.id]);

  if (!isOpen || !song) return null;

  const displayText = customText || 'Music for this moment.';

  const handleCopyText = async () => {
    const text = `🎵 ${song.title} — ${song.artistName}\n\n${displayText}\n\nShared via LYRA`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyError(null);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Could not copy vibe card text:', error);
      setCopied(false);
      setCopyError('Could not access the clipboard. Check your browser permissions and try again.');
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      handleCopyText();
      return;
    }
    try {
      await navigator.share({
        title: `${song.title} — ${song.artistName}`,
        text: `${displayText}\n\nShared via LYRA`,
        url: window.location.href
      });
    } catch {
      handleCopyText();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vibe-card-title"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative z-10 w-full max-w-lg rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 id="vibe-card-title" className="text-sm font-semibold text-ink">Vibe Card</h2>
              <p className="text-xs text-muted">Create a shareable card for this track</p>
            </div>
            <button
            type="button"
            onClick={onClose}
            aria-label="Close vibe card"
            className="flex h-8 w-8 items-center justify-center rounded-full text-faint hover:bg-surface-2 hover:text-ink"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Live Preview Card */}
            <div
              ref={cardRef}
              className="relative w-full rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: selectedStyle.bg, minHeight: 240 }}
            >
              {/* Background art blur */}
              <img
                src={song.artwork}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-10 scale-110 blur-2xl"
              />
              <div className="relative p-6 flex gap-4">
                {/* Artwork */}
                <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden shadow-xl border border-white/10">
                  <img src={song.artwork} alt="" className="w-full h-full object-cover" />
                </div>
                {/* Content */}
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest opacity-60" style={{ color: selectedStyle.text }}>
                      Now Playing
                    </p>
                    <h3 className="text-base font-bold leading-tight mt-1 truncate" style={{ color: selectedStyle.text }}>
                      {song.title}
                    </h3>
                    <p className="text-xs opacity-70 truncate" style={{ color: selectedStyle.text }}>
                      {song.artistName} · {song.genre}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-px flex-1 opacity-20" style={{ background: selectedStyle.text }} />
                    <span className="text-[9px] font-bold tracking-widest opacity-50" style={{ color: selectedStyle.text }}>LYRA</span>
                  </div>
                </div>
              </div>

              {/* Lyric quote */}
              <div className="relative px-6 pb-6">
                <p
                  className="text-sm italic leading-relaxed opacity-80 line-clamp-3"
                  style={{ color: selectedStyle.text, fontFamily: 'Instrument Serif, Georgia, serif' }}
                >
                  {displayText}
                </p>
              </div>
            </div>

            {/* Style Picker */}
            <div>
              <p className="text-xs font-semibold text-faint uppercase tracking-wider mb-2">Card Style</p>
              <div className="flex flex-wrap gap-2">
                {CARD_STYLES.map(style => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={cn(
                      'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                      selectedStyle.id === style.id
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ background: style.id === 'minimal-white' ? '#f8f8fc' : style.bg.includes('gradient') ? undefined : style.bg,
                        backgroundImage: style.bg.startsWith('linear') ? style.bg : undefined }}
                    />
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom text */}
            <div>
              <p className="text-xs font-semibold text-faint uppercase tracking-wider mb-2">Custom Quote or Lyric</p>
              <textarea
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder="Add a lyric snippet or message..."
                rows={2}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-faint resize-none focus:border-accent focus:outline-none"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyText}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface py-2.5 text-xs font-semibold text-muted hover:border-line-strong hover:text-ink transition-colors"
              >
                {copied ? <Check size={14} className="text-accent" /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy text'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-xs font-semibold text-accent-contrast hover:brightness-110 transition-all shadow-sm"
              >
                <Share2 size={14} />
                Share vibe
              </button>
            </div>
            {copyError && (
              <p role="status" className="text-xs text-danger">
                {copyError}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
