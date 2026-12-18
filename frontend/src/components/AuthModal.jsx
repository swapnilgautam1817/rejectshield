import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, UserCheck, Lock, Mail, Loader2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatApiError,
  loginWithDemoAccount,
  loginWithEmail,
  registerWithEmail,
} from '../api/client';
import MagneticButton from './MagneticButton';

export default function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    completeAuthSession,
    continueAsGuest,
    reduceMotion,
    t,
  } = useApp();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingAction, setLoadingAction] = useState(null); // null | 'demo' | 'form'

  useEffect(() => {
    if (!authModalOpen) return undefined;
    setError('');
    const handleKey = (e) => {
      if (e.key === 'Escape') setAuthModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [authModalOpen, setAuthModalOpen]);

  const handleDemoAccount = async () => {
    setError('');
    setLoadingAction('demo');
    try {
      const data = await loginWithDemoAccount();
      completeAuthSession({ token: data.token, user: { ...data.user, isDemo: true } });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter a password with at least 6 characters.');
      return;
    }
    setError('');
    setLoadingAction('form');
    try {
      const data =
        mode === 'signin'
          ? await loginWithEmail({ email: email.trim(), password })
          : await registerWithEmail({ email: email.trim(), password });
      completeAuthSession({ token: data.token, user: data.user || { email: email.trim() } });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoadingAction(null);
    }
  };

  const isBusy = loadingAction !== null;

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--rs-ink)]/80 p-4 backdrop-blur-md"
          onClick={() => !isBusy && setAuthModalOpen(false)}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream)] p-6 text-[var(--rs-text-on-cream)] shadow-[var(--rs-shadow-glass)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="auth-modal-heading"
                  className="font-serif-display text-2xl font-semibold tracking-tight text-[var(--rs-ink)]"
                >
                  {mode === 'signin' ? t('authTitleSignIn') : t('authTitleSignUp')}
                </h2>
                <p className="mt-1 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                  {t('authSubtitle')}
                </p>
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => setAuthModalOpen(false)}
                aria-label="Close login dialog"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border)] text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-white)] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Most visible button: Continue as guest */}
            <MagneticButton
              type="button"
              disabled={isBusy}
              onClick={continueAsGuest}
              className="mt-5 w-full bg-[var(--rs-saffron)] px-5 py-3.5 text-base font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
            >
              <UserCheck className="h-5 w-5" aria-hidden="true" />
              <span>{t('authContinueGuest')}</span>
            </MagneticButton>

            {/* One-click Demo Account */}
            <button
              type="button"
              disabled={isBusy}
              onClick={handleDemoAccount}
              className="mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-5 py-2.5 text-sm font-bold text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-cream-soft)] cursor-pointer disabled:opacity-60"
            >
              {loadingAction === 'demo' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t('authLoadingText')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[var(--rs-saffron-ink)]" aria-hidden="true" />
                  <span>{t('authTryDemoBtn')}</span>
                </>
              )}
            </button>

            <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
              <span className="h-px flex-1 bg-[var(--rs-cream-border)]" />
              <span>or use email</span>
              <span className="h-px flex-1 bg-[var(--rs-cream-border)]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-[var(--rs-radius-sm)] border border-[var(--rs-danger)] bg-[var(--rs-danger-soft)] px-3.5 py-2.5 text-sm font-semibold text-[var(--rs-danger-ink)]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-semibold text-[var(--rs-ink)]"
                >
                  {t('authEmailLabel')}
                </label>
                <div className="relative mt-1">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rs-text-on-cream-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    aria-invalid={Boolean(error && !email.includes('@'))}
                    disabled={isBusy}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[46px] w-full rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] pl-10 pr-3.5 text-base text-[var(--rs-ink)] placeholder:text-[var(--rs-text-on-cream-muted)]/60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-[var(--rs-ink)]"
                >
                  {t('authPasswordLabel')}
                </label>
                <div className="relative mt-1">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rs-text-on-cream-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    aria-invalid={Boolean(error && password.length < 6)}
                    disabled={isBusy}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[46px] w-full rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] pl-10 pr-3.5 text-base text-[var(--rs-ink)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-5 py-3 text-base font-bold text-[var(--rs-white)] transition-colors hover:bg-[var(--rs-night-indigo)] cursor-pointer disabled:opacity-60"
              >
                {loadingAction === 'form' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{t('authLoadingText')}</span>
                  </>
                ) : (
                  <span>{mode === 'signin' ? t('authSubmitSignIn') : t('authSubmitSignUp')}</span>
                )}
              </button>
            </form>

            <div className="mt-4 border-t border-[var(--rs-cream-border)] pt-3 text-center">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                  setError('');
                }}
                className="min-h-[44px] text-sm font-semibold text-[var(--rs-saffron-ink)] underline-offset-4 hover:underline cursor-pointer"
              >
                {mode === 'signin' ? t('authSwitchToSignUp') : t('authSwitchToSignIn')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
