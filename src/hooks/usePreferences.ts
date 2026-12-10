import { useEffect, useState } from 'react';

const INTRO_STORAGE_KEY = 'wander_intro_preference_v1';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useSaveData(): boolean {
  const [saveData] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const conn = nav.connection;
    if (!conn) return false;
    return Boolean(conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g');
  });
  return saveData;
}

export function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_STORAGE_KEY) === 'skip';
  } catch {
    return false;
  }
}

export function setIntroPreference(skipOnReturn: boolean): void {
  try {
    if (skipOnReturn) {
      localStorage.setItem(INTRO_STORAGE_KEY, 'skip');
    } else {
      localStorage.removeItem(INTRO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}
