import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  OctagonX,
  Play,
  AlertCircle,
  AlertTriangle,
  Bot,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSectionById } from '../data/mockSections';
import { buildAgentScenario } from '../utils/mockAgentRun';
import { normalizeReportData } from '../utils/reportNormalizer';
import { hasBackendApi, stopAgentRun, streamAgentRun } from '../api/client';
import Stepper from '../components/Stepper';

export default function AgentRunPage() {
  const { section: sectionParam } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language, reduceMotion, cacheTransientReport } = useApp();

  const section = getSectionById(sectionParam) || getSectionById('pf');
  const docStates = location.state?.docStates;
  const optInSaveFields = Boolean(location.state?.optInSaveFields);

  const fallbackScenario = useMemo(
    () => buildAgentScenario(section.id, docStates, language),
    [section.id, docStates, language]
  );

  // Live SSE state (switches to fallback seamlessly if backend is not reachable)
  const [runMode, setRunMode] = useState(() => (hasBackendApi() ? 'live' : 'fallback'));
  const [livePlan, setLivePlan] = useState(null);
  const [liveSteps, setLiveSteps] = useState([]);
  const [liveReport, setLiveReport] = useState(null);
  const [liveAuditLog, setLiveAuditLog] = useState([]);
  const [liveFinished, setLiveFinished] = useState(false);

  // Fallback sequential trace state
  const [stepStatuses, setStepStatuses] = useState(['running']);
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [isStopped, setIsStopped] = useState(false);
  const [resumeTick, setResumeTick] = useState(0);

  const timerRef = useRef(null);
  const abortRef = useRef(null);
  const runIdRef = useRef(null);

  const totalFallbackSteps = fallbackScenario.traceSteps.length;
  const isFallbackFinished =
    !isStopped &&
    stepStatuses.length === totalFallbackSteps &&
    (stepStatuses[totalFallbackSteps - 1] === 'done' ||
      stepStatuses[totalFallbackSteps - 1] === 'failed');

  const isFinished = runMode === 'live' ? !isStopped && liveFinished : isFallbackFinished;

  // Live SSE execution effect
  useEffect(() => {
    if (runMode !== 'live') return undefined;

    const controller = new AbortController();
    abortRef.current = controller;
    runIdRef.current = null;
    setIsStopped(false);
    setLiveFinished(false);
    setLiveSteps([]);
    setLiveReport(null);
    setLivePlan(null);
    setSelectedStepIdx(0);

    streamAgentRun({
      section: section.id,
      language,
      optInSave: optInSaveFields,
      documents: docStates || {},
      signal: controller.signal,
      onEvent: ({ event, data }) => {
        if (event === 'run_started') {
          runIdRef.current = data.runId;
        } else if (event === 'plan') {
          setLivePlan(data);
        } else if (event === 'trace_step') {
          setLiveSteps((prev) => {
            const existingIdx = prev.findIndex(
              (s) => s.tool === data.tool && s.stepIndex === data.stepIndex
            );
            const matchingFallback =
              fallbackScenario.traceSteps.find((fs) => fs.tool === data.tool) ||
              fallbackScenario.traceSteps[0];

            const nextStep = {
              id: `${data.tool}-${data.stepIndex}`,
              tool: data.tool,
              status: data.status,
              title: matchingFallback?.title || data.tool,
              inputSummary: data.inputSummary || matchingFallback?.inputSummary || '',
              observation: data.observation || '',
              docTitle: matchingFallback?.docTitle || section.titleKey,
              previewUrl: matchingFallback?.previewUrl || '',
              docFields: matchingFallback?.docFields || [
                { key: 'tool', label: data.tool, value: data.observation || data.inputSummary || 'Checking...' },
              ],
              highlightFieldKey: matchingFallback?.highlightFieldKey || 'tool',
              highlightStatus:
                data.status === 'failed'
                  ? 'problem'
                  : data.status === 'done'
                  ? matchingFallback?.highlightStatus || 'ok'
                  : 'scanning',
            };

            if (existingIdx !== -1) {
              const copy = [...prev];
              copy[existingIdx] = {
                ...copy[existingIdx],
                ...nextStep,
                inputSummary: nextStep.inputSummary || copy[existingIdx].inputSummary,
              };
              setSelectedStepIdx(existingIdx);
              return copy;
            }
            setSelectedStepIdx(prev.length);
            return [...prev, nextStep];
          });
        } else if (event === 'report') {
          setLiveAuditLog(data.auditLog || []);
          const normalized = normalizeReportData({
            ...(data.report || {}),
            auditLog: data.auditLog || [],
          });
          setLiveReport(normalized);
        } else if (event === 'done') {
          if (data.status === 'stopped') {
            setIsStopped(true);
          } else {
            setLiveFinished(true);
          }
        }
      },
    }).catch((err) => {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      // Switch cleanly to offline fallback trace when backend isn't reachable
      setRunMode('fallback');
      setStepStatuses(['running']);
      setSelectedStepIdx(0);
    });

    return () => {
      controller.abort();
    };
  }, [runMode, section.id, language, optInSaveFields, docStates, resumeTick, fallbackScenario]);

  // Fallback sequential step runner (when offline / after fallback switch)
  useEffect(() => {
    if (runMode !== 'fallback' || isStopped || isFallbackFinished) return undefined;

    const currentIdx = stepStatuses.length - 1;
    const currentStatus = stepStatuses[currentIdx];
    const currentDef = fallbackScenario.traceSteps[currentIdx];
    if (!currentDef) return undefined;

    const stepDelay = reduceMotion ? 350 : 1150;
    const pendingDelay = reduceMotion ? 120 : 250;

    if (currentStatus === 'pending') {
      timerRef.current = setTimeout(() => {
        setStepStatuses((prev) => prev.map((s, i) => (i === currentIdx ? 'running' : s)));
      }, pendingDelay);
    } else if (currentStatus === 'running') {
      timerRef.current = setTimeout(() => {
        const nextResolved = currentDef.finalStatus || 'done';
        setStepStatuses((prev) => {
          const updated = prev.map((s, i) => (i === currentIdx ? nextResolved : s));
          if (currentIdx + 1 < totalFallbackSteps) {
            updated.push('pending');
          }
          return updated;
        });
        if (currentIdx + 1 < totalFallbackSteps) {
          setSelectedStepIdx(currentIdx + 1);
        }
      }, stepDelay);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    runMode,
    stepStatuses,
    isStopped,
    isFallbackFinished,
    fallbackScenario.traceSteps,
    totalFallbackSteps,
    reduceMotion,
  ]);

  const handleStop = () => {
    setIsStopped(true);
    if (runMode === 'live') {
      abortRef.current?.abort();
      if (runIdRef.current) {
        stopAgentRun(runIdRef.current).catch(() => {});
      }
      setLiveSteps((prev) =>
        prev.map((s, idx) => (idx === prev.length - 1 ? { ...s, status: 'stopped' } : s))
      );
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    setStepStatuses((prev) =>
      prev.map((s, idx) => (idx === prev.length - 1 ? 'stopped' : s))
    );
  };

  const handleResume = () => {
    setIsStopped(false);
    if (runMode === 'live') {
      setResumeTick((n) => n + 1);
      return;
    }
    setStepStatuses((prev) =>
      prev.map((s, idx) => (idx === prev.length - 1 && s === 'stopped' ? 'running' : s))
    );
    setResumeTick((n) => n + 1);
  };

  const handleOpenReport = () => {
    if (runMode === 'live' && liveReport) {
      const finalReport = {
        ...liveReport,
        auditLog: liveAuditLog,
      };
      cacheTransientReport?.(finalReport);
      navigate(`/report/${finalReport.id}`, { state: { report: finalReport } });
      return;
    }

    const finalReport = {
      ...fallbackScenario.report,
      auditLog: [
        ...fallbackScenario.report.auditLog,
        {
          time: 'Done',
          action: 'Automated check finished; opened report',
          risk: 'low',
          status: 'done',
        },
      ],
    };
    cacheTransientReport?.(finalReport);
    navigate(`/report/${finalReport.id}`, { state: { report: finalReport } });
  };

  const activeGoal = (runMode === 'live' && livePlan?.goal) || fallbackScenario.goal;
  const activePlanSteps = (runMode === 'live' && livePlan?.steps) || fallbackScenario.plan;

  const displayedSteps =
    runMode === 'live'
      ? liveSteps
      : fallbackScenario.traceSteps.slice(0, stepStatuses.length).map((step, idx) => ({
          ...step,
          status: stepStatuses[idx] || 'pending',
        }));

  const previewStep =
    displayedSteps[selectedStepIdx] ||
    displayedSteps[displayedSteps.length - 1] ||
    fallbackScenario.traceSteps[0];

  const previewStatus = previewStep?.status || 'pending';
  const effectiveHighlight =
    previewStatus === 'running' || previewStatus === 'pending'
      ? 'scanning'
      : previewStatus === 'stopped'
      ? 'stopped'
      : previewStep.highlightStatus;

  const getStatusLabel = (status) => {
    if (status === 'done') return t('statusDone');
    if (status === 'running') return t('statusRunning');
    if (status === 'failed') return t('statusFailed');
    if (status === 'stopped') return t('statusStopped');
    return t('statusPending');
  };

  return (
    <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[82vh] py-6 focus:outline-none sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/upload/${section.slug}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('agentBackDocsBtn')}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] px-3.5 py-1.5 text-xs font-bold text-[var(--rs-text-on-cream-muted)]">
              {t('agentMaxStepsNote')}
            </span>

            {!isFinished && !isStopped && (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-danger-btn)] px-5 py-2 text-sm font-bold text-[var(--rs-white)] shadow-[var(--rs-shadow-card)] hover:opacity-95 cursor-pointer"
              >
                <OctagonX className="h-4 w-4" aria-hidden="true" />
                <span>{t('agentStopBtn')}</span>
              </button>
            )}
          </div>
        </div>

        <Stepper currentStep={3} />

        {isStopped && (
          <div
            role="status"
            className="mt-5 flex flex-col gap-3 rounded-[var(--rs-radius-md)] border border-[var(--rs-danger)] bg-[var(--rs-danger-soft)] p-4 text-sm font-semibold text-[var(--rs-danger-ink)] sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{t('agentStoppedBanner')}</span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleResume}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-2 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t('agentResumeBtn')}</span>
              </button>
              <Link
                to={`/upload/${section.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t('agentBackDocsBtn')}</span>
              </Link>
            </div>
          </div>
        )}

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-7">
            <section className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-saffron-ink)]">
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>{t('agentGoalLabel')}</span>
              </div>
              <h1 className="font-serif-display mt-2 text-2xl font-semibold text-[var(--rs-ink)]">
                {activeGoal}
              </h1>

              <div className="mt-5 border-t border-[var(--rs-cream-border)] pt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                  {t('agentPlanHeading')}
                </h2>
                <ol className="mt-2.5 space-y-2 text-sm text-[var(--rs-ink)]">
                  {activePlanSteps.map((item, idx) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] text-xs font-bold text-[var(--rs-ink)]">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Live Sequential Trace Timeline */}
            <section
              aria-labelledby="trace-heading"
              className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="trace-heading"
                  className="font-serif-display text-xl font-semibold text-[var(--rs-ink)]"
                >
                  {t('agentTraceHeading')}
                </h2>
                <span className="text-xs font-bold text-[var(--rs-text-on-cream-muted)]">
                  {displayedSteps.length} / {runMode === 'live' ? Math.max(displayedSteps.length, 4) : totalFallbackSteps}
                </span>
              </div>

              {displayedSteps.length === 0 && !isStopped && (
                <div className="mt-4 flex items-center gap-3 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] p-4 text-sm font-semibold text-[var(--rs-ink)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--rs-saffron-ink)]" aria-hidden="true" />
                  <span>{t('agentCheckingFallback')}</span>
                </div>
              )}

              <ol className="mt-4 space-y-3" aria-live="polite">
                <AnimatePresence initial={false}>
                  {displayedSteps.map((step, idx) => {
                    const status = step.status || 'pending';
                    const isSelected = idx === selectedStepIdx;

                    return (
                      <motion.li
                        key={step.id}
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedStepIdx(idx)}
                          className={`w-full rounded-[var(--rs-radius-md)] border p-4 text-left transition-colors cursor-pointer ${
                            status === 'failed'
                              ? 'border-[var(--rs-danger)] bg-[var(--rs-danger-soft)]'
                              : isSelected
                              ? 'border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)]'
                              : status === 'done'
                              ? 'border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)]'
                              : 'border-[var(--rs-cream-border)] bg-[var(--rs-white)]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 shrink-0">
                              {status === 'done' ? (
                                <CheckCircle2
                                  className="h-5 w-5 text-[var(--rs-success-ink)]"
                                  aria-hidden="true"
                                />
                              ) : status === 'failed' ? (
                                <AlertCircle
                                  className="h-5 w-5 text-[var(--rs-danger-ink)]"
                                  aria-hidden="true"
                                />
                              ) : status === 'stopped' ? (
                                <OctagonX
                                  className="h-5 w-5 text-[var(--rs-danger-ink)]"
                                  aria-hidden="true"
                                />
                              ) : status === 'running' ? (
                                <motion.span
                                  animate={
                                    reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }
                                  }
                                  transition={{ duration: 0.9, repeat: Infinity }}
                                  className="inline-flex"
                                >
                                  <Loader2
                                    className="h-5 w-5 animate-spin text-[var(--rs-saffron-ink)]"
                                    aria-hidden="true"
                                  />
                                </motion.span>
                              ) : (
                                <Clock
                                  className="h-5 w-5 text-[var(--rs-text-on-cream-muted)]"
                                  aria-hidden="true"
                                />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rs-white)]">
                                  {step.tool}
                                </span>
                                <span
                                  className={`rounded-[var(--rs-radius-pill)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                    status === 'done'
                                      ? 'bg-[var(--rs-success-soft)] text-[var(--rs-success-ink)]'
                                      : status === 'failed' || status === 'stopped'
                                      ? 'bg-[var(--rs-white)] text-[var(--rs-danger-ink)]'
                                      : status === 'running'
                                      ? 'bg-[var(--rs-saffron)] text-[var(--rs-on-saffron)]'
                                      : 'bg-[var(--rs-cream)] text-[var(--rs-text-on-cream-muted)]'
                                  }`}
                                >
                                  {getStatusLabel(status)}
                                </span>
                              </div>

                              <h3 className="mt-1.5 text-base font-bold text-[var(--rs-ink)]">
                                {step.title}
                              </h3>
                              {step.inputSummary && (
                                <p className="mt-0.5 text-xs font-medium text-[var(--rs-text-on-cream-muted)]">
                                  {t('agentInputLabel')}: {step.inputSummary}
                                </p>
                              )}

                              {(status === 'done' || status === 'failed') && step.observation && (
                                <p
                                  className={`mt-2 rounded-[var(--rs-radius-sm)] px-3 py-2 text-sm font-medium ${
                                    status === 'failed'
                                      ? 'bg-[var(--rs-white)] text-[var(--rs-danger-ink)]'
                                      : 'bg-[var(--rs-white)] text-[var(--rs-ink)]'
                                  }`}
                                >
                                  {t('agentObservedLabel')}: {step.observation}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ol>

              {isFinished && (
                <div className="mt-6 flex justify-end border-t border-[var(--rs-cream-border)] pt-5">
                  <button
                    type="button"
                    onClick={handleOpenReport}
                    className="inline-flex min-h-[50px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-7 py-3 text-base font-bold text-[var(--rs-on-saffron)] transition-colors hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
                  >
                    <span>{t('agentViewReportBtn')}</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Document Preview with Checked Field Highlighted */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-ink)] p-6 text-[var(--rs-white)] shadow-[var(--rs-shadow-glass)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--rs-saffron)]">
                  {t('agentPreviewHeading')}
                </span>
                <FileText className="h-4 w-4 text-[var(--rs-text-on-dark-muted)]" aria-hidden="true" />
              </div>

              <h2 className="font-serif-display mt-2 text-2xl font-semibold text-[var(--rs-white)]">
                {previewStep.docTitle}
              </h2>

              {previewStep.previewUrl && (
                <div className="mt-4 overflow-hidden rounded-[var(--rs-radius-sm)] border border-[var(--rs-glass-border)] bg-[var(--rs-ink-soft)]">
                  <img
                    src={previewStep.previewUrl}
                    alt={previewStep.docTitle}
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}

              <motion.div
                key={`${previewStep.id}-${effectiveHighlight}`}
                initial={reduceMotion ? false : { opacity: 0.8, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
                className="mt-4 space-y-2.5 rounded-[var(--rs-radius-md)] bg-[var(--rs-white)] p-4 text-[var(--rs-ink)]"
              >
                {(previewStep.docFields || []).map((field) => {
                  const isCheckedField = field.key === previewStep.highlightFieldKey;
                  return (
                    <div
                      key={field.key}
                      className={`rounded-[var(--rs-radius-sm)] border-2 px-3.5 py-2.5 transition-colors ${
                        !isCheckedField
                          ? 'border-transparent bg-[var(--rs-cream-soft)]'
                          : effectiveHighlight === 'ok'
                          ? 'border-[var(--rs-success)] bg-[var(--rs-success-soft)]'
                          : effectiveHighlight === 'problem' || effectiveHighlight === 'stopped'
                          ? 'border-[var(--rs-danger)] bg-[var(--rs-danger-soft)]'
                          : effectiveHighlight === 'confirm'
                          ? 'border-[var(--rs-amber)] bg-[var(--rs-amber-soft)]'
                          : 'border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-on-cream-muted)]">
                          {field.label}
                        </span>

                        {isCheckedField && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] px-2 py-0.5 text-[11px] font-bold ${
                              effectiveHighlight === 'ok'
                                ? 'bg-[var(--rs-success-btn)] text-[var(--rs-white)]'
                                : effectiveHighlight === 'problem' || effectiveHighlight === 'stopped'
                                ? 'bg-[var(--rs-danger-btn)] text-[var(--rs-white)]'
                                : effectiveHighlight === 'confirm'
                                ? 'bg-[var(--rs-amber)] text-[var(--rs-ink)]'
                                : 'bg-[var(--rs-saffron)] text-[var(--rs-on-saffron)]'
                            }`}
                          >
                            {effectiveHighlight === 'ok' ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : effectiveHighlight === 'problem' || effectiveHighlight === 'stopped' ? (
                              <AlertCircle className="h-3 w-3" aria-hidden="true" />
                            ) : effectiveHighlight === 'confirm' ? (
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            )}
                            <span>
                              {effectiveHighlight === 'ok'
                                ? t('reportFilterOk')
                                : effectiveHighlight === 'problem'
                                ? 'Issue'
                                : effectiveHighlight === 'stopped'
                                ? t('agentStoppedLabel')
                                : effectiveHighlight === 'confirm'
                                ? t('reportFilterConfirm')
                                : t('agentPreviewFieldLabel')}
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base font-bold text-[var(--rs-ink)]">{field.value}</p>
                    </div>
                  );
                })}
              </motion.div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--rs-text-on-dark-muted)]">
                {previewStatus === 'done' || previewStatus === 'failed'
                  ? previewStep.observation
                  : previewStatus === 'stopped'
                  ? t('agentStoppedBanner')
                  : t('agentCheckingFallback')}
              </p>

              <div className="mt-5 border-t border-[var(--rs-glass-border)] pt-4">
                {!isFinished && !isStopped ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-danger-btn)] px-5 py-2.5 text-sm font-bold text-[var(--rs-white)] hover:opacity-95 cursor-pointer"
                  >
                    <OctagonX className="h-4 w-4" aria-hidden="true" />
                    <span>{t('agentStopBtn')}</span>
                  </button>
                ) : isStopped ? (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleResume}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-2.5 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
                    >
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>{t('agentResumeBtn')}</span>
                    </button>
                    <Link
                      to={`/upload/${section.slug}`}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-glass-border-strong)] bg-[var(--rs-dark-pill)] px-5 py-2.5 text-sm font-bold text-[var(--rs-white)] hover:bg-[var(--rs-dark-pill-hover)]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>{t('agentBackDocsBtn')}</span>
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenReport}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-5 py-3 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
                  >
                    <span>{t('agentViewReportBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
