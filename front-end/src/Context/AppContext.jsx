import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { AppContext } from './appContextCore';

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('edumanage-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [unreadNotifications, setUnreadNotifications] = useState(4);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('edumanage-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [darkMode]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  return (
    <AppContext.Provider
      value={{
        darkMode,
        setDarkMode,
        toggleDarkMode: () => setDarkMode((prev) => !prev),
        globalSearch,
        setGlobalSearch,
        unreadNotifications,
        setUnreadNotifications,
        showToast,
      }}
    >
      {children}

      {/* Floating Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
          role="status"
          aria-live="polite"
        >
          {toasts.map((toast) => {
            const styles = {
              success:
                'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-slate-100',
              error:
                'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-100',
              info:
                'bg-white dark:bg-slate-900 border-blue-200 dark:border-blue-800 text-slate-800 dark:text-slate-100',
            };
            const Icon =
              toast.type === 'error'
                ? AlertCircle
                : toast.type === 'info'
                  ? Info
                  : CheckCircle2;
            const iconColor =
              toast.type === 'error'
                ? 'text-rose-500'
                : toast.type === 'info'
                  ? 'text-blue-500'
                  : 'text-emerald-500';

            return (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg shadow-slate-900/5 dark:shadow-black/30 transition-all ${styles[toast.type] || styles.success}`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} />
                <p className="text-sm font-medium flex-1">{toast.message}</p>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </AppContext.Provider>
  );
}
