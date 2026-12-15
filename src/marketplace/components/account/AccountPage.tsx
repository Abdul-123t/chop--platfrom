import React from 'react';
import { LogOut, User } from 'lucide-react';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { ACCOUNT_TABS, type AccountTab } from '../../lib/routes';
import { useStore } from '../../lib/store';
import { StatePanel } from '../common/StatePanel';
import { AccountStats } from './AccountStats';
import { AddressesTab } from './AddressesTab';
import { HelpTab } from './HelpTab';
import { OrdersTab } from './OrdersTab';
import { SavedTab } from './SavedTab';
import { SettingsTab } from './settings/SettingsTab';

const LABELS: Record<AccountTab, string> = {
  orders: 'Orders',
  saved: 'Saved',
  addresses: 'Addresses',
  settings: 'Settings',
  help: 'Help',
};

const PANELS: Record<AccountTab, React.FC> = {
  orders: OrdersTab,
  saved: SavedTab,
  addresses: AddressesTab,
  settings: SettingsTab,
  help: HelpTab,
};

export const AccountPage: React.FC = () => {
  const { currentUser, sessionRestoring, accountTab, openAccountModal, logoutCustomer, openSignIn, openSignUp } = useStore();

  if (!currentUser) {
    return (
      <section className="max-w-2xl mx-auto px-4 py-10">
        {sessionRestoring ? (
          <StatePanel loading title="Opening your account…" />
        ) : (
          <div className="space-y-3">
            <StatePanel icon={User} title="Sign in to your CHOP account" text="See your orders, saved kitchens, addresses and support requests." action={{ label: 'Sign In', onClick: () => openSignIn() }} />
            <p className="text-center text-xs text-[var(--chop-muted)]">
              New here?{' '}
              <button type="button" onClick={() => openSignUp()} className="font-semibold text-[#C45B3A] hover:underline">
                Create an account
              </button>
            </p>
          </div>
        )}
      </section>
    );
  }

  const Panel = PANELS[accountTab];
  const name = currentUser.displayName || currentUser.fullName || 'Customer';

  return (
    <section className="max-w-2xl mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-3">
      <div className="p-4 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[var(--chop-btn-primary-bg)] flex items-center justify-center shrink-0">
            <span className="text-[var(--chop-btn-primary-text)] text-sm font-black uppercase">{name[0] ?? 'C'}</span>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C45B3A] block">My CHOP Account</span>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-display font-extrabold text-base text-[var(--chop-text)] truncate">{name}</h1>
              {currentUser.username && <span className="text-[11px] font-semibold text-[#C45B3A] truncate">@{currentUser.username}</span>}
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] truncate">{SERVICE_LOCATIONS[currentUser.preferredLocation].name}</p>
          </div>
          <button
            type="button"
            onClick={logoutCustomer}
            className="shrink-0 flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[var(--chop-muted)] hover:text-red-500 border border-[var(--chop-border)] text-[11px] font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
        <AccountStats />
      </div>

      <nav aria-label="Account sections" className="grid grid-cols-5 p-1 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] gap-1">
        {ACCOUNT_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-current={accountTab === tab ? 'page' : undefined}
            onClick={() => openAccountModal(tab)}
            className={`py-2 text-[11px] sm:text-xs font-semibold rounded-xl transition-all ${
              accountTab === tab ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]' : 'text-[var(--chop-muted)] hover:bg-[var(--chop-bg)]'
            }`}
          >
            {LABELS[tab]}
          </button>
        ))}
      </nav>

      <Panel />
    </section>
  );
};
