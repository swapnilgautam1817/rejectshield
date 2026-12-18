import { forwardRef } from 'react';
import { motion } from 'motion/react';
import { ScanLine, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ScannerRing = forwardRef(function ScannerRing(
  { isDropTarget, activeDoc, activeStatus, scannedCount, totalCount },
  ref
) {
  const { t, reduceMotion } = useApp();

  const ringBorderColor = isDropTarget
    ? 'border-[#ffd166] bg-[#ffd166]/15 scale-[1.03]'
    : activeStatus === 'problem'
    ? 'border-[#ff6b6b] bg-[#ff6b6b]/10'
    : activeStatus === 'ok'
    ? 'border-[#5ee0a0] bg-[#5ee0a0]/10'
    : 'border-[#ffd166]/55 bg-[#152147]/80';

  return (
    <div
      ref={ref}
      aria-label="Document Scanner Ring Drop Zone"
      className={`relative mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-full border-4 border-dashed px-6 py-8 text-center transition-all duration-200 ${ringBorderColor} ${
        !reduceMotion ? 'scanner-ring-glow' : ''
      }`}
      style={{ minHeight: '210px' }}
    >
      {/* Inner rotating dashed halo when not reduced motion */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute inset-2 rounded-full border border-white/15 border-t-[#ffd166]/60"
        />
      )}

      <div className="relative z-10 flex flex-col items-center">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg ${
            isDropTarget
              ? 'bg-[#ffd166] text-[#101a3a]'
              : activeStatus === 'problem'
              ? 'bg-[#ff6b6b] text-[#101a3a]'
              : activeStatus === 'ok'
              ? 'bg-[#5ee0a0] text-[#101a3a]'
              : 'bg-[#101a3a] text-[#ffd166] border border-[#ffd166]/40'
          }`}
        >
          {activeStatus === 'ok' ? (
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          ) : activeStatus === 'problem' ? (
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          ) : (
            <ScanLine className="h-7 w-7" aria-hidden="true" />
          )}
        </div>

        <p className="mt-3 text-base font-extrabold text-white">
          {isDropTarget
            ? t('scannerRingActive')
            : activeDoc
            ? activeDoc.title
            : t('scannerRingIdle')}
        </p>

        <p className="mt-1 text-xs text-white/75">
          {activeDoc
            ? activeStatus === 'problem'
              ? 'Issue found — fix the red field below'
              : activeStatus === 'ok'
              ? 'Looks good! Check the next document'
              : 'Upload a photo, use camera, or type details below'
            : `${scannedCount} / ${totalCount} ${t('docsReadyLabel')}`}
        </p>
      </div>
    </div>
  );
});

export default ScannerRing;
