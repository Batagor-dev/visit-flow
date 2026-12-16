import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LuCircleAlert, LuCircleCheck, LuX } from 'react-icons/lu';

const ToastContext = createContext(null);

/**
 * Provider notifikasi Toast di pojok kanan atas dengan progress bar durasi di bagian bawah.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (type, message, duration = 3500, title = null) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setToasts((prev) => [
        ...prev,
        {
          id,
          type,
          title: title || (type === 'success' ? 'Success' : 'Error'),
          message,
          duration,
        },
      ]);

      const timer = setTimeout(() => {
        removeToast(id);
      }, duration);

      timersRef.current.set(id, timer);
      return id;
    },
    [removeToast],
  );

  const api = useMemo(
    () => ({
      success: (message, duration = 3500, title = 'Success') =>
        showToast('success', message, duration, title),
      error: (message, duration = 4500, title = 'Error') =>
        showToast('error', message, duration, title),
    }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}

      <aside
        aria-label="System notifications"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-6 right-6 z-[99999] flex w-[calc(100%-3rem)] max-w-sm flex-col gap-3 sm:max-w-md"
      >
        {toasts.map((item) => {
          const isSuccess = item.type === 'success';
          return (
            <div
              key={item.id}
              role="status"
              style={{
                animation: 'toast-enter 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-auto flex flex-col gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 pb-3 text-slate-900 shadow-xl shadow-slate-300/30 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {isSuccess ? (
                    <LuCircleCheck
                      className="h-5 w-5 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <LuCircleAlert
                      className="h-5 w-5 shrink-0 text-red-500"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1 pr-1">
                  <h4 className="text-sm font-bold leading-tight text-slate-900 sm:text-base">
                    {item.title}
                  </h4>
                  {item.message && (
                    <p className="mt-1 break-words text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {item.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(item.id)}
                  title="Close notification"
                  aria-label="Close notification"
                  className="-mt-1 -mr-1 shrink-0 cursor-pointer rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
                >
                  <LuX className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="-mx-4 -mb-3 mt-2.5 h-[3px] overflow-hidden bg-slate-100/80">
                <div
                  aria-hidden="true"
                  style={{
                    animation: `toast-progress ${item.duration}ms linear forwards`,
                    opacity: 0.7,
                  }}
                  className={`h-full origin-left rounded-r-full ${
                    isSuccess ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </aside>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
