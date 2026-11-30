import React, { useEffect, useRef, useState, useId } from 'react';
import { audioEngine } from '../../services/audioEngine';
import { BarChart3, Waves, CircleDot, Activity } from 'lucide-react';

export type VisualizerMode = 'bars' | 'wave' | 'circular';

interface AudioVisualizerProps {
  isPlaying: boolean;
  className?: string;
  barCount?: number;
  mode?: VisualizerMode;
  showControls?: boolean;
  showMetrics?: boolean;
  isFullStage?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  className = '',
  barCount = 48,
  mode: initialMode = 'bars',
  showControls = true,
  showMetrics = false,
  isFullStage = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [visualMode, setVisualMode] = useState<VisualizerMode>(initialMode);
  const [sensitivity, setSensitivity] = useState<number>(1.2);
  const [metrics, setMetrics] = useState<{ peak: number; rms: number; label: string }>({
    peak: 0,
    rms: 0,
    label: '-48 dB'
  });

  const smoothedDataRef = useRef<number[]>([]);
  const peakHoldRef = useRef<number[]>([]);
  const peakHoldDecayRef = useRef<number[]>([]);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Read the active theme tokens once per run so the canvas follows light/dark.
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#a78bfa';
    const highlight = styles.getPropertyValue('--highlight').trim() || '#7dd3fc';
    const ink = styles.getPropertyValue('--ink').trim() || '#ffffff';
    const surface = styles.getPropertyValue('--surface').trim() || '#101116';

    let dpr = window.devicePixelRatio || 1;
    const count = isFullStage ? Math.min(64, barCount) : barCount;

    if (smoothedDataRef.current.length !== count) {
      smoothedDataRef.current = new Array(count).fill(5);
      peakHoldRef.current = new Array(count).fill(0);
      peakHoldDecayRef.current = new Array(count).fill(0);
    }

    let lastMetricsUpdate = 0;

    const render = (time: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (width === 0 || height === 0) {
        animationFrameRef.current = requestAnimationFrame(render);
        return;
      }

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.resetTransform?.();
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, width, height);

      // Fetch real-time frequency analysis data from Web Audio engine
      const freqData = audioEngine.getFrequencyData();
      let hasRealAudio = false;
      let rawSum = 0;
      let rawPeak = 0;

      if (freqData && freqData.length > 0) {
        for (let i = 0; i < freqData.length; i++) {
          const v = freqData[i];
          rawSum += v;
          if (v > rawPeak) rawPeak = v;
        }
        if (rawPeak > 8 && isPlaying) {
          hasRealAudio = true;
        }
      }

      // Update metrics periodically for UI display
      if (time - lastMetricsUpdate > 120 && showMetrics) {
        lastMetricsUpdate = time;
        const normPeak = rawPeak / 255;
        const db = normPeak > 0.001 ? Math.round(20 * Math.log10(normPeak)) : -48;
        setMetrics({
          peak: Math.min(1, normPeak * sensitivity),
          rms: Math.min(1, (rawSum / (freqData.length || 1) / 255) * sensitivity),
          label: `${db > -1 ? '0' : db} dB`
        });
      }

      phaseRef.current += isPlaying ? (hasRealAudio ? 0.08 : 0.04) : 0.008;

      // Calculate smoothed target amplitudes for all frequency bins
      for (let i = 0; i < count; i++) {
        let target = 0;

        if (isPlaying) {
          if (hasRealAudio && freqData && freqData.length > 0) {
            // Logarithmic/Bark scale mapping from FFT bins to visualizer bars
            // Distributes bass, mids, and treble naturally across the visualizer
            const binProgress = Math.pow(i / count, 1.4);
            const binIndex = Math.min(
              freqData.length - 1,
              Math.floor(binProgress * (freqData.length * 0.95))
            );
            const rawVal = freqData[binIndex] / 255;

            // Frequency band tilt weighting (boost treble slightly to balance lower frequency energy)
            const trebleWeight = 1.0 + (i / count) * 0.45;
            target = Math.max(4, rawVal * (height * 0.9) * sensitivity * trebleWeight);
          } else {
            // Harmonic fallback when playing synthetic audio between note triggers
            const sin1 = Math.sin(phaseRef.current * 2.2 + i * 0.28);
            const sin2 = Math.cos(phaseRef.current * 1.1 + i * 0.15);
            const sin3 = Math.sin(phaseRef.current * 3.5 + i * 0.45);
            const combined = (sin1 * 0.45 + sin2 * 0.35 + sin3 * 0.2 + 1) / 2;
            const curve = 1 - Math.pow((i - count * 0.3) / (count * 0.7), 2);
            const weight = Math.max(0.2, Math.min(1.0, curve));
            target = Math.max(6, combined * weight * (height * 0.7) * sensitivity);
          }
        } else {
          // Idling breathing state when paused
          target = 3 + Math.sin(phaseRef.current * 0.6 + i * 0.2) * 1.5;
        }

        // Inertia smoothing (fast attack, natural release)
        const current = smoothedDataRef.current[i] || 0;
        const speed = target > current ? 0.45 : 0.18;
        smoothedDataRef.current[i] = current + (target - current) * speed;

        // Peak Hold logic
        const currentHeight = smoothedDataRef.current[i];
        if (currentHeight >= (peakHoldRef.current[i] || 0)) {
          peakHoldRef.current[i] = currentHeight;
          peakHoldDecayRef.current[i] = 0;
        } else {
          peakHoldDecayRef.current[i] = (peakHoldDecayRef.current[i] || 0) + 0.35;
          peakHoldRef.current[i] = Math.max(0, peakHoldRef.current[i] - peakHoldDecayRef.current[i]);
        }
      }

      // ==========================================
      // RENDERING MODE 1: STUDIO FREQUENCY BARS
      // ==========================================
      if (visualMode === 'bars') {
        const gap = isFullStage ? 3 : 2;
        const totalGaps = (count - 1) * gap;
        const barWidth = Math.max(2, (width - totalGaps) / count);

        // Optional background grid lines in full stage mode
        if (isFullStage) {
          ctx.strokeStyle = `${ink}14`;
          ctx.lineWidth = 1;
          for (let dbLine = 0.25; dbLine <= 0.75; dbLine += 0.25) {
            const y = height * dbLine;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }
        }

        for (let i = 0; i < count; i++) {
          const barHeight = Math.min(height - 4, Math.max(3, smoothedDataRef.current[i]));
          const x = i * (barWidth + gap);
          const y = height - barHeight;

          // Studio Gradient: accent body lifting into the highlight tone
          const grad = ctx.createLinearGradient(0, height, 0, y);
          grad.addColorStop(0, `${accent}33`);
          grad.addColorStop(0.55, `${accent}cc`);
          grad.addColorStop(1, highlight);

          ctx.fillStyle = grad;

          // Rounded bar path
          const radius = Math.min(barWidth / 2, 3);
          ctx.beginPath();
          ctx.moveTo(x + radius, y);
          ctx.lineTo(x + barWidth - radius, y);
          ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
          ctx.lineTo(x + barWidth, height);
          ctx.lineTo(x, height);
          ctx.lineTo(x, y + radius);
          ctx.quadraticCurveTo(x, y, x + radius, y);
          ctx.closePath();
          ctx.fill();

          // Peak Hold Point (Studio Metering)
          const peakY = height - Math.min(height - 2, peakHoldRef.current[i] || 0);
          if (isPlaying && peakY < height - 6) {
            ctx.fillStyle = `${ink}cc`;
            ctx.fillRect(x, Math.max(2, peakY), barWidth, 1.5);
          }
        }
      }

      // ==========================================
      // RENDERING MODE 2: OSCILLOSCOPE WAVEFORM
      // ==========================================
      else if (visualMode === 'wave') {
        const step = width / (count - 1);
        const baseline = height * 0.52;

        // Draw ambient glow area
        ctx.beginPath();
        ctx.moveTo(0, baseline);
        for (let i = 0; i < count; i++) {
          const h = (smoothedDataRef.current[i] || 0) * 0.55;
          const x = i * step;
          const y = baseline - h;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevX = (i - 1) * step;
            const prevH = (smoothedDataRef.current[i - 1] || 0) * 0.55;
            const prevY = baseline - prevH;
            const cpX = (prevX + x) / 2;
            ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
          }
        }
        for (let i = count - 1; i >= 0; i--) {
          const h = (smoothedDataRef.current[i] || 0) * 0.55;
          const x = i * step;
          const y = baseline + h;
          ctx.lineTo(x, y);
        }
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, `${accent}59`);
        grad.addColorStop(0.5, `${accent}26`);
        grad.addColorStop(1, `${highlight}59`);
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke Crest
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const h = (smoothedDataRef.current[i] || 0) * 0.55;
          const x = i * step;
          const y = baseline - h;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevX = (i - 1) * step;
            const prevH = (smoothedDataRef.current[i - 1] || 0) * 0.55;
            const prevY = baseline - prevH;
            const cpX = (prevX + x) / 2;
            ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
          }
        }
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // ==========================================
      // RENDERING MODE 3: CIRCULAR FREQUENCY AURA
      // ==========================================
      else if (visualMode === 'circular') {
        const cx = width / 2;
        const cy = height / 2;
        const baseRadius = Math.min(width, height) * 0.25;

        // Inner core circle
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = `${surface}dd`;
        ctx.fill();
        ctx.strokeStyle = `${accent}66`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Radiating frequency spikes
        const angleStep = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
          const angle = i * angleStep - Math.PI / 2;
          const amp = Math.min(baseRadius * 1.5, (smoothedDataRef.current[i] || 0) * 0.7);

          const x1 = cx + Math.cos(angle) * baseRadius;
          const y1 = cy + Math.sin(angle) * baseRadius;
          const x2 = cx + Math.cos(angle) * (baseRadius + amp);
          const y2 = cy + Math.sin(angle) * (baseRadius + amp);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = i % 2 === 0 ? `${accent}d9` : `${highlight}d9`;
          ctx.lineWidth = Math.max(1.5, (Math.PI * 2 * baseRadius) / count - 2);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, barCount, visualMode, sensitivity, isFullStage, showMetrics]);

  return (
    <div className={`relative flex flex-col justify-end select-none ${className}`}>
      {/* Real-time Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Frequency Hz Axis Labels for Full Stage */}
      {isFullStage && visualMode === 'bars' && (
        <div className="flex items-center justify-between border-t border-line px-1 pt-1 text-[10px] tabular-nums text-faint">
          <span>32</span>
          <span>64</span>
          <span>125</span>
          <span>250</span>
          <span>500</span>
          <span>1k</span>
          <span>2k</span>
          <span>4k</span>
          <span>8k</span>
          <span>16k</span>
        </div>
      )}

      {/* Live level readout */}
      {showMetrics && (
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 text-xs text-muted shadow-sm backdrop-blur-md">
          <Activity className="h-3 w-3 text-accent" />
          <span>Level</span>
          <span className="font-semibold tabular-nums text-ink">{metrics.label}</span>
        </div>
      )}

      {/* Visualizer mode & sensitivity controls */}
      {showControls && (
        <div className="absolute right-2 top-2 flex items-center gap-0.5 rounded-lg border border-line bg-surface/85 p-1 text-muted shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setVisualMode('bars')}
            aria-pressed={visualMode === 'bars'}
            aria-label="Frequency bars"
            className={`rounded-md p-1.5 transition-colors ${
              visualMode === 'bars' ? 'bg-surface-2 text-ink' : 'hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisualMode('wave')}
            aria-pressed={visualMode === 'wave'}
            aria-label="Waveform"
            className={`rounded-md p-1.5 transition-colors ${
              visualMode === 'wave' ? 'bg-surface-2 text-ink' : 'hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <Waves className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisualMode('circular')}
            aria-pressed={visualMode === 'circular'}
            aria-label="Radial orbit"
            className={`rounded-md p-1.5 transition-colors ${
              visualMode === 'circular' ? 'bg-surface-2 text-ink' : 'hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <CircleDot className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSensitivity(prev => (prev === 1.2 ? 1.8 : prev === 1.8 ? 0.8 : 1.2))}
            aria-label={`Sensitivity ${sensitivity} times, click to change`}
            className="rounded-md p-1.5 text-[11px] font-medium tabular-nums transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {sensitivity}×
          </button>
        </div>
      )}
    </div>
  );
};
