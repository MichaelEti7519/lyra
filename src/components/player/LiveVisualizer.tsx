import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../services/audioEngine';
import { BottomVisualizerStyle, VisualizerMode } from '../../types';
import { cn } from '../../utils/cn';

interface VisualizerProps {
  isPlaying: boolean;
  mode: VisualizerMode | BottomVisualizerStyle;
  className?: string;
  color?: string;
  showUnavailableMessage?: boolean;
}

export const LiveVisualizer: React.FC<VisualizerProps> = ({
  isPlaying,
  mode,
  className,
  color = '#a78bfa',
  showUnavailableMessage = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const analysisRef = useRef<boolean | null>(null);
  const [analysisAvailable, setAnalysisAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      rafRef.current = requestAnimationFrame(render);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const data = isPlaying ? audioEngine.getFrequencyData() : new Uint8Array(0);
      const hasAudioData = isPlaying && data.length > 0;
      if (analysisRef.current !== hasAudioData) {
        analysisRef.current = hasAudioData;
        setAnalysisAvailable(hasAudioData);
      }
      const len = data.length || 32;

      if (mode === 'bars') {
        const barW = W / len - 1;
        for (let i = 0; i < len; i++) {
          const v = data.length ? data[i] / 255 : 0;
          const h = v * H;
          if (h < 1) continue;
          const gradient = ctx.createLinearGradient(0, H - h, 0, H);
          gradient.addColorStop(0, color);
          gradient.addColorStop(1, `${color}44`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.roundRect(i * (barW + 1), H - h, barW, h, 2);
          ctx.fill();
        }
      } else if (mode === 'wave') {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        const timeData = isPlaying ? audioEngine.getTimeDomainData() : new Uint8Array(0);
        const wLen = timeData.length || 128;
        for (let i = 0; i < wLen; i++) {
          const v = timeData.length ? timeData[i] / 128 - 1 : 0;
          const x = (i / wLen) * W;
          const y = H / 2 + v * (H / 2.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (mode === 'circle' || mode === 'vinyl') {
        const cx = W / 2;
        const cy = H / 2;
        const radius = Math.min(W, H) * 0.3;
        if (mode === 'vinyl') {
          ctx.strokeStyle = `${color}55`;
          ctx.lineWidth = 1;
          for (let ring = 1; ring <= 4; ring++) {
            ctx.beginPath();
            ctx.arc(cx, cy, radius * (ring / 4), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(2, radius * 0.12), 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < len; i++) {
          const v = data.length ? data[i] / 255 : 0;
          const angle = (i / len) * Math.PI * 2;
          const r1 = radius;
          const r2 = radius + v * radius * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
          ctx.strokeStyle = `${color}${Math.round(v * 200 + 55).toString(16).padStart(2, '0')}`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else if (mode === 'minimal') {
        // Single centerline pulse
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.7;
        const timeData = isPlaying ? audioEngine.getTimeDomainData() : new Uint8Array(0);
        const tLen = timeData.length || 64;
        for (let i = 0; i < tLen; i++) {
          const v = timeData.length ? timeData[i] / 128 - 1 : 0;
          const x = (i / tLen) * W;
          const y = H / 2 + v * H * 0.35;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (mode === 'particles' && data.length > 0) {
        for (let i = 0; i < data.length; i++) {
          const amplitude = data[i] / 255;
          if (amplitude < 0.08) continue;
          const x = ((i * 37) % data.length) / data.length * W;
          const y = ((i * 19) % data.length) / data.length * H;
          ctx.globalAlpha = 0.35 + amplitude * 0.65;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 1 + amplitude * Math.max(1, H / 5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    render();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, mode, color]);

  // Resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const obs = new ResizeObserver(resize);
    obs.observe(canvas);
    resize();
    return () => obs.disconnect();
  }, []);

  return (
    <div className={cn('relative', className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          isPlaying && analysisAvailable === false
            ? 'Audio-reactive visualization is unavailable for this source'
            : `Audio visualizer: ${mode}`
        }
        className="block h-full w-full"
      />
      {showUnavailableMessage && isPlaying && analysisAvailable === false && (
        <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-muted">
          Audio-reactive display unavailable for this source
        </span>
      )}
    </div>
  );
};
