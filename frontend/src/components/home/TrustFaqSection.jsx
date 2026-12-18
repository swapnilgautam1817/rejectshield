import { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, EyeOff, Cpu, Scale, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function TrustFaqSection() {
  const { t, reduceMotion } = useApp();
  const [openIndex, setOpenIndex] = useState(0);

  const trustPillars = [
    { icon: EyeOff, title: t('privacyItem1Title'), body: t('privacyItem1Body') },
    { icon: Shield, title: t('privacyItem2Title'), body: t('privacyItem2Body') },
    { icon: Cpu, title: t('privacyItem3Title'), body: t('privacyItem3Body') },
    { icon: Scale, title: t('privacyItem4Title'), body: t('privacyItem4Body') },
  ];

  const faqs = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
    { q: t('faq4Q'), a: t('faq4A') },
  ];

  return (
    <section id="privacy" className="rs-cream-section py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Privacy & Trust Strip */}
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--rs-saffron-ink)]">
            {t('privacyEyebrow')}
          </p>
          <h2 className="font-serif-display mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-[var(--rs-ink)] sm:text-5xl">
            {t('privacyHeading')}
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustPillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.34,
                  delay: reduceMotion ? 0 : idx * 0.06,
                }}
                className="rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-5 shadow-[var(--rs-shadow-card)]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[var(--rs-radius-sm)] bg-[var(--rs-cream)] text-[var(--rs-ink)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[var(--rs-ink)]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                  {item.body}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Editorial FAQ Accordion */}
        <div className="mt-16 grid gap-8 border-t border-[var(--rs-cream-border)] pt-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--rs-saffron-ink)]">
              {t('faqEyebrow')}
            </p>
            <h2 className="font-serif-display mt-3 text-3xl font-semibold leading-[1.1] text-[var(--rs-ink)]">
              {t('faqHeading')}
            </h2>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-btn-${idx}`;

              return (
                <div
                  key={item.q}
                  className="rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)]"
                >
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-[var(--rs-ink)] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 text-[var(--rs-text-on-cream-muted)] transition-transform duration-[var(--rs-dur-fast)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      className="border-t border-[var(--rs-cream-border)] px-5 py-4 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]"
                    >
                      {item.a}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
