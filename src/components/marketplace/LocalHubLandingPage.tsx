import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Clock,
  HelpCircle,
  MapPin,
  Store,
} from 'lucide-react';
import { LocationArea } from '../../types';
import { useStore } from '../../lib/store';
import { FOOD_CATEGORIES, FOOD_DISCOVERY_SUGGESTIONS, SERVICE_LOCATIONS } from '../../lib/constants';
import { LOCAL_HUB_FAQS } from '../../lib/seo';
import { getVendorSlug, isVendorOrderable } from '../../lib/taxonomy';
import { DishImage } from '../common/DishImage';

interface LocalHubLandingPageProps {
  hub: LocationArea;
}

const HUB_EDITORIAL: Record<
  LocationArea,
  {
    eyebrow: string;
    h1: string;
    intro: string;
    contextHeading: string;
    contextBody: string[];
    remoteTitle: string;
    remoteBody: string;
    popularHighlightTitle: string;
    popularHighlightBody: string;
    crossLinkPath: string;
    crossLinkLabel: string;
    crossHub: LocationArea;
  }
> = {
  'ijebu-ode': {
    eyebrow: 'Ijebu Ode Food Marketplace',
    h1: 'Discover and order food in Ijebu Ode.',
    intro:
      'Explore local restaurants, traditional bukkas, bakeries, peppered grills, and everyday kitchens across Ijebu Ode — from Folagbade and Ita-Osu to Bonojo, New Road, Molipa, and Oke-Aje.',
    contextHeading: 'Built around everyday dining in Ijebu Ode',
    contextBody: [
      'Whether you are looking for a quick plate of rice and stew during work, meat pie and bread for the morning, or a pot of authentic Ijebu Ikokore or Ebiripo for home, CHOP brings menus and clear ₦ prices together in one place.',
      'Verified kitchens choose whether to offer vendor-arranged delivery across Ijebu Ode neighbourhoods or direct customer pickup at their storefront.',
    ],
    remoteTitle: 'Order food for family or loved ones in Ijebu Ode',
    remoteBody:
      'Living in Lagos, Abuja, or outside Nigeria? You can browse Ijebu Ode food businesses on CHOP and place an order for parents, relatives, or colleagues as long as the recipient address or pickup point is inside Ijebu Ode.',
    popularHighlightTitle: 'From Ijebu classics to daily staples',
    popularHighlightBody:
      'Browse Ijebu favourites alongside everyday meals like Jollof Rice, Fried Rice, White Rice & Stew, Beans & Plantain, Amala & Ewedu, Shawarma, and Charcoal Asun.',
    crossLinkPath: '/ijagun',
    crossLinkLabel: 'Explore Food Ordering in Ijagun (Near TASUED)',
    crossHub: 'ijagun',
  },
  ijagun: {
    eyebrow: 'Ijagun & TASUED Community Marketplace',
    h1: 'Order food in Ijagun & around TASUED.',
    intro:
      'Find food near Tai Solarin University of Education (TASUED), student hostels, staff quarters, and Ijagun roads — browse real menus with transparent ₦ pricing and clear pickup or vendor delivery options.',
    contextHeading: 'Designed for campus schedules and Ijagun neighbourhoods',
    contextBody: [
      'Instead of calling round or guessing what is ready between lectures and evening study, students and residents in Ijagun can check open kitchens, see what is in stock, and order meals or snacks quickly.',
      'Food businesses serving Ijagun — as well as approved Ijebu Ode kitchens that explicitly deliver into Ijagun — set their own delivery areas, fees, and campus-gate pickup instructions.',
    ],
    remoteTitle: 'Send a meal to a student or friend in Ijagun',
    remoteBody:
      'Parents, siblings, and friends outside Ogun State can use CHOP to order food for someone in Ijagun — simply select an eligible vendor and enter the recipient’s Ijagun hostel, lodge, or landmark.',
    popularHighlightTitle: 'Quick bites, full plates, and late-afternoon grills',
    popularHighlightBody:
      'Explore Noodles, Bread & Egg, Moi Moi, Akara, Shawarma, Jollof Rice, Swallow & Soups, and small chops as verified Ijagun food spots come onboard.',
    crossLinkPath: '/ijebu-ode',
    crossLinkLabel: 'Explore Food Ordering in Ijebu Ode',
    crossHub: 'ijebu-ode',
  },
};

export const LocalHubLandingPage: React.FC<LocalHubLandingPageProps> = ({ hub }) => {
  const {
    approvedVendors,
    menuItems,
    setSelectedLocation,
    setSelectedCategory,
    setSearchQuery,
    setActiveView,
    openVendorStorefront,
  } = useStore();

  const content = HUB_EDITORIAL[hub];
  const faqs = LOCAL_HUB_FAQS[hub];
  const hubInfo = SERVICE_LOCATIONS[hub];

  // Keep global hub context aligned when visiting this dedicated local page
  React.useEffect(() => {
    setSelectedLocation(hub);
  }, [hub]);

  const realHubVendors = React.useMemo(
    () =>
      approvedVendors.filter(
        (v) =>
          v.isVerified &&
          v.isActivated &&
          (v.locationArea === hub ||
            (v.deliveryAvailable && v.deliveryAreas?.includes(hub)))
      ),
    [approvedVendors, hub]
  );

  const handleBrowseMarketplace = (opts?: { categorySlug?: string; searchTerm?: string }) => {
    setSelectedLocation(hub);
    setSelectedCategory(opts?.categorySlug || null);
    setSearchQuery(opts?.searchTerm || '');
    setActiveView('marketplace');
    window.setTimeout(() => {
      const target =
        document.getElementById('discovery-results') ||
        document.getElementById('food-categories');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <article
      className="bg-[var(--chop-bg)] text-[var(--chop-text-body)] min-h-screen transition-colors"
      aria-labelledby="hub-page-heading"
    >
      {/* Opening Hero */}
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
              href={content.crossLinkPath}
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold text-[#C45B3A]">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{content.eyebrow} &bull; {hubInfo.badge}</span>
            </div>

            <h1
              id="hub-page-heading"
              className="font-display text-3xl sm:text-5xl font-black tracking-tight text-[var(--chop-text)] leading-[1.08]"
            >
              {content.h1}
            </h1>

            <p className="text-base sm:text-lg text-[var(--chop-muted)] leading-relaxed">
              {content.intro}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleBrowseMarketplace()}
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

      {/* Main Content */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">

          {/* Genuine Approved Kitchens in this Hub */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A]">
                  Verified Local Businesses
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--chop-text)]">
                  Approved Kitchens Serving {hubInfo.name}
                </h2>
              </div>
              <span className="text-xs text-[var(--chop-muted)]">
                {realHubVendors.length} {realHubVendors.length === 1 ? 'kitchen' : 'kitchens'} live
              </span>
            </div>

            {realHubVendors.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {realHubVendors.map((vendor) => {
                  const vendorMenu = menuItems.filter((m) => m.vendorId === vendor.id && m.isAvailable);
                  const orderable = isVendorOrderable(vendor, vendorMenu);
                  const storePath = `/store/${encodeURIComponent(getVendorSlug(vendor))}`;
                  return (
                    <a
                      key={vendor.id}
                      href={storePath}
                      onClick={(e) => {
                        e.preventDefault();
                        openVendorStorefront(vendor);
                      }}
                      className="group rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] overflow-hidden hover:border-[#C45B3A]/60 transition-colors flex flex-col justify-between"
                    >
                      <div className="h-36 bg-[var(--chop-surface)]">
                        <DishImage
                          src={vendor.coverUrl || vendor.logoUrl}
                          alt={vendor.businessName}
                          label={vendor.businessName}
                          subtitle={vendor.vendorType || 'Verified Kitchen'}
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display font-bold text-base text-[var(--chop-text)] group-hover:text-[#C45B3A] transition-colors">
                            {vendor.businessName}
                          </h3>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              orderable
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
                            }`}
                          >
                            {orderable ? 'Open' : 'Paused / Closed'}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--chop-muted)] line-clamp-2">
                          {vendor.description}
                        </p>
                        <div className="pt-2 border-t border-[var(--chop-border)] flex items-center justify-between text-[11px] text-[var(--chop-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#C45B3A]" aria-hidden="true" />
                            {vendor.openingHours}
                          </span>
                          <span>{vendorMenu.length} dishes</span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 sm:p-8 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4 max-w-2xl">
                  <div className="w-11 h-11 rounded-xl bg-[var(--chop-surface)] flex items-center justify-center shrink-0 text-[#C45B3A]">
                    <Store className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[var(--chop-text)]">
                      Onboarding founding kitchens in {hubInfo.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
                      CHOP never publishes fake restaurants or sample menus. Approved restaurants, bukkas, and food vendors serving {hubInfo.name} appear right here as soon as their menu verification is complete.
                    </p>
                  </div>
                </div>
                <a
                  href="/for-vendors"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView('for-vendors');
                  }}
                  className="shrink-0 py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 text-center"
                >
                  Apply as a Vendor
                </a>
              </div>
            )}
          </div>

          {/* Local Context + Remote Ordering */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[var(--chop-border)] pt-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">
                {content.contextHeading}
              </h2>
              {content.contextBody.map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] border-l-4 border-l-[#C45B3A] p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--chop-text)]">
                {content.remoteTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
                {content.remoteBody}
              </p>
            </div>
          </div>

          {/* Explore Categories & Everyday Foods */}
          <div className="border-t border-[var(--chop-border)] pt-12 space-y-5">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">
                {content.popularHighlightTitle}
              </h2>
              <p className="text-sm text-[var(--chop-muted)] leading-relaxed">
                {content.popularHighlightBody}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FOOD_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleBrowseMarketplace({ categorySlug: cat.slug })}
                  className="px-3.5 py-2 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text-body)] hover:border-[#C45B3A] transition-colors"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--chop-muted)]">
              <span className="font-semibold text-[var(--chop-text)] mr-1">Popular searches:</span>
              {FOOD_DISCOVERY_SUGGESTIONS.slice(0, 8).map((sug) => (
                <button
                  key={sug.id}
                  type="button"
                  onClick={() => handleBrowseMarketplace({ searchTerm: sug.query })}
                  className="px-2.5 py-1 rounded-full bg-[var(--chop-surface)] hover:text-[var(--chop-text)] transition-colors"
                >
                  {sug.label}
                </button>
              ))}
            </div>
          </div>

          {/* Local FAQs */}
          <div className="border-t border-[var(--chop-border)] pt-12 space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#C45B3A]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">
                Frequently Asked Questions &mdash; {hubInfo.name}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2"
                >
                  <h3 className="font-display text-sm font-bold text-[var(--chop-text)] leading-snug">
                    {faq.question}
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>
    </article>
  );
};
