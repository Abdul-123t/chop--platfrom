import React, { useState } from 'react';
import { X, Search, Bike, Store, ShieldCheck } from 'lucide-react';
import { useStore } from '../../lib/store';

export const HowItWorksModal: React.FC = () => {
  const {
    isHowItWorksOpen,
    setIsHowItWorksOpen,
    setActiveView,
    currentUser,
    openSignUp,
  } = useStore();

  const [roleTab, setRoleTab] = useState<'customer' | 'vendor'>('customer');

  if (!isHowItWorksOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[var(--chop-bg)] rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[88vh] animate-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="p-5 border-b border-[var(--chop-border)] bg-[var(--chop-card)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-extrabold text-lg text-[var(--chop-text)]">How CHOP Works</h3>
            <span className="text-[10px] text-[var(--chop-muted)] bg-[var(--chop-surface)] px-2 py-0.5 rounded-full font-semibold">
              Ijebu Ode · Ijagun
            </span>
          </div>
          <button
            onClick={() => setIsHowItWorksOpen(false)}
            className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] transition-colors focus:outline-none"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab toggle */}
        <div className="grid grid-cols-2 p-2 bg-[var(--chop-card)] border-b border-[var(--chop-border)] gap-2">
          <button
            onClick={() => setRoleTab('customer')}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${roleTab === 'customer'
              ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
              : 'text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]'
              }`}
          >
            For Food Lovers &amp; Students
          </button>
          <button
            onClick={() => setRoleTab('vendor')}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${roleTab === 'vendor'
              ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
              : 'text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]'
              }`}
          >
            For Kitchens &amp; Vendors
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">

          {roleTab === 'customer' ? (
            <div className="space-y-3">
              {[
                {
                  step: '1',
                  icon: <Search className="w-4 h-4 text-[#C45B3A]" />,
                  title: 'Select your hub',
                  body: 'Choose between Ijebu Ode and Ijagun (TASUED) to discover kitchens genuinely available in your area.',
                },
                {
                  step: '2',
                  icon: <Store className="w-4 h-4 text-[#C45B3A]" />,
                  title: 'Browse &amp; customise your meal',
                  body: 'Select proteins, spice levels, extra plantain or add kitchen instructions — with exact ₦ pricing on every item.',
                },
                {
                  step: '3',
                  icon: <Bike className="w-4 h-4 text-[#C45B3A]" />,
                  title: 'Vendor delivery or customer pickup',
                  body: 'Choose vendor-arranged delivery (where offered by the kitchen) or collect directly from the vendor.',
                },
                {
                  step: '4',
                  icon: <ShieldCheck className="w-4 h-4 text-[#C45B3A]" />,
                  title: 'Track your order status',
                  body: 'Follow your order from kitchen acceptance through preparation to readiness or vendor dispatch.',
                },
              ].map(({ step, title, body }) => (
                <div key={step} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[var(--chop-surface)] flex items-center justify-center font-bold text-xs shrink-0 text-[#C45B3A]">
                    {step}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[var(--chop-text)]" dangerouslySetInnerHTML={{ __html: title }} />
                    <p className="text-xs text-[var(--chop-muted)] mt-0.5">{body}</p>
                  </div>
                </div>
              ))}

              <div className="pt-1">
                {!currentUser ? (
                  <button
                    onClick={() => {
                      setIsHowItWorksOpen(false);
                      openSignUp();
                    }}
                    className="w-full py-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all focus:outline-none"
                  >
                    Create Your Account →
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsHowItWorksOpen(false);
                      setActiveView('marketplace');
                    }}
                    className="w-full py-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all focus:outline-none"
                  >
                    Start Discovering Food →
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                {
                  step: '1',
                  title: 'Submit your kitchen details',
                  body: 'Share your menu, physical address in Ijebu Ode or Ijagun, fulfilment options, and opening hours.',
                },
                {
                  step: '2',
                  title: 'Physical verification',
                  body: 'Our team verifies your kitchen, pricing, and fulfilment details before public storefront activation.',
                },
                {
                  step: '3',
                  title: 'Receive and manage orders',
                  body: 'Accept or decline incoming orders, control stock availability, and manage customer pickup or vendor delivery.',
                },
              ].map(({ step, title, body }) => (
                <div key={step} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[var(--chop-surface)] flex items-center justify-center font-bold text-xs shrink-0 text-[var(--chop-text)]">
                    {step}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">{title}</h4>
                    <p className="text-xs text-[var(--chop-muted)] mt-0.5">{body}</p>
                  </div>
                </div>
              ))}

              <div className="pt-1">
                <button
                  onClick={() => {
                    setIsHowItWorksOpen(false);
                    setActiveView('for-vendors');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all focus:outline-none"
                >
                  Apply as a Founding Vendor →
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
