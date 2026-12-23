import React, { useEffect } from 'react';
import { ArrowLeft, Mail, MessageCircle } from 'lucide-react';
import { useStore } from '../../lib/store';
import { whatsappLink } from '../../../utils/whatsapp';
import type { LegalDocument } from './legalContent';

export const LegalPage: React.FC<{ document: LegalDocument }> = ({ document: doc }) => {
  const { setActiveView, config } = useStore();

  useEffect(() => {
    window.document.title = `${doc.title} · CHOP`;
    window.scrollTo({ top: 0 });
  }, [doc.title]);

  return (
    <section className="bg-[var(--chop-bg)] px-4 py-10 sm:py-14">
      <article className="max-w-3xl mx-auto bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-6 sm:p-9 space-y-6">
        <button
          type="button"
          onClick={() => setActiveView('marketplace')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to CHOP
        </button>
        <header className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[var(--chop-text)]">{doc.title}</h1>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C45B3A]">Last updated {doc.updated}</p>
          <p className="text-sm leading-relaxed text-[var(--chop-text-body)]">{doc.intro}</p>
        </header>
        {doc.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="font-display text-base font-bold text-[var(--chop-text)]">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="text-sm leading-relaxed text-[var(--chop-text-body)]">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <footer className="pt-4 border-t border-[var(--chop-border)] space-y-2">
          <h2 className="font-display text-base font-bold text-[var(--chop-text)]">Contact us</h2>
          <div className="flex flex-wrap gap-3 text-sm">
            {config.supportEmail && (
              <a href={`mailto:${config.supportEmail}`} className="inline-flex items-center gap-1.5 font-semibold text-[#C45B3A] hover:underline">
                <Mail className="w-4 h-4" />
                {config.supportEmail}
              </a>
            )}
            {config.supportWhatsapp && (
              <a href={whatsappLink(config.supportWhatsapp, 'Hi CHOP support')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-[#C45B3A] hover:underline">
                <MessageCircle className="w-4 h-4" />
                WhatsApp CHOP support
              </a>
            )}
            {!config.supportEmail && !config.supportWhatsapp && (
              <span className="text-[var(--chop-muted)]">Use the help section in your account to reach CHOP support.</span>
            )}
          </div>
        </footer>
      </article>
    </section>
  );
};
