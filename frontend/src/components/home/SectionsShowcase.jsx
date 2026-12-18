import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Briefcase, GraduationCap, Landmark, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SECTIONS } from '../../data/mockSections';

const SECTION_ICONS = {
  pf: Briefcase,
  'odisha-scholarship': GraduationCap,
  'education-loan': Landmark,
};

function SpotlightSectionCard({ section, idx, onOpen }) {
  const { t, reduceMotion } = useApp();
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const Icon = SECTION_ICONS[section.id] || FileText;
  const requiredDocs = section.documents.filter((d) => d.required);

  const handlePointerMove = (e) => {
    if (reduceMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : idx * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative rounded-[var(--rs-radius-lg)] p-[2px] transition-transform duration-[var(--rs-dur-base)]"
      style={{
        background:
          spot.active && !reduceMotion
            ? `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, var(--rs-saffron), var(--rs-cream-border) 65%)`
            : 'var(--rs-cream-border)',
      }}
    >
      <div className="flex h-full flex-col justify-between rounded-[calc(var(--rs-radius-lg)-2px)] bg-[var(--rs-white)] p-6 shadow-[var(--rs-shadow-card)] sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-md)] bg-[var(--rs-ink)] text-[var(--rs-white)]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--rs-ink)]">
              {section.badge}
            </span>
          </div>

          <h3 className="font-serif-display mt-5 text-2xl font-semibold text-[var(--rs-ink)]">
            {t(section.titleKey)}
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
            {t(section.subtitleKey)}
          </p>

          {/* Compact checklist preview chips */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {requiredDocs.slice(0, 4).map((doc) => (
              <span
                key={doc.id}
                className="rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--rs-ink)]"
              >
                {doc.title}
              </span>
            ))}
            {section.documents.length > 4 && (
              <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron-soft)] px-2.5 py-1 text-xs font-bold text-[var(--rs-saffron-ink)]">
                +{section.documents.length - 4} more
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(section.slug)}
          className="mt-7 inline-flex min-h-[48px] w-full items-center justify-between rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-5 py-3 text-sm font-bold text-[var(--rs-white)] transition-colors duration-[var(--rs-dur-fast)] hover:bg-[var(--rs-night-indigo)] cursor-pointer"
        >
          <span>{t('sectionOpenBtn')}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}

export default function SectionsShowcase() {
  const { t } = useApp();
  const navigate = useNavigate();

  return (
    <section
      id="sections"
      className="rs-cream-section border-b border-[var(--rs-cream-border)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--rs-saffron-ink)]">
              {t('sectionsEyebrow')}
            </p>
            <h2 className="font-serif-display mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-[var(--rs-ink)] sm:text-5xl">
              {t('sectionsHeading')}
            </h2>
          </div>
          <p className="max-w-sm text-base text-[var(--rs-text-on-cream-muted)]">
            {t('sectionsSub')}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SECTIONS.map((section, idx) => (
            <SpotlightSectionCard
              key={section.id}
              section={section}
              idx={idx}
              onOpen={(slug) => navigate(`/upload/${slug}`)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
