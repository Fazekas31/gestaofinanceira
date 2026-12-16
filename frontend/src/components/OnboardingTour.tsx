import { X } from 'lucide-react';
import type { OnboardingStep } from '../data/onboardingSteps';
import type { TargetRect } from '../hooks/useOnboardingTour';

interface OnboardingTourProps {
  isOpen: boolean;
  stepIndex: number;
  totalSteps: number;
  step: OnboardingStep;
  targetRect: TargetRect | null;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

const BALLOON_WIDTH = 320;
const VIEWPORT_MARGIN = 16;

export function OnboardingTour({
  isOpen,
  stepIndex,
  totalSteps,
  step,
  targetRect,
  onNext,
  onPrev,
  onClose,
}: OnboardingTourProps) {
  if (!isOpen) {
    return null;
  }

  const hasVisibleRect = Boolean(targetRect && targetRect.width > 0);
  const viewportWidth = window.innerWidth || 1024;
  const viewportHeight = window.innerHeight || 768;

  const anchorCenterX = hasVisibleRect && targetRect
    ? targetRect.left + targetRect.width / 2
    : viewportWidth / 2;
  const balloonLeft = Math.min(
    Math.max(VIEWPORT_MARGIN, anchorCenterX - BALLOON_WIDTH / 2),
    Math.max(VIEWPORT_MARGIN, viewportWidth - BALLOON_WIDTH - VIEWPORT_MARGIN),
  );
  const placeAbove = Boolean(
    hasVisibleRect && targetRect && targetRect.bottom + 210 > viewportHeight,
  );
  const balloonTop = hasVisibleRect && targetRect
    ? placeAbove
      ? Math.max(VIEWPORT_MARGIN, targetRect.top - 190)
      : targetRect.bottom + 14
    : 88;
  const arrowLeft = Math.min(
    Math.max(20, anchorCenterX - balloonLeft - 6),
    BALLOON_WIDTH - 32,
  );
  const isLastStep = stepIndex === totalSteps - 1;

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} />

      {hasVisibleRect && targetRect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-lg border-2 border-white ring-4 ring-slate-900/20 transition-all"
          style={{
            top: targetRect.top - 4,
            left: targetRect.left - 4,
            width: targetRect.width + 8,
            height: targetRect.height + 8,
          }}
        />
      )}

      <div
        role="dialog"
        aria-label="Tutorial guiado"
        style={{ top: balloonTop, left: balloonLeft, width: BALLOON_WIDTH }}
        className="fixed rounded-xl border border-slate-200 bg-white p-4 shadow-2xl"
      >
        {hasVisibleRect && (
          <div
            aria-hidden="true"
            style={{ left: arrowLeft }}
            className={`absolute h-3 w-3 rotate-45 border-slate-200 bg-white ${
              placeAbove ? '-bottom-1.5 border-b border-r' : '-top-1.5 border-l border-t'
            }`}
          />
        )}

        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Passo {stepIndex + 1} de {totalSteps}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar tutorial"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-1 text-base font-bold text-slate-900">{step.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {step.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Pular
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={onPrev}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Anterior
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {isLastStep ? 'Concluir' : 'Próximo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
