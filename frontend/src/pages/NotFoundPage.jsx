import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function NotFoundPage() {
  const { t } = useApp();

  return (
    <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[75vh] py-12 focus:outline-none">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-8 text-center text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron-soft)] text-[var(--rs-saffron-ink)]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="font-serif-display mt-4 text-3xl font-semibold text-[var(--rs-ink)]">
            Page not found
          </h1>
          <p className="mt-2 text-base text-[var(--rs-text-on-cream-muted)]">
            That page does not exist. Go back to Home to check your documents.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('backHome')}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
