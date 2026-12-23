import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ChefHat, MapPin } from 'lucide-react';
import { useStore } from '../../lib/store';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { HUB_EDITORIAL, type HubArea } from './hubEditorial';
import { HubKitchens } from './HubKitchens';
import { HubExplore } from './HubExplore';
import { HubFaqs } from './HubFaqs';

export const LocalHubLandingPage: React.FC<{ hub: HubArea }> = ({ hub }) => {
  const { setSelectedLocation, setSelectedCategory, setSearchQuery, setActiveView } = useStore();
  const content = HUB_EDITORIAL[hub];
  const hubInfo = SERVICE_LOCATIONS[hub];

  useEffect(() => {
    setSelectedLocation(hub);
  }, [hub, setSelectedLocation]);

  const browseMarketplace = (opts?: { categorySlug?: string; searchTerm?: string }) => {
    setSelectedLocation(hub);
    setSelectedCategory(opts?.categorySlug ?? null);
    setSearchQuery(opts?.searchTerm ?? '');
    setActiveView('marketplace');
    window.setTimeout(() => {
      const target = document.getElementById('discovery-results') || document.getElementById('food-categories');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <article className="bg-[var(--chop-bg)] text-[var(--chop-text-body)] transition-colors" aria-labelledby="hub-page-heading">
      <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[var(--chop-border)] bg-[var(--chop-card)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to CHOP Marketplace</span>
            </button>
            <a
              href={`/${content.crossHub}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveView(content.crossHub);
              }}
              className="text-xs font-semibold text-[#C45B3A] hover:underline"
            >
              {content.crossLinkLabel} &rarr;
            </a>
          </div>

          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold text-[#C45B3A] max-w-full">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {content.eyebrow} &bull; {hubInfo.badge}
              </span>
            </div>
            <h1 id="hub-page-heading" className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[var(--chop-text)] leading-[1.08]">
              {content.h1}
            </h1>
            <p className="text-base sm:text-lg text-[var(--chop-muted)] leading-relaxed">{content.intro}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => browseMarketplace()}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>Browse {hubInfo.name} Food Discovery</span>
              <ArrowRight className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
            </button>
            <a
              href="/for-vendors"
              onClick={(e) => {
                e.preventDefault();
                setActiveView('for-vendors');
              }}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:bg-[var(--chop-surface)] transition-colors"
            >
              <ChefHat className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
              <span>List Your {hubInfo.name} Kitchen</span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <HubKitchens hub={hub} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[var(--chop-border)] pt-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">{content.contextHeading}</h2>
              {content.contextBody.map((para) => (
                <p key={para.slice(0, 32)} className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] border-l-4 border-l-[#C45B3A] p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--chop-text)]">{content.remoteTitle}</h2>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">{content.remoteBody}</p>
            </div>
          </div>

          <HubExplore content={content} onBrowse={browseMarketplace} />
          <HubFaqs hub={hub} />
        </div>
      </section>
    </article>
  );
};
