/**
 * LYRA High-Fidelity Audio Playback & Synthesis Engine
 *
 * Provides real playable demonstration audio using:
 * 1. HTML5 Audio Element for streamed audio tracks when available.
 * 2. Web Audio API generative music synthesizer fallback for original demo compositions,
 *    producing genuine harmonic chords, rhythmic pulses, and melodic phrases.
 * 3. Dual-deck gain-ramped crossfade transitions between consecutive tracks.
 */

import { Song } from '../types';
import { audioCacheService } from './audioCache';

interface TrackDeck {
  id: number;
  song: Song;
  deckGain: GainNode | null;
  filterNode: BiquadFilterNode | null;
  synthInterval: number | null;
  isSynthesizing: boolean;
  audioElement: HTMLAudioElement | null;
  fadeCleanupTimeout: number | null;
  elementFadeInterval: number | null;
}

class AudioEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array = new Uint8Array(32);
  private activeDeck: TrackDeck | null = null;
  private fadingDecks: Set<TrackDeck> = new Set();
  private nextDeckId = 1;
  private volume = 0.8;
  private isMuted = false;
  private playbackRate = 1.0;

  // === EQ / Preset Nodes ===
  private eqBass: BiquadFilterNode | null = null;
  private eqMid: BiquadFilterNode | null = null;
  private eqTreble: BiquadFilterNode | null = null;

  private initAudioContext() {
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
        this.masterGain = this.audioCtx.createGain();

        // EQ chain: bass → mid → treble → analyser → destination
        this.eqBass = this.audioCtx.createBiquadFilter();
        this.eqBass.type = 'lowshelf';
        this.eqBass.frequency.value = 150;
        this.eqBass.gain.value = 0;

        this.eqMid = this.audioCtx.createBiquadFilter();
        this.eqMid.type = 'peaking';
        this.eqMid.frequency.value = 1000;
        this.eqMid.Q.value = 0.8;
        this.eqMid.gain.value = 0;

        this.eqTreble = this.audioCtx.createBiquadFilter();
        this.eqTreble.type = 'highshelf';
        this.eqTreble.frequency.value = 8000;
        this.eqTreble.gain.value = 0;

        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.8;

        this.masterGain.connect(this.eqBass);
        this.eqBass.connect(this.eqMid);
        this.eqMid.connect(this.eqTreble);
        this.eqTreble.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);
        this.updateGain();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public getFrequencyData(): Uint8Array {
    if (
      this.analyser &&
      this.activeDeck?.isSynthesizing &&
      this.audioCtx &&
      this.audioCtx.state === 'running'
    ) {
      if (this.freqData.length !== this.analyser.frequencyBinCount) {
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      }
      (this.analyser as AnalyserNode).getByteFrequencyData(this.freqData as any);
      return this.freqData;
    }
    return new Uint8Array(0);
  }

  public getTimeDomainData(): Uint8Array {
    if (
      this.analyser &&
      this.activeDeck?.isSynthesizing &&
      this.audioCtx &&
      this.audioCtx.state === 'running'
    ) {
      const timeData = new Uint8Array(this.analyser.frequencyBinCount);
      (this.analyser as AnalyserNode).getByteTimeDomainData(timeData as any);
      return timeData;
    }
    return new Uint8Array(0);
  }

  public getAudioMetrics(): { peak: number; rms: number; active: boolean } {
    const data = this.getFrequencyData();
    if (data.length === 0) return { peak: 0, rms: 0, active: false };
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      if (v > peak) peak = v;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    return { peak: peak / 255, rms: rms / 255, active: peak > 15 };
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.updateGain();
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    this.updateGain();
  }

  public setPlaybackRate(rate: number) {
    this.playbackRate = Math.max(0.5, Math.min(2.0, rate));
    if (this.activeDeck?.audioElement) {
      this.activeDeck.audioElement.playbackRate = this.playbackRate;
    }
  }

  // Audio presets: bass/mid/treble EQ curves
  public applyAudioPreset(preset: 'flat' | 'late-night' | 'lofi' | 'bass-boost' | 'vocal-air') {
    if (!this.eqBass || !this.eqMid || !this.eqTreble || !this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const presets: Record<string, [number, number, number]> = {
      'flat':        [0,   0,    0],
      'late-night':  [-4,  2,   -3],
      'lofi':        [3,  -4,   -6],
      'bass-boost':  [8,   0,    1],
      'vocal-air':   [-2,  3,    6],
    };
    const [bass, mid, treble] = presets[preset] ?? [0, 0, 0];
    this.eqBass.gain.linearRampToValueAtTime(bass, now + 0.3);
    this.eqMid.gain.linearRampToValueAtTime(mid, now + 0.3);
    this.eqTreble.gain.linearRampToValueAtTime(treble, now + 0.3);
  }

  // Vinyl stop effect: pitch-drops the audio to silence
  public vinylStop() {
    if (!this.activeDeck?.audioElement || !this.audioCtx) return;
    const el = this.activeDeck.audioElement;
    let rate = el.playbackRate;
    const start = performance.now();
    const interval = window.setInterval(() => {
      const t = (performance.now() - start) / 700; // 700ms stop
      rate = Math.max(0.0, 1.0 - t * t);
      if (this.activeDeck?.audioElement) {
        this.activeDeck.audioElement.playbackRate = rate;
        this.activeDeck.audioElement.volume = Math.max(0, 1 - t);
      }
      if (rate <= 0) clearInterval(interval);
    }, 20);
  }

  private updateGain() {
    const effective = this.isMuted ? 0 : this.volume * 0.25; // comfortable listening level for synth
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setValueAtTime(effective, this.audioCtx.currentTime);
    }
    if (this.activeDeck?.audioElement && !this.activeDeck.elementFadeInterval) {
      this.activeDeck.audioElement.volume = this.isMuted ? 0 : this.volume;
    }
  }

  public play(song: Song, startTime = 0, onEnded?: () => void, crossfadeSeconds = 0) {
    this.initAudioContext();

    const canCrossfade = crossfadeSeconds > 0 && this.activeDeck !== null;

    if (canCrossfade && this.activeDeck) {
      const outgoingDeck = this.activeDeck;
      this.activeDeck = null;
      this.fadeOutDeck(outgoingDeck, crossfadeSeconds);
    } else {
      this.stop();
    }

    const deck = this.createDeck(song);
    this.activeDeck = deck;

    const fadeDuration = canCrossfade ? crossfadeSeconds : 0;

    if (deck.deckGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      deck.deckGain.gain.cancelScheduledValues(now);
      if (fadeDuration > 0) {
        deck.deckGain.gain.setValueAtTime(0.0001, now);
        deck.deckGain.gain.linearRampToValueAtTime(1.0, now + fadeDuration);
      } else {
        deck.deckGain.gain.setValueAtTime(1.0, now);
      }
    }

    const startPlayback = async () => {
      let resolvedUrl = song.audioUrl;
      try {
        resolvedUrl = await audioCacheService.getPlaybackUrl(song);
      } catch {
        resolvedUrl = song.audioUrl;
      }

      // Check that the user hasn't switched songs while resolving
      if (this.activeDeck?.id !== deck.id) return;

      if (resolvedUrl) {
        try {
          const audioEl = new Audio();
          audioEl.crossOrigin = 'anonymous';
          audioEl.src = resolvedUrl;
          audioEl.currentTime = startTime;
          audioEl.playbackRate = this.playbackRate;
          const targetVol = this.isMuted ? 0 : this.volume;
          audioEl.volume = fadeDuration > 0 ? 0 : targetVol;
          deck.audioElement = audioEl;

          if (fadeDuration > 0) {
            this.fadeInAudioElement(deck, fadeDuration);
          }

          audioEl.play().catch(() => {
            deck.audioElement = null;
            if (this.activeDeck?.id === deck.id) {
              this.startGenerativeTrack(deck, song);
            }
          });

          if (onEnded) {
            audioEl.onended = onEnded;
          }
          return;
        } catch {
          // Fallback to synthesis
        }
      }

      if (this.activeDeck?.id === deck.id) {
        this.startGenerativeTrack(deck, song);
      }
    };

    startPlayback();
  }

  private createDeck(song: Song): TrackDeck {
    let deckGain: GainNode | null = null;
    let filterNode: BiquadFilterNode | null = null;

    if (this.audioCtx && this.masterGain) {
      deckGain = this.audioCtx.createGain();
      filterNode = this.audioCtx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.value = 2800;

      filterNode.connect(deckGain);
      deckGain.connect(this.masterGain);
    }

    return {
      id: this.nextDeckId++,
      song,
      deckGain,
      filterNode,
      synthInterval: null,
      isSynthesizing: false,
      audioElement: null,
      fadeCleanupTimeout: null,
      elementFadeInterval: null
    };
  }

  private fadeInAudioElement(deck: TrackDeck, durationSec: number) {
    if (!deck.audioElement) return;
    if (deck.elementFadeInterval) {
      clearInterval(deck.elementFadeInterval);
      deck.elementFadeInterval = null;
    }

    const startTime = performance.now();
    const durationMs = durationSec * 1000;

    deck.elementFadeInterval = window.setInterval(() => {
      if (!deck.audioElement) {
        if (deck.elementFadeInterval) clearInterval(deck.elementFadeInterval);
        deck.elementFadeInterval = null;
        return;
      }
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const targetVol = this.isMuted ? 0 : this.volume;
      deck.audioElement.volume = targetVol * progress;

      if (progress >= 1) {
        if (deck.elementFadeInterval) clearInterval(deck.elementFadeInterval);
        deck.elementFadeInterval = null;
      }
    }, 50);
  }

  private fadeOutDeck(deck: TrackDeck, durationSec: number) {
    this.fadingDecks.add(deck);

    if (deck.deckGain && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      const currentVal = Math.max(0.0001, deck.deckGain.gain.value);
      deck.deckGain.gain.cancelScheduledValues(now);
      deck.deckGain.gain.setValueAtTime(currentVal, now);
      deck.deckGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
    }

    if (deck.audioElement) {
      if (deck.elementFadeInterval) {
        clearInterval(deck.elementFadeInterval);
      }
      const startVol = deck.audioElement.volume;
      const startTime = performance.now();
      const durationMs = durationSec * 1000;

      deck.elementFadeInterval = window.setInterval(() => {
        if (!deck.audioElement) return;
        const elapsed = performance.now() - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        deck.audioElement.volume = Math.max(0, startVol * (1 - progress));
      }, 50);
    }

    deck.fadeCleanupTimeout = window.setTimeout(() => {
      this.disposeDeck(deck);
      this.fadingDecks.delete(deck);
    }, durationSec * 1000 + 80);
  }

  private disposeDeck(deck: TrackDeck) {
    if (deck.fadeCleanupTimeout) {
      clearTimeout(deck.fadeCleanupTimeout);
      deck.fadeCleanupTimeout = null;
    }
    if (deck.elementFadeInterval) {
      clearInterval(deck.elementFadeInterval);
      deck.elementFadeInterval = null;
    }
    if (deck.synthInterval) {
      clearInterval(deck.synthInterval);
      deck.synthInterval = null;
    }
    deck.isSynthesizing = false;

    if (deck.audioElement) {
      deck.audioElement.pause();
      deck.audioElement = null;
    }
    if (deck.filterNode) {
      try {
        deck.filterNode.disconnect();
      } catch {
        // ignore
      }
      deck.filterNode = null;
    }
    if (deck.deckGain) {
      try {
        deck.deckGain.disconnect();
      } catch {
        // ignore
      }
      deck.deckGain = null;
    }
  }

  private startGenerativeTrack(deck: TrackDeck, song: Song) {
    if (!this.audioCtx || !deck.filterNode) return;
    deck.isSynthesizing = true;

    const baseFreq = song.audioTone?.rootNote || 220; // A3
    const mode = song.audioTone?.mode || 'ambient';
    const bpm = song.audioTone?.bpm || 95;
    const beatIntervalMs = (60 / bpm) * 1000;

    // Musical chord scales based on genre
    const chordsByMode: Record<string, number[][]> = {
      ambient: [
        [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 1.875], // Major 7th
        [baseFreq * 0.89, baseFreq * 1.12, baseFreq * 1.33, baseFreq * 1.78],
        [baseFreq * 0.75, baseFreq * 1.0, baseFreq * 1.25, baseFreq * 1.5],
        [baseFreq * 0.8, baseFreq * 1.2, baseFreq * 1.4, baseFreq * 1.8]
      ],
      groove: [
        [baseFreq * 0.5, baseFreq, baseFreq * 1.2, baseFreq * 1.5], // Pentatonic Afro-bounce
        [baseFreq * 0.67, baseFreq * 1.33, baseFreq * 1.6, baseFreq * 2.0],
        [baseFreq * 0.75, baseFreq * 1.5, baseFreq * 1.8, baseFreq * 2.25],
        [baseFreq * 0.5, baseFreq * 1.2, baseFreq * 1.5, baseFreq * 1.8]
      ],
      soul: [
        [baseFreq, baseFreq * 1.189, baseFreq * 1.414, baseFreq * 1.682], // Minor 9th
        [baseFreq * 0.84, baseFreq * 1.06, baseFreq * 1.26, baseFreq * 1.5],
        [baseFreq * 0.75, baseFreq * 1.12, baseFreq * 1.33, baseFreq * 1.68],
        [baseFreq * 0.89, baseFreq * 1.19, baseFreq * 1.41, baseFreq * 1.78]
      ],
      electro: [
        [baseFreq * 0.5, baseFreq, baseFreq * 1.5, baseFreq * 2.0],
        [baseFreq * 0.5, baseFreq * 1.2, baseFreq * 1.6, baseFreq * 2.4],
        [baseFreq * 0.67, baseFreq * 1.33, baseFreq * 2.0, baseFreq * 2.67],
        [baseFreq * 0.75, baseFreq * 1.5, baseFreq * 2.25, baseFreq * 3.0]
      ]
    };

    const chords = chordsByMode[mode] || chordsByMode.ambient;
    let step = 0;

    const playChordStep = () => {
      if (!deck.isSynthesizing || !this.audioCtx || !deck.filterNode) return;
      const currentChord = chords[Math.floor(step / 4) % chords.length];
      const now = this.audioCtx.currentTime;

      // Play bass pedal note
      this.triggerTone(deck, currentChord[0] * 0.5, now, (beatIntervalMs * 2) / 1000, 'sine', 0.15);

      // Play arpeggiated melodic harmonic note
      const arpNote = currentChord[step % currentChord.length];
      this.triggerTone(
        deck,
        arpNote,
        now,
        (beatIntervalMs * 0.8) / 1000,
        mode === 'electro' ? 'sawtooth' : 'triangle',
        0.08
      );

      // Subtle warm pad layer on chord transitions
      if (step % 4 === 0) {
        currentChord.slice(1).forEach((noteFreq) => {
          this.triggerTone(deck, noteFreq, now, (beatIntervalMs * 3.8) / 1000, 'sine', 0.04);
        });
      }

      step++;
    };

    // Initial chord burst
    playChordStep();
    deck.synthInterval = window.setInterval(playChordStep, beatIntervalMs);
  }

  private triggerTone(
    deck: TrackDeck,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    maxGain: number
  ) {
    if (!this.audioCtx || !deck.filterNode) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      // Envelope: gentle attack and smooth release
      const attack = Math.min(0.08, duration * 0.2);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(maxGain, startTime + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(deck.filterNode);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    } catch {
      // Audio node cleanup handling
    }
  }

  public pause() {
    // Clean up any outgoing crossfading decks immediately on pause
    this.fadingDecks.forEach((deck) => this.disposeDeck(deck));
    this.fadingDecks.clear();

    if (this.activeDeck) {
      if (this.activeDeck.elementFadeInterval) {
        clearInterval(this.activeDeck.elementFadeInterval);
        this.activeDeck.elementFadeInterval = null;
      }
      if (this.activeDeck.audioElement) {
        this.activeDeck.audioElement.pause();
      }
      if (this.activeDeck.synthInterval) {
        clearInterval(this.activeDeck.synthInterval);
        this.activeDeck.synthInterval = null;
      }
      this.activeDeck.isSynthesizing = false;
    }

    if (this.audioCtx && this.audioCtx.state === 'running') {
      this.audioCtx.suspend();
    }
  }

  public resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    if (this.activeDeck) {
      if (this.activeDeck.deckGain && this.audioCtx) {
        const now = this.audioCtx.currentTime;
        this.activeDeck.deckGain.gain.cancelScheduledValues(now);
        this.activeDeck.deckGain.gain.setValueAtTime(1.0, now);
      }
      if (this.activeDeck.audioElement) {
        this.activeDeck.audioElement.volume = this.isMuted ? 0 : this.volume;
        this.activeDeck.audioElement.play().catch(() => {});
      } else {
        this.startGenerativeTrack(this.activeDeck, this.activeDeck.song);
      }
    }
  }

  public stop() {
    this.fadingDecks.forEach((deck) => this.disposeDeck(deck));
    this.fadingDecks.clear();

    if (this.activeDeck) {
      this.disposeDeck(this.activeDeck);
      this.activeDeck = null;
    }
  }
}

export const audioEngine = new AudioEngine();
