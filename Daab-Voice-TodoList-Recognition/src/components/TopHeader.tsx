import { useState, type RefObject } from 'react';
import { LogOut, Menu, UserCheck } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import type { TaskViewFilter } from '../types/task';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

interface TopHeaderProps {
  activeView: TaskViewFilter;
  activeCount: number;
  completedCount: number;
  onOpenMobileMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenAccountSettings: () => void;
}

export function TopHeader({
  activeView,
  activeCount,
  completedCount,
  onOpenMobileMenu,
  menuButtonRef,
  onOpenAccountSettings,
}: TopHeaderProps) {
  const { user, isGuest, signOutUser } = useFirebase();
  const { t } = useLanguage();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const guestActive = isGuest && !user;
  const displayName = guestActive
    ? t.header.guestName
    : user?.displayName || user?.email || t.header.accountFallback;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <header className="lg:sticky lg:top-3 z-20 mx-4 sm:mx-8 mt-3 liquid-glass rounded-[20px] px-4 sm:px-5 h-16 flex items-center justify-between gap-3 sm:gap-6 shrink-0 transition-colors motion-reduce:transition-none">
      <div className="flex items-center gap-3 min-w-0">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.header.openMenuAria}
          className="lg:hidden -ms-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-[12px] w-11 h-11 flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="lg:hidden shrink-0">
          <BrandLogo size="sm" />
        </div>
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50 truncate">
            {t.views[activeView]}
          </h1>
          <span className="hidden sm:inline-block text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
            {t.header.summaryCounts(activeCount, completedCount)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <LanguageSwitcher />
        <ThemeToggle />

        <button
          type="button"
          onClick={onOpenAccountSettings}
          aria-label={t.header.accountSettingsAria}
          className="hidden sm:flex items-center gap-2.5 min-w-0 px-2 py-1 rounded-[12px] hover:bg-slate-900/5 dark:hover:bg-white/10 motion-reduce:transition-none min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {guestActive ? (
            <div
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-800/70 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0"
            >
              <UserCheck className="w-4 h-4" />
            </div>
          ) : user?.photoURL && !avatarFailed ? (
            <img
              src={user.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-8 h-8 rounded-full object-cover border border-white/80 dark:border-white/20 shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/15 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
            >
              {initials || 'U'}
            </div>
          )}
          <div className="hidden md:block text-start leading-tight min-w-0">
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
              {displayName}
            </div>
            {guestActive ? (
              <div className="text-xs text-blue-600 dark:text-blue-400 truncate max-w-[160px]">
                {t.header.guestBadge}
              </div>
            ) : (
              user?.email &&
              user.displayName && (
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                  {user.email}
                </div>
              )
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={signOutUser}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-white/10 rounded-[12px] hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white hover:shadow-sm motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <LogOut
            className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 rtl:rotate-180 shrink-0"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {guestActive ? t.header.exitGuest : t.header.signOut}
          </span>
        </button>
      </div>
    </header>
  );
}
