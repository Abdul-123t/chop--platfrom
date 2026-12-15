import { useEffect } from 'react';
import { useStore } from '../store';

const PROMPT_KEY = 'chop_onboarding_prompted_v1';

export function useOnboardingPrompt() {
  const { currentUser, isAuthModalOpen, startOnboarding, activeView } = useStore();
  const pending = Boolean(currentUser && !currentUser.onboardingCompleted);

  useEffect(() => {
    if (!pending || isAuthModalOpen || activeView === 'oauth' || activeView === 'reset-password') return;
    try {
      if (window.sessionStorage.getItem(PROMPT_KEY) === currentUser?.id) return;
      window.sessionStorage.setItem(PROMPT_KEY, currentUser?.id ?? '');
    } catch {
      return;
    }
    startOnboarding();
  }, [pending, isAuthModalOpen, startOnboarding, activeView, currentUser?.id]);
}
