import { useEffect, useRef, useState } from 'react';
import { useReducedMotion, useSaveData } from '../hooks/usePreferences';

interface CinematicVideoProps {
  videoUrl: string;
  posterUrl: string;
  alt: string;
  className?: string;
  active?: boolean;
  priority?: boolean;
  forcePlay?: boolean;
  paused?: boolean;
  onVideoStatusChange?: (status: 'loading' | 'playing' | 'fallback') => void;
}

export function CinematicVideo({
  videoUrl,
  posterUrl,
  alt,
  className = '',
  active = true,
  priority = false,
  forcePlay = false,
  paused = false,
  onVideoStatusChange,
}: CinematicVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = useReducedMotion();
  const saveData = useSaveData();

  const [inView, setInView] = useState(priority);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const shouldLoadVideo =
    Boolean(videoUrl) &&
    inView &&
    active &&
    !hasError &&
    !saveData &&
    (!reducedMotion || forcePlay);

  useEffect(() => {
    setIsReady(false);
    setHasError(false);
  }, [videoUrl]);

  useEffect(() => {
    if (priority) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [priority]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoadVideo) return;

    if (paused) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay blocked or deferred; poster image stays visible seamlessly
      });
    }
  }, [shouldLoadVideo, paused, isReady]);

  useEffect(() => {
    if (!onVideoStatusChange) return;
    if (hasError || !shouldLoadVideo) {
      onVideoStatusChange('fallback');
    } else if (isReady) {
      onVideoStatusChange('playing');
    } else {
      onVideoStatusChange('loading');
    }
  }, [hasError, isReady, shouldLoadVideo, onVideoStatusChange]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-[#101820] ${className}`}>
      {/* Always-present high-resolution poster image so there is never a black flash */}
      <img
        src={posterUrl}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover transition-transform duration-1000 ${
          active && !reducedMotion && !isReady && !paused ? 'animate-ken-burns' : 'scale-[1.02]'
        }`}
      />

      {shouldLoadVideo && (
        <video
          key={videoUrl}
          ref={videoRef}
          src={videoUrl}
          poster={posterUrl}
          muted
          loop
          playsInline
          autoPlay={!paused}
          preload={priority ? 'auto' : 'metadata'}
          onCanPlay={() => setIsReady(true)}
          onPlaying={() => setIsReady(true)}
          onError={() => {
            setHasError(true);
            setIsReady(false);
          }}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
