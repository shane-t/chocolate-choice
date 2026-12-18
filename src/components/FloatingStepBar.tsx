import { RATING_META, Rating } from '../data/chocolates';

interface FloatingStepBarProps {
  activeStep: Rating;
  counts: Record<Rating, number>;
  onBack: () => void;
  onNext: () => void;
}

export function FloatingStepBar({
  activeStep,
  counts,
  onBack,
  onNext,
}: FloatingStepBarProps) {
  const meta = RATING_META[activeStep];
  const currentCount = counts[activeStep];
  const metSuggestion = currentCount >= meta.suggestedMin;
  const isFirstStep = activeStep === 'love';
  const isLastStep = activeStep === 'hate';

  const nextLabel = isLastStep
    ? 'Results →'
    : activeStep === 'love'
      ? `Next ${RATING_META.meh.emoji} →`
      : `Next ${RATING_META.hate.emoji} →`;

  return (
    <div className="sticky top-0 z-30 px-3 py-2 sm:px-5">
      <div className="mx-auto max-w-5xl">
        <div
          className="neo-panel flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5"
          style={{
            backgroundColor: meta.bgColor,
            color: meta.textColor,
          }}
        >
          {/* Left: optional back + Step X/3: emoji + compact count */}
          <div className="flex min-w-0 items-center gap-2">
            {!isFirstStep && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Previous step"
                className="neo-btn-sm flex h-9 w-9 shrink-0 items-center justify-center bg-white text-sm font-black text-[#0c0c0c]"
              >
                ←
              </button>
            )}

            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="whitespace-nowrap font-mono text-xs font-bold tracking-[0.04em] uppercase sm:text-sm">
                Step {meta.stepNumber}/3:
              </span>
              <span className="text-xl leading-none sm:text-2xl" aria-hidden="true">
                {meta.emoji}
              </span>
              <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-1.5 py-0.5 font-mono text-[0.7rem] font-bold text-white tabular-nums sm:text-xs">
                {currentCount}/{meta.suggestedMin}+
              </span>
            </div>
          </div>

          {/* Right: Next / Results button right inside the coloured floating bar */}
          <button
            type="button"
            onClick={onNext}
            className="neo-btn-sm shrink-0 whitespace-nowrap px-3 py-2 text-xs font-black tracking-[0.05em] uppercase text-[#0c0c0c] sm:px-4 sm:text-sm"
            style={{
              backgroundColor: metSuggestion ? '#ffffff' : '#ffe500',
            }}
          >
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
