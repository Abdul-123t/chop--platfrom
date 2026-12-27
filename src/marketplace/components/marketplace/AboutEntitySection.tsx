import React from 'react';
import { HelpCircle } from 'lucide-react';
import { useStore } from '../../lib/store';

interface EntityQuestion {
  question: string;
  answer: string;
}

const ENTITY_QUESTIONS: EntityQuestion[] = [
  {
    question: 'What is CHOP?',
    answer:
      'CHOP is a food discovery and ordering platform operated by NAMACO TECHNOLOGY NIGERIA LIMITED. It connects customers with local restaurants, bukas, cafés and independent food vendors through one digital marketplace.',
  },
  {
    question: 'How does CHOP work?',
    answer:
      'Customers browse participating food businesses, explore menus and prices, and place orders for direct customer pickup or vendor-arranged delivery where participating vendors are available.',
  },
  {
    question: 'Where does CHOP operate?',
    answer:
      'CHOP currently serves Ijebu Ode and Ijagun in Ogun State, Nigeria. Customers can place orders from anywhere, provided the recipient delivery address or pickup location is within Ijebu Ode or Ijagun.',
  },
  {
    question: 'What types of food businesses can join?',
    answer:
      'Restaurants, bukas, cafés, independent food vendors, home kitchens, grills, shawarma spots, bakeries and snack businesses operating within CHOP’s supported service areas can apply to join.',
  },
  {
    question: 'Who can use CHOP?',
    answer:
      'Anyone looking to discover food, compare menus or order meals in Ijebu Ode and Ijagun can use CHOP — including residents, students around TASUED, and family or friends ordering from outside Ogun State for someone locally.',
  },
  {
    question: 'How does CHOP help local food businesses?',
    answer:
      'CHOP gives food businesses a structured digital storefront to showcase their menus, reach more customers online, manage orders more clearly and grow their visibility without building a separate app.',
  },
];

export const AboutEntitySection: React.FC = () => {
  const { setActiveView } = useStore();

  const openView = (view: 'about' | 'ijebu-ode' | 'ijagun' | 'for-vendors') => (e: React.MouseEvent) => {
    e.preventDefault();
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="about-chop-entity"
      aria-labelledby="about-chop-entity-heading"
      className="py-12 sm:py-16 bg-[var(--chop-bg)] border-t border-[var(--chop-border)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C45B3A]">
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>About CHOP</span>
          </div>
          <h2
            id="about-chop-entity-heading"
            className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[var(--chop-text)]"
          >
            Understanding CHOP
          </h2>
          <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed">
            CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria. It connects customers with local restaurants, bukas, cafés and independent food vendors, helping people discover food, explore menus and order while giving local food businesses an online platform to reach more customers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {ENTITY_QUESTIONS.map((item) => (
            <div
              key={item.question}
              className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2"
            >
              <h3 className="font-display text-sm sm:text-base font-bold text-[var(--chop-text)] leading-snug">
                {item.question}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--chop-muted)] pt-1">
          <a href="/about" onClick={openView('about')} className="hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-4">
            Learn more about CHOP
          </a>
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
      </div>
    </section>
  );
};
