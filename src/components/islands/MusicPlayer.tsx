import { useEffect, useMemo, useRef, useState } from 'react';

const DEFAULT_SRC = '/audio/love.mp3';

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [missingFile, setMissingFile] = useState(false);
  const [volume, setVolume] = useState(0.35);

  const reduceMotion = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches : false),
    [],
  );

  useEffect(() => {
    const audio = new Audio(DEFAULT_SRC);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = volume;
    audioRef.current = audio;
    const onError = () => {
      setMissingFile(true);
      setBlocked(true);
      setIsPlaying(false);
    };
    audio.addEventListener('error', onError);

    const tryAutoplay = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
        setBlocked(false);
      } catch {
        setBlocked(true);
        setIsPlaying(false);
      }
    };

    void tryAutoplay();

    const onCelebrate = () => {
      audio.volume = Math.min(0.6, Math.max(audio.volume, 0.55));
      setVolume(audio.volume);
      if (!isPlaying) void audio.play().then(() => setIsPlaying(true)).catch(() => setBlocked(true));
    };

    window.addEventListener('romance:celebrate', onCelebrate);
    return () => {
      window.removeEventListener('romance:celebrate', onCelebrate);
      audio.removeEventListener('error', onError);
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
        setBlocked(false);
      } catch {
        setBlocked(true);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md transition-all active:scale-90 hover:bg-white/30"
      aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
      title={
        missingFile
          ? 'Agrega /public/audio/love.mp3 y recarga'
          : blocked
            ? 'Toca para activar la música'
            : isPlaying
              ? 'Pausar'
              : 'Play'
      }
    >
      {isPlaying ? (
        <span className={reduceMotion ? '' : 'animate-pulse-soft'} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        </span>
      ) : (
        <span aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      )}
    </button>
  );
}
