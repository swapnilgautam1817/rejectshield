import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Stepper({ currentStep = 1, onStepClick }) {
  const { t } = useApp();

  const steps = [
    { id: 1, label: t('stepChoose') },
    { id: 2, label: t('stepUpload') },
    { id: 3, label: t('stepReview') },
    { id: 4, label: t('stepReport') },
  ];

  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {steps.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isClickable = Boolean(onStepClick && step.id < currentStep);

          const inner = (
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--rs-radius-pill)] text-xs font-bold transition-colors ${
                  isCompleted
                    ? 'bg-[var(--rs-success)] text-[var(--rs-white)]'
                    : isCurrent
                    ? 'bg-[var(--rs-saffron)] text-[var(--rs-white)]'
                    : 'border border-[var(--rs-cream-border-strong)] bg-[var(--rs-white)] text-[var(--rs-text-on-cream-muted)]'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : step.id}
              </span>
              <span
                className={`truncate text-xs font-bold sm:text-sm ${
                  isCurrent
                    ? 'text-[var(--rs-ink)]'
                    : isCompleted
                    ? 'text-[var(--rs-success-ink)]'
                    : 'text-[var(--rs-text-on-cream-muted)]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={`rounded-[var(--rs-radius-md)] border px-2.5 py-2 sm:px-3.5 sm:py-2.5 ${
                isCurrent
                  ? 'border-[var(--rs-saffron)] bg-[var(--rs-white)] shadow-[var(--rs-shadow-card)]'
                  : isCompleted
                  ? 'border-[var(--rs-success)]/40 bg-[var(--rs-success-soft)]'
                  : 'border-[var(--rs-cream-border)] bg-[var(--rs-cream-soft)]'
              }`}
            >
              {isClickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick(step.id)}
                  className="flex min-h-[32px] w-full items-center text-left cursor-pointer"
                >
                  {inner}
                </button>
              ) : (
                <div className="flex min-h-[32px] items-center">{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
