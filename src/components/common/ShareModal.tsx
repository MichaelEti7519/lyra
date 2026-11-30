import React, { useState } from 'react';
import { Check, Copy, Globe, MessageCircle, Music, Send, Share2, X } from 'lucide-react';
import { ShareEntity } from '../../types';
import { Logo } from './Logo';
import { IconButton } from '../ui/Button';
import { cn } from '../../utils/cn';

interface ShareModalProps {
  entity: ShareEntity | null;
  isOpen: boolean;
  onClose: () => void;
}

const platformButton =
  'flex flex-col items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-2 py-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink';

export const ShareModal: React.FC<ShareModalProps> = ({ entity, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !entity) return null;

  const url = entity.url || window.location.href;
  const shareText = `${entity.title} — ${entity.subtitle} on LYRA`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked; the URL stays selectable in the field.
    }
  };

  const openPlatform = (target: string) =>
    window.open(target, '_blank', 'noopener,noreferrer');

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: entity.title, text: shareText, url });
        return;
      } catch {
        // Fall through to copying.
      }
    }
    copyLink();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close share dialog"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        className="relative w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 shadow-floating animate-slide-up sm:rounded-2xl sm:animate-scale-in"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 id="share-title" className="flex items-center gap-2 text-base font-semibold text-ink">
            <Share2 size={16} className="text-accent" />
            Share
          </h2>
          <IconButton label="Close" size="sm" onClick={onClose}>
            <X size={17} />
          </IconButton>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-surface-2 p-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-3">
            {entity.artwork ? (
              <img src={entity.artwork} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-faint">
                <Music size={20} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-faint">
              {entity.type}
            </p>
            <p className="truncate text-sm font-semibold text-ink">{entity.title}</p>
            <p className="truncate text-xs text-muted">{entity.subtitle}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-canvas p-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted select-all">
            {url}
          </span>
          <button
            type="button"
            onClick={copyLink}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              copied ? 'bg-accent text-accent-contrast' : 'bg-ink text-canvas hover:bg-ink/90'
            )}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() =>
              openPlatform(
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`
              )
            }
            className={platformButton}
          >
            <span aria-hidden="true" className="text-base font-semibold text-ink">
              𝕏
            </span>
            X
          </button>
          <button
            type="button"
            onClick={() =>
              openPlatform(
                `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${url}`)}`
              )
            }
            className={platformButton}
          >
            <MessageCircle size={18} className="text-[#25D366]" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={() =>
              openPlatform(
                `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`
              )
            }
            className={platformButton}
          >
            <Send size={18} className="text-[#229ED9]" />
            Telegram
          </button>
          <button
            type="button"
            onClick={() =>
              openPlatform(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
            }
            className={platformButton}
          >
            <Globe size={18} className="text-[#1877F2]" />
            Facebook
          </button>
        </div>

        {'share' in navigator && (
          <button
            type="button"
            onClick={nativeShare}
            className="mt-3 w-full rounded-full border border-line py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
          >
            Share with device…
          </button>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-faint">
          <span>Your world. Your sound.</span>
          <Logo size="sm" iconOnly />
        </div>
      </div>
    </div>
  );
};
