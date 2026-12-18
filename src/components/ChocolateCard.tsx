import { useEffect, useRef } from 'react';
import { Chocolate, RATING_META, RATING_ORDER, Rating } from '../data/chocolates';

interface ChocolateCardProps {
  chocolate: Chocolate;
  rating: Rating | undefined;
  note: string;
  activeStep: Rating;
  isExpanded: boolean;
  onTap: (chocolateId: string) => void;
  onSetRating: (chocolateId: string, rating: Rating) => void;
  onClearRating: (chocolateId: string) => void;
  onChangeNote: (chocolateId: string, note: string) => void;
  onCloseEditor: () => void;
}

export function ChocolateCard({
  chocolate,
  rating,
  note,
  activeStep,
  isExpanded,
  onTap,
  onSetRating,
  onClearRating,
  onChangeNote,
  onCloseEditor,
}: ChocolateCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  }, [isExpanded]);

  const ratedMeta = rating ? RATING_META[rating] : null;
  const activeMeta = RATING_META[activeStep];

  return (
    <div
      className="group relative flex flex-col justify-between transition-none"
      data-chocolate-id={chocolate.id}
    >
      {/* Main clickable treat area — transparent PNG sits directly on the brand section color */}
      <button
        type="button"
        onClick={() => onTap(chocolate.id)}
        aria-label={
          rating
            ? `${chocolate.name}, rated ${RATING_META[rating].label}. Tap to edit rating or note.`
            : `${chocolate.name}. Tap to mark as ${activeMeta.label}.`
        }
        aria-expanded={isExpanded}
        className="relative flex w-full cursor-pointer flex-col items-center justify-between gap-2 p-2.5 text-center transition-none focus-visible:outline-[3px] focus-visible:outline-[#ffe500] focus-visible:outline-offset-2 sm:p-3"
        style={{
          backgroundColor: isExpanded ? 'rgba(12, 12, 12, 0.28)' : 'rgba(12, 12, 12, 0)',
          border: rating
            ? '3px solid #0c0c0c'
            : isExpanded
              ? '3px dashed #ffe500'
              : '3px solid transparent',
          boxShadow: rating ? '4px 4px 0 0 #0c0c0c' : 'none',
          backgroundImage: rating
            ? `linear-gradient(to bottom, rgba(255,255,255,0.08), rgba(12,12,12,0.16))`
            : undefined,
        }}
      >
        {/* Treat transparent PNG container */}
        <div className="relative flex h-24 w-full items-center justify-center sm:h-28">
          <img
            src={chocolate.image}
            alt={chocolate.name}
            loading="lazy"
            draggable={false}
            className={`treat-shadow max-h-full max-w-full object-contain transition-transform duration-100 select-none ${
              rating ? 'scale-[1.03]' : 'group-hover:scale-[1.06]'
            }`}
          />

          {/* Bottom-right emoji stamp (matches Wireframe 2) */}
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

        {/* Crisp Neo-Brutalist label plate */}
        <span
          className="inline-block max-w-full border-[2px] border-[#0c0c0c] px-2 py-1 text-[0.72rem] font-black leading-tight tracking-[0.02em] text-[#0c0c0c] sm:text-xs"
          style={{ backgroundColor: rating ? ratedMeta!.bgColor : '#ffffff', color: rating ? ratedMeta!.textColor : '#0c0c0c' }}
        >
          {chocolate.name}
        </span>

        {/* Collapsed note preview */}
        {!isExpanded && note.trim() && (
          <span className="max-w-full truncate border-[2px] border-[#0c0c0c] bg-[#ffe500] px-2 py-0.5 font-mono text-[0.66rem] font-bold italic text-[#0c0c0c]">
            “{note.trim()}”
          </span>
        )}
      </button>

      {/* Inline quick-switcher & yellow note box (matches Wireframe 2) */}
      {isExpanded && (
        <div
          className="relative z-10 mt-1.5 flex flex-col gap-2 border-[3px] border-[#0c0c0c] bg-[#ffe500] p-2.5 text-[#0c0c0c] shadow-[4px_4px_0_0_#0c0c0c]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Switch emoji row */}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              {RATING_ORDER.map((r) => {
                const rm = RATING_META[r];
                const selected = rating === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-label={`Mark ${chocolate.name} as ${rm.label}`}
                    aria-pressed={selected}
                    onClick={() => onSetRating(chocolate.id, r)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center border-[2px] border-[#0c0c0c] text-base leading-none transition-none focus-visible:outline-[2px] focus-visible:outline-[#1f3bd8]"
                    style={{
                      backgroundColor: selected ? rm.bgColor : '#ffffff',
                      boxShadow: selected ? 'none' : '2px 2px 0 0 #0c0c0c',
                      transform: selected ? 'translate(1px, 1px)' : undefined,
                    }}
                  >
                    {rm.emoji}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              {rating && (
                <button
                  type="button"
                  aria-label={`Remove rating for ${chocolate.name}`}
                  onClick={() => onClearRating(chocolate.id)}
                  className="flex h-8 cursor-pointer items-center justify-center border-[2px] border-[#0c0c0c] bg-[#ffffff] px-1.5 font-mono text-[0.68rem] font-black text-[#0c0c0c] shadow-[2px_2px_0_0_#0c0c0c] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                aria-label="Done editing note"
                onClick={onCloseEditor}
                className="flex h-8 cursor-pointer items-center justify-center border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 font-mono text-[0.68rem] font-bold uppercase text-white"
              >
                OK
              </button>
            </div>
          </div>

          {/* Optional note input */}
          <input
            ref={inputRef}
            type="text"
            value={note}
            maxLength={140}
            onChange={(e) => onChangeNote(chocolate.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                e.preventDefault();
                onCloseEditor();
              }
            }}
            placeholder="Add optional note..."
            aria-label={`Optional note for ${chocolate.name}`}
            className="w-full border-[2px] border-[#0c0c0c] bg-white px-2 py-1.5 font-mono text-[0.72rem] font-medium text-[#0c0c0c] placeholder:text-[#555555] focus:outline-[2px] focus:outline-[#1f3bd8]"
          />
        </div>
      )}
    </div>
  );
}
