import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Pause, Play, RotateCcw, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function PriyaDemoSection() {
  const { t, reduceMotion } = useApp();
  const [phase, setPhase] = useState(0); // 0 = mismatch found, 1 = fix suggested, 2 = fixed & OK
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || paused) return undefined;
    const timer = setInterval(() => {
      setPhase((prev) => (prev + 1) % 3);
    }, 2400);
    return () => clearInterval(timer);
  }, [reduceMotion, paused]);

  const isFixed = phase === 2 || reduceMotion;

  return (
    <section className="rs-cream-section border-b border-[var(--rs-cream-border)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-8 rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-ink)] p-6 text-[var(--rs-text-on-dark)] shadow-[var(--rs-shadow-glass)] sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--rs-saffron)]">
              {t('demoEyebrow')}
            </span>

            <h2 className="font-serif-display mt-4 text-3xl font-semibold leading-[1.1] text-[var(--rs-white)] sm:text-4xl">
              {t('demoHeading')}
            </h2>

            <p className="mt-3 text-base leading-relaxed text-[var(--rs-text-on-dark-muted)]">
              {t('demoSub')}
            </p>

            {/* Accessible Pause / Replay Controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {!reduceMotion && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-4 py-2 text-xs font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
                >
                  {paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('demoPlayBtn')}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('demoPauseBtn')}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setPhase((prev) => (prev + 1) % 3)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-4 py-2 text-xs font-semibold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('demoReplayBtn')}</span>
              </button>
            </div>
          </div>

          {/* Interactive Example Cards */}
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="space-y-3 lg:col-span-7"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
              <span>Priya • PF Claim (Example)</span>
              <span>
                {isFixed
                  ? 'Step 3: Ready to file'
                  : phase === 1
                  ? 'Step 2: Applying fix'
                  : 'Step 1: Problem caught'}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[var(--rs-radius-md)] bg-[var(--rs-white)] p-4 text-[var(--rs-ink)]">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                  Aadhaar (Masked)
                </p>
                <p className="mt-1 text-base font-bold">Priya Kumari Swain</p>
                <p className="text-xs text-[var(--rs-text-on-cream-muted)]">XXXX-XXXX-2190</p>
                <span className="mt-3 inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--rs-success-ink)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Verified</span>
                </span>
              </div>

              <motion.div
                key={isFixed ? 'priya-ok' : 'priya-problem'}
                initial={reduceMotion ? false : { opacity: 0.7, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.28 }}
                className={`rounded-[var(--rs-radius-md)] border-2 bg-[var(--rs-white)] p-4 text-[var(--rs-ink)] ${
                  isFixed ? 'border-[var(--rs-success)]' : 'border-[var(--rs-danger)]'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                  Bank Passbook & IFSC
                </p>
                <p className="mt-1 text-base font-bold">
                  {isFixed ? 'Priya Kumari Swain' : 'Priya K Swain'}
                </p>
                <p className="text-xs text-[var(--rs-text-on-cream-muted)]">
                  IFSC: {isFixed ? 'PUNB0012340' : 'ORBC0100452 (Old)'}
                </p>
                <span
                  className={`mt-3 inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] px-2.5 py-0.5 text-xs font-bold ${
                    isFixed
                      ? 'bg-[var(--rs-success-soft)] text-[var(--rs-success-ink)]'
                      : 'bg-[var(--rs-danger-soft)] text-[var(--rs-danger-ink)]'
                  }`}
                >
                  {isFixed ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Matched & Current IFSC</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Name initial + Old IFSC</span>
                    </>
                  )}
                </span>
              </motion.div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-4 py-3 text-sm">
              <span className="text-[var(--rs-text-on-dark-muted)]">
                {isFixed
                  ? 'Both name spelling and merged-bank IFSC now match UAN rules.'
                  : 'Do this first: update merged IFSC and align initial "K" to "Kumari".'}
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[var(--rs-saffron)]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
