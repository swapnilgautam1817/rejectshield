import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, HelpCircle, ListChecks, Camera, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function HelpSheet() {
  const { helpOpen, setHelpOpen, restartTour, reduceMotion, t } = useApp();

  useEffect(() => {
    if (!helpOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [helpOpen, setHelpOpen]);

  const steps = [
    { icon: ListChecks, title: t('tourStep1Title'), body: t('tourStep1Body') },
    { icon: Camera, title: t('tourStep2Title'), body: t('tourStep2Body') },
    { icon: CheckCircle2, title: t('tourStep3Title'), body: t('tourStep3Body') },
  ];

  return (
    <AnimatePresence>
      {helpOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-sheet-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--rs-ink)]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setHelpOpen(false)}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-glass)] sm:rounded-[var(--rs-radius-lg)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] text-[var(--rs-white)]">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2
                  id="help-sheet-title"
                  className="font-serif-display text-2xl font-semibold text-[var(--rs-ink)]"
                >
                  {t('helpTitle')}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label={t('helpClose')}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border)] text-[var(--rs-ink)] hover:bg-[var(--rs-white)] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
              {t('helpIntro')}
            </p>

            <div className="mt-5 space-y-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--rs-radius-sm)] bg-[var(--rs-saffron-soft)] text-[var(--rs-saffron-ink)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[var(--rs-ink)]">{step.title}</h3>
                      <p className="mt-0.5 text-sm leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                        {step.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={restartTour}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t('helpReplayTour')}</span>
              </button>

              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-6 py-2 text-sm font-bold text-[var(--rs-white)] hover:bg-[var(--rs-night-indigo)] cursor-pointer"
              >
                {t('helpClose')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
