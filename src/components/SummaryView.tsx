import { useEffect, useMemo, useState } from 'react';
import {
  CHOCOLATE_BY_ID,
  COLLECTION_BY_ID,
  RATING_META,
  RATING_ORDER,
  Rating,
} from '../data/chocolates';
import { renderSummaryCard, RenderedSummary } from '../utils/renderSummaryCard';
import { buildShareUrl } from '../utils/shareCodec';
import { computeSummaryStats } from '../utils/stats';

interface SummaryViewProps {
  ratings: Record<string, Rating>;
  notes: Record<string, string>;
  theme: 'dark' | 'light';
  isSharedView: boolean;
  editUrl: string;
  homeUrl: string;
  onEditChoices: () => void;
  onStartAgain: () => void;
  onCreateOwn: () => void;
}

export function SummaryView({
  ratings,
  notes,
  theme,
  isSharedView,
  editUrl,
  homeUrl,
  onEditChoices,
  onStartAgain,
  onCreateOwn,
}: SummaryViewProps) {
  const [rendered, setRendered] = useState<RenderedSummary | null>(null);
  const [rendering, setRendering] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'copied' | 'error'>('idle');

  const stats = useMemo(() => computeSummaryStats(ratings, notes), [ratings, notes]);

  const tierGroups = useMemo(() => {
    return RATING_ORDER.map((r) => ({
      rating: r,
      meta: RATING_META[r],
      items: Object.entries(ratings)
        .filter(([, val]) => val === r)
        .map(([id]) => CHOCOLATE_BY_ID[id])
        .filter(Boolean),
    }));
  }, [ratings]);

  useEffect(() => {
    let cancelled = false;
    setRendering(true);
    renderSummaryCard(ratings, notes, theme)
      .then((res) => {
        if (!cancelled) setRendered(res);
      })
      .catch(() => {
        if (!cancelled) setRendered(null);
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ratings, notes, theme]);

  const handleShare = async () => {
    const shareUrl = buildShareUrl({ ratings, notes });
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setShareFeedback('copied');
      setTimeout(() => setShareFeedback('idle'), 2800);
    } catch {
      setShareFeedback('error');
      setTimeout(() => setShareFeedback('idle'), 2800);
    }
  };

  const handleDownload = async () => {
    let asset = rendered;
    if (!asset) {
      setRendering(true);
      try {
        asset = await renderSummaryCard(ratings, notes, theme);
        setRendered(asset);
      } finally {
        setRendering(false);
      }
    }
    if (!asset) return;

    const a = document.createElement('a');
    a.download = 'chocolate-choices.png';
    if (asset.blob) {
      const objUrl = URL.createObjectURL(asset.blob);
      a.href = objUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
    } else {
      a.href = asset.dataUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-3 pt-3 pb-10 sm:gap-6 sm:px-5">
      {/* Shared view banner */}
      {isSharedView && (
        <div className="neo-panel flex flex-wrap items-center justify-between gap-3 bg-[#b7a6ff] p-4 text-[#0c0c0c]">
          <div>
            <p className="font-mono text-[0.7rem] font-bold tracking-[0.1em] uppercase">
              Shared list
            </p>
            <p className="mt-0.5 text-base font-black tracking-[-0.02em] sm:text-lg">
              Someone shared their chocolate choices.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateOwn}
            className="neo-btn bg-[#ffe500] px-4 py-2.5 text-sm font-black tracking-[0.05em] uppercase text-[#0c0c0c]"
          >
            Create your own →
          </button>
        </div>
      )}

      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.1em] uppercase opacity-80">
            {stats.totalRated} rated · {stats.loveCount} 😍 · {stats.mehCount} 🫤 · {stats.hateCount} 🤢
          </p>
          <h2 className="mt-1 text-4xl font-black leading-[0.94] tracking-[-0.04em] uppercase sm:text-5xl">
            Results
          </h2>
        </div>

        {!isSharedView && (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={editUrl}
              onClick={(e) => {
                e.preventDefault();
                onEditChoices();
              }}
              className="neo-btn-surface inline-block shrink-0 bg-white px-3 py-2 font-mono text-xs font-bold tracking-[0.05em] uppercase text-[#0c0c0c] no-underline"
            >
              ← Edit
            </a>
            <a
              href={homeUrl}
              onClick={(e) => {
                e.preventDefault();
                onStartAgain();
              }}
              className="neo-btn-surface inline-block shrink-0 bg-[#ff4d2d] px-3 py-2 font-mono text-xs font-bold tracking-[0.05em] uppercase text-white no-underline"
            >
              Start Again
            </a>
          </div>
        )}
      </div>

      {/* Prominent Share & Download CTAs right at the top */}
      <section className="neo-panel flex flex-col gap-3 bg-[#00d3c1] p-3.5 sm:flex-row sm:items-stretch sm:p-4">
        <button
          type="button"
          onClick={handleShare}
          className="neo-btn flex flex-1 flex-col items-center justify-center gap-1 bg-[#ffe500] px-5 py-4 text-center text-[#0c0c0c]"
        >
          <span className="text-xl font-black tracking-[0.04em] uppercase">
            {shareFeedback === 'copied'
              ? '✓ Link Copied!'
              : shareFeedback === 'error'
                ? 'Copy failed'
                : 'Share link'}
          </span>
          <span className="font-mono text-[0.72rem] font-bold opacity-85">
            {shareFeedback === 'copied' ? 'Send to friends' : 'Copies shareable URL'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={stats.totalRated === 0}
          className="neo-btn flex flex-1 items-center justify-between gap-4 bg-[#ffffff] px-5 py-3 text-left text-[#0c0c0c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xl font-black leading-tight tracking-[0.04em] uppercase">
              Download
            </span>
            <span className="font-mono text-[0.72rem] font-bold opacity-80">
              {rendering ? 'Rendering...' : 'Save PNG image'}
            </span>
          </div>

          <div className="flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden border-[3px] border-[#0c0c0c] bg-[#181818] shadow-[2px_2px_0_0_#0c0c0c]">
            {rendered?.thumbnailUrl ? (
              <img
                src={rendered.thumbnailUrl}
                alt="Preview of downloadable results image"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <span className="font-mono text-[0.6rem] font-bold text-white">
                PNG
              </span>
            )}
          </div>
        </button>
      </section>

      {/* Top / Bottom Box stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="neo-panel flex flex-col justify-between gap-2 bg-[#22e56b] p-4 text-[#0c0c0c] sm:p-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] uppercase">
            ★ Top Box
          </p>
          {stats.favouriteBox ? (
            <>
              <p className="text-3xl font-black leading-none tracking-[-0.03em] uppercase sm:text-4xl">
                {stats.favouriteBox.collection.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                <span className="border-[2px] border-[#0c0c0c] bg-white px-2 py-0.5 tabular-nums">
                  {stats.favouriteBox.netScore >= 0 ? '+' : ''}
                  {stats.favouriteBox.netScore}
                </span>
                <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 py-0.5 text-white tabular-nums">
                  {stats.favouriteBox.loveCount} 😍
                </span>
              </div>
            </>
          ) : (
            <p className="text-xl font-black">—</p>
          )}
        </article>

        <article className="neo-panel flex flex-col justify-between gap-2 bg-[#ff4d2d] p-4 text-white sm:p-5">
          <p className="font-mono text-xs font-bold tracking-[0.14em] uppercase">
            ✕ Bottom Box
          </p>
          {stats.leastFavouriteBox ? (
            <>
              <p className="text-3xl font-black leading-none tracking-[-0.03em] uppercase sm:text-4xl">
                {stats.leastFavouriteBox.collection.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-[#0c0c0c]">
                <span className="border-[2px] border-[#0c0c0c] bg-white px-2 py-0.5 tabular-nums">
                  {stats.leastFavouriteBox.netScore >= 0 ? '+' : ''}
                  {stats.leastFavouriteBox.netScore}
                </span>
                <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 py-0.5 text-white tabular-nums">
                  {stats.leastFavouriteBox.hateCount} 🤢
                </span>
              </div>
            </>
          ) : (
            <p className="text-xl font-black">—</p>
          )}
        </article>
      </div>

      {/* Per-box score breakdown */}
      <section className="neo-panel bg-white p-4 text-[#0c0c0c] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-black tracking-[0.16em] uppercase">
            Box Scores
          </h3>
          <span className="font-mono text-[0.7rem] font-bold">
            😍 +2 · 🫤 0 · 🤢 -2
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {stats.boxes.map((b) => {
            const total = Math.max(1, b.totalChocolates);
            const lovePct = (b.loveCount / total) * 100;
            const mehPct = (b.mehCount / total) * 100;
            const hatePct = (b.hateCount / total) * 100;

            return (
              <div
                key={b.collection.id}
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-[10rem_1fr_auto] sm:items-center sm:gap-3"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums">
                    #{b.rank}
                  </span>
                  <span
                    className="inline-block h-4 w-4 shrink-0 border-[2px] border-[#0c0c0c]"
                    style={{ backgroundColor: b.collection.bgColor }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-black uppercase tracking-[-0.01em]">
                    {b.collection.shortName}
                  </span>
                </div>

                <div className="flex h-5 w-full overflow-hidden border-[2px] border-[#0c0c0c] bg-[#f4f1e8]">
                  {lovePct > 0 && (
                    <div
                      className="h-full bg-[#22e56b]"
                      style={{ width: `${lovePct}%` }}
                    />
                  )}
                  {mehPct > 0 && (
                    <div
                      className="h-full bg-[#ffe500]"
                      style={{ width: `${mehPct}%` }}
                    />
                  )}
                  {hatePct > 0 && (
                    <div
                      className="h-full bg-[#ff4d2d]"
                      style={{ width: `${hatePct}%` }}
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums sm:justify-end">
                  <span className="min-w-[2.5rem] text-left sm:text-right">
                    {b.netScore >= 0 ? `+${b.netScore}` : b.netScore}
                  </span>
                  <span className="text-[0.68rem] opacity-80">
                    ({b.loveCount}😍 {b.mehCount}🫤 {b.hateCount}🤢)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tier lists — pure emoji + count */}
      <div className="flex flex-col gap-6">
        {tierGroups.map(({ rating, meta, items }) => (
          <section key={rating} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div
                className="neo-surface-card inline-flex items-center gap-2.5 px-3.5 py-2"
                style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
              >
                <span className="text-3xl leading-none" aria-hidden="true">
                  {meta.emoji}
                </span>
                <span className="bg-[#0c0c0c] px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
                  {items.length}
                </span>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="border-[2px] border-dashed border-current/40 px-4 py-3 font-mono text-xs font-bold opacity-70">
                None for {meta.emoji}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((ch) => {
                  const col = COLLECTION_BY_ID[ch.collectionId];
                  const note = (notes[ch.id] || '').trim();
                  return (
                    <article
                      key={ch.id}
                      className="neo-surface-card flex items-center gap-3.5 bg-white p-3 text-[#0c0c0c]"
                    >
                      <div
                        className="flex h-20 w-24 shrink-0 items-center justify-center border-[3px] border-[#0c0c0c] p-1.5"
                        style={{ backgroundColor: col.bgColor }}
                      >
                        <img
                          src={ch.image}
                          alt={ch.name}
                          className="treat-shadow max-h-full max-w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-base font-black leading-tight">
                          {ch.name}
                        </h4>
                        <span
                          className="mt-1 inline-block border-[2px] border-[#0c0c0c] px-1.5 py-0.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.06em]"
                          style={{
                            backgroundColor: col.bgColor,
                            color: col.textColor,
                          }}
                        >
                          {col.shortName}
                        </span>
                        {note && (
                          <p className="mt-1.5 break-words border-l-[3px] border-[#0c0c0c] bg-[#ffe500]/70 px-2 py-1 font-mono text-xs italic text-[#0c0c0c]">
                            “{note}”
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>

      {isSharedView && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onCreateOwn}
            className="neo-btn bg-[#22e56b] px-6 py-3.5 text-base font-black tracking-[0.06em] uppercase text-[#0c0c0c]"
          >
            Create your own →
          </button>
        </div>
      )}
    </div>
  );
}
