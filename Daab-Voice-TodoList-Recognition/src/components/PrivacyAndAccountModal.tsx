import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ShieldCheck, Trash2, UserCheck, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { GUEST_TASKS_CLEARED_EVENT, GUEST_TASKS_STORAGE_KEY } from '../hooks/useTasks';

interface PrivacyAndAccountModalProps {
  open: boolean;
  initialTab?: 'privacy' | 'account';
  onClose: () => void;
}

export function PrivacyAndAccountModal({
  open,
  initialTab = 'privacy',
  onClose,
}: PrivacyAndAccountModalProps) {
  const { user, isGuest, deleteAccountAndData } = useFirebase();
  const { t } = useLanguage();
  const [tab, setTab] = useState<'privacy' | 'account'>(initialTab);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [guestClearedMsg, setGuestClearedMsg] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const guestActive = isGuest && !user;

  useEffect(() => {
    if (open) {
      setTab(user || guestActive ? initialTab : 'privacy');
      setConfirmingDelete(false);
      setDeleteError(null);
      setGuestClearedMsg(false);
      const timer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [open, initialTab, user, guestActive]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, deleting, onClose]);

  if (!open) {
    return null;
  }

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteAccountAndData();
    setDeleting(false);
    if (result.ok) {
      onClose();
    } else if (result.error) {
      setDeleteError(result.error);
    }
  };

  const handleClearGuestData = () => {
    try {
      window.localStorage.removeItem(GUEST_TASKS_STORAGE_KEY);
    } catch {
      // Ignore storage access failures
    }
    window.dispatchEvent(new Event(GUEST_TASKS_CLEARED_EVENT));
    setGuestClearedMsg(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/75"
        onClick={() => {
          if (!deleting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg liquid-glass rounded-[24px] overflow-hidden transition-colors motion-reduce:transition-none">
        <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck
              className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0"
              aria-hidden="true"
            />
            <h2
              id="privacy-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {user || guestActive ? t.privacyModal.titleSignedIn : t.privacyModal.titleSignedOut}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            disabled={deleting}
            aria-label={t.privacyModal.closeAria}
            className="w-11 h-11 -me-2 flex items-center justify-center rounded-[14px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {(user || guestActive) && (
          <div className="px-6 pt-4 flex items-center gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3">
            <button
              type="button"
              onClick={() => setTab('privacy')}
              className={`px-3.5 py-2 text-xs font-medium rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap ${
                tab === 'privacy'
                  ? 'liquid-glass-pill text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10'
              }`}
            >
              {t.privacyModal.privacyTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('account')}
              className={`px-3.5 py-2 text-xs font-medium rounded-[14px] motion-reduce:transition-none min-h-[44px] whitespace-nowrap ${
                tab === 'account'
                  ? 'liquid-glass-pill text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10'
              }`}
            >
              {guestActive ? t.header.guestBadge : t.privacyModal.deleteAccountTab}
            </button>
          </div>
        )}

        <div className="px-6 py-5 max-h-[70dvh] overflow-y-auto space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {tab === 'privacy' ? (
            <>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.privacyModal.dataTitle}
                </h3>
                <p className="mt-1">{t.privacyModal.dataBody}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.privacyModal.isolationTitle}
                </h3>
                <p className="mt-1">{t.privacyModal.isolationBody}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t.privacyModal.retentionTitle}
                </h3>
                <p className="mt-1">{t.privacyModal.retentionBody}</p>
              </div>
            </>
          ) : guestActive ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-start gap-3">
                <UserCheck
                  className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="text-sm text-blue-900 dark:text-blue-100">
                  <p className="font-semibold">{t.privacyModal.guestNoteTitle}</p>
                  <p className="mt-1 text-blue-800 dark:text-blue-200">
                    {t.privacyModal.guestNoteBody}
                  </p>
                </div>
              </div>

              {guestClearedMsg && (
                <div
                  role="status"
                  className="p-3 text-sm text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/60 rounded-lg"
                >
                  {t.privacyModal.clearedGuestDataMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleClearGuestData}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-300 bg-white dark:bg-slate-800 border border-red-300 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/60 motion-reduce:transition-none min-h-[44px] whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.privacyModal.clearGuestDataBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3">
                <AlertTriangle
                  className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="text-sm text-red-800 dark:text-red-200">
                  <p className="font-semibold">{t.privacyModal.dangerTitle}</p>
                  <p className="mt-1 text-red-700 dark:text-red-300">
                    {t.privacyModal.dangerBody(
                      user?.email || t.privacyModal.signedInUserFallback
                    )}
                  </p>
                </div>
              </div>

              {deleteError && (
                <div
                  role="alert"
                  className="p-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 rounded-lg"
                >
                  {deleteError}
                </div>
              )}

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-300 bg-white dark:bg-slate-800 border border-red-300 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/60 motion-reduce:transition-none min-h-[44px] whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.privacyModal.deleteBtn}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg motion-reduce:transition-none min-h-[44px] whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {deleting ? t.privacyModal.deletingBtn : t.privacyModal.confirmDeleteBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingDelete(false);
                      setDeleteError(null);
                    }}
                    disabled={deleting}
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 motion-reduce:transition-none min-h-[44px] whitespace-nowrap"
                  >
                    {t.privacyModal.cancel}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
