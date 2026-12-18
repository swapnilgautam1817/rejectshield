import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowRight, ListChecks, Camera, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CoachTour() {
  const { tourOpen, dismissTour, reduceMotion, t } = useApp();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (tourOpen) setStep(0);
  }, [tourOpen]);

  useEffect(() => {
    if (!tourOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') dismissTour();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tourOpen, dismissTour]);

  const tourSteps = [
    {
      icon: ListChecks,
      badge: 'Choose',
      title: t('tourStep1Title'),
      body: t('tourStep1Body'),
    },
    {
      icon: Camera,
      badge: 'Upload',
      title: t('tourStep2Title'),
      body: t('tourStep2Body'),
    },
    {
      icon: CheckCircle2,
      badge: 'Report',
      title: t('tourStep3Title'),
      body: t('tourStep3Body'),
    },
  ];

  const current = tourSteps[step];
  const Icon = current.icon;

  return (
    <AnimatePresence>
      {tourOpen && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="coach-tour-title"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 right-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-glass)] sm:bottom-6 sm:right-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron-soft)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--rs-saffron-ink)]">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t('tourTitle')} • {step + 1}/3
              </span>
            </span>

            <button
              type="button"
              onClick={dismissTour}
              aria-label={t('tourSkip')}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--rs-radius-pill)] text-[var(--rs-text-on-cream-muted)] hover:bg-[var(--rs-white)] hover:text-[var(--rs-ink)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <h2
            id="coach-tour-title"
            className="font-serif-display mt-3 text-xl font-semibold text-[var(--rs-ink)]"
          >
            {current.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--rs-text-on-cream-muted)]">
            {current.body}
          </p>

          {/* Progress dots */}
          <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {tourSteps.map((s, i) => (
              <span
                key={s.badge}
                className={`h-1.5 rounded-[var(--rs-radius-pill)] transition-transform ${
                  i === step
                    ? 'w-7 bg-[var(--rs-saffron)]'
                    : 'w-2 bg-[var(--rs-cream-border-strong)]'
                }`}
              />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={dismissTour}
              className="min-h-[44px] rounded-[var(--rs-radius-pill)] px-3 py-2 text-sm font-semibold text-[var(--rs-text-on-cream-muted)] hover:text-[var(--rs-ink)] cursor-pointer"
            >
              {t('tourSkip')}
            </button>

            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="min-h-[44px] rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] cursor-pointer"
                >
                  {t('tourBack')}
                </button>
              )}

              {step < tourSteps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-4 py-2 text-sm font-bold text-[var(--rs-white)] hover:bg-[var(--rs-night-indigo)] cursor-pointer"
                >
                  <span>{t('tourNext')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={dismissTour}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-2 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
                >
                  <span>{t('tourDone')}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
