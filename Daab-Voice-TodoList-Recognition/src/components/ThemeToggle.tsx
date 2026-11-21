import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const label = theme === 'dark' ? t.theme.dark : t.theme.light;
  const switchLabel = theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`${label} — ${switchLabel}`}
      title={switchLabel}
      className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-white/10 rounded-[12px] hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white hover:shadow-sm motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 whitespace-nowrap shrink-0 min-h-[44px]"
    >
      {theme === 'dark' ? (
        <Moon className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
      ) : (
        <Sun className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}
