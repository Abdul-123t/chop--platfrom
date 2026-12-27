import React from 'react';
import { ArrowLeft, ArrowUpRight, Globe, MapPin } from 'lucide-react';
import { useStore } from '../../lib/store';
import { AboutEntitySection } from './AboutEntitySection';

export const AboutPage: React.FC = () => {
  const { setActiveView, setSelectedLocation } = useStore();

  const navigateHome = () => {
    setActiveView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateVendor = () => {
    setActiveView('for-vendors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article
      className="bg-[var(--chop-bg)] text-[var(--chop-text-body)] min-h-screen transition-colors"
      aria-labelledby="about-chop-heading"
    >
      <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[var(--chop-border)] bg-[var(--chop-card)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={navigateHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-colors focus:outline-none focus-visible:underline focus-visible:decoration-[#C45B3A] focus-visible:underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Marketplace</span>
          </button>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold">
              <MapPin className="w-3.5 h-3.5 text-[#C45B3A] shrink-0" aria-hidden="true" />
              <span className="text-[var(--chop-text)]">About CHOP</span>
              <span className="text-[var(--chop-muted)]">&bull;</span>
              <em className="not-italic text-[#C45B3A]">Ijebu Ode &amp; Ijagun</em>
            </div>

            <h1
              id="about-chop-heading"
              className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-black tracking-tight text-[var(--chop-text)] leading-[1.08]"
            >
              Good food. Closer to you.
            </h1>

            <div className="space-y-3.5 text-base sm:text-lg text-[var(--chop-text-body)] leading-relaxed max-w-3xl">
              <p>
                CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria, operated by NAMACO TECHNOLOGY NIGERIA LIMITED.
              </p>
              <p className="text-[var(--chop-muted)]">
                It connects customers with local restaurants, bukas, caf&eacute;s and independent food vendors &mdash; explore menus and order meals for yourself or someone else within our current service areas where participating vendors are available.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] border-l-4 border-l-[#C45B3A] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--chop-text)] leading-snug">
              You don&apos;t have to be in Ijebu Ode or Ijagun to order with CHOP.
            </h2>

            <div className="space-y-3 text-sm sm:text-base text-[var(--chop-text-body)] leading-relaxed max-w-2xl">
              <p>
                You can be in Lagos, Abuja or anywhere else and order food for someone in Ijebu Ode or Ijagun.
              </p>
              <p>
                <strong className="font-semibold text-[var(--chop-text)]">Here&apos;s how it works:</strong>{' '}
                Simply choose the food you want, select a food business and place your order for someone within our service areas.
              </p>
              <p className="text-[var(--chop-muted)]">
                For delivery, the recipient&apos;s address must be within Ijebu Ode or Ijagun. For pickup, the food must be collected from the selected food business within either community.
              </p>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed max-w-2xl pt-2 border-t border-[var(--chop-border)]">
                CHOP does not offer delivery outside these two service areas. Available delivery and pickup options depend on the food business.{' '}
                Explore{' '}
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedLocation('ijebu-ode');
                    setActiveView('marketplace');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-[#C45B3A] hover:underline"
                >
                  food ordering in Ijebu Ode
                </a>{' '}
                or{' '}
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedLocation('ijagun');
                    setActiveView('marketplace');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-[#C45B3A] hover:underline"
                >
                  food ordering in Ijagun
                </a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">

          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--chop-text)]">
                How CHOP Works
              </h2>
              <p className="text-sm sm:text-base text-[var(--chop-muted)]">
                CHOP brings two sides of the food marketplace together.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 sm:p-7 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                  For customers
                </h3>
                <p className="text-sm text-[var(--chop-muted)] leading-relaxed">
                  Discover meals, explore food categories, find local food businesses, browse menus and place orders for yourself or someone else.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5">
                <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                  For food businesses
                </h3>
                <p className="text-sm text-[var(--chop-muted)] leading-relaxed">
                  Create a digital storefront, showcase your menu, reach more potential customers and manage your business through CHOP.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--chop-border)] pt-12 space-y-10 max-w-3xl">
            <div className="space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--chop-text)]">
                Why CHOP?
              </h2>
              <p className="text-sm sm:text-base font-medium text-[var(--chop-text-body)] leading-relaxed">
                Finding good food shouldn&apos;t be complicated.
              </p>
              <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                People should have an easier way to discover food businesses, explore their menus and decide where to order. At the same time, local food businesses deserve a better opportunity to showcase what they offer and be discovered by more people.
              </p>
              <p className="text-sm sm:text-base font-medium text-[var(--chop-text)] leading-relaxed">
                That&apos;s the connection we&apos;re building with CHOP.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--chop-text)]">
                Built for Our Community
              </h2>
              <p className="text-sm sm:text-base font-medium text-[var(--chop-text-body)] leading-relaxed">
                Our journey starts in Ijebu Ode and Ijagun.
              </p>
              <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                From restaurants and bukka businesses to street-food vendors, bakeries, grills and independent food sellers, we want to make the variety of food around these communities easier to discover.
              </p>
              <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                We believe meaningful growth starts with understanding the people and businesses a platform is built to serve.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--chop-text)]">
                Our Vision
              </h2>
              <p className="text-sm sm:text-base text-[var(--chop-text-body)] leading-relaxed">
                To make discovering and ordering from local food businesses a natural part of everyday life, starting with Ijebu Ode and Ijagun.
              </p>
              <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                We are building CHOP to bring customers and food businesses closer through technology.
              </p>
            </div>
          </div>

          <AboutEntitySection />

          <div className="rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] p-7 sm:p-10 space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[var(--chop-text)]">
                Welcome to CHOP.
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#C45B3A]">
                Good food. Closer to you.
              </p>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)]">
                Built for Ijebu Ode &amp; Ijagun.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={navigateHome}
                className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
              >
                <span>Explore CHOP</span>
                <ArrowUpRight className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={navigateVendor}
                className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--chop-surface)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
              >
                <span>Become a Vendor</span>
              </button>
            </div>

            <div className="pt-5 border-t border-[var(--chop-border)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--chop-muted)]">
              <a
                href="https://chopp.com.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--chop-text)] transition-colors focus:outline-none focus-visible:underline"
              >
                <Globe className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
                <span>Official website: chopp.com.ng</span>
              </a>

              <a
                href="https://www.instagram.com/chop.ijebuhq/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow CHOP on Instagram (@chop.ijebuhq)"
                className="inline-flex items-center gap-1.5 hover:text-[var(--chop-text)] transition-colors focus:outline-none focus-visible:underline"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5 text-[#C45B3A]"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>Instagram: @chop.ijebuhq</span>
              </a>
            </div>
          </div>

        </div>
      </section>
    </article>
  );
};
