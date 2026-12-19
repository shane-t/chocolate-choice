interface FloatingStepBarProps {
  pickedEmojis: string[];
  onResults: () => void;
}

export function FloatingStepBar({ pickedEmojis, onResults }: FloatingStepBarProps) {
  const hasAny = pickedEmojis.length > 0;

  return (
    <div className="sticky top-0 z-30 px-3 py-2 sm:px-5">
      <div className="mx-auto max-w-5xl">
        <div
          className="neo-panel flex items-center justify-between gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5"
          style={{
            backgroundColor: hasAny ? '#22e56b' : '#ffffff',
            color: '#0c0c0c',
          }}
        >
          {/* Left: all emojis picked so far */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {hasAny ? (
              pickedEmojis.map((emoji, idx) => (
                <span
                  key={`${idx}-${emoji}`}
                  className="shrink-0 text-xl leading-none sm:text-2xl"
                  aria-hidden="true"
                >
                  {emoji}
                </span>
              ))
            ) : (
              <span className="font-mono text-xs font-bold tracking-[0.02em] opacity-75">
                Tap a chocolate to pick 😍 🫤 🤢
              </span>
            )}
          </div>

          {/* Right: Results button appears only once at least one emoji is picked */}
          {hasAny && (
            <button
              type="button"
              onClick={onResults}
              className="neo-btn-sm shrink-0 whitespace-nowrap bg-[#ffe500] px-3 py-2 text-xs font-black tracking-[0.05em] uppercase text-[#0c0c0c] sm:px-4 sm:text-sm"
            >
              Results →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
