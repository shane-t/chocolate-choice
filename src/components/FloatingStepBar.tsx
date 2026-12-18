import { RATING_META, RATING_ORDER, Rating } from '../data/chocolates';

interface FloatingStepBarProps {
  activeStep: Rating;
  onSelectStep: (step: Rating) => void;
  counts: Record<Rating, number>;
  onNext: () => void;
}

export function FloatingStepBar({
  activeStep,
  onSelectStep,
  counts,
  onNext,
}: FloatingStepBarProps) {
  const meta = RATING_META[activeStep];
  const currentCount = counts[activeStep];
  const metSuggestion = currentCount >= meta.suggestedMin;
  const isLastStep = activeStep === 'hate';

  const nextLabel = isLastStep
    ? 'See summary →'
    : activeStep === 'love'
      ? `Next: ${RATING_META.meh.emoji} →`
      : `Next: ${RATING_META.hate.emoji} →`;

  const handleNext = () => {
    onNext();
  };

  return (
    <div className="sticky top-0 z-30 px-3 py-2.5 sm:px-5">
      <div className="mx-auto max-w-5xl">
        <div
          className="neo-panel flex flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4"
          style={{ backgroundColor: '#ffffff' }}
        >
          {/* Step tabs */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="tablist" aria-label="Rating steps">
            {RATING_ORDER.map((r) => {
              const rm = RATING_META[r];
              const isActive = r === activeStep;
              const cnt = counts[r];
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectStep(r)}
                  className="neo-btn-sm flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-black tracking-[0.04em] uppercase sm:px-3 sm:text-[0.8rem]"
                  style={{
                    backgroundColor: isActive ? rm.bgColor : '#f4f1e8',
                    color: isActive ? rm.textColor : '#0c0c0c',
                    transform: isActive ? 'translate(1px, 1px)' : undefined,
                  }}
                >
                  <span className="text-base leading-none" aria-hidden="true">
                    {rm.emoji}
                  </span>
                  <span className="hidden sm:inline">Step {rm.stepNumber}/3</span>
                  <span className="font-mono text-[0.7rem] font-bold tabular-nums opacity-90">
                    {cnt}/{rm.suggestedMin}+
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active prompt + Primary Next/Summary button */}
          <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none sm:gap-3">
            <span className="hidden font-mono text-[0.72rem] font-bold tracking-[0.04em] text-[#0c0c0c] md:inline">
              {metSuggestion
                ? `Nice! Add more or continue`
                : `Suggest ${meta.suggestedMin}+ (${currentCount}/${meta.suggestedMin})`}
            </span>

            <button
              type="button"
              onClick={handleNext}
              className="neo-btn-sm whitespace-nowrap px-3.5 py-2 text-xs font-black tracking-[0.06em] uppercase sm:px-4 sm:text-[0.8rem]"
              style={{
                backgroundColor: metSuggestion ? '#22e56b' : '#ffe500',
                color: '#0c0c0c',
              }}
            >
              {nextLabel}
            </button>
          </div>
        </div>

        {/* Compact mobile hint line right under the bar */}
        <div
          className="mt-1.5 inline-flex items-center gap-2 border-[3px] border-[#0c0c0c] px-2.5 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-[0.06em]"
          style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
        >
          <span>
            Step {meta.stepNumber}/3: {meta.emoji} {meta.prompt}
          </span>
          {!metSuggestion && currentCount > 0 && (
            <span className="bg-[#0c0c0c] px-1.5 py-0.5 text-[0.62rem] text-white tabular-nums">
              {currentCount}/{meta.suggestedMin}+
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
