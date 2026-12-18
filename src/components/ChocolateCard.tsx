import { Chocolate, RATING_META, Rating } from '../data/chocolates';

interface ChocolateCardProps {
  chocolate: Chocolate;
  rating: Rating | undefined;
  note: string;
  activeStep: Rating;
  onTap: (chocolateId: string) => void;
  onChangeNote: (chocolateId: string, note: string) => void;
}

export function ChocolateCard({
  chocolate,
  rating,
  note,
  activeStep,
  onTap,
  onChangeNote,
}: ChocolateCardProps) {
  const isCurrentStep = rating === activeStep;
  const isLockedOtherStep = Boolean(rating && rating !== activeStep);
  const ratedMeta = rating ? RATING_META[rating] : null;
  const activeMeta = RATING_META[activeStep];

  return (
    <div
      className="group relative flex flex-col justify-start"
      data-chocolate-id={chocolate.id}
    >
      <button
        type="button"
        onClick={() => onTap(chocolate.id)}
        disabled={isLockedOtherStep}
        aria-pressed={isCurrentStep}
        aria-label={
          isCurrentStep
            ? `${chocolate.name} ${activeMeta.emoji}. Tap to unselect.`
            : isLockedOtherStep
              ? `${chocolate.name} ${ratedMeta!.emoji}.`
              : `${chocolate.name}. Tap to add ${activeMeta.emoji}.`
        }
        className={`relative flex w-full flex-col items-center justify-between gap-2 p-2 text-center transition-none focus-visible:outline-[3px] focus-visible:outline-[#ffe500] focus-visible:outline-offset-2 sm:p-3 ${
          isLockedOtherStep ? 'cursor-default opacity-85' : 'cursor-pointer'
        }`}
        style={{
          border: rating ? '3px solid #0c0c0c' : '3px solid transparent',
          boxShadow: rating ? '4px 4px 0 0 #0c0c0c' : 'none',
          backgroundColor: isCurrentStep
            ? 'rgba(12, 12, 12, 0.22)'
            : isLockedOtherStep
              ? 'rgba(12, 12, 12, 0.14)'
              : 'transparent',
        }}
      >
        {/* Transparent PNG floating directly on brand background */}
        <div className="relative flex h-24 w-full items-center justify-center sm:h-28">
          <img
            src={chocolate.image}
            alt={chocolate.name}
            loading="lazy"
            draggable={false}
            className={`treat-shadow max-h-full max-w-full object-contain select-none ${
              isLockedOtherStep ? '' : 'transition-transform duration-100 group-hover:scale-[1.05]'
            } ${isCurrentStep ? 'scale-[1.03]' : ''}`}
          />

          {/* Bottom-right emoji stamp */}
          {ratedMeta && (
            <span
              className="pointer-events-none absolute -right-1 -bottom-1 flex h-11 w-11 items-center justify-center border-[3px] border-[#0c0c0c] text-2xl leading-none shadow-[3px_3px_0_0_#0c0c0c] sm:h-12 sm:w-12 sm:text-[1.75rem]"
              style={{ backgroundColor: ratedMeta.bgColor }}
              aria-hidden="true"
            >
              {ratedMeta.emoji}
            </span>
          )}
        </div>

        {/* Name plate */}
        <span
          className="inline-block max-w-full border-[2px] border-[#0c0c0c] px-2 py-1 text-[0.72rem] font-black leading-tight tracking-[0.02em] sm:text-xs"
          style={{
            backgroundColor: ratedMeta ? ratedMeta.bgColor : '#ffffff',
            color: ratedMeta ? ratedMeta.textColor : '#0c0c0c',
          }}
        >
          {chocolate.name}
        </span>

        {/* Static note preview for treats picked in another step */}
        {isLockedOtherStep && note.trim() && (
          <span className="max-w-full truncate border-[2px] border-[#0c0c0c] bg-[#ffe500] px-2 py-0.5 font-mono text-[0.66rem] font-bold italic text-[#0c0c0c]">
            “{note.trim()}”
          </span>
        )}
      </button>

      {/* Passive optional note input (never auto-focused) when selected in current step */}
      {isCurrentStep && (
        <div className="mt-1.5 border-[2px] border-[#0c0c0c] bg-[#ffe500] p-1 shadow-[3px_3px_0_0_#0c0c0c]">
          <input
            type="text"
            value={note}
            maxLength={140}
            onChange={(e) => onChangeNote(chocolate.id, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Add note..."
            aria-label={`Optional note for ${chocolate.name}`}
            className="w-full border-[2px] border-[#0c0c0c] bg-white px-2 py-1 font-mono text-[0.72rem] font-medium text-[#0c0c0c] placeholder:text-[#666666] focus:outline-[2px] focus:outline-[#1f3bd8]"
          />
        </div>
      )}
    </div>
  );
}
