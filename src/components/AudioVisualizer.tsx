import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
  audioElement: HTMLAudioElement | null;
  progress: number;
}

export function AudioVisualizer({ isPlaying, audioElement, progress }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!audioElement) return;

    // Set up Web Audio Analyser
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }

      if (!analyserRef.current) {
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        analyserRef.current = analyser;
      }

      if (!sourceNodeRef.current && audioCtxRef.current && analyserRef.current) {
        try {
          const source = audioCtxRef.current.createMediaElementSource(audioElement);
          source.connect(analyserRef.current);
          analyserRef.current.connect(audioCtxRef.current.destination);
          sourceNodeRef.current = source;
        } catch {
          // If already connected, ignore error
        }
      }
    } catch (e) {
      console.warn('AudioContext setup error (safe fallback):', e);
    }
  }, [audioElement]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localPhase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      const analyser = analyserRef.current;
      const bufferLength = analyser ? analyser.frequencyBinCount : 64;
      const dataArray = new Uint8Array(bufferLength);

      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      }

      // Draw Frequency Spectrum Bars
      const barCount = 48;
      const barWidth = (width / barCount) * 0.7;
      const barGap = (width / barCount) * 0.3;

      for (let i = 0; i < barCount; i++) {
        let value = 0;
        if (isPlaying) {
          if (analyser) {
            const dataIndex = Math.floor((i / barCount) * bufferLength);
            value = (dataArray[dataIndex] || 0) / 255;
          } else {
            // Simulated rhythmic speech waveform when playing without raw media element
            value = Math.sin(localPhase * 0.15 + i * 0.3) * 0.4 + 0.5;
            value += Math.cos(localPhase * 0.2 + i * 0.6) * 0.2;
            value = Math.max(0.08, Math.min(0.95, value));
          }
        } else {
          // Idle state - gentle acoustic floor
          value = 0.04 + Math.sin(i * 0.3) * 0.02;
        }

        const barHeight = Math.max(4, value * (height * 0.75));
        const x = i * (barWidth + barGap) + barGap / 2;
        const y = (height - barHeight) / 2;

        // Gradient from amber-gold to emerald
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isPlaying) {
          grad.addColorStop(0, '#f59e0b'); // amber-500
          grad.addColorStop(0.5, '#10b981'); // emerald-500
          grad.addColorStop(1, '#065f46'); // emerald-800
        } else {
          grad.addColorStop(0, 'rgba(148, 163, 184, 0.2)');
          grad.addColorStop(1, 'rgba(71, 85, 105, 0.1)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      // Draw Playback progress cursor
      const cursorX = width * Math.max(0, Math.min(1, progress));
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cursorX, 0);
      ctx.lineTo(cursorX, height);
      ctx.stroke();
      ctx.shadowBlur = 0;

      localPhase += 1;
      animFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [isPlaying, progress]);

  return (
    <div className="relative w-full h-24 bg-slate-950/80 rounded-xl border border-slate-800/80 overflow-hidden shadow-inner flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={720}
        height={96}
        className="w-full h-full block"
      />
      {/* Studio Monitor Overlay Badges */}
      <div className="absolute top-2 left-3 flex items-center gap-2 pointer-events-none">
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-medium tracking-wide bg-slate-900/90 border border-slate-700/60 text-slate-300">
          <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-amber-400 animate-pulse' : 'bg-slate-500'}`} />
          {isPlaying ? 'LIVE MONITOR (24kHz)' : 'STANDBY'}
        </span>
        <span className="text-[10px] font-mono text-slate-500">
          RMS -14 LUFS | DRY STUDIO
        </span>
      </div>

      <div className="absolute top-2 right-3 pointer-events-none text-[10px] font-mono text-emerald-400/90 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded">
        CHEST RESONANCE: LOCKED
      </div>
    </div>
  );
}
