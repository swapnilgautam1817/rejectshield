import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  AlertTriangle,
  SkipForward,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSectionById } from '../data/mockSections';
import { maskAadhaarToLast4, mockExtract } from '../utils/mockExtract';
import { extractDocumentViaApi, hasBackendApi } from '../api/client';
import Stepper from '../components/Stepper';
import ScanDropZone from '../components/upload/ScanDropZone';
import ReviewScreen from '../components/upload/ReviewScreen';
import CameraCaptureModal from '../components/CameraCaptureModal';

export default function UploadPage() {
  const { section: sectionParam } = useParams();
  const navigate = useNavigate();
  const { t, reduceMotion, optInSaveFields } = useApp();

  const section = getSectionById(sectionParam);
  const [stepMode, setStepMode] = useState('upload'); // 'upload' | 'review'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  // Per-doc state: { fileName, previewUrl, fields, lowConfidenceFields, manualOpen, skipped }
  const [docStates, setDocStates] = useState({});

  if (!section) {
    return (
      <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[75vh] py-12 focus:outline-none">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-8 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
            <h1 className="font-serif-display text-3xl font-semibold">Check type not found</h1>
            <p className="mt-2 text-base text-[var(--rs-text-on-cream-muted)]">
              Please pick PF Claim, Odisha Scholarship, or Education Loan.
            </p>
            <Link
              to="/choose"
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-sm font-bold text-[var(--rs-on-saffron)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('stepChoose')}</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const totalDocs = section.documents.length;
  const activeDoc = section.documents[currentIndex] || section.documents[0];
  const activeState = docStates[activeDoc.id] || {
    fileName: '',
    previewUrl: '',
    fields: {},
    lowConfidenceFields: {},
    manualOpen: false,
    skipped: false,
  };

  const completedCount = useMemo(() => {
    return section.documents.filter((doc) => {
      const st = docStates[doc.id];
      if (!st) return false;
      const hasField = Object.values(st.fields || {}).some(
        (v) => String(v || '').trim() !== ''
      );
      return Boolean(st.fileName || hasField || st.skipped);
    }).length;
  }, [section.documents, docStates]);

  const progressRatio = totalDocs > 0 ? (currentIndex + 1) / totalDocs : 0;

  const hasExtractedOrManualFields =
    activeState.manualOpen ||
    Boolean(activeState.fileName) ||
    Object.values(activeState.fields || {}).some((v) => String(v || '').trim() !== '');

  const readFileAsBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
      reader.readAsDataURL(file);
    });

  const runExtraction = async (file, previewUrl = '', { isSample = false } = {}) => {
    setScanError('');
    setIsScanning(true);

    try {
      let result = null;
      let base64Data = '';
      let mimeType = file.type || 'image/jpeg';

      if (!isSample && hasBackendApi()) {
        try {
          base64Data = await readFileAsBase64(file);
          result = await extractDocumentViaApi({
            section: section.id,
            documentId: activeDoc.id,
            fileName: file.name,
            mimeType,
            base64Data,
            manualFields: activeState.fields || {},
          });
        } catch {
          // Fall back cleanly to local mockExtract if backend is offline
          result = null;
        }
      }

      if (!result) {
        result = await mockExtract(section.id, activeDoc, file, { fast: reduceMotion });
      }

      if (!result.ok) {
        setScanError(result.error || result.message || 'Could not read document clearly.');
        setDocStates((prev) => ({
          ...prev,
          [activeDoc.id]: {
            ...(prev[activeDoc.id] || { fields: {}, lowConfidenceFields: {} }),
            fileName: file.name,
            previewUrl,
            manualOpen: true,
          },
        }));
        setIsScanning(false);
        return;
      }

      const maskedOut = {};
      for (const [k, v] of Object.entries(result.fields || {})) {
        maskedOut[k] = /aadhaar/i.test(k) ? maskAadhaarToLast4(v) : v;
      }

      setDocStates((prev) => ({
        ...prev,
        [activeDoc.id]: {
          fileName: file.name,
          previewUrl,
          mimeType,
          base64Data: isSample ? '' : base64Data,
          fields: maskedOut,
          lowConfidenceFields: result.lowConfidenceFields || {},
          manualOpen: true,
          skipped: false,
        },
      }));
    } catch {
      setScanError(
        'Could not read that document automatically. Please try another photo or type the details instead.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleSamplePhoto = () => {
    const sampleFile = new File(['sample'], `${activeDoc.id}-sample.jpg`, { type: 'image/jpeg' });
    runExtraction(sampleFile, '', { isSample: true });
  };

  const handleFieldChange = (fieldKey, rawValue, isMasked) => {
    const value = isMasked ? maskAadhaarToLast4(rawValue) : rawValue;
    setDocStates((prev) => {
      const current = prev[activeDoc.id] || { fields: {}, lowConfidenceFields: {} };
      const nextLow = { ...(current.lowConfidenceFields || {}) };
      delete nextLow[fieldKey];

      return {
        ...prev,
        [activeDoc.id]: {
          ...current,
          fields: { ...(current.fields || {}), [fieldKey]: value },
          lowConfidenceFields: nextLow,
          manualOpen: true,
          skipped: false,
        },
      };
    });
  };

  const handleConfirmLowConfidence = (fieldKey) => {
    setDocStates((prev) => {
      const current = prev[activeDoc.id];
      if (!current) return prev;
      const nextLow = { ...(current.lowConfidenceFields || {}) };
      delete nextLow[fieldKey];
      return {
        ...prev,
        [activeDoc.id]: {
          ...current,
          lowConfidenceFields: nextLow,
        },
      };
    });
  };

  const handleClearFile = () => {
    setScanError('');
    setDocStates((prev) => ({
      ...prev,
      [activeDoc.id]: {
        ...(prev[activeDoc.id] || {}),
        fileName: '',
        previewUrl: '',
      },
    }));
  };

  const handleManualFallback = () => {
    setScanError('');
    setDocStates((prev) => ({
      ...prev,
      [activeDoc.id]: {
        ...(prev[activeDoc.id] || { fields: {}, lowConfidenceFields: {} }),
        manualOpen: true,
        skipped: false,
      },
    }));
  };

  const goToNextOrReview = () => {
    setScanError('');
    if (currentIndex < totalDocs - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setStepMode('review');
    }
  };

  const handleSkipOptional = () => {
    setDocStates((prev) => ({
      ...prev,
      [activeDoc.id]: {
        ...(prev[activeDoc.id] || { fields: {}, lowConfidenceFields: {} }),
        skipped: true,
      },
    }));
    goToNextOrReview();
  };

  const handleStepClick = (stepId) => {
    if (stepId === 1) {
      navigate('/choose');
    } else if (stepId === 2) {
      setStepMode('upload');
    }
  };

  const handleRunAgent = () => {
    navigate(`/run/${section.slug}`, {
      state: {
        sectionId: section.id,
        docStates,
        optInSaveFields,
      },
    });
  };

  const progressLabel = t('docProgressLabel')
    .replace('{current}', String(currentIndex + 1))
    .replace('{total}', String(totalDocs));

  return (
    <main id="main-content" tabIndex={-1} className="rs-cream-section min-h-[82vh] py-6 focus:outline-none sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top Row: Back + Service Badge */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/choose"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('stepChoose')}</span>
          </Link>

          <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-3.5 py-1.5 text-xs font-bold text-[var(--rs-white)]">
            {t(section.plainLabelKey)} • {section.badge}
          </span>
        </div>

        {/* 4-Step Progress Stepper */}
        <Stepper
          currentStep={stepMode === 'review' ? 3 : 2}
          onStepClick={handleStepClick}
        />

        {stepMode === 'review' ? (
          <div className="mt-7">
            <ReviewScreen
              section={section}
              docStates={docStates}
              onEditDoc={(idx) => {
                setCurrentIndex(idx);
                setStepMode('upload');
              }}
              onBackToUpload={() => setStepMode('upload')}
              onRunAgent={handleRunAgent}
            />
          </div>
        ) : (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            {/* Left/Main: Single Document Card + Progress Bar */}
            <section aria-label={activeDoc.title} className="lg:col-span-8">
              <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)] sm:p-7">
                {/* Document X of Y + Progress Bar */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--rs-saffron-ink)]">
                      {progressLabel}
                    </span>
                    <span
                      className={`rounded-[var(--rs-radius-pill)] px-2.5 py-0.5 text-xs font-bold ${
                        activeDoc.required
                          ? 'bg-[var(--rs-cream)] text-[var(--rs-ink)]'
                          : 'bg-[var(--rs-cream-soft)] text-[var(--rs-text-on-cream-muted)]'
                      }`}
                    >
                      {activeDoc.required ? t('requiredLabel') : t('optionalLabel')}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-2 h-2 w-full overflow-hidden rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)]"
                  >
                    <motion.div
                      initial={false}
                      animate={{ scaleX: progressRatio }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full origin-left bg-[var(--rs-saffron)]"
                    />
                  </div>
                </div>

                {/* Single Document Title + Plain Instruction */}
                <div className="mt-5">
                  <h1 className="font-serif-display text-2xl font-semibold text-[var(--rs-ink)] sm:text-3xl">
                    {activeDoc.title}
                  </h1>
                  <p className="mt-1.5 text-base font-medium text-[var(--rs-ink)]">
                    {activeDoc.shortHint}
                  </p>
                  <p className="mt-1 text-sm text-[var(--rs-text-on-cream-muted)]">
                    {activeDoc.ruleSummary}
                  </p>
                </div>

                {/* Drop Zone + Laser Sweep */}
                <div className="mt-5">
                  <ScanDropZone
                    doc={activeDoc}
                    fileName={activeState.fileName}
                    previewUrl={activeState.previewUrl}
                    isScanning={isScanning}
                    error={scanError}
                    onFileSelected={(file) => {
                      const url = file.type.startsWith('image/')
                        ? URL.createObjectURL(file)
                        : '';
                      runExtraction(file, url);
                    }}
                    onOpenCamera={() => setCameraModalOpen(true)}
                    onSampleScan={handleSamplePhoto}
                    onClearFile={handleClearFile}
                    onManualFallback={handleManualFallback}
                  />
                </div>

                {/* Editable Auto-filled / Manual Fields (revealed after scan or manual link) */}
                <AnimatePresence>
                  {hasExtractedOrManualFields && !isScanning && (
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-6 border-t border-[var(--rs-cream-border)] pt-5"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        {activeDoc.fields.map((field) => {
                          const val = activeState.fields?.[field.key] || '';
                          const lowReason = activeState.lowConfidenceFields?.[field.key];
                          const isLow = Boolean(lowReason);

                          return (
                            <div
                              key={field.key}
                              className={`rounded-[var(--rs-radius-md)] border p-4 transition-colors ${
                                isLow
                                  ? 'border-[var(--rs-amber)] bg-[var(--rs-amber-soft)]'
                                  : 'border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <label
                                  htmlFor={`doc-field-${activeDoc.id}-${field.key}`}
                                  className="text-sm font-bold text-[var(--rs-ink)]"
                                >
                                  {field.label}
                                </label>

                                {isLow ? (
                                  <span className="inline-flex items-center gap-1 rounded-[var(--rs-radius-pill)] bg-[var(--rs-amber)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--rs-ink)]">
                                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                    <span>{t('pleaseCheckBadge')}</span>
                                  </span>
                                ) : field.masked ? (
                                  <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-white)] px-2 py-0.5 text-[11px] font-bold text-[var(--rs-text-on-cream-muted)]">
                                    {t('autoMaskedBadge')}
                                  </span>
                                ) : null}
                              </div>

                              {field.type === 'select' ? (
                                <select
                                  id={`doc-field-${activeDoc.id}-${field.key}`}
                                  value={val}
                                  onChange={(e) =>
                                    handleFieldChange(field.key, e.target.value, field.masked)
                                  }
                                  className="mt-2 min-h-[46px] w-full rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-3 py-2 text-base font-medium text-[var(--rs-ink)]"
                                >
                                  <option value="">Select...</option>
                                  {field.options.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  id={`doc-field-${activeDoc.id}-${field.key}`}
                                  type="text"
                                  value={val}
                                  placeholder={field.placeholder}
                                  onChange={(e) =>
                                    handleFieldChange(field.key, e.target.value, field.masked)
                                  }
                                  className="mt-2 min-h-[46px] w-full rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-3 py-2 text-base font-medium text-[var(--rs-ink)] placeholder:text-[var(--rs-text-on-cream-muted)]/60"
                                />
                              )}

                              {isLow && (
                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--rs-amber-ink)]">
                                  <span className="font-semibold">
                                    {lowReason || t('pleaseCheckHint')}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmLowConfidence(field.key)}
                                    className="min-h-[36px] rounded-[var(--rs-radius-pill)] bg-[var(--rs-white)] px-3 py-1 font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream)] cursor-pointer"
                                  >
                                    Looks right
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Prev / Skip / Next Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rs-cream-border)] pt-5">
                  <div>
                    {currentIndex > 0 && (
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={() => {
                          setScanError('');
                          setCurrentIndex((i) => Math.max(0, i - 1));
                        }}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-2 text-sm font-bold text-[var(--rs-ink)] hover:bg-[var(--rs-cream-soft)] cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>{t('prevDocBtn')}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!activeDoc.required && (
                      <button
                        type="button"
                        disabled={isScanning}
                        onClick={handleSkipOptional}
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)] px-4 py-2 text-sm font-semibold text-[var(--rs-text-on-cream-muted)] hover:text-[var(--rs-ink)] cursor-pointer"
                      >
                        <SkipForward className="h-4 w-4" aria-hidden="true" />
                        <span>{t('skipOptionalBtn')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={goToNextOrReview}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-sm font-bold text-[var(--rs-on-saffron)] transition-colors hover:bg-[var(--rs-saffron-hover)] cursor-pointer disabled:opacity-50"
                    >
                      <span>
                        {currentIndex < totalDocs - 1 ? t('nextDocBtn') : t('goToReviewBtn')}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Right Sidebar: Checklist with Spring Check Ticks + Privacy Note */}
            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-5 text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif-display text-xl font-semibold text-[var(--rs-ink)]">
                    {t('checklistHeading')}
                  </h2>
                  <span className="rounded-[var(--rs-radius-pill)] bg-[var(--rs-cream)] px-2.5 py-0.5 text-xs font-bold text-[var(--rs-ink)]">
                    {completedCount}/{totalDocs} {t('docsReadyLabel')}
                  </span>
                </div>

                <ul className="mt-4 space-y-2">
                  {section.documents.map((doc, idx) => {
                    const st = docStates[doc.id];
                    const hasData =
                      st &&
                      (st.fileName ||
                        Object.values(st.fields || {}).some(
                          (v) => String(v || '').trim() !== ''
                        ));
                    const isCurrent = idx === currentIndex;
                    const hasLow =
                      st && Object.keys(st.lowConfidenceFields || {}).length > 0;

                    return (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setScanError('');
                            setCurrentIndex(idx);
                          }}
                          className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-[var(--rs-radius-md)] border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)]'
                              : 'border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)] hover:bg-[var(--rs-cream)]'
                          }`}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-[var(--rs-ink)]">
                              {idx + 1}. {doc.title}
                            </span>
                            <span className="block text-xs text-[var(--rs-text-on-cream-muted)]">
                              {hasLow
                                ? t('pleaseCheckBadge')
                                : hasData
                                ? 'Added'
                                : st?.skipped
                                ? 'Skipped'
                                : doc.required
                                ? t('requiredLabel')
                                : t('optionalLabel')}
                            </span>
                          </span>

                          {hasData && !hasLow ? (
                            <motion.span
                              initial={reduceMotion ? false : { scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 20,
                              }}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-success)] text-[var(--rs-white)]"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </motion.span>
                          ) : hasLow ? (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-amber)] text-[var(--rs-ink)]">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          ) : (
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] text-xs font-bold ${
                                isCurrent
                                  ? 'bg-[var(--rs-saffron)] text-[var(--rs-on-saffron)]'
                                  : 'bg-[var(--rs-white)] text-[var(--rs-text-on-cream-muted)]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setStepMode('review')}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-4 py-2 text-sm font-bold text-[var(--rs-white)] hover:bg-[var(--rs-night-indigo)] cursor-pointer"
                  >
                    <span>{t('goToReviewBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Privacy & Gemini API Notice */}
              <div className="flex items-start gap-2.5 rounded-[var(--rs-radius-md)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-4 text-sm text-[var(--rs-text-on-cream-muted)]">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rs-saffron-ink)]"
                  aria-hidden="true"
                />
                <p>{t('privacyBannerBody')}</p>
              </div>
            </aside>
          </div>
        )}
      </div>

      <CameraCaptureModal
        isOpen={cameraModalOpen}
        docTitle={activeDoc.title}
        onClose={() => setCameraModalOpen(false)}
        onCapture={({ file, previewUrl }) => {
          runExtraction(file, previewUrl);
        }}
      />
    </main>
  );
}
