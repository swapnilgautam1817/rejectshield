import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ListChecks, FileUp, ScanSearch, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function HowItWorksSection() {
  const { t, reduceMotion } = useApp();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 60%'],
  });
  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  const steps = [
    {
      num: '01',
      title: t('howStep1Title'),
      body: t('howStep1Body'),
      icon: ListChecks,
      tag: 'PF • Odisha • Loan',
    },
    {
      num: '02',
      title: t('howStep2Title'),
      body: t('howStep2Body'),
      icon: FileUp,
      tag: 'Photo • PDF • Manual',
    },
    {
      num: '03',
      title: t('howStep3Title'),
      body: t('howStep3Body'),
      icon: ScanSearch,
      tag: 'Live Trace',
    },
    {
      num: '04',
      title: t('howStep4Title'),
      body: t('howStep4Body'),
      icon: CheckCheck,
      tag: 'Step-by-step fix plan',
    },
  ];

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="rs-cream-section border-b border-[var(--rs-cream-border)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--rs-saffron-ink)]">
            {t('howEyebrow')}
          </p>
          <h2 className="font-serif-display mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-[var(--rs-ink)] sm:text-5xl">
            {t('howHeading')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)] sm:text-lg">
            {t('howSub')}
          </p>
        </div>

        {/* Scroll-driven horizontal progress indicator (desktop) */}
        <div
          aria-hidden="true"
          className="mt-10 hidden h-[2px] w-full overflow-hidden rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream-border)] lg:block"
        >
          <motion.div
            style={reduceMotion ? { scaleX: 1 } : { scaleX: lineScaleX }}
            className="h-full origin-left bg-[var(--rs-saffron)]"
          />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.num}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.36,
                  delay: reduceMotion ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                className="group flex flex-col justify-between rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-6 shadow-[var(--rs-shadow-card)] transition-transform duration-[var(--rs-dur-base)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-display text-2xl font-semibold text-[var(--rs-saffron-ink)]">
                      {step.num}
                    </span>
                    <motion.span
                      whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -4 }}
                      transition={{ duration: 0.2 }}
                      className="flex h-11 w-11 items-center justify-center rounded-[var(--rs-radius-sm)] bg-[var(--rs-ink)] text-[var(--rs-white)]"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                  </div>

                  <h3 className="font-serif-display mt-5 text-xl font-semibold text-[var(--rs-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                    {step.body}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--rs-cream-border)] pt-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                    {step.tag}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
