import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ReviewScreen({
  section,
  docStates,
  onEditDoc,
  onBackToUpload,
  onRunAgent,
}) {
  const { t, reduceMotion, optInSaveFields, setOptInSaveFields } = useApp();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby="review-heading"
    >
      <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-8">
        <h1
          id="review-heading"
          className="font-serif-display text-3xl font-semibold text-[var(--rs-ink)]"
        >
          {t('reviewTitle')}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
          {t('reviewSub')}
        </p>

        {/* Side-by-side Document Review Grid */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {section.documents.map((doc, idx) => {
            const st = docStates[doc.id] || { fields: {}, lowConfidenceFields: {} };
            const lowKeys = Object.keys(st.lowConfidenceFields || {});
            const hasLow = lowKeys.length > 0;
            const hasValues = Object.values(st.fields || {}).some(
              (v) => String(v || '').trim() !== ''
            );

            return (
              <article
                key={doc.id}
                className={`flex flex-col justify-between rounded-[var(--rs-radius-md)] border p-5 ${
                  hasLow
                    ? 'border-[var(--rs-amber)] bg-[var(--rs-amber-soft)]'
                    : hasValues
                    ? 'border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)]'
                    : 'border-[var(--rs-cream-border)] bg-[var(--rs-white)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                          {idx + 1}. {doc.required ? t('requiredLabel') : t('optionalLabel')}
                        </span>
                        {hasLow ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-amber)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rs-ink)]">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            <span>{t('pleaseCheckBadge')}</span>
                          </span>
                        ) : hasValues ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rs-success-ink)]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Ready</span>
                          </span>
                        ) : (
                          <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rs-text-on-cream-muted)]">
                            {st.skipped ? 'Skipped' : 'Not added'}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-lg font-bold text-[var(--rs-ink)]">{doc.title}</h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditDoc(idx)}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-3.5 py-1.5 text-xs font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream)] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t('reviewEditBtn')}</span>
                    </button>
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-[var(--rs-cream-border)] pt-3 text-sm">
                    {doc.fields.map((field) => {
                      const val = st.fields?.[field.key];
                      const isLow = Boolean(st.lowConfidenceFields?.[field.key]);
                      return (
                        <div
                          key={field.key}
                          className={`flex items-baseline justify-between gap-3 rounded-[var(--rs-radius-sm)] px-2.5 py-1.5 ${
                            isLow ? 'bg-[var(--rs-white)] ring-1 ring-[var(--rs-amber)]' : ''
                          }`}
                        >
                          <dt className="text-xs font-semibold text-[var(--rs-text-on-cream-muted)]">
                            {field.label}
                          </dt>
                          <dd
                            className={`text-right font-bold ${
                              val ? 'text-[var(--rs-ink)]' : 'text-[var(--rs-text-on-cream-muted)]/60'
                            }`}
                          >
                            {val || '—'}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              </article>
            );
          })}
        </div>

        {/* Privacy Notice + Opt-in Save */}
        <div className="mt-8 space-y-4 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-5">
          <div className="flex items-start gap-2.5 text-sm text-[var(--rs-text-on-cream-muted)]">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--rs-saffron-ink)]"
              aria-hidden="true"
            />
            <p>{t('privacyBannerBody')}</p>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm font-semibold text-[var(--rs-ink)]">
            <input
              type="checkbox"
              checked={optInSaveFields}
              onChange={(e) => setOptInSaveFields(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--rs-saffron)] cursor-pointer"
            />
            <span>{t('optInSaveLabel')}</span>
          </label>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBackToUpload}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-5 py-3 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('reviewBackToUpload')}</span>
          </button>

          <button
            type="button"
            onClick={onRunAgent}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-7 py-3.5 text-base font-bold text-[var(--rs-on-saffron)] transition-colors hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
          >
            <span>{t('reviewRunBtn')}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
