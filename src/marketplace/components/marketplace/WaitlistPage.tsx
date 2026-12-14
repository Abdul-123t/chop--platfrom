import React, { useState } from 'react';
import { Bell, CheckCircle2, MapPin, ArrowLeft, Sparkles } from 'lucide-react';
import { useStore } from '../../lib/store';
import { FOOD_DISCOVERY_SUGGESTIONS, SERVICE_LOCATIONS } from '../../lib/constants';
import { LocationArea } from '../../types';

export const WaitlistPage: React.FC = () => {
  const { selectedLocation, addWaitlistEntry, setActiveView } = useStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [locationArea, setLocationArea] = useState<LocationArea>(
    selectedLocation === 'ijagun' ? 'ijagun' : 'ijebu-ode'
  );
  const [interestType, setInterestType] = useState<'food_lover' | 'future_vendor' | 'both'>('food_lover');
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedEntryName, setSubmittedEntryName] = useState('');

  const foodOptions = FOOD_DISCOVERY_SUGGESTIONS.slice(0, 10);

  const toggleFood = (label: string) => {
    setSelectedFoods((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setErrorMsg('Please enter a valid Nigerian phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await addWaitlistEntry({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        locationArea,
        interestType,
        favouriteFoodWishlist: selectedFoods.length > 0 ? selectedFoods.join(', ') : undefined,
      });
      setSubmittedEntryName(saved.fullName);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save your waitlist registration right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-sm text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]';

  return (
    <section className="py-10 sm:py-16 bg-[var(--chop-bg)] min-h-[72vh]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => setActiveView('marketplace')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </button>

        {submittedEntryName ? (
          <div className="bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-8 text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-[var(--chop-text)]">
              You&apos;re on the CHOP waitlist, {submittedEntryName}.
            </h1>
            <p className="text-sm text-[var(--chop-muted)] max-w-md mx-auto leading-relaxed">
              We&apos;ll notify you as soon as verified restaurants, bukkas, grills, and kitchens open for ordering in{' '}
              <strong className="text-[var(--chop-text)]">
                {SERVICE_LOCATIONS[locationArea]?.name || 'Ijebu Ode'}
              </strong>.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveView('marketplace')}
                className="py-3 px-6 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90"
              >
                Explore Food Discovery
              </button>
              <button
                type="button"
                onClick={() => setActiveView('for-vendors')}
                className="py-3 px-6 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs sm:text-sm font-semibold hover:opacity-90"
              >
                Own a Food Business? Apply
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xs">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--chop-surface)] text-xs font-semibold text-[#C45B3A]">
                <Bell className="w-3.5 h-3.5" />
                <span>Ijebu Ode &amp; Ijagun Launch Updates</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-black text-[var(--chop-text)]">
                Get notified when kitchens go live.
              </h1>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
                Join the CHOP launch list to receive an alert when approved restaurants, bukkas, grills, and snack spots near you open ordering.
              </p>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-medium text-red-800 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="waitlist-name" className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                  Full Name
                </label>
                <input
                  id="waitlist-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Tolu Adeyemi"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="waitlist-email" className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="waitlist-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="waitlist-phone" className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="waitlist-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0801 234 5678"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                  I&apos;m interested as
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'food_lover', label: 'Customer' },
                    { id: 'future_vendor', label: 'Food Vendor' },
                    { id: 'both', label: 'Both' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInterestType(opt.id as 'food_lover' | 'future_vendor' | 'both')}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                        interestType === opt.id
                          ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                          : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                  Preferred Area
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['ijebu-ode', 'ijagun'] as LocationArea[]).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocationArea(loc)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                        locationArea === loc
                          ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                          : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" />
                      <span>{SERVICE_LOCATIONS[loc].name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[var(--chop-text)] mb-1.5">
                  Foods you&apos;d love to order (optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {foodOptions.map((sug) => {
                    const active = selectedFoods.includes(sug.label);
                    return (
                      <button
                        key={sug.id}
                        type="button"
                        onClick={() => toggleFood(sug.label)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#C45B3A] text-white border-[#C45B3A]'
                            : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/60'
                        }`}
                      >
                        {sug.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-[#C45B3A]" />
                <span>{isSubmitting ? 'Joining Waitlist…' : 'Join CHOP Waitlist'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
