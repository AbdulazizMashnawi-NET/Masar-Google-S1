import {
  useCallback,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type RefObject,
} from 'react';
import {
  Calendar,
  Clock,
  FileText,
  Loader2,
  Mic,
  Plus,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useVoiceDictation } from '../hooks/useVoiceDictation';
import { parseTasksWithAI } from '../services/taskParser';
import {
  CATEGORY_META,
  formatDueDateLabel,
  formatDueTimeLabel,
  getTodayIsoDate,
  TASK_CONSTRAINTS,
  validateTaskInput,
  type TaskCategory,
  type TaskInput,
  type TaskPriority,
} from '../types/task';

interface TaskComposerProps {
  onAddTask: (input: TaskInput) => Promise<boolean>;
  onAddTasksBatch: (inputs: TaskInput[]) => Promise<boolean>;
  inputRef: RefObject<HTMLInputElement | null>;
  defaultDueDate?: string | null;
}

const PRIORITY_CLASS: Record<TaskPriority, string> = {
  high: 'text-red-700 dark:text-red-400',
  medium: 'text-amber-700 dark:text-amber-400',
  low: 'text-slate-600 dark:text-slate-400',
};

const WAVE_BARS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export function TaskComposer({
  onAddTask,
  onAddTasksBatch,
  inputRef,
  defaultDueDate = null,
}: TaskComposerProps) {
  const { lang, t } = useLanguage();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('personal');
  const [dueDate, setDueDate] = useState<string>(defaultDueDate ?? '');
  const [dueTime, setDueTime] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [brainDumpOpen, setBrainDumpOpen] = useState(false);
  const [brainDumpText, setBrainDumpText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedDrafts, setParsedDrafts] = useState<TaskInput[]>([]);
  const [savingBatch, setSavingBatch] = useState(false);

  const runSmartParse = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) {
        setParseError(t.composer.emptyParseError);
        return;
      }

      setParsing(true);
      setParseError(null);
      setValidationError(null);
      try {
        const extracted = await parseTasksWithAI(cleaned);
        setParsedDrafts(extracted);
        setBrainDumpText('');
        setBrainDumpOpen(false);
      } catch (err) {
        setParseError(
          err instanceof Error ? err.message : t.composer.parseFallbackError
        );
      } finally {
        setParsing(false);
      }
    },
    [t.composer.emptyParseError, t.composer.parseFallbackError]
  );

  const {
    supported: voiceSupported,
    language: voiceLang,
    setLanguage: setVoiceLang,
    mode: voiceMode,
    listening,
    transcribing,
    transcript: voiceTranscript,
    error: voiceError,
    clearError: clearVoiceError,
    startListening,
    stopListening,
  } = useVoiceDictation((captured) => {
    void runSmartParse(captured);
  });

  const voiceLangDisplay =
    voiceLang === 'ar-SA'
      ? lang === 'ar'
        ? 'العربية'
        : 'Arabic · العربية'
      : lang === 'ar'
        ? 'الإنجليزية'
        : 'English';

  const handleToggleVoice = () => {
    setParseError(null);
    clearVoiceError();
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleTitlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    const isMultiLineOrParagraph =
      pasted.includes('\n') || pasted.trim().length >= 55;
    if (isMultiLineOrParagraph && !title.trim()) {
      e.preventDefault();
      void runSmartParse(pasted);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: TaskInput = {
      title,
      priority,
      category,
      dueDate: dueDate.trim() ? dueDate.trim() : null,
      dueTime: dueTime.trim() ? dueTime.trim() : null,
    };

    const err = validateTaskInput(payload, t.validation);
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    setSubmitting(true);
    const ok = await onAddTask(payload);
    setSubmitting(false);

    if (ok) {
      setTitle('');
      setPriority('medium');
      setCategory('personal');
      setDueDate('');
      setDueTime('');
    }
  };

  const handleUpdateDraft = (index: number, patch: Partial<TaskInput>) => {
    setParsedDrafts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const handleCycleDraftCategory = (index: number) => {
    const order = TASK_CONSTRAINTS.CATEGORIES;
    setParsedDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const nextIdx = (order.indexOf(item.category) + 1) % order.length;
        return { ...item, category: order[nextIdx] };
      })
    );
  };

  const handleRemoveDraft = (index: number) => {
    setParsedDrafts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveParsedBatch = async () => {
    if (parsedDrafts.length === 0 || savingBatch) return;
    for (const draft of parsedDrafts) {
      const err = validateTaskInput(draft, t.validation);
      if (err) {
        setParseError(err);
        return;
      }
    }
    setParseError(null);
    setSavingBatch(true);
    const ok = await onAddTasksBatch(parsedDrafts);
    setSavingBatch(false);
    if (ok) {
      setParsedDrafts([]);
      setParseError(null);
    }
  };

  const todayIso = getTodayIsoDate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 transition-colors motion-reduce:transition-none">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="flex items-center gap-2.5">
          <div className="flex-1 min-w-0 relative">
            <label htmlFor="new-task-title" className="sr-only">
              {t.composer.titleLabel}
            </label>
            <input
              ref={inputRef}
              id="new-task-title"
              type="text"
              dir="auto"
              value={title}
              maxLength={TASK_CONSTRAINTS.TITLE_MAX_LENGTH}
              onPaste={handleTitlePaste}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={t.composer.placeholder}
              className="w-full px-3.5 py-2.5 text-base sm:text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none transition-colors motion-reduce:transition-none min-h-[44px]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={t.composer.voiceLangGroupAria}
              className="hidden sm:flex items-center p-0.5 rounded-[12px] bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80"
            >
              <button
                type="button"
                onClick={() => setVoiceLang('en-US')}
                disabled={listening}
                aria-pressed={voiceLang === 'en-US'}
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-[10px] min-h-[36px] whitespace-nowrap ${
                  voiceLang === 'en-US'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('ar-SA')}
                disabled={listening}
                aria-pressed={voiceLang === 'ar-SA'}
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-[10px] min-h-[36px] whitespace-nowrap ${
                  voiceLang === 'ar-SA'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                عربي
              </button>
            </div>

            <div className="relative shrink-0">
              {listening && (
                <span
                  aria-hidden="true"
                  className="mic-pulse-ring absolute inset-0 rounded-[14px] bg-rose-500/45 dark:bg-rose-400/45 pointer-events-none"
                />
              )}
              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={parsing || transcribing}
                aria-label={
                  listening
                    ? t.composer.stopVoiceAria
                    : voiceSupported
                      ? t.composer.startVoiceAria(voiceLangDisplay)
                      : t.composer.voiceUnavailableAria
                }
                title={
                  listening
                    ? t.composer.stopVoiceAria
                    : t.composer.dictateTooltip(voiceLangDisplay)
                }
                className={`relative z-10 inline-flex items-center justify-center gap-2 px-3.5 min-w-[44px] min-h-[44px] rounded-[14px] text-xs font-semibold text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 ${
                  listening
                    ? 'bg-gradient-to-br from-rose-600 to-red-500 mic-btn-active'
                    : 'bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 mic-btn-idle'
                }`}
              >
                {listening ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.composer.stopLabel}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline">{t.composer.voiceLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div>
              <label htmlFor="new-task-priority" className="sr-only">
                {t.composer.priorityAria}
              </label>
              <select
                id="new-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                aria-label={t.composer.priorityAria}
                className="px-2.5 py-2 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
              >
                <option value="high">{t.priorities.high}</option>
                <option value="medium">{t.priorities.medium}</option>
                <option value="low">{t.priorities.low}</option>
              </select>
            </div>

            <div>
              <label htmlFor="new-task-category" className="sr-only">
                {t.composer.categoryAria}
              </label>
              <select
                id="new-task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                aria-label={t.composer.categoryAria}
                className="px-2.5 py-2 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
              >
                <option value="work">{t.categories.work}</option>
                <option value="finance">{t.categories.finance}</option>
                <option value="health">{t.categories.health}</option>
                <option value="personal">{t.categories.personal}</option>
              </select>
            </div>

            <div>
              <label htmlFor="new-task-due" className="sr-only">
                {t.composer.dueDateAria}
              </label>
              <input
                id="new-task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label={t.composer.dueDateAria}
                className="px-2.5 py-2 text-base sm:text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="new-task-time" className="sr-only">
                {t.composer.dueTimeAria}
              </label>
              <input
                id="new-task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                aria-label={t.composer.dueTimeAria}
                className="px-2.5 py-2 text-base sm:text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-300 dark:hover:border-slate-600 focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
              />
            </div>

            <div className="flex sm:hidden items-center p-0.5 rounded-[10px] bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setVoiceLang('en-US')}
                disabled={listening}
                className={`px-2 py-1 text-[11px] font-semibold rounded-[8px] min-h-[38px] ${
                  voiceLang === 'en-US'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('ar-SA')}
                disabled={listening}
                className={`px-2 py-1 text-[11px] font-semibold rounded-[8px] min-h-[38px] ${
                  voiceLang === 'ar-SA'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                عربي
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (title.trim().length > 0 && !brainDumpOpen) {
                  void runSmartParse(title);
                } else {
                  setBrainDumpOpen((prev) => !prev);
                  setParseError(null);
                }
              }}
              disabled={parsing || transcribing || listening}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 rounded-lg hover:bg-blue-100/80 dark:hover:bg-blue-900/50 disabled:opacity-60 whitespace-nowrap min-h-[44px]"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {title.trim().length > 0 && !brainDumpOpen
                  ? t.composer.smartParse
                  : brainDumpOpen
                    ? t.composer.closeBrainDump
                    : t.composer.brainDump}
              </span>
            </button>

            <button
              type="submit"
              disabled={submitting || parsing || transcribing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 hover:shadow-md hover:shadow-blue-600/20 disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? t.composer.addingTask : t.composer.addTask}</span>
            </button>
          </div>
        </div>
      </form>

      {listening && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-blue-200 dark:border-blue-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-1 h-7 px-1 shrink-0" aria-hidden="true">
              {WAVE_BARS.map((bar) => (
                <span
                  key={bar}
                  className="voice-wave-bar w-[3px] h-6 rounded-full bg-gradient-to-t from-blue-600 to-cyan-400 dark:from-blue-400 dark:to-cyan-300"
                />
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                {voiceMode === 'recorder'
                  ? t.composer.recordingFallback(voiceLangDisplay)
                  : t.composer.listeningSpeech(voiceLangDisplay)}
              </div>
              <p
                dir="auto"
                className="mt-0.5 text-sm text-slate-800 dark:text-slate-100 break-words"
              >
                {voiceTranscript ||
                  (voiceLang === 'ar-SA'
                    ? t.composer.listeningHintAr
                    : t.composer.listeningHintEn)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={stopListening}
            className="px-3.5 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg whitespace-nowrap shrink-0 min-h-[44px]"
          >
            {t.composer.doneAndParse}
          </button>
        </div>
      )}

      {(transcribing || parsing) && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-center gap-2.5 text-sm text-blue-800 dark:text-blue-200"
        >
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{transcribing ? t.composer.transcribing : t.composer.parsing}</span>
        </div>
      )}

      {brainDumpOpen && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{t.composer.brainDumpHeader}</span>
            </div>
            <button
              type="button"
              onClick={() => setBrainDumpOpen(false)}
              aria-label={t.composer.closeBrainDumpAria}
              className="w-11 h-11 -my-2 -me-2 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <textarea
            dir="auto"
            rows={4}
            value={brainDumpText}
            maxLength={5000}
            onChange={(e) => setBrainDumpText(e.target.value)}
            placeholder={t.composer.brainDumpPlaceholder}
            className="w-full px-3 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => void runSmartParse(brainDumpText)}
              disabled={parsing || !brainDumpText.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-60 min-h-[44px] whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{parsing ? t.composer.parsingBtn : t.composer.parseIntoTasks}</span>
            </button>
          </div>
        </div>
      )}

      {parsedDrafts.length > 0 && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{t.composer.parsedCount(parsedDrafts.length)}</span>
            </div>
            <button
              type="button"
              onClick={() => setParsedDrafts([])}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg min-h-[44px]"
            >
              {t.composer.discardAll}
            </button>
          </div>

          <ul className="space-y-2">
            {parsedDrafts.map((draft, idx) => {
              const catMeta = CATEGORY_META[draft.category];
              const dateLabel = formatDueDateLabel(draft.dueDate, todayIso, lang);
              const timeLabel = formatDueTimeLabel(draft.dueTime, lang);

              return (
                <li
                  key={`${idx}-${draft.category}`}
                  className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      dir="auto"
                      value={draft.title}
                      maxLength={TASK_CONSTRAINTS.TITLE_MAX_LENGTH}
                      onChange={(e) => handleUpdateDraft(idx, { title: e.target.value })}
                      aria-label={t.composer.parsedTitleAria(idx + 1)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-base sm:text-sm font-medium text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none min-h-[44px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDraft(idx)}
                      aria-label={t.composer.removeDraftAria(draft.title)}
                      className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleCycleDraftCategory(idx)}
                      title={t.composer.cycleCategoryTitle}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium min-h-[32px] ${catMeta.chipClass}`}
                    >
                      {t.categories[draft.category]}
                    </button>
                    <span className={`font-medium ${PRIORITY_CLASS[draft.priority]}`}>
                      {t.priorities[draft.priority]}
                    </span>
                    {(dateLabel || timeLabel) && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {dateLabel && (
                            <>
                              <Calendar className="w-3 h-3 text-slate-400" aria-hidden="true" />
                              <span>{dateLabel}</span>
                            </>
                          )}
                          {dateLabel && timeLabel && <span aria-hidden="true">·</span>}
                          {timeLabel && (
                            <>
                              <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                              <span>{timeLabel}</span>
                            </>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleSaveParsedBatch}
              disabled={savingBatch}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-60 min-h-[44px] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {savingBatch
                  ? t.composer.addingTask
                  : t.composer.addBatchBtn(parsedDrafts.length)}
              </span>
            </button>
          </div>
        </div>
      )}

      {(validationError || parseError || voiceError || title.length >= 150) && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {validationError || parseError || voiceError ? (
            <span role="alert" className="text-red-600 dark:text-red-400 font-medium">
              {validationError || parseError || voiceError}
            </span>
          ) : (
            <span />
          )}
          {title.length >= 150 && (
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {title.length}/{TASK_CONSTRAINTS.TITLE_MAX_LENGTH}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
