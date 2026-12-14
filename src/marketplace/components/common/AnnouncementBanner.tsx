import React, { useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { useStore } from '../../lib/store';

export const AnnouncementBanner: React.FC = () => {
  const { config } = useStore();
  const [hidden, setHidden] = useState('');
  const text = config.orderingPaused ? config.announcement || 'Ordering is paused for a moment. You can still browse menus.' : config.announcement;
  if (!text || hidden === text) return null;
  return (
    <div role="status" className="bg-[#C45B3A] text-white text-[11px] sm:text-xs">
      <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center gap-2">
        <Megaphone className="w-3.5 h-3.5 shrink-0" />
        <p className="flex-1 min-w-0">{text}</p>
        <button type="button" onClick={() => setHidden(text)} aria-label="Dismiss announcement" className="p-0.5 rounded hover:bg-white/15 shrink-0">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
