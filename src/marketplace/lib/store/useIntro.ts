import { useCallback, useState } from 'react';

const INTRO_KEY = 'chop_intro_seen_v1';

function initiallySeen(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('intro') || params.has('replay')) return false;
    return window.sessionStorage.getItem(INTRO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useIntro() {
  const [hasSeenIntro, setHasSeenIntro] = useState(initiallySeen);

  const dismissIntro = useCallback(() => {
    setHasSeenIntro(true);
    try {
      window.sessionStorage.setItem(INTRO_KEY, 'true');
    } catch {
      return;
    }
  }, []);

  const replayIntro = useCallback(() => {
    try {
      window.sessionStorage.removeItem(INTRO_KEY);
    } catch {
      setHasSeenIntro(false);
      return;
    }
    setHasSeenIntro(false);
  }, []);

  return { hasSeenIntro, dismissIntro, replayIntro };
}
