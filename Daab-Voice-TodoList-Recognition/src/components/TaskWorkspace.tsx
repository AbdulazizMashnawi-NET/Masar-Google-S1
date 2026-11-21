import { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Inbox,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTasks } from '../hooks/useTasks';
import {
  getTodayIsoDate,
  type CategoryFilter,
  type PriorityFilter,
  type Task,
  type TaskViewFilter,
} from '../types/task';
import { AmbientOrbs } from './AmbientOrbs';
import { PrivacyAndAccountModal } from './PrivacyAndAccountModal';
import { SidebarNav } from './SidebarNav';
import { TaskComposer } from './TaskComposer';
import { TaskRow } from './TaskRow';
import { TopHeader } from './TopHeader';

const MOBILE_TABS: {
  id: TaskViewFilter;
  icon: typeof Inbox;
}[] = [
  { id: 'all', icon: Inbox },
  { id: 'today', icon: CalendarDays },
  { id: 'upcoming', icon: CalendarClock },
  { id: 'completed', icon: CheckSquare },
];

export function TaskWorkspace() {
  const { t } = useLanguage();
  const {
    loading,
    actionError,
    clearActionError,
    pendingIds,
    counts,
    filterTasks,
    addTask,
    addTasksBatch,
    toggleTask,
    updateTask,
    deleteTask,
    restoreTask,
  } = useTasks();

  const [activeView, setActiveView] = useState<TaskViewFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [privacyAccountOpen, setPrivacyAccountOpen] = useState(false);
  const [privacyAccountTab, setPrivacyAccountTab] = useState<'privacy' | 'account'>('privacy');
  const [lastDeletedTask, setLastDeletedTask] = useState<Task | null>(null);
  const [restoring, setRestoring] = useState(false);

  const composerInputRef = useRef<HTMLInputElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasMobileOpenRef = useRef(false);

  useEffect(() => {
    if (wasMobileOpenRef.current && !mobileMenuOpen) {
      menuButtonRef.current?.focus();
    }
    wasMobileOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!lastDeletedTask) {
      return;
    }
    const timer = window.setTimeout(() => {
      setLastDeletedTask(null);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [lastDeletedTask]);

  const visibleTasks = filterTasks(activeView, priorityFilter, categoryFilter, searchQuery);
  const hasActiveFilters =
    priorityFilter !== 'all' || categoryFilter !== 'all' || searchQuery.trim().length > 0;
  const emptyState = t.workspace.emptyCopy[activeView];

  const resetFilters = () => {
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  };

  const handleDeleteWithUndo = async (task: Task) => {
    await deleteTask(task);
    setLastDeletedTask(task);
  };

  const handleUndoDelete = async () => {
    if (!lastDeletedTask || restoring) {
      return;
    }
    setRestoring(true);
    const ok = await restoreTask(lastDeletedTask);
    setRestoring(false);
    if (ok) {
      setLastDeletedTask(null);
    }
  };

  return (
    <div className="relative overflow-x-clip min-h-dvh bg-gradient-to-br from-slate-50 via-slate-100/70 to-blue-50/40 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 flex transition-colors motion-reduce:transition-none">
      <AmbientOrbs />
      <SidebarNav
        activeView={activeView}
        onSelectView={setActiveView}
        priorityFilter={priorityFilter}
        onSelectPriority={setPriorityFilter}
        categoryFilter={categoryFilter}
        onSelectCategory={setCategoryFilter}
        counts={counts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenPrivacyAccount={() => {
          setPrivacyAccountTab('privacy');
          setPrivacyAccountOpen(true);
        }}
      />

      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopHeader
          activeView={activeView}
          activeCount={counts.active}
          completedCount={counts.completed}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          menuButtonRef={menuButtonRef}
          onOpenAccountSettings={() => {
            setPrivacyAccountTab('account');
            setPrivacyAccountOpen(true);
          }}
        />

        <main className="flex-1 px-4 sm:px-8 ps-[max(1rem,env(safe-area-inset-left))] pe-[max(1rem,env(safe-area-inset-right))] py-6 sm:py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <TaskComposer
              onAddTask={addTask}
              onAddTasksBatch={addTasksBatch}
              inputRef={composerInputRef}
              defaultDueDate={activeView === 'today' ? getTodayIsoDate() : null}
            />

            {actionError && (
              <div
                role="alert"
                className="px-4 py-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 rounded-xl flex items-center justify-between gap-4"
              >
                <span>{actionError}</span>
                <button
                  type="button"
                  onClick={clearActionError}
                  className="px-2 py-2 text-xs font-medium text-red-700 dark:text-red-300 underline shrink-0 min-h-[44px] flex items-center"
                >
                  {t.workspace.dismiss}
                </button>
              </div>
            )}

            {lastDeletedTask && (
              <div
                role="status"
                aria-live="polite"
                className="px-4 py-2 text-sm text-slate-800 dark:text-slate-100 liquid-glass rounded-[18px] flex items-center justify-between gap-4"
              >
                <span className="truncate">
                  {t.workspace.deletedPrefix}{' '}
                  <span className="font-medium">&ldquo;{lastDeletedTask.title}&rdquo;</span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleUndoDelete}
                    disabled={restoring}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 rounded-[12px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 rtl:-scale-x-100" aria-hidden="true" />
                    <span>{restoring ? t.workspace.restoring : t.workspace.undo}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLastDeletedTask(null)}
                    aria-label={t.workspace.dismissUndoAria}
                    className="w-11 h-11 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 rounded-[12px]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.workspace.searchPlaceholder}
                  aria-label={t.workspace.searchAria}
                  className="w-full ps-10 pe-11 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px] transition-colors motion-reduce:transition-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.workspace.clearSearchAria}
                    className="absolute end-0 inset-y-0 my-auto w-11 h-11 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums whitespace-nowrap">
                  {t.workspace.showingTasks(visibleTasks.length)}
                </span>
                {hasActiveFilters && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-2.5 py-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-500/10 rounded-[10px] font-medium whitespace-nowrap min-h-[44px] flex items-center"
                    >
                      {t.workspace.clearFilters}
                    </button>
                  </>
                )}
              </div>
            </div>

            <section
              aria-label={t.views[activeView]}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors motion-reduce:transition-none"
            >
              {loading ? (
                <div
                  className="divide-y divide-slate-100 dark:divide-slate-800"
                  aria-busy="true"
                  aria-label={t.workspace.loadingTasksAria}
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="px-4 py-3.5 flex items-center gap-3.5 animate-pulse motion-reduce:animate-none"
                    >
                      <div className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-800 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                        <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : visibleTasks.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {hasActiveFilters ? t.workspace.noMatchingTitle : emptyState.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    {hasActiveFilters ? t.workspace.noMatchingBody : emptyState.body}
                  </p>
                  <div className="mt-5 flex justify-center">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 motion-reduce:transition-none whitespace-nowrap min-h-[44px]"
                      >
                        {t.workspace.resetFilters}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => composerInputRef.current?.focus()}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 hover:shadow-md hover:shadow-blue-600/20 motion-reduce:transition-none whitespace-nowrap min-h-[44px]"
                      >
                        {t.workspace.createTask}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      pending={Boolean(pendingIds[task.id])}
                      onToggle={toggleTask}
                      onUpdate={updateTask}
                      onDelete={handleDeleteWithUndo}
                    />
                  ))}
                </ul>
              )}

              {!loading && (
                <footer className="px-4 py-3 bg-slate-50/70 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    {t.workspace.remainingFooter(counts.active)}
                  </span>
                  <span className="font-mono tabular-nums">
                    {t.workspace.completedFooter(counts.completed)}
                  </span>
                </footer>
              )}
            </section>
          </div>
        </main>

        <nav
          aria-label={t.views.all}
          className="lg:hidden sticky bottom-3 z-30 mx-4 mb-[max(0.75rem,env(safe-area-inset-bottom))] p-1.5 rounded-[22px] liquid-glass grid grid-cols-4 gap-1"
        >
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[44px] rounded-[16px] text-[11px] font-medium motion-reduce:transition-none whitespace-nowrap ${
                  isActive
                    ? 'liquid-glass-pill text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.mobileTabs[tab.id]}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <PrivacyAndAccountModal
        open={privacyAccountOpen}
        initialTab={privacyAccountTab}
        onClose={() => setPrivacyAccountOpen(false)}
      />
    </div>
  );
}
