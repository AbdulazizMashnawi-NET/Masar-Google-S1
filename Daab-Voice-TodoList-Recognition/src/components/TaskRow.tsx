import { useState, type FormEvent } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CATEGORY_META,
  formatDueDateLabel,
  formatDueTimeLabel,
  getTodayIsoDate,
  isDueToday,
  isOverdue,
  TASK_CONSTRAINTS,
  validateTaskInput,
  type Task,
  type TaskCategory,
  type TaskInput,
  type TaskPriority,
} from '../types/task';

interface TaskRowProps {
  task: Task;
  pending: boolean;
  onToggle: (task: Task) => Promise<void>;
  onUpdate: (task: Task, input: TaskInput) => Promise<boolean>;
  onDelete: (task: Task) => Promise<void>;
}

const PRIORITY_COLOR_CLASS: Record<TaskPriority, string> = {
  high: 'text-red-700 dark:text-red-400',
  medium: 'text-amber-700 dark:text-amber-400',
  low: 'text-slate-500 dark:text-slate-400',
};

export function TaskRow({
  task,
  pending,
  onToggle,
  onUpdate,
  onDelete,
}: TaskRowProps) {
  const { lang, t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftPriority, setDraftPriority] = useState<TaskPriority>(task.priority);
  const [draftCategory, setDraftCategory] = useState<TaskCategory>(task.category);
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate ?? '');
  const [draftDueTime, setDraftDueTime] = useState(task.dueTime ?? '');
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const todayIso = getTodayIsoDate();
  const overdue = isOverdue(task.dueDate, task.completed, todayIso);
  const dueToday = isDueToday(task.dueDate, todayIso);
  const dueLabel = formatDueDateLabel(task.dueDate, todayIso, lang);
  const dueTimeLabel = formatDueTimeLabel(task.dueTime, lang);
  const categoryInfo = CATEGORY_META[task.category];

  const startEdit = () => {
    setDraftTitle(task.title);
    setDraftPriority(task.priority);
    setDraftCategory(task.category);
    setDraftDueDate(task.dueDate ?? '');
    setDraftDueTime(task.dueTime ?? '');
    setEditError(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setEditError(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const payload: TaskInput = {
      title: draftTitle,
      priority: draftPriority,
      category: draftCategory,
      dueDate: draftDueDate.trim() ? draftDueDate.trim() : null,
      dueTime: draftDueTime.trim() ? draftDueTime.trim() : null,
    };
    const err = validateTaskInput(payload, t.validation);
    if (err) {
      setEditError(err);
      return;
    }
    setSaving(true);
    const ok = await onUpdate(task, payload);
    setSaving(false);
    if (ok) {
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <li className="px-4 py-3.5 bg-slate-50/70 dark:bg-slate-800/50">
        <form onSubmit={handleSave} className="space-y-3" noValidate>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              type="text"
              dir="auto"
              value={draftTitle}
              maxLength={TASK_CONSTRAINTS.TITLE_MAX_LENGTH}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                if (editError) setEditError(null);
              }}
              aria-label={t.taskRow.editTitleAria}
              autoFocus
              className="flex-1 min-w-0 px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
            />

            <select
              value={draftPriority}
              onChange={(e) => setDraftPriority(e.target.value as TaskPriority)}
              aria-label={t.taskRow.editPriorityAria}
              className="px-2.5 py-2 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
            >
              <option value="high">{t.priorities.high}</option>
              <option value="medium">{t.priorities.medium}</option>
              <option value="low">{t.priorities.low}</option>
            </select>

            <select
              value={draftCategory}
              onChange={(e) => setDraftCategory(e.target.value as TaskCategory)}
              aria-label={t.taskRow.editCategoryAria}
              className="px-2.5 py-2 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
            >
              <option value="work">{t.categories.work}</option>
              <option value="finance">{t.categories.finance}</option>
              <option value="health">{t.categories.health}</option>
              <option value="personal">{t.categories.personal}</option>
            </select>

            <input
              type="date"
              value={draftDueDate}
              onChange={(e) => setDraftDueDate(e.target.value)}
              aria-label={t.taskRow.editDueDateAria}
              className="px-2.5 py-2 text-base sm:text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
            />

            <input
              type="time"
              value={draftDueTime}
              onChange={(e) => setDraftDueTime(e.target.value)}
              aria-label={t.taskRow.editDueTimeAria}
              className="px-2.5 py-2 text-base sm:text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-red-600 dark:text-red-400 font-medium">
              {editError || ''}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 motion-reduce:transition-none whitespace-nowrap shrink-0 min-h-[44px]"
              >
                {t.taskRow.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 hover:shadow-md hover:shadow-blue-600/20 disabled:opacity-60 motion-reduce:transition-none whitespace-nowrap shrink-0 min-h-[44px]"
              >
                {saving ? t.taskRow.saving : t.taskRow.saveChanges}
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  const scheduleText = [
    dueLabel ? (overdue ? t.taskRow.overdueLabel(dueLabel) : dueLabel) : null,
    dueTimeLabel,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <li
      className={`group px-4 py-3 flex items-center justify-between gap-3 transition-colors motion-reduce:transition-none hover:bg-slate-50/80 dark:hover:bg-slate-800/50 ${
        pending ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggle(task)}
          disabled={pending}
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? t.taskRow.markActiveAria(task.title)
              : t.taskRow.markCompletedAria(task.title)
          }
          className="group/check w-11 h-11 -ms-2.5 -my-1.5 flex items-center justify-center rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 shrink-0"
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-150 motion-reduce:transition-none group-hover/check:scale-110 group-active/check:scale-90 ${
              task.completed
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-600 group-hover:border-blue-500 dark:group-hover:border-blue-400 group-hover/check:border-blue-600 dark:group-hover/check:border-blue-400'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
          </span>
        </button>

        <div className="min-w-0 flex-1 py-0.5">
          <div
            dir="auto"
            className={`text-[15px] leading-snug break-words transition-colors duration-150 motion-reduce:transition-none ${
              task.completed
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'font-medium text-slate-900 dark:text-slate-100 dark:tracking-[0.01em]'
            }`}
          >
            {task.title}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${
                task.completed
                  ? 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                  : categoryInfo.chipClass
              }`}
            >
              {t.categories[task.category]}
            </span>

            <span
              className={
                task.completed
                  ? 'text-slate-400 dark:text-slate-500'
                  : PRIORITY_COLOR_CLASS[task.priority]
              }
            >
              {t.priorities[task.priority]}
            </span>

            {scheduleText && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-mono tabular-nums ${
                    overdue
                      ? 'text-red-700 dark:text-red-400 font-medium'
                      : dueToday && !task.completed
                        ? 'text-amber-700 dark:text-amber-400 font-medium'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {scheduleText}
                </span>
              </>
            )}

            {task.completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {t.taskRow.completedLabel}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={startEdit}
          disabled={pending}
          aria-label={t.taskRow.editAria(task.title)}
          className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
        >
          <Pencil className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          disabled={pending}
          aria-label={t.taskRow.deleteAria(task.title)}
          className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
