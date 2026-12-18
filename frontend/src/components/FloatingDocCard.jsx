import { useRef } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  ScanLine,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function FloatingDocCard({
  doc,
  index,
  state,
  isSelected,
  onSelect,
  onDropCheck,
  onDragHover,
}) {
  const { reduceMotion } = useApp();
  const cardRef = useRef(null);

  const status = state?.status || 'pending'; // 'pending' | 'problem' | 'ok'
  const hasFile = Boolean(state?.fileName);
  const hasManualData = Boolean(
    state?.fields && Object.values(state.fields).some((v) => String(v || '').trim() !== '')
  );

  const floatAnimation = reduceMotion
    ? {}
    : {
        y: [0, -7, 0],
        transition: {
          duration: 3.4 + (index % 3) * 0.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: (index % 4) * 0.35,
        },
      };

  const borderClasses =
    status === 'problem'
      ? 'ring-4 ring-[#ff6b6b]'
      : status === 'ok'
      ? 'ring-4 ring-[#5ee0a0]'
      : isSelected
      ? 'ring-4 ring-[#ffd166]'
      : 'ring-1 ring-white/20';

  return (
    <motion.div
      ref={cardRef}
      drag={!reduceMotion}
      dragSnapToOrigin
      dragElastic={0.25}
      dragMomentum={false}
      whileDrag={{ scale: 1.05, zIndex: 50, rotate: -1 }}
      animate={floatAnimation}
      onDrag={(_, info) => {
        if (onDragHover) onDragHover(info.point);
      }}
      onDragEnd={(_, info) => {
        if (onDragHover) onDragHover(null);
        if (onDropCheck) onDropCheck(doc.id, info.point);
      }}
      className={`relative flex flex-col justify-between rounded-3xl bg-white p-5 text-[#101a3a] shadow-xl transition-shadow ${borderClasses} ${
        !reduceMotion ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                status === 'problem'
                  ? 'bg-[#ff6b6b]/20 text-[#b42318]'
                  : status === 'ok'
                  ? 'bg-[#5ee0a0]/30 text-[#0d4d2e]'
                  : 'bg-[#101a3a] text-[#ffd166]'
              }`}
            >
              {status === 'ok' ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : status === 'problem' ? (
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              ) : (
                <FileText className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                  doc.required
                    ? 'bg-[#101a3a]/10 text-[#101a3a]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {doc.required ? 'Required' : 'Optional'}
              </span>
            </div>
          </div>

          {!reduceMotion && (
            <span
              title="Drag card into scanner ring"
              className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-500"
            >
              <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drag</span>
            </span>
          )}
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#101a3a]">
          {doc.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#101a3a]/75">{doc.shortHint}</p>

        {/* Status badge */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {status === 'ok' && (
            <span className="rounded-lg bg-[#5ee0a0] px-2.5 py-1 text-[#101a3a]">
              OK — Ready
            </span>
          )}
          {status === 'problem' && (
            <span className="rounded-lg bg-[#ff6b6b] px-2.5 py-1 text-white">
              PROBLEM — Needs Fix
            </span>
          )}
          {status === 'pending' && (
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700">
              {hasFile || hasManualData ? 'Draft Saved' : 'Not Checked Yet'}
            </span>
          )}
          {hasFile && (
            <span className="max-w-[160px] truncate rounded-lg bg-[#101a3a]/5 px-2 py-1 text-[11px] font-medium text-[#101a3a]/80">
              {state.fileName}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(doc.id)}
        className={`mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
          isSelected
            ? 'bg-[#101a3a] text-[#ffd166]'
            : 'bg-[#ffd166] text-[#101a3a] hover:bg-[#ffc43d]'
        }`}
      >
        <ScanLine className="h-4 w-4" aria-hidden="true" />
        <span>{isSelected ? 'Editing in Scanner' : 'Open in Scanner'}</span>
      </button>
    </motion.div>
  );
}
