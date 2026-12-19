interface FloatingStepBarProps {
  pickedEmojis: string[];
  showResultsButton: boolean;
  onResults: () => void;
}

export function FloatingStepBar({
  pickedEmojis,
  showResultsButton,
  onResults,
}: FloatingStepBarProps) {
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
          {/* Left: wrapping emoji list so many picks never overflow horizontally */}
          <div className="flex max-h-16 min-w-0 flex-1 flex-wrap items-center gap-1 overflow-y-auto py-0.5">
            {hasAny ? (
              pickedEmojis.map((emoji, idx) => (
                <span
                  key={`${idx}-${emoji}`}
                  className="text-base leading-none sm:text-lg"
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

          {/* Right: Results button appears in top bar only after user reaches bottom CTA */}
          {hasAny && showResultsButton && (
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
