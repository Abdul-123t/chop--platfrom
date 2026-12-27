import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useStore } from '../../lib/store';
import { ABOUT_ENTITY_QUESTIONS, ABOUT_ENTITY_SUMMARY } from '../../lib/seo/aboutFaqs';

export const AboutEntitySection: React.FC = () => {
  const { setActiveView } = useStore();

  const openView = (view: 'ijebu-ode' | 'ijagun' | 'for-vendors') => (e: React.MouseEvent) => {
    e.preventDefault();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="about-chop-entity"
      aria-labelledby="about-chop-entity-heading"
      className="border-t border-[var(--chop-border)] pt-12 space-y-8"
    >
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C45B3A]">
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>About CHOP</span>
        </div>
        <h2
          id="about-chop-entity-heading"
          className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--chop-text)]"
        >
          Understanding CHOP
        </h2>
        <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
          {ABOUT_ENTITY_SUMMARY}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {ABOUT_ENTITY_QUESTIONS.map((item) => (
          <div
            key={item.question}
            className="p-5 sm:p-6 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2"
          >
            <h3 className="font-display text-sm sm:text-base font-bold text-[var(--chop-text)] leading-snug">
              {item.question}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">{item.answer}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--chop-muted)] pt-1">
        <a href="/ijebu-ode" onClick={openView('ijebu-ode')} className="hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-4">
          CHOP in Ijebu Ode
        </a>
        <a href="/ijagun" onClick={openView('ijagun')} className="hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-4">
          CHOP in Ijagun
        </a>
        <a href="/for-vendors" onClick={openView('for-vendors')} className="hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-4">
          Join as a food business
        </a>
      </div>
    </section>
  );
};
