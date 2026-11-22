import { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { AmbientOrbs } from './AmbientOrbs';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PrivacyAndAccountModal } from './PrivacyAndAccountModal';
import { ThemeToggle } from './ThemeToggle';

export function SignInView() {
  const { signInWithGoogle, enterGuestMode, signingIn, authError, clearAuthError } = useFirebase();
  const { lang, t } = useLanguage();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <div className="relative overflow-x-clip min-h-dvh bg-gradient-to-br from-slate-50 via-slate-100/70 to-blue-50/40 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 flex flex-col justify-between px-4 sm:px-6 py-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] transition-colors motion-reduce:transition-none">
      <AmbientOrbs />

      <header className="relative z-10 w-full max-w-5xl mx-auto liquid-glass rounded-[20px] px-4 sm:px-5 py-2.5 flex items-center justify-between gap-4 sm:gap-8">
        <div className="flex items-center shrink-0">
          <BrandLogo size="md" />
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={signingIn}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-[12px] hover:bg-blue-700 dark:hover:bg-blue-600 hover:shadow-md hover:shadow-blue-600/20 disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            {signingIn ? t.signIn.signingIn : t.signIn.signIn}
          </button>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-5xl mx-auto my-auto py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <section className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {t.signIn.kicker}
            </p>
            <h1
              data-interactive-headline="true"
              className="interactive-headline mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.18] text-balance"
            >
              {t.signIn.headlineWords.map((word, index, arr) => (
                <span key={`${lang}-${word}-${index}`}>
                  <span className="interactive-word">{word}</span>
                  {index < arr.length - 1 ? ' ' : ''}
                </span>
              ))}
            </h1>
            <p className="mt-5 text-base text-slate-600 dark:text-slate-300 dark:tracking-[0.01em] leading-relaxed max-w-xl">
              {t.signIn.subtitle}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <Lock
                  className="w-5 h-5 text-slate-700 dark:text-slate-300 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.signIn.isolationTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.signIn.isolationBody}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-slate-700 dark:text-slate-300 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.signIn.syncTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.signIn.syncBody}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 flex">
            <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 flex flex-col justify-between transition-colors motion-reduce:transition-none">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {t.signIn.cardTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.signIn.cardSubtitle}
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {t.signIn.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {authError && (
                  <div
                    role="alert"
                    className="mb-1 p-3 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 rounded-lg flex items-center justify-between gap-3"
                  >
                    <span>{authError}</span>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      className="px-2 py-2 text-xs font-medium text-red-700 dark:text-red-300 underline shrink-0 min-h-[44px] flex items-center"
                    >
                      {t.signIn.dismiss}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 text-sm font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600 hover:shadow-sm disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 min-h-[44px] whitespace-nowrap"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  <span>{signingIn ? t.signIn.connectingGoogle : t.signIn.continueGoogle}</span>
                </button>

                <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span>{t.signIn.orDivider}</span>
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <button
                  type="button"
                  onClick={enterGuestMode}
                  disabled={signingIn}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-800/70 rounded-lg hover:bg-blue-100/80 dark:hover:bg-blue-900/50 hover:border-blue-300 dark:hover:border-blue-700 disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 min-h-[44px] whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.signIn.tryGuest}</span>
                </button>

                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.signIn.guestHint}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>{t.signIn.footerNote}</span>
        <button
          type="button"
          onClick={() => setPrivacyOpen(true)}
          className="px-2.5 py-2 rounded-[10px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 underline underline-offset-4 min-h-[44px] flex items-center"
        >
          {t.signIn.privacyPolicy}
        </button>
      </footer>

      <PrivacyAndAccountModal
        open={privacyOpen}
        initialTab="privacy"
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
