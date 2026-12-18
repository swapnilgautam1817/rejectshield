import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  History,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchUserHistory, hasBackendApi } from '../api/client';
import { normalizeReportData } from '../utils/reportNormalizer';

export default function HistoryPage() {
  const { t, savedReports, account } = useApp();
  const navigate = useNavigate();
  const [remoteReports, setRemoteReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!hasBackendApi() || account.mode !== 'member') {
      setRemoteReports([]);
      setLoadError('');
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    fetchUserHistory()
      .then((list) => {
        if (!cancelled) {
          setRemoteReports(list.map((r) => normalizeReportData(r)).filter(Boolean));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not load saved history from the server. Showing any local checks below.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [account.mode]);

  // Merge remote + local reports uniquely by id
  const allReports = [...remoteReports];
  for (const localRep of savedReports) {
    const norm = normalizeReportData(localRep);
    if (norm && !allReports.some((r) => r.id === norm.id)) {
      allReports.push(norm);
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[78vh] py-10 focus:outline-none sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] text-[var(--rs-ink)]">
                <History className="h-5 w-5" aria-hidden="true" />
              </span>
              <h1 className="font-serif-display text-3xl font-semibold text-[var(--rs-ink)]">
                {t('navHistory')}
              </h1>
            </div>

            {loading && (
              <Loader2 className="h-5 w-5 animate-spin text-[var(--rs-saffron-ink)]" aria-hidden="true" />
            )}
          </div>

          {loadError && (
            <div
              role="alert"
              className="mt-4 rounded-[var(--rs-radius-sm)] border border-[var(--rs-amber)] bg-[var(--rs-amber-soft)] px-4 py-3 text-sm font-semibold text-[var(--rs-amber-ink)]"
            >
              {loadError}
            </div>
          )}

          {allReports.length === 0 && !loading ? (
            <div className="mt-8 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-8 text-center">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--rs-ink)]">
                {t('historyEmptyTitle')}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-base text-[var(--rs-text-on-cream-muted)]">
                {t('historyEmptyDesc')}
              </p>
              <Link
                to="/choose"
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-base font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)]"
              >
                <span>{t('heroPrimaryBtn')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {allReports.map((rep) => {
                const problemCount = (rep.checks || []).filter((c) => c.status === 'problem').length;
                const confirmCount = (rep.checks || []).filter((c) => c.status === 'confirm').length;

                return (
                  <article
                    key={rep.id}
                    className="flex flex-col gap-4 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-[var(--rs-ink)]">
                          {t(rep.sectionTitleKey)}
                        </h2>
                        {problemCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-danger-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--rs-danger-ink)]">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{problemCount} problem(s)</span>
                          </span>
                        ) : confirmCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-amber-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--rs-amber-ink)]">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{confirmCount} to confirm</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--rs-success-ink)]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ready</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-[var(--rs-text-on-cream-muted)]">
                        {new Date(rep.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/upload/${rep.sectionId}`)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream)] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>{t('historyRerunBtn')}</span>
                      </button>

                      <Link
                        to={`/report/${rep.id}`}
                        state={{ report: rep }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-4 py-2 text-sm font-bold text-[var(--rs-white)] hover:bg-[var(--rs-night-indigo)]"
                      >
                        <span>{t('historyViewBtn')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
