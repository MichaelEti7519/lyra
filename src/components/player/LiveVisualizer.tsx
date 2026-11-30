import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../services/audioEngine';
import { VisualizerMode } from '../../types';
import { cn } from '../../utils/cn';

interface VisualizerProps {
  isPlaying: boolean;
  mode: VisualizerMode;
  className?: string;
  color?: string;
}

export const LiveVisualizer: React.FC<VisualizerProps> = ({
  isPlaying,
  mode,
  className,
  color = '#a78bfa'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      rafRef.current = requestAnimationFrame(render);
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const data = isPlaying ? audioEngine.getFrequencyData() : new Uint8Array(0);
      const len = data.length || 32;

      if (mode === 'bars') {
        const barW = W / len - 1;
        for (let i = 0; i < len; i++) {
          const v = data.length ? data[i] / 255 : (Math.sin(Date.now() * 0.003 + i * 0.4) * 0.1 + 0.05);
          const h = v * H;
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
          const v = timeData.length ? timeData[i] / 128 - 1 : Math.sin(Date.now() * 0.004 + i * 0.15) * 0.15;
          const x = (i / wLen) * W;
          const y = H / 2 + v * (H / 2.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (mode === 'circle') {
        const cx = W / 2;
        const cy = H / 2;
        const radius = Math.min(W, H) * 0.3;
        for (let i = 0; i < len; i++) {
          const v = data.length ? data[i] / 255 : (Math.sin(Date.now() * 0.003 + i * 0.4) * 0.1 + 0.05);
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
          const v = timeData.length ? timeData[i] / 128 - 1 : Math.sin(Date.now() * 0.003 + i * 0.3) * 0.08;
          const x = (i / tLen) * W;
          const y = H / 2 + v * H * 0.35;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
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
    const obs = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    });
    obs.observe(canvas);
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    return () => obs.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn('block w-full', className)}
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
