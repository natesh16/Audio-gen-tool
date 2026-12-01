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

    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }

      if (!analyserRef.current) {
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 128;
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
          // Already connected
        }
      }
    } catch {
      // Safe fallback if Web Audio API is unavailable
    }
  }, [audioElement]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const analyser = analyserRef.current;
      const bufferLength = analyser ? analyser.frequencyBinCount : 48;
      const dataArray = new Uint8Array(bufferLength);

      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(dataArray);
      }

      const barCount = 48;
      const step = width / barCount;
      const barWidth = step * 0.6;

      for (let i = 0; i < barCount; i++) {
        let value = 0.08;
        if (isPlaying && analyser) {
          const dataIndex = Math.floor((i / barCount) * bufferLength);
          value = Math.max(0.08, (dataArray[dataIndex] || 0) / 255);
        }

        const barHeight = Math.max(3, value * (height * 0.8));
        const x = i * step + (step - barWidth) / 2;
        const y = (height - barHeight) / 2;

        const barProgress = i / barCount;
        ctx.fillStyle = barProgress <= progress
          ? '#f59e0b'
          : isPlaying
          ? 'rgba(245, 158, 11, 0.35)'
          : 'rgba(148, 163, 184, 0.2)';

        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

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
    <div className="w-full h-11 bg-slate-950/70 rounded-lg border border-slate-800/80 overflow-hidden px-2">
      <canvas ref={canvasRef} width={640} height={44} className="w-full h-full block" />
    </div>
  );
}
