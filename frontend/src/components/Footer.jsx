import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, Lock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t, reduceMotion, setReduceMotion } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const handlePrivacyClick = () => {
    if (location.pathname !== '/') {
      navigate('/#privacy');
      return;
    }
    const target = document.getElementById('privacy');
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <footer className="border-t border-[var(--rs-glass-border)] bg-[var(--rs-ink)] text-[var(--rs-text-on-dark)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[var(--rs-white)]">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] text-[var(--rs-white)]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-serif-display text-xl font-semibold tracking-tight">
                {t('brand')}
              </span>
            </Link>
            <p className="mt-3 text-base leading-relaxed text-[var(--rs-text-on-dark-muted)]">
              {t('tagline')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
                {t('navSections')}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    to="/upload/pf"
                    className="inline-flex min-h-[36px] items-center text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)]"
                  >
                    {t('heroOptionPfTitle')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/upload/odisha-scholarship"
                    className="inline-flex min-h-[36px] items-center text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)]"
                  >
                    {t('heroOptionOdishaTitle')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/upload/education-loan"
                    className="inline-flex min-h-[36px] items-center text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)]"
                  >
                    {t('heroOptionLoanTitle')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
                {t('brand')}
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={handlePrivacyClick}
                    className="inline-flex min-h-[36px] items-center text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)] cursor-pointer"
                  >
                    {t('navPrivacy')}
                  </button>
                </li>
                <li>
                  <Link
                    to="/history"
                    className="inline-flex min-h-[36px] items-center text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)]"
                  >
                    {t('navHistory')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
                {t('navSettings')}
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={reduceMotion}
                onClick={() => setReduceMotion((prev) => !prev)}
                className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-3.5 py-2 text-xs font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--rs-saffron)]" aria-hidden="true" />
                <span>{t('reduceMotion')}:</span>
                <span className="font-bold">{reduceMotion ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-[var(--rs-text-on-dark-muted)]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rs-amber)]"
              aria-hidden="true"
            />
            <p>{t('disclaimerText')}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[var(--rs-text-on-dark-muted)]">
            <Lock className="h-4 w-4 text-[var(--rs-success-on-dark)]" aria-hidden="true" />
            <span>{t('heroDummyNote')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
