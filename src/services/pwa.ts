/**
 * LYRA PWA Registration & Install Management Service
 */

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

class PWAService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isAppInstalled = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      this.checkInstalledState();
      this.initInstallPromptListener();
    }
  }

  private checkInstalledState() {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    this.isAppInstalled = isStandalone;
  }

  private initInstallPromptListener() {
    window.addEventListener('beforeinstallprompt', (e) => {
      // Prevent browser's default prompt to allow custom install trigger
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      this.notifyListeners();
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.isAppInstalled = true;
      this.notifyListeners();
      console.log('[LYRA PWA] App was successfully installed!');
    });
  }

  public registerServiceWorker() {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });

        console.log('[LYRA PWA] Service Worker registered successfully:', registration.scope);

        // Detect updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[LYRA PWA] New update available.');
              }
            });
          }
        });
      } catch (error) {
        console.error('[LYRA PWA] Service Worker registration failed:', error);
      }
    });
  }

  public canInstall(): boolean {
    return !this.isAppInstalled && this.deferredPrompt !== null;
  }

  public isStandalone(): boolean {
    return this.isAppInstalled;
  }

  public async triggerInstallPrompt(): Promise<boolean> {
    if (!this.deferredPrompt) {
      return false;
    }

    this.deferredPrompt.prompt();
    const choice = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    this.notifyListeners();

    return choice.outcome === 'accepted';
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch {
        // ignore callback error
      }
    });
  }
}

export const pwaService = new PWAService();
