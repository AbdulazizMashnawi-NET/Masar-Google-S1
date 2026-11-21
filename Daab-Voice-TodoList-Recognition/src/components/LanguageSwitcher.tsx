import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.language.toggleAria}
      className="inline-flex items-center p-1 rounded-[12px] bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-white/10 shrink-0 min-h-[44px]"
    >
      <Globe
        className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ms-1.5 me-1 shrink-0 hidden sm:block"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        aria-label={t.language.switchToEnglish}
        title={t.language.switchToEnglish}
        className={`px-2 py-1 text-xs font-semibold rounded-[9px] min-h-[34px] whitespace-nowrap ${
          lang === 'en'
            ? 'liquid-glass-pill text-blue-700 dark:text-blue-300'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ar')}
        aria-pressed={lang === 'ar'}
        aria-label={t.language.switchToArabic}
        title={t.language.switchToArabic}
        className={`px-2 py-1 text-xs font-semibold rounded-[9px] min-h-[34px] whitespace-nowrap ${
          lang === 'ar'
            ? 'liquid-glass-pill text-blue-700 dark:text-blue-300'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        عربي
      </button>
    </div>
  );
}
