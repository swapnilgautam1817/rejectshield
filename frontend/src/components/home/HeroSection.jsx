import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  Landmark,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ListChecks,
  Camera,
  CheckCheck,
  Wrench,
  RotateCcw,
  Play,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import MagneticButton from '../MagneticButton';

const CHECK_OPTIONS = [
  {
    id: 'pf',
    labelKey: 'heroOptionPfTitle',
    descKey: 'heroOptionPfDesc',
    icon: Briefcase,
  },
  {
    id: 'odisha-scholarship',
    labelKey: 'heroOptionOdishaTitle',
    descKey: 'heroOptionOdishaDesc',
    icon: GraduationCap,
  },
  {
    id: 'education-loan',
    labelKey: 'heroOptionLoanTitle',
    descKey: 'heroOptionLoanDesc',
    icon: Landmark,
  },
];

export default function HeroSection() {
  const { t, reduceMotion, createSampleResult } = useApp();
  const navigate = useNavigate();
  const [selectedSection, setSelectedSection] = useState('pf');
  const [exampleFixed, setExampleFixed] = useState(false);

  const handleCheckMyDocs = () => {
    navigate(`/upload/${selectedSection}`);
  };

  const handleTrySampleDocs = () => {
    const sample = createSampleResult(selectedSection);
    navigate(`/report/${sample.id}`, { state: { report: sample } });
  };

  return (
    <section className="rs-hero-backdrop relative overflow-hidden pb-10 pt-14 text-[var(--rs-text-on-dark)] sm:pb-14 sm:pt-16 lg:pb-12 lg:pt-14">
      {/* Soft drifting gradient orbs + subtle grain */}
      <div
        aria-hidden="true"
        className="rs-drift-orb pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron-soft)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="rs-drift-orb pointer-events-none absolute -bottom-32 right-0 h-[28rem] w-[28rem] rounded-[var(--rs-radius-pill)] bg-[var(--rs-dark-pill-hover)] blur-3xl"
      />
      <div aria-hidden="true" className="rs-grain-overlay absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Headline + Subline + CTAs + Example Card + 3-Step Strip */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <p className="inline-flex items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--rs-text-on-dark-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--rs-saffron)]" aria-hidden="true" />
              <span>{t('heroEyebrow')}</span>
            </p>

            <h1 className="font-serif-display mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-[var(--rs-white)] sm:text-4xl lg:text-[2.65rem]">
              {t('heroHeadlinePre')}
              <span className="italic text-[var(--rs-saffron)]">{t('heroHeadlineAccent')}</span>
              {t('heroHeadlinePost')}
            </h1>

            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[var(--rs-text-on-dark-muted)]">
              {t('heroSubtitle')}
            </p>

            {/* Primary + Secondary Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <MagneticButton
                onClick={handleCheckMyDocs}
                className="bg-[var(--rs-saffron)] px-5 py-3 text-base font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
              >
                <span>{t('heroPrimaryBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                onClick={handleTrySampleDocs}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-dark-pill)] px-4 py-2.5 text-base font-semibold text-[var(--rs-white)] transition-colors hover:bg-[var(--rs-dark-pill-hover)] cursor-pointer"
              >
                <Play className="h-4 w-4 text-[var(--rs-saffron)]" aria-hidden="true" />
                <span>{t('heroDemoBtn')}</span>
              </button>
            </div>

            {/* Interactive "Example" Card placed beside the right-side "What do you want to check?" panel */}
            <div className="mt-5 rounded-[var(--rs-radius-md)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-glass-bg)] p-4 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-dark-muted)]">
                  {t('heroExampleLabel')}
                </span>

                {exampleFixed ? (
                  <button
                    type="button"
                    onClick={() => setExampleFixed(false)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-semibold text-[var(--rs-text-on-dark-muted)] underline underline-offset-4 hover:text-[var(--rs-white)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('heroExampleResetBtn')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setExampleFixed(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-4 py-1.5 text-sm font-bold text-[var(--rs-on-saffron)] transition-colors hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('heroExampleFixBtn')}</span>
                  </button>
                )}
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-[var(--rs-radius-sm)] border-2 border-[var(--rs-cream-border)] bg-[var(--rs-white)] px-3.5 py-2.5 text-[var(--rs-ink)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                    {t('heroExampleAadhaarLabel')}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-[var(--rs-ink)]">Rajesh Kumar</p>
                </div>

                <motion.div
                  animate={
                    reduceMotion
                      ? undefined
                      : exampleFixed
                      ? { scale: [1, 1.02, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-[var(--rs-radius-sm)] border-2 bg-[var(--rs-white)] px-3.5 py-2.5 text-[var(--rs-ink)] transition-colors duration-[var(--rs-dur-base)] ${
                    exampleFixed ? 'border-[var(--rs-success)]' : 'border-[var(--rs-danger)]'
                  }`}
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                    {t('heroExamplePfLabel')}
                  </p>
                  <div className="mt-0.5 min-h-[28px] overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={exampleFixed ? 'rajesh-kumar' : 'rajesh-k'}
                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                        transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className={`text-lg font-bold ${
                          exampleFixed ? 'text-[var(--rs-success-ink)]' : 'text-[var(--rs-danger-ink)]'
                        }`}
                      >
                        {exampleFixed ? 'Rajesh Kumar' : 'Rajesh K.'}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>

              {/* Status Line: Red -> Green */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={exampleFixed ? 'line-ok' : 'line-err'}
                  initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22 }}
                  className={`mt-2.5 flex items-center gap-2 rounded-[var(--rs-radius-sm)] border px-3.5 py-2 text-lg font-semibold ${
                    exampleFixed
                      ? 'border-[var(--rs-success)] bg-[var(--rs-success-soft)] text-[var(--rs-success-on-dark)]'
                      : 'border-[var(--rs-danger)] bg-[var(--rs-danger-soft)] text-[var(--rs-danger-on-dark)]'
                  }`}
                >
                  {exampleFixed ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{t('heroExampleMatch')}</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{t('heroExampleMismatch')}</span>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Compact 3-Step Strip */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {[
                { num: '1', icon: ListChecks, label: t('heroStep1') },
                { num: '2', icon: Camera, label: t('heroStep2') },
                { num: '3', icon: CheckCheck, label: t('heroStep3') },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="flex items-center gap-2.5 rounded-[var(--rs-radius-sm)] border border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] px-3 py-2.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-sm)] bg-[var(--rs-saffron-soft)] text-[var(--rs-saffron)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-medium leading-tight text-[var(--rs-text-on-dark)]">
                      <span className="font-bold text-[var(--rs-saffron)]">{item.num}. </span>
                      {item.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Compact "What do you want to check?" Card so Continue fits above 768px */}
          <motion.div
            id="hero-start-card"
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              delay: reduceMotion ? 0 : 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-glass-bg)] p-5 shadow-[var(--rs-shadow-glass)] backdrop-blur-xl lg:col-span-5"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--rs-white)]">
              {t('heroCardHeading')}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--rs-text-on-dark-muted)]">
              {t('heroCardSub')}
            </p>

            <div
              role="radiogroup"
              aria-label={t('heroCardHeading')}
              className="mt-4 space-y-2.5"
            >
              {CHECK_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = selectedSection === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedSection(opt.id)}
                    className={`flex min-h-[54px] w-full items-start justify-between gap-3 rounded-[var(--rs-radius-md)] border px-3.5 py-2.5 text-left transition-colors duration-[var(--rs-dur-fast)] cursor-pointer ${
                      active
                        ? 'border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)] text-[var(--rs-white)]'
                        : 'border-[var(--rs-glass-border)] bg-[var(--rs-dark-pill)] text-[var(--rs-text-on-dark)] hover:bg-[var(--rs-dark-pill-hover)]'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--rs-radius-sm)] ${
                          active
                            ? 'bg-[var(--rs-saffron)] text-[var(--rs-white)]'
                            : 'bg-[var(--rs-ink)] text-[var(--rs-text-on-dark-muted)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-base font-bold leading-snug">
                          {t(opt.labelKey)}
                        </span>
                        <span className="mt-0.5 block text-sm leading-snug text-[var(--rs-text-on-dark-muted)]">
                          {t(opt.descKey)}
                        </span>
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] border-2 ${
                        active
                          ? 'border-[var(--rs-saffron)] bg-[var(--rs-saffron)]'
                          : 'border-[var(--rs-glass-border-strong)]'
                      }`}
                    >
                      {active && (
                        <span className="h-2 w-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-white)]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <MagneticButton
              onClick={handleCheckMyDocs}
              className="mt-4 w-full bg-[var(--rs-saffron)] px-6 py-3 text-base font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
            >
              <span>{t('heroContinueBtn')}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
