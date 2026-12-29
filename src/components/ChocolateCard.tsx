import { Chocolate, RATING_META, RATING_ORDER, Rating } from '../data/chocolates';

interface ChocolateCardProps {
  chocolate: Chocolate;
  rating: Rating | undefined;
  note: string;
  isOpen: boolean;
  showEmojiHint: boolean;
  onToggleOpen: (chocolateId: string) => void;
  onSelectRating: (chocolateId: string, rating: Rating) => void;
  onChangeNote: (chocolateId: string, note: string) => void;
}

export function ChocolateCard({
  chocolate,
  rating,
  note,
  isOpen,
  showEmojiHint,
  onToggleOpen,
  onSelectRating,
  onChangeNote,
}: ChocolateCardProps) {
  const ratedMeta = rating ? RATING_META[rating] : null;

  return (
    <div
      className="group relative flex flex-col justify-start"
      data-chocolate-id={chocolate.id}
    >
      <button
        type="button"
        onClick={() => onToggleOpen(chocolate.id)}
        aria-expanded={isOpen}
        aria-label={
          ratedMeta
            ? `${chocolate.name} ${ratedMeta.emoji}. Tap to change.`
            : `${chocolate.name}. Tap to pick an emoji.`
        }
        className="relative flex w-full cursor-pointer flex-col items-center justify-between gap-2 p-2 text-center transition-none focus-visible:outline-[3px] focus-visible:outline-[#ffe500] focus-visible:outline-offset-2 sm:p-3"
        style={{
          border: rating
            ? '3px solid #0c0c0c'
            : isOpen
              ? '3px dashed #ffe500'
              : '3px solid transparent',
          boxShadow: rating ? '4px 4px 0 0 #0c0c0c' : 'none',
          backgroundColor: isOpen || rating ? 'rgba(12, 12, 12, 0.22)' : 'transparent',
        }}
      >
        {/* Transparent PNG floating directly on brand background */}
        <div className="relative flex h-24 w-full items-center justify-center sm:h-28">
          <img
            src={chocolate.image}
            alt={chocolate.name}
            loading="lazy"
            draggable={false}
            className={`treat-shadow max-h-full max-w-full object-contain transition-transform duration-100 select-none group-hover:scale-[1.05] ${
              rating ? 'scale-[1.03]' : ''
            }`}
          />

          {/* Bottom-right emoji stamp when rated */}
          {ratedMeta && (
            <span
              className="pointer-events-none absolute -right-1 -bottom-1 flex h-10 w-10 items-center justify-center border-[3px] border-[#0c0c0c] text-xl leading-none shadow-[3px_3px_0_0_#0c0c0c] sm:h-11 sm:w-11 sm:text-2xl"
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

        {/* Collapsed note preview */}
        {!isOpen && note.trim() && (
          <span className="max-w-full truncate border-[2px] border-[#0c0c0c] bg-[#ffe500] px-2 py-0.5 font-mono text-[0.66rem] font-bold italic text-[#0c0c0c]">
            “{note.trim()}”
          </span>
        )}
      </button>

      {/* Inline 3-emoji picker (semi-transparent inactive, solid active) + optional note input below when active */}
      {isOpen && (
        <div
          className="mt-1.5 flex flex-col gap-1.5 border-[3px] border-[#0c0c0c] bg-[#ffffff] p-1.5 shadow-[4px_4px_0_0_#0c0c0c]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {RATING_ORDER.map((r) => {
              const rm = RATING_META[r];
              const isSelected = rating === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-label={`${chocolate.name} ${rm.emoji}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectRating(chocolate.id, r)}
                  className={`flex h-11 cursor-pointer items-center justify-center border-[2px] text-2xl leading-none transition-none focus-visible:outline-[2px] focus-visible:outline-[#1f3bd8] ${
                    isSelected
                      ? 'border-[#0c0c0c] opacity-100 shadow-[2px_2px_0_0_#0c0c0c]'
                      : 'border-[#0c0c0c]/35 bg-[#f4f1e8] opacity-40 hover:opacity-80'
                  }`}
                  style={{
                    backgroundColor: isSelected ? rm.bgColor : undefined,
                  }}
                >
                  {rm.emoji}
                </button>
              );
            })}
          </div>

          {/* Note input ONLY appears when an emoji is active; never auto-focused */}
          {rating && (
            <div className="border-[2px] border-[#0c0c0c] bg-[#ffe500] p-1">
              <input
                type="text"
                value={note}
                maxLength={140}
                onChange={(e) => onChangeNote(chocolate.id, e.target.value)}
                placeholder="Add note..."
                aria-label={`Optional note for ${chocolate.name}`}
                className="w-full border-[2px] border-[#0c0c0c] bg-white px-2 py-1 font-mono text-[0.72rem] font-medium text-[#0c0c0c] placeholder:text-[#666666] focus:outline-[2px] focus:outline-[#1f3bd8]"
              />
            </div>
          )}

          {/* One-time helpful callout with upward arrow pointing to the 3 emojis */}
          {showEmojiHint && (
            <div
              role="status"
              className="relative mt-1 border-[2px] border-[#0c0c0c] bg-[#ffe500] px-2 py-1.5 text-center font-mono text-[0.68rem] font-bold leading-tight text-[#0c0c0c] shadow-[2px_2px_0_0_#0c0c0c]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[8px] left-1/2 h-0 w-0 -translate-x-1/2 border-x-[7px] border-b-[7px] border-x-transparent border-b-[#0c0c0c]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] left-1/2 h-0 w-0 -translate-x-1/2 border-x-[5px] border-b-[5px] border-x-transparent border-b-[#ffe500]"
              />
              Pick an emoji!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
