import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  CheckCircle2, 
  Trash2, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  X 
} from 'lucide-react';

export type ToastType = 'success' | 'delete' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  timestamp: number;
}

interface ToastContextValue {
  showToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
  success: (title: string, message?: string, duration?: number) => void;
  deleteToast: (title: string, message?: string, duration?: number) => void;
  error: (title: string, message?: string, duration?: number) => void;
  warning: (title: string, message?: string, duration?: number) => void;
  info: (title: string, message?: string, duration?: number) => void;
  dismiss: (id: string) => void;
}

// Global listener for headless toast calls outside React component trees
type ToastListener = (toast: ToastItem) => void;
const listeners = new Set<ToastListener>();

export const toast = {
  success: (title: string, message?: string, duration = 3500) => {
    emitToast({ id: Math.random().toString(36).substring(2, 9), type: 'success', title, message, duration, timestamp: Date.now() });
  },
  delete: (title: string, message?: string, duration = 3500) => {
    emitToast({ id: Math.random().toString(36).substring(2, 9), type: 'delete', title, message, duration, timestamp: Date.now() });
  },
  error: (title: string, message?: string, duration = 4500) => {
    emitToast({ id: Math.random().toString(36).substring(2, 9), type: 'error', title, message, duration, timestamp: Date.now() });
  },
  warning: (title: string, message?: string, duration = 4000) => {
    emitToast({ id: Math.random().toString(36).substring(2, 9), type: 'warning', title, message, duration, timestamp: Date.now() });
  },
  info: (title: string, message?: string, duration = 3500) => {
    emitToast({ id: Math.random().toString(36).substring(2, 9), type: 'info', title, message, duration, timestamp: Date.now() });
  },
};

function emitToast(item: ToastItem) {
  listeners.forEach((listener) => listener(item));
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return toast;
  }
  return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((type: ToastType, title: string, message?: string, duration = 3500) => {
    const newItem: ToastItem = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      message,
      duration,
      timestamp: Date.now(),
    };
    setToasts((prev) => [...prev.slice(-4), newItem]); // Keep at most 5 toasts visible
  }, []);

  useEffect(() => {
    const handleGlobalToast = (item: ToastItem) => {
      setToasts((prev) => [...prev.slice(-4), item]);
    };
    listeners.add(handleGlobalToast);
    return () => {
      listeners.delete(handleGlobalToast);
    };
  }, []);

  const value: ToastContextValue = {
    showToast,
    success: (t, m, d) => showToast('success', t, m, d),
    deleteToast: (t, m, d) => showToast('delete', t, m, d),
    error: (t, m, d) => showToast('error', t, m, d),
    warning: (t, m, d) => showToast('warning', t, m, d),
    info: (t, m, d) => showToast('info', t, m, d),
    dismiss,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[99999] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-3 sm:px-0"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastCard: React.FC<{
  item: ToastItem;
  onDismiss: (id: string) => void;
}> = ({ item, onDismiss }) => {
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const duration = item.duration || 3500;

  useEffect(() => {
    if (isPaused) return;

    const intervalTime = 20;
    const step = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= step) {
          clearInterval(timer);
          onDismiss(item.id);
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [duration, isPaused, item.id, onDismiss]);

  const config = getToastConfig(item.type);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="pointer-events-auto relative w-full bg-ground border-2 border-ink shadow-brutalist overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200 select-none group"
      role="alert"
    >
      {/* Top Header Row with Pill, Icon, and Close [X] */}
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2 border-b border-ink-hairline bg-light/50">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${config.dotColor} animate-pulse`} />
          <span className="font-mono text-[9px] font-black uppercase tracking-wider text-ink">
            {config.tag}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-ink-quiet">
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <button
            onClick={() => onDismiss(item.id)}
            className="w-5 h-5 border border-ink flex items-center justify-center hover:bg-ink hover:text-ground transition-colors cursor-pointer"
            title="Dismiss notification"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Toast Content Body */}
      <div className="p-3.5 flex items-start gap-3">
        <div className={`p-1.5 border border-ink ${config.badgeBg} text-ink shrink-0 mt-0.5`}>
          {config.icon}
        </div>
        <div className="flex-1 min-w-0 pr-1">
          <h4 className="font-mono text-xs font-bold text-ink uppercase tracking-tight truncate">
            {item.title}
          </h4>
          {item.message && (
            <p className="font-sans text-[11px] text-ink-body mt-1 leading-snug line-clamp-2">
              {item.message}
            </p>
          )}
        </div>
      </div>

      {/* Brutalist Linear Progress Bar */}
      <div className="h-1 w-full bg-ink-hairline overflow-hidden">
        <div
          className={`h-full transition-all ease-linear ${config.progressColor}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

function getToastConfig(type: ToastType) {
  switch (type) {
    case 'success':
      return {
        tag: '// OPERATION COMPLETE',
        dotColor: 'bg-emerald-500',
        badgeBg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
        progressColor: 'bg-emerald-500',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
      };
    case 'delete':
      return {
        tag: '// RECORD REMOVED',
        dotColor: 'bg-red-500',
        badgeBg: 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400',
        progressColor: 'bg-red-500',
        icon: <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />,
      };
    case 'error':
      return {
        tag: '// OPERATION FAILED',
        dotColor: 'bg-rose-600',
        badgeBg: 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400',
        progressColor: 'bg-rose-600',
        icon: <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
      };
    case 'warning':
      return {
        tag: '// SECURITY WARNING',
        dotColor: 'bg-amber-500',
        badgeBg: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
        progressColor: 'bg-amber-500',
        icon: <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      };
    case 'info':
    default:
      return {
        tag: '// SYSTEM EVENT',
        dotColor: 'bg-blue-500',
        badgeBg: 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400',
        progressColor: 'bg-ink',
        icon: <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
      };
  }
}
