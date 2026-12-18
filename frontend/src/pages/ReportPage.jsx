import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ShieldCheck,
  FileText,
  Save,
  Copy,
  Check,
  X,
  RotateCcw,
  ChevronDown,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Stepper from '../components/Stepper';

export default function ReportPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t, reduceMotion, getReportById, saveReportLocally } = useApp();

  const report = location.state?.report || getReportById(id);

  const [filter, setFilter] = useState('all'); // 'all' | 'problem' | 'confirm' | 'ok'
  const [letterDecision, setLetterDecision] = useState('pending'); // 'pending' | 'approved' | 'rejected'
  const [saveDecision, setSaveDecision] = useState('pending'); // 'pending' | 'approved' | 'rejected'
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditEntries, setAuditEntries] = useState(() => report?.auditLog || []);

  const counts = useMemo(() => {
    const list = report?.checks || [];
    const ok = list.filter((c) => c.status === 'ok').length;
    const problem = list.filter((c) => c.status === 'problem').length;
    const confirm = list.filter((c) => c.status === 'confirm').length;
    return { total: list.length, ok, problem, confirm };
  }, [report?.checks]);

  if (!report) {
    return (
      <main className="rs-cream-section min-h-[75vh] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-8 text-center text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
            <h1 className="font-serif-display text-3xl font-semibold">Report not found</h1>
            <p className="mt-2 text-base text-[var(--rs-text-on-cream-muted)]">
              We could not find that check. Start a new document check from Home.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-sm font-bold text-[var(--rs-white)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('backHome')}</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const readinessPct =
    counts.total > 0 ? Math.round((counts.ok / counts.total) * 100) : 0;
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const targetOffset = ringCircumference * (1 - readinessPct / 100);

  const ringStrokeColor =
    counts.problem > 0
      ? 'var(--rs-danger)'
      : counts.confirm > 0
      ? 'var(--rs-amber)'
      : 'var(--rs-success)';

  const filteredChecks = (report.checks || []).filter((c) =>
    filter === 'all' ? true : c.status === filter
  );

  const appendAudit = (action, risk, status) => {
    setAuditEntries((prev) => [
      ...prev,
      {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action,
        risk,
        status,
      },
    ]);
  };

  const handleApproveLetter = () => {
    setLetterDecision('approved');
    appendAudit('User approved draft_letter (generated letter)', 'medium', 'approved');
  };

  const handleRejectLetter = () => {
    setLetterDecision('rejected');
    appendAudit('User rejected draft_letter', 'medium', 'rejected');
  };

  const handleApproveSave = () => {
    const nextAudit = [
      ...auditEntries,
      {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: 'User approved save_report (masked fields saved to history)',
        risk: 'medium',
        status: 'approved',
      },
    ];
    setAuditEntries(nextAudit);
    setSaveDecision('approved');
    saveReportLocally({
      ...report,
      auditLog: nextAudit,
    });
  };

  const handleRejectSave = () => {
    setSaveDecision('rejected');
    appendAudit('User rejected save_report (nothing saved)', 'medium', 'rejected');
  };

  const handleCopyLetter = async () => {
    if (!report.draftLetterBody) return;
    try {
      await navigator.clipboard.writeText(report.draftLetterBody);
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  return (
    <main className="rs-cream-section min-h-[82vh] py-6 sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('backHome')}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {report.isSample && (
              <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron-soft)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--rs-saffron-ink)]">
                {t('heroExampleLabel')}
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate(`/upload/${report.sectionId}`)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('reportRerunBtn')}</span>
            </button>
          </div>
        </div>

        <Stepper
          currentStep={4}
          onStepClick={(stepId) => {
            if (stepId === 1) navigate('/choose');
            if (stepId === 2) navigate(`/upload/${report.sectionId}`);
          }}
        />

        {/* Summary Header with Animated Readiness Ring */}
        <section className="mt-7 rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h1 className="font-serif-display text-3xl font-semibold text-[var(--rs-ink)] sm:text-4xl">
                {t(report.sectionTitleKey)}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                {counts.problem > 0
                  ? `${counts.problem} problem(s) found. Fix these before submitting so your form is not delayed.`
                  : counts.confirm > 0
                  ? 'No hard mismatches found, but confirm the highlighted items before submitting.'
                  : 'All checked fields look consistent and ready.'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-3 py-1.5 text-[var(--rs-success-ink)]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{counts.ok} {t('reportFilterOk')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-danger-soft)] px-3 py-1.5 text-[var(--rs-danger-ink)]">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{counts.problem} {t('reportFilterProblem')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-amber-soft)] px-3 py-1.5 text-[var(--rs-amber-ink)]">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{counts.confirm} {t('reportFilterConfirm')}</span>
                </span>
              </div>
            </div>

            {/* Animated Readiness Ring */}
            <div className="flex shrink-0 flex-col items-center rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] px-6 py-4">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--rs-cream-border-strong)"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke={ringStrokeColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={
                      reduceMotion
                        ? { strokeDashoffset: targetOffset }
                        : { strokeDashoffset: ringCircumference }
                    }
                    animate={{ strokeDashoffset: targetOffset }}
                    transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif-display text-2xl font-semibold text-[var(--rs-ink)]">
                    {readinessPct}%
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                    {t('reportReadinessLabel')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter report items"
            className="mt-7 flex flex-wrap gap-2 border-t border-[var(--rs-cream-border)] pt-5"
          >
            {[
              { id: 'all', label: `${t('reportFilterAll')} (${counts.total})` },
              { id: 'problem', label: `${t('reportFilterProblem')} (${counts.problem})` },
              { id: 'confirm', label: `${t('reportFilterConfirm')} (${counts.confirm})` },
              { id: 'ok', label: `${t('reportFilterOk')} (${counts.ok})` },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[44px] rounded-[var(--rs-radius-pill)] px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--rs-ink)] text-[var(--rs-white)]'
                      : 'border border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)] text-[var(--rs-ink)] hover:bg-[var(--rs-cream)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Check Cards: Red Problem, Amber Needs Confirmation, Green OK */}
          <div className="mt-5 space-y-3">
            {filteredChecks.map((item, idx) => {
              const isOk = item.status === 'ok';
              const isProblem = item.status === 'problem';
              return (
                <motion.article
                  key={item.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                    delay: reduceMotion ? 0 : idx * 0.05,
                  }}
                  className={`rounded-[var(--rs-radius-md)] border p-5 ${
                    isOk
                      ? 'border-[var(--rs-success)] bg-[var(--rs-success-soft)]'
                      : isProblem
                      ? 'border-[var(--rs-danger)] bg-[var(--rs-danger-soft)]'
                      : 'border-[var(--rs-amber)] bg-[var(--rs-amber-soft)]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {isOk ? (
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[var(--rs-success-ink)]"
                        aria-hidden="true"
                      />
                    ) : isProblem ? (
                      <AlertCircle
                        className="mt-0.5 h-6 w-6 shrink-0 text-[var(--rs-danger-ink)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="mt-0.5 h-6 w-6 shrink-0 text-[var(--rs-amber-ink)]"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-[var(--rs-radius-pill)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                            isOk
                              ? 'bg-[var(--rs-success)] text-[var(--rs-white)]'
                              : isProblem
                              ? 'bg-[var(--rs-danger)] text-[var(--rs-white)]'
                              : 'bg-[var(--rs-amber)] text-[var(--rs-ink)]'
                          }`}
                        >
                          {isOk ? 'OK' : isProblem ? 'Problem' : 'Needs confirmation'}
                        </span>
                      </div>

                      <h2 className="mt-2 text-lg font-bold text-[var(--rs-ink)]">{item.title}</h2>
                      <p className="mt-1 text-base leading-relaxed text-[var(--rs-text-on-cream-muted)]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Ordered Fix Plan */}
          <div className="mt-8 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-6">
            <h2 className="font-serif-display text-2xl font-semibold text-[var(--rs-ink)]">
              {t('reportFixPlanHeading')}
            </h2>
            <ol className="mt-4 space-y-3">
              {report.fixPlan.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-[var(--rs-radius-sm)] bg-[var(--rs-white)] p-3.5 text-base font-medium text-[var(--rs-ink)]"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] text-xs font-bold text-[var(--rs-white)]">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Medium-Risk Approval Cards (Nothing runs until Approve is tapped) */}
        <section
          aria-labelledby="approvals-heading"
          className="mt-6 rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-6 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-amber-ink)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Human-in-the-loop safety</span>
          </div>
          <h2
            id="approvals-heading"
            className="font-serif-display mt-2 text-2xl font-semibold text-[var(--rs-ink)]"
          >
            {t('reportApprovalsHeading')}
          </h2>
          <p className="mt-1 text-base text-[var(--rs-text-on-cream-muted)]">
            {t('reportApprovalsSub')}
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* Approval Card 1: draft_letter */}
            <article className="flex flex-col justify-between rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--rs-amber-ink)]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Medium risk • draft_letter</span>
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--rs-ink)]">
                  {report.draftLetterTitle || 'Draft a correction request letter'}
                </h3>
                <p className="mt-1 text-sm text-[var(--rs-text-on-cream-muted)]">
                  Creates a polite letter you can copy and send to HR, your college, or your bank.
                </p>
              </div>

              {letterDecision === 'pending' ? (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleApproveLetter}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success)] px-4 py-2 text-sm font-bold text-[var(--rs-white)] hover:opacity-95 cursor-pointer"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t('reportApproveBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectLetter}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-danger)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-danger-ink)] hover:bg-[var(--rs-danger-soft)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{t('reportRejectBtn')}</span>
                  </button>
                </div>
              ) : letterDecision === 'approved' ? (
                <div className="mt-4 space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-3 py-1 text-xs font-bold text-[var(--rs-success-ink)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('reportApprovedLabel')}</span>
                  </span>
                  <pre className="whitespace-pre-wrap rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-3.5 font-sans text-sm leading-relaxed text-[var(--rs-ink)]">
                    {report.draftLetterBody}
                  </pre>
                  <button
                    type="button"
                    onClick={handleCopyLetter}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-4 py-2 text-xs font-bold text-[var(--rs-white)] cursor-pointer"
                  >
                    {copiedLetter ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedLetter ? t('reportCopiedBtn') : t('reportCopyLetterBtn')}</span>
                  </button>
                </div>
              ) : (
                <div className="mt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-3 py-1 text-xs font-bold text-[var(--rs-text-on-cream-muted)]">
                    {t('reportRejectedLabel')}
                  </span>
                </div>
              )}
            </article>

            {/* Approval Card 2: save_report */}
            <article className="flex flex-col justify-between rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--rs-amber-ink)]">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Medium risk • save_report</span>
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--rs-ink)]">
                  Save this report to History
                </h3>
                <p className="mt-1 text-sm text-[var(--rs-text-on-cream-muted)]">
                  Saves your summary and masked fields (never raw photos or full Aadhaar) so you can revisit it later.
                </p>
              </div>

              {saveDecision === 'pending' ? (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleApproveSave}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success)] px-4 py-2 text-sm font-bold text-[var(--rs-white)] hover:opacity-95 cursor-pointer"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t('reportApproveBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectSave}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-danger)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-danger-ink)] hover:bg-[var(--rs-danger-soft)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{t('reportRejectBtn')}</span>
                  </button>
                </div>
              ) : saveDecision === 'approved' ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-success-soft)] px-3 py-1 text-xs font-bold text-[var(--rs-success-ink)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('reportApprovedLabel')}</span>
                  </span>
                  <Link
                    to="/history"
                    className="inline-flex min-h-[40px] items-center gap-1 text-sm font-bold text-[var(--rs-saffron-ink)] underline underline-offset-4"
                  >
                    <span>{t('navHistory')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-3 py-1 text-xs font-bold text-[var(--rs-text-on-cream-muted)]">
                    {t('reportRejectedLabel')}
                  </span>
                </div>
              )}
            </article>
          </div>
        </section>

        {/* Audit Log Accordion */}
        <section className="mt-6 rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
          <button
            type="button"
            aria-expanded={auditOpen}
            aria-controls="audit-log-panel"
            onClick={() => setAuditOpen((o) => !o)}
            className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left font-bold text-[var(--rs-ink)] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-[var(--rs-saffron-ink)]" aria-hidden="true" />
              <span>
                {t('reportAuditHeading')} ({auditEntries.length})
              </span>
            </span>
            <ChevronDown
              className={`h-5 w-5 transition-transform ${auditOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {auditOpen && (
            <div
              id="audit-log-panel"
              className="border-t border-[var(--rs-cream-border)] px-6 py-4"
            >
              <ul className="space-y-2 text-sm">
                {auditEntries.map((entry, idx) => (
                  <li
                    key={`${entry.time}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--rs-radius-sm)] bg-[var(--rs-cream-soft)] px-3.5 py-2.5"
                  >
                    <span>
                      <span className="font-bold text-[var(--rs-ink)]">{entry.time}: </span>
                      <span className="text-[var(--rs-text-on-cream-muted)]">{entry.action}</span>
                    </span>
                    <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-white)] px-2.5 py-0.5 text-xs font-bold uppercase text-[var(--rs-ink)]">
                      {entry.risk} • {entry.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Mandatory Disclaimer */}
        <div className="mt-6 flex items-start gap-2.5 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-4 text-sm text-[var(--rs-text-on-cream-muted)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rs-amber-ink)]"
            aria-hidden="true"
          />
          <p>{t('disclaimerText')}</p>
        </div>
      </div>
    </main>
  );
}
