import React from 'react';
import { Palette } from 'lucide-react';
import { ThemeToggle } from '../../common/ThemeToggle';
import { cardClass } from '../../common/styles';
import { ContactForm } from './ContactForm';
import { EmailCard } from './EmailCard';
import { IdentityForm } from './IdentityForm';
import { PasswordForm } from './PasswordForm';
import { PreferencesCard } from './PreferencesCard';

export const SettingsTab: React.FC = () => (
  <div className="space-y-3">
    <IdentityForm />
    <EmailCard />
    <ContactForm />
    <PreferencesCard />
    <PasswordForm />
    <div className={`${cardClass} flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs`}>
      <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
        <Palette className="w-4 h-4 text-[#C45B3A]" />
        Appearance
      </h4>
      <ThemeToggle variant="segmented" className="w-full sm:w-56" />
    </div>
  </div>
);
