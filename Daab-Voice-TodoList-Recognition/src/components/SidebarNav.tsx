import { useEffect, useRef } from 'react';
import { CalendarClock, CalendarDays, CheckSquare, Inbox, Shield, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryFilter, PriorityFilter, TaskViewFilter } from '../types/task';
import { BrandLogo } from './BrandLogo';

interface SidebarNavProps {
  activeView: TaskViewFilter;
  onSelectView: (view: TaskViewFilter) => void;
  priorityFilter: PriorityFilter;
  onSelectPriority: (priority: PriorityFilter) => void;
  categoryFilter: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  counts: {
    all: number;
    active: number;
    today: number;
    upcoming: number;
    completed: number;
    priority: {
      high: number;
      medium: number;
      low: number;
    };
    category: {
      work: number;
      finance: number;
      health: number;
      personal: number;
    };
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenPrivacyAccount: () => void;
}

const VIEW_ITEMS: {
  id: TaskViewFilter;
  icon: typeof Inbox;
}[] = [
  { id: 'all', icon: Inbox },
  { id: 'today', icon: CalendarDays },
  { id: 'upcoming', icon: CalendarClock },
  { id: 'completed', icon: CheckSquare },
];

const PRIORITY_ITEMS: {
  id: PriorityFilter;
  textClass: string;
}[] = [
  { id: 'all', textClass: 'text-slate-700 dark:text-slate-200' },
  { id: 'high', textClass: 'text-red-700 dark:text-red-400' },
  { id: 'medium', textClass: 'text-amber-700 dark:text-amber-400' },
  { id: 'low', textClass: 'text-slate-600 dark:text-slate-400' },
];

const CATEGORY_ITEMS: {
  id: CategoryFilter;
  textClass: string;
}[] = [
  { id: 'all', textClass: 'text-slate-700 dark:text-slate-200' },
  { id: 'work', textClass: 'text-blue-700 dark:text-blue-400' },
  { id: 'finance', textClass: 'text-emerald-700 dark:text-emerald-400' },
  { id: 'health', textClass: 'text-rose-700 dark:text-rose-400' },
  { id: 'personal', textClass: 'text-violet-700 dark:text-violet-400' },
];

export function SidebarNav({
  activeView,
  onSelectView,
  priorityFilter,
  onSelectPriority,
  categoryFilter,
  onSelectCategory,
  counts,
  mobileOpen,
  onCloseMobile,
  onOpenPrivacyAccount,
}: SidebarNavProps) {
  const { t } = useLanguage();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const getViewCount = (id: TaskViewFilter): number => {
    if (id === 'all') return counts.all;
    if (id === 'today') return counts.today;
    if (id === 'upcoming') return counts.upcoming;
    return counts.completed;
  };

  const getPriorityCount = (id: PriorityFilter): number | null => {
    if (id === 'all') return null;
    return counts.priority[id];
  };

  const getCategoryCount = (id: CategoryFilter): number | null => {
    if (id === 'all') return null;
    return counts.category[id];
  };

  const renderNavContent = (isMobileDrawer: boolean) => (
    <div className="h-full flex flex-col justify-between liquid-glass rounded-[24px] w-64 p-3 overflow-y-auto transition-colors motion-reduce:transition-none">
      <div>
        <div className="flex items-center justify-between px-3 pt-1 pb-5">
          <BrandLogo size="md" />
          {isMobileDrawer && (
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onCloseMobile}
              aria-label={t.sidebar.closeNavAria}
              className="lg:hidden -me-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-[14px] w-11 h-11 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label={t.views.all} className="space-y-1">
          {VIEW_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const count = getViewCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'liquid-glass-pill text-blue-700 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.views[item.id]}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10">
          <h2 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.sidebar.categoryHeading}
          </h2>
          <div className="mt-2 space-y-1" role="group" aria-label={t.sidebar.categoryHeading}>
            {CATEGORY_ITEMS.map((item) => {
              const isActive = categoryFilter === item.id;
              const cCount = getCategoryCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-sm rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'liquid-glass-pill font-medium text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className={isActive ? item.textClass : undefined}>
                    {t.categoryFilters[item.id]}
                  </span>
                  {cCount !== null && (
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {cCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/10">
          <h2 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.sidebar.priorityHeading}
          </h2>
          <div className="mt-2 space-y-1" role="group" aria-label={t.sidebar.priorityHeading}>
            {PRIORITY_ITEMS.map((item) => {
              const isActive = priorityFilter === item.id;
              const pCount = getPriorityCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectPriority(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-sm rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'liquid-glass-pill font-medium text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className={isActive ? item.textClass : undefined}>
                    {t.priorityFilters[item.id]}
                  </span>
                  {pCount !== null && (
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {pCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-3 mt-4 border-t border-slate-200/70 dark:border-white/10">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenPrivacyAccount();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Shield className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
          <span>{t.sidebar.privacyAndAccount}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="relative z-10 hidden lg:block shrink-0 ps-3 py-3">
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)]">{renderNavContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={t.sidebar.privacyAndAccount}
        >
          <div
            className="fixed inset-0 bg-slate-900/30 dark:bg-slate-950/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full p-3 ps-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
