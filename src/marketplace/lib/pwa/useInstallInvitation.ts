import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { readDismissedUntil } from './installCooldown';

const MIN_BROWSE_MS = 18_000;

interface InvitationInput {
  isStandalone: boolean;
  isEligiblePlatform: boolean;
  open: () => void;
}

function useEngagementScore(): number {
  const { selectedCategory, searchQuery, selectedVendorStorefront, customerOrders } = useStore();
  const [score, setScore] = useState(0);
  const prevCategory = useRef(selectedCategory);
  const prevVendorId = useRef(selectedVendorStorefront?.id ?? null);
  const prevOrders = useRef(customerOrders.length);
  const searchScored = useRef(false);

  useEffect(() => {
    if (selectedCategory && selectedCategory !== prevCategory.current) setScore((s) => s + 1);
    prevCategory.current = selectedCategory;
  }, [selectedCategory]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 2 && !searchScored.current) {
      searchScored.current = true;
      setScore((s) => s + 1);
    } else if (trimmed.length === 0) {
      searchScored.current = false;
    }
  }, [searchQuery]);

  useEffect(() => {
    const id = selectedVendorStorefront?.id ?? null;
    if (id && id !== prevVendorId.current) setScore((s) => s + 1);
    prevVendorId.current = id;
  }, [selectedVendorStorefront]);

  useEffect(() => {
    if (customerOrders.length > prevOrders.current) setScore((s) => s + 2);
    prevOrders.current = customerOrders.length;
  }, [customerOrders.length]);

  return score;
}

export function useInstallInvitation({ isStandalone, isEligiblePlatform, open }: InvitationInput) {
  const {
    hasSeenIntro,
    activeView,
    isAuthModalOpen,
    isCartDrawerOpen,
    isOrderTrackerOpen,
    isHowItWorksOpen,
    selectedVendorStorefront,
  } = useStore();
  const score = useEngagementScore();
  const [browsedLongEnough, setBrowsedLongEnough] = useState(false);
  const prompted = useRef(false);

  useEffect(() => {
    if (!hasSeenIntro || isStandalone) return;
    const timer = window.setTimeout(() => setBrowsedLongEnough(true), MIN_BROWSE_MS);
    return () => window.clearTimeout(timer);
  }, [hasSeenIntro, isStandalone]);

  const busy = isAuthModalOpen || isCartDrawerOpen || isOrderTrackerOpen || isHowItWorksOpen || Boolean(selectedVendorStorefront);

  useEffect(() => {
    if (prompted.current || isStandalone || !hasSeenIntro || busy) return;
    if (activeView !== 'marketplace' || !browsedLongEnough || score < 2 || !isEligiblePlatform) return;
    if (Date.now() < readDismissedUntil()) return;
    prompted.current = true;
    open();
  }, [isStandalone, hasSeenIntro, busy, activeView, browsedLongEnough, score, isEligiblePlatform, open]);

  return { isSafeToShowUpdate: hasSeenIntro && !isAuthModalOpen && !isCartDrawerOpen && !isOrderTrackerOpen };
}
