import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Key, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { authApi, AuthUser } from '../../services/authApi';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lock body scroll while modal is open and reset fields on open/close
  React.useEffect(() => {
    if (isOpen) {
      setError(null);
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    } else {
      setUsername('');
      setPassword('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Username and password are required.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const user = await authApi.login(username.trim(), password);
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      console.error('Authentication failed:', err);
      const detail =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.message ||
        'Authentication failed. Please verify credentials.';
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-md bg-ground border-2 border-ink shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150 overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="tech-pill-black text-[10px] px-2 py-0.5 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>RECALL AUTH</span>
            </span>
            <span className="font-mono text-xs font-bold text-ink uppercase">
              {"// ADMIN LOGIN"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 border border-ink flex items-center justify-center hover:bg-ink hover:text-ground transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Security telemetry badge */}
        <div className="mb-6 p-3 bg-light border border-ink flex items-center justify-between font-mono text-[10px] text-ink-quiet">
          <div className="flex items-center gap-1.5 text-ink">
            <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
            <span className="font-semibold">SECURE SESSION</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="tech-pill text-[9px] bg-ground border border-ink">
              BCRYPT
            </span>
            <span className="tech-pill text-[9px] bg-ground border border-ink">
              JWT-256
            </span>
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-6 p-3 border border-red-500 bg-red-50 text-red-700 font-mono text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-username" className="block font-mono text-[11px] font-bold text-ink uppercase mb-1.5">
              Admin Username
            </label>
            <div className="relative">
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="username"
                className="w-full bg-ground border border-ink px-3 py-2 text-xs font-mono text-ink focus:outline-none focus:ring-1 focus:ring-ink"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block font-mono text-[11px] font-bold text-ink uppercase mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full bg-ground border border-ink px-3 py-2 text-xs font-mono text-ink pr-10 focus:outline-none focus:ring-1 focus:ring-ink"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-quiet hover:text-ink transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 flex items-center justify-between border-t border-ink-hairline mt-6">
            <button
              type="button"
              onClick={onClose}
              className="tech-pill text-xs px-3 py-1.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-ink text-ground hover:bg-neutral-800 border border-ink px-5 py-2 font-mono text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{loading ? 'Authenticating...' : 'Unlock Vault'}</span>
            </button>
          </div>
        </form>

        {/* Footer info */}
        <div className="mt-6 pt-3 border-t border-ink-hairline text-center font-mono text-[10px] text-ink-quiet">
          Protected Private Archive · Role: System Administrator
        </div>
      </div>
    </div>
  );
};
