import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Briefcase, GraduationCap, Landmark, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SECTIONS } from '../data/mockSections';
import Stepper from '../components/Stepper';

const SECTION_ICONS = {
  pf: Briefcase,
  'odisha-scholarship': GraduationCap,
  'education-loan': Landmark,
};

function ChooserCard({ section, idx, onSelect }) {
  const { t, reduceMotion } = useApp();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const Icon = SECTION_ICONS[section.id] || FileText;
  const requiredCount = section.documents.filter((d) => d.required).length;

  const handlePointerMove = (e) => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.34, delay: reduceMotion ? 0 : idx * 0.06 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group rounded-[var(--rs-radius-lg)] p-[2px] transition-transform duration-[var(--rs-dur-base)]"
      style={{
        background:
          spot.active && !reduceMotion
            ? `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, var(--rs-saffron), var(--rs-cream-border) 65%)`
            : 'var(--rs-cream-border)',
      }}
    >
      <div className="flex h-full flex-col justify-between rounded-[calc(var(--rs-radius-lg)-2px)] bg-[var(--rs-white)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-md)] bg-[var(--rs-ink)] text-[var(--rs-white)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--rs-ink)]">
              {requiredCount} {t('requiredLabel')}
            </span>
          </div>

          <h2 className="font-serif-display mt-5 text-2xl font-semibold text-[var(--rs-ink)]">
            {t(section.plainLabelKey)}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
            {t(section.plainDescKey)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelect(section.slug)}
          className="mt-6 inline-flex min-h-[48px] w-full items-center justify-between rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-3 text-base font-bold text-[var(--rs-on-saffron)] transition-colors hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
        >
          <span>{t('chooserCta')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

export default function SectionChooserPage() {
  const { t } = useApp();
  const navigate = useNavigate();

  return (
    <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[80vh] py-8 focus:outline-none sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('backHome')}</span>
          </Link>
        </div>

        <Stepper currentStep={1} />

        <header className="mt-8 max-w-2xl">
          <h1 className="font-serif-display text-3xl font-semibold leading-[1.1] text-[var(--rs-ink)] sm:text-5xl">
            {t('chooserTitle')}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-[var(--rs-text-on-cream-muted)]">
            {t('chooserSub')}
          </p>
        </header>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SECTIONS.map((section, idx) => (
            <ChooserCard
              key={section.id}
              section={section}
              idx={idx}
              onSelect={(slug) => navigate(`/upload/${slug}`)}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
