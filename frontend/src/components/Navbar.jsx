import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  User,
  LogOut,
  Globe,
  HelpCircle,
  Settings,
  History,
  ChevronDown,
  Play,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/mockSections';
import MagneticButton from './MagneticButton';

export default function Navbar() {
  const {
    language,
    setLanguage,
    reduceMotion,
    setReduceMotion,
    account,
    signOut,
    setAuthModalOpen,
    setHelpOpen,
    createSampleResult,
    t,
  } = useApp();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const accountMenuRef = useRef(null);
  const settingsRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSheetOpen(false);
    setAccountMenuOpen(false);
    setSettingsOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSheetOpen(false);
        setAccountMenuOpen(false);
        setSettingsOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSectionAnchor = (hash) => {
    setSheetOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const target = document.getElementById(hash.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  const handleTryDemo = () => {
    setSheetOpen(false);
    const sample = createSampleResult('pf');
    navigate(`/report/${sample.id}`, { state: { report: sample } });
  };

  return (
    <>
      <header className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-3 sm:px-6">
        <div className="flex items-center justify-between gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-glass-bg-strong)] px-3 py-2 shadow-[var(--rs-shadow-pill)] backdrop-blur-xl sm:px-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--rs-radius-pill)] px-2 py-1 text-[var(--rs-text-on-dark)] transition-colors hover:bg-[var(--rs-dark-pill)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] text-[var(--rs-white)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-serif-display text-lg font-semibold tracking-tight text-[var(--rs-white)]">
              {t('brand')}
            </span>
          </Link>

          {/* Desktop Navigation: How it works, Sections */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => handleSectionAnchor('#how-it-works')}
              className="min-h-[44px] rounded-[var(--rs-radius-pill)] px-3.5 py-2 text-sm font-medium text-[var(--rs-text-on-dark-muted)] transition-colors hover:bg-[var(--rs-dark-pill)] hover:text-[var(--rs-white)] cursor-pointer"
            >
              {t('navHowItWorks')}
            </button>
            <button
              type="button"
              onClick={() => handleSectionAnchor('#sections')}
              className="min-h-[44px] rounded-[var(--rs-radius-pill)] px-3.5 py-2 text-sm font-medium text-[var(--rs-text-on-dark-muted)] transition-colors hover:bg-[var(--rs-dark-pill)] hover:text-[var(--rs-white)] cursor-pointer"
            >
              {t('navSections')}
            </button>
          </nav>

          {/* Desktop Controls: Language switcher, Try demo, Account/Log in, Help ?, Settings */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* Language Switcher EN / हिन्दी / ଓଡ଼ିଆ */}
            <div
              role="group"
              aria-label="Language"
              className="flex items-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] p-0.5"
            >
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                const shortText = lang.code === 'en' ? 'EN' : lang.nativeLabel;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLanguage(lang.code)}
                    className={`min-h-[38px] rounded-[var(--rs-radius-pill)] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--rs-white)] text-[var(--rs-ink)]'
                        : 'text-[var(--rs-text-on-dark-muted)] hover:text-[var(--rs-white)]'
                    }`}
                  >
                    {shortText}
                  </button>
                );
              })}
            </div>

            {/* Try Demo */}
            <MagneticButton
              onClick={handleTryDemo}
              className="bg-[var(--rs-saffron)] px-4 py-2 text-sm text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('navTryDemo')}</span>
            </MagneticButton>

            {/* Account Menu (holds Log in / Log out + History) */}
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-3.5 py-1.5 text-sm font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[110px] truncate">
                  {account.mode === 'member' ? account.email : t('navSignIn')}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-ink-soft)] p-1.5 text-sm text-[var(--rs-white)] shadow-[var(--rs-shadow-glass)]"
                >
                  <Link
                    to="/history"
                    role="menuitem"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-[var(--rs-radius-sm)] px-3 py-2 font-medium text-[var(--rs-text-on-dark)] hover:bg-[var(--rs-dark-pill)]"
                  >
                    <History className="h-4 w-4 text-[var(--rs-saffron)]" aria-hidden="true" />
                    <span>{t('navHistory')}</span>
                  </Link>

                  {account.mode === 'member' ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        signOut();
                      }}
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[var(--rs-radius-sm)] px-3 py-2 text-left font-medium text-[var(--rs-danger-on-dark)] hover:bg-[var(--rs-dark-pill)] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>{t('navSignOut')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setAuthModalOpen(true);
                      }}
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[var(--rs-radius-sm)] px-3 py-2 text-left font-medium text-[var(--rs-text-on-dark)] hover:bg-[var(--rs-dark-pill)] cursor-pointer"
                    >
                      <User className="h-4 w-4 text-[var(--rs-saffron)]" aria-hidden="true" />
                      <span>{t('navSignIn')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* "?" Help Button */}
            <button
              type="button"
              aria-label={t('navHelp')}
              onClick={() => setHelpOpen(true)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Small Settings Icon (Reduce Motion) */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                aria-label={t('navSettings')}
                aria-expanded={settingsOpen}
                onClick={() => setSettingsOpen((o) => !o)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>

              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-ink-soft)] p-3 text-sm text-[var(--rs-white)] shadow-[var(--rs-shadow-glass)]">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reduceMotion}
                    onClick={() => setReduceMotion((prev) => !prev)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--rs-radius-sm)] px-2.5 py-2 font-semibold hover:bg-[var(--rs-dark-pill)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[var(--rs-saffron)]" aria-hidden="true" />
                      <span>{t('reduceMotion')}</span>
                    </span>
                    <span
                      className={`rounded-[var(--rs-radius-pill)] px-2 py-0.5 text-xs font-bold ${
                        reduceMotion
                          ? 'bg-[var(--rs-success)] text-[var(--rs-white)]'
                          : 'bg-[var(--rs-dark-pill)] text-[var(--rs-text-on-dark-muted)]'
                      }`}
                    >
                      {reduceMotion ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Controls: Help ?, Try demo, Menu Sheet Button */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              aria-label={t('navHelp')}
              onClick={() => setHelpOpen(true)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] text-[var(--rs-white)] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTryDemo}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-3.5 py-2 text-xs font-semibold text-[var(--rs-on-saffron)] cursor-pointer"
            >
              <span>{t('navTryDemo')}</span>
            </button>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={sheetOpen}
              aria-controls="mobile-nav-sheet"
              onClick={() => setSheetOpen(true)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] text-[var(--rs-white)] cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            id="mobile-nav-sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-50 flex flex-col justify-end bg-[var(--rs-ink)]/75 backdrop-blur-sm lg:hidden"
            onClick={() => setSheetOpen(false)}
          >
            <motion.div
              initial={reduceMotion ? false : { y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { y: 30, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] overflow-y-auto rounded-t-[var(--rs-radius-lg)] border-t border-[var(--rs-glass-border)] bg-[var(--rs-ink-soft)] p-5 text-[var(--rs-text-on-dark)] shadow-[var(--rs-shadow-glass)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--rs-glass-border)] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] text-[var(--rs-white)]">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-serif-display text-lg font-semibold text-[var(--rs-white)]">
                    {t('brand')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-dark-pill)] text-[var(--rs-white)] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleSectionAnchor('#how-it-works')}
                  className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] px-4 py-3 text-left text-base font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill)] cursor-pointer"
                >
                  <span>{t('navHowItWorks')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionAnchor('#sections')}
                  className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] px-4 py-3 text-left text-base font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill)] cursor-pointer"
                >
                  <span>{t('navSections')}</span>
                </button>
                <Link
                  to="/history"
                  className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] px-4 py-3 text-base font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill)]"
                >
                  <span className="flex items-center gap-2">
                    <History className="h-4 w-4 text-[var(--rs-saffron)]" aria-hidden="true" />
                    <span>{t('navHistory')}</span>
                  </span>
                </Link>
              </div>

              {/* Language Picker in Sheet */}
              <div className="mt-4 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>Language</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {LANGUAGES.map((lang) => {
                    const active = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setLanguage(lang.code)}
                        className={`min-h-[44px] rounded-[var(--rs-radius-sm)] px-2 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--rs-white)] text-[var(--rs-ink)]'
                            : 'bg-[var(--rs-ink)] text-[var(--rs-text-on-dark-muted)]'
                        }`}
                      >
                        {lang.code === 'en' ? 'EN' : lang.nativeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reduce Motion + Account in Sheet */}
              <div className="mt-3 flex flex-col gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={reduceMotion}
                  onClick={() => setReduceMotion((prev) => !prev)}
                  className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-4 py-3 text-sm font-semibold text-[var(--rs-white)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t('reduceMotion')}</span>
                  </span>
                  <span
                    className={`rounded-[var(--rs-radius-pill)] px-2.5 py-0.5 text-xs font-bold ${
                      reduceMotion
                        ? 'bg-[var(--rs-success)] text-[var(--rs-white)]'
                        : 'bg-[var(--rs-ink)] text-[var(--rs-text-on-dark-muted)]'
                    }`}
                  >
                    {reduceMotion ? 'ON' : 'OFF'}
                  </span>
                </button>

                {account.mode === 'member' ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] px-4 py-3 text-sm font-semibold text-[var(--rs-white)] cursor-pointer"
                  >
                    <span>{account.email}</span>
                    <span className="text-[var(--rs-saffron)]">{t('navSignOut')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="flex min-h-[48px] items-center justify-between rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] px-4 py-3 text-sm font-semibold text-[var(--rs-white)] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <User className="h-4 w-4" aria-hidden="true" />
                      <span>{t('navSignIn')}</span>
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="mt-1 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-base font-bold text-[var(--rs-on-saffron)] cursor-pointer"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{t('navTryDemo')}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
