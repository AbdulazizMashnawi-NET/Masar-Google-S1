import { ErrorBoundary } from './components/ErrorBoundary';
import { SignInView } from './components/SignInView';
import { TaskWorkspace } from './components/TaskWorkspace';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { usePointerGlass } from './hooks/usePointerGlass';

function AppContent() {
  usePointerGlass();
  const { user, isGuest, authReady } = useFirebase();
  const { t } = useLanguage();

  if (!authReady && !isGuest) {
    return (
      <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-colors motion-reduce:transition-none">
        <div className="text-center space-y-3">
          <div className="w-6 h-6 mx-auto border-2 border-slate-300 dark:border-slate-700 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin motion-reduce:animate-none" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.loadingWorkspace}</p>
        </div>
      </div>
    );
  }

  return user || isGuest ? <TaskWorkspace /> : <SignInView />;
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <ErrorBoundary>
          <FirebaseProvider>
            <AppContent />
          </FirebaseProvider>
        </ErrorBoundary>
      </ThemeProvider>
    </LanguageProvider>
  );
}
