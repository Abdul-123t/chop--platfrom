import React from 'react';
import { HelpCircle } from 'lucide-react';
import { LOCAL_HUB_FAQS } from '../../lib/seo/hubFaqs';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import type { HubArea } from './hubEditorial';

export const HubFaqs: React.FC<{ hub: HubArea }> = ({ hub }) => (
  <div className="border-t border-[var(--chop-border)] pt-12 space-y-5">
    <div className="flex items-center gap-2">
      <HelpCircle className="w-5 h-5 text-[#C45B3A] shrink-0" aria-hidden="true" />
      <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">
        Frequently Asked Questions &mdash; {SERVICE_LOCATIONS[hub].name}
      </h2>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {LOCAL_HUB_FAQS[hub].map((faq) => (
        <div key={faq.question} className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
          <h3 className="font-display text-sm font-bold text-[var(--chop-text)] leading-snug">{faq.question}</h3>
          <p className="text-xs text-[var(--chop-muted)] leading-relaxed">{faq.answer}</p>
        </div>
      ))}
    </div>
  </div>
);
