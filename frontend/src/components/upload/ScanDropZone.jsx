import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  UploadCloud,
  Camera,
  FileCheck2,
  AlertCircle,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_BYTES = 10 * 1024 * 1024;

export default function ScanDropZone({
  doc,
  fileName,
  previewUrl,
  isScanning,
  error,
  onFileSelected,
  onOpenCamera,
  onSampleScan,
  onClearFile,
  onManualFallback,
}) {
  const { t, reduceMotion } = useApp();
  const fileInputRef = useRef(null);
  const mobileCameraRef = useRef(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [localError, setLocalError] = useState('');

  const validateAndEmit = (file) => {
    if (!file) return;
    setLocalError('');

    const extOk = /\.(jpe?g|png|webp|pdf)$/i.test(file.name || '');
    if (file.type && !ACCEPTED_TYPES.includes(file.type) && !extOk) {
      setLocalError('Please choose a JPG, PNG, WebP image or a PDF file.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError('This file is larger than 10 MB. Please choose a smaller photo or PDF.');
      return;
    }
    onFileSelected(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer?.files?.[0];
    validateAndEmit(file);
  };

  const activeError = localError || error;

  return (
    <div>
      {/* Large Drop Zone with Scanning Laser Sweep */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isScanning) setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-[var(--rs-radius-lg)] border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
          isScanning
            ? 'border-[var(--rs-saffron)] bg-[var(--rs-ink)] text-[var(--rs-white)]'
            : isDraggingOver
            ? 'border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)] text-[var(--rs-ink)]'
            : activeError
            ? 'border-[var(--rs-danger)] bg-[var(--rs-danger-soft)] text-[var(--rs-ink)]'
            : fileName
            ? 'border-[var(--rs-success)] bg-[var(--rs-success-soft)] text-[var(--rs-ink)]'
            : 'border-[var(--rs-cream-border-strong)] bg-[var(--rs-cream-soft)] text-[var(--rs-ink)]'
        }`}
      >
        {/* Scanning laser sweep (transform + opacity only) */}
        {isScanning && !reduceMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ y: -20, opacity: 0.25 }}
            animate={{ y: 220, opacity: [0.35, 0.95, 0.35] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-[var(--rs-saffron)] shadow-[var(--rs-shadow-glass)]"
          />
        )}

        {isScanning ? (
          <div className="relative z-10 flex min-h-[140px] flex-col items-center justify-center">
            <Loader2
              className="h-9 w-9 animate-spin text-[var(--rs-saffron)]"
              aria-hidden="true"
            />
            <p className="font-serif-display mt-3 text-2xl font-semibold text-[var(--rs-white)]">
              {t('readingDocument')}
            </p>
            <p className="mt-1 max-w-md text-sm text-[var(--rs-text-on-dark-muted)]">
              {t('readingSub')}
            </p>
          </div>
        ) : fileName ? (
          <div className="flex min-h-[140px] flex-col items-center justify-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Preview of ${doc.title}`}
                className="h-24 w-auto rounded-[var(--rs-radius-sm)] border border-[var(--rs-cream-border)] object-cover"
              />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-success)] text-[var(--rs-white)]">
                <FileCheck2 className="h-6 w-6" aria-hidden="true" />
              </span>
            )}
            <div>
              <p className="text-base font-bold text-[var(--rs-ink)]">{fileName}</p>
              <p className="text-xs font-medium text-[var(--rs-text-on-cream-muted)]">
                Held in browser memory only • Not stored
              </p>
            </div>
            <button
              type="button"
              onClick={onClearFile}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-4 py-1.5 text-xs font-bold text-[var(--rs-danger-ink)] hover:bg-[var(--rs-cream)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('clearFileBtn')}</span>
            </button>
          </div>
        ) : (
          <div className="flex min-h-[140px] flex-col items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-white)] text-[var(--rs-ink)] shadow-[var(--rs-shadow-card)]">
              <UploadCloud className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-base font-bold text-[var(--rs-ink)]">
              {t('dropZoneEmptyTitle')}
            </p>
            <p className="mt-1 max-w-md text-sm text-[var(--rs-text-on-cream-muted)]">
              {t('dropZonePrompt')}
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--rs-text-on-cream-muted)]">
              {t('dropZoneTypes')}
            </p>
          </div>
        )}
      </div>

      {/* Clear Error Alert */}
      {activeError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-[var(--rs-radius-sm)] border border-[var(--rs-danger)] bg-[var(--rs-danger-soft)] px-4 py-3 text-sm font-semibold text-[var(--rs-danger-ink)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Primary Action Buttons: Upload File + Use Camera + Sample Photo */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          disabled={isScanning}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-ink)] px-5 py-3 text-sm font-bold text-[var(--rs-white)] transition-colors hover:bg-[var(--rs-night-indigo)] cursor-pointer disabled:opacity-50"
        >
          <UploadCloud className="h-4 w-4" aria-hidden="true" />
          <span>{t('uploadFileBtn')}</span>
        </button>

        <input
          ref={mobileCameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            validateAndEmit(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          disabled={isScanning}
          onClick={() => {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
              onOpenCamera();
            } else {
              mobileCameraRef.current?.click();
            }
          }}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] px-5 py-3 text-sm font-bold text-[var(--rs-ink)] transition-colors hover:bg-[var(--rs-cream-soft)] cursor-pointer disabled:opacity-50"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>{t('cameraBtn')}</span>
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={onSampleScan}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--rs-radius-pill)] border border-[var(--rs-saffron)] bg-[var(--rs-saffron-soft)] px-4 py-3 text-sm font-bold text-[var(--rs-saffron-ink)] transition-colors hover:bg-[var(--rs-saffron)] hover:text-[var(--rs-white)] cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{t('trySamplePhotoBtn')}</span>
        </button>
      </div>

      {/* Small Fallback Link for Manual Typing */}
      <div className="mt-2.5">
        <button
          type="button"
          disabled={isScanning}
          onClick={onManualFallback}
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--rs-text-on-cream-muted)] underline underline-offset-4 hover:text-[var(--rs-ink)] cursor-pointer"
        >
          {t('manualLink')}
        </button>
      </div>
    </div>
  );
}
