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
  isSharedView: boolean;
  onEditChoices: () => void;
  onCreateOwn: () => void;
}

export function SummaryView({
  ratings,
  notes,
  isSharedView,
  onEditChoices,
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
    renderSummaryCard(ratings, notes)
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
  }, [ratings, notes]);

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
        asset = await renderSummaryCard(ratings, notes);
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
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-3 pt-4 pb-16 sm:px-5">
      {/* Shared view banner */}
      {isSharedView && (
        <div className="neo-panel flex flex-wrap items-center justify-between gap-3 bg-[#b7a6ff] p-4 text-[#0c0c0c]">
          <div>
            <p className="font-mono text-[0.72rem] font-bold tracking-[0.1em] uppercase">
              Shared Chocolate Tier List
            </p>
            <p className="mt-0.5 text-lg font-black tracking-[-0.02em]">
              Someone shared their chocolate choices with you.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateOwn}
            className="neo-btn bg-[#ffe500] px-4 py-2.5 text-sm font-black tracking-[0.06em] uppercase text-[#0c0c0c]"
          >
            Create your own →
          </button>
        </div>
      )}

      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold tracking-[0.12em] uppercase text-[#0c0c0c]">
            {isSharedView ? 'Their choices' : 'Your choices'} · {stats.totalRated} rated
          </p>
          <h2 className="mt-1 text-4xl font-black leading-[0.94] tracking-[-0.04em] uppercase sm:text-5xl">
            The Verdict
          </h2>
        </div>

        {!isSharedView && (
          <button
            type="button"
            onClick={onEditChoices}
            className="neo-btn-sm bg-white px-3.5 py-2 font-mono text-xs font-bold tracking-[0.06em] uppercase text-[#0c0c0c]"
          >
            ← Edit choices
          </button>
        )}
      </div>

      {/* Hero Stats: Favourite & Least Favourite Box */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="neo-panel flex flex-col justify-between gap-2 bg-[#22e56b] p-5 text-[#0c0c0c]">
          <p className="font-mono text-xs font-bold tracking-[0.14em] uppercase">
            ★ Favourite Box
          </p>
          {stats.favouriteBox ? (
            <>
              <p className="text-3xl font-black leading-none tracking-[-0.03em] uppercase sm:text-4xl">
                {stats.favouriteBox.collection.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                <span className="border-[2px] border-[#0c0c0c] bg-white px-2 py-0.5 tabular-nums">
                  Score {stats.favouriteBox.netScore >= 0 ? '+' : ''}
                  {stats.favouriteBox.netScore}
                </span>
                <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 py-0.5 text-white tabular-nums">
                  {stats.favouriteBox.loveCount} 😍
                </span>
              </div>
            </>
          ) : (
            <p className="text-xl font-black">No chocolates rated yet</p>
          )}
        </article>

        <article className="neo-panel flex flex-col justify-between gap-2 bg-[#ff4d2d] p-5 text-white">
          <p className="font-mono text-xs font-bold tracking-[0.14em] uppercase">
            ✕ Least Favourite Box
          </p>
          {stats.leastFavouriteBox ? (
            <>
              <p className="text-3xl font-black leading-none tracking-[-0.03em] uppercase sm:text-4xl">
                {stats.leastFavouriteBox.collection.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-[#0c0c0c]">
                <span className="border-[2px] border-[#0c0c0c] bg-white px-2 py-0.5 tabular-nums">
                  Score {stats.leastFavouriteBox.netScore >= 0 ? '+' : ''}
                  {stats.leastFavouriteBox.netScore}
                </span>
                <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 py-0.5 text-white tabular-nums">
                  {stats.leastFavouriteBox.hateCount} 🤢
                </span>
              </div>
            </>
          ) : (
            <p className="text-xl font-black">
              {stats.totalRated === 0 ? 'No chocolates rated yet' : 'Rate 2+ boxes to compare'}
            </p>
          )}
        </article>
      </div>

      {/* Per-box score breakdown */}
      <section className="neo-panel bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-black tracking-[0.16em] uppercase text-[#0c0c0c]">
            Box Score Breakdown
          </h3>
          <span className="font-mono text-[0.7rem] font-bold text-[#0c0c0c]">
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
              <div key={b.collection.id} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0c0c0c] tabular-nums">
                    #{b.rank}
                  </span>
                  <span
                    className="inline-block h-4 w-4 shrink-0 border-[2px] border-[#0c0c0c]"
                    style={{ backgroundColor: b.collection.bgColor }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-black uppercase tracking-[-0.01em] text-[#0c0c0c]">
                    {b.collection.shortName}
                  </span>
                </div>

                <div className="flex h-5 w-full overflow-hidden border-[2px] border-[#0c0c0c] bg-[#f4f1e8]">
                  {lovePct > 0 && (
                    <div
                      className="h-full bg-[#22e56b]"
                      style={{ width: `${lovePct}%` }}
                      title={`${b.loveCount} love`}
                    />
                  )}
                  {mehPct > 0 && (
                    <div
                      className="h-full bg-[#ffe500]"
                      style={{ width: `${mehPct}%` }}
                      title={`${b.mehCount} meh`}
                    />
                  )}
                  {hatePct > 0 && (
                    <div
                      className="h-full bg-[#ff4d2d]"
                      style={{ width: `${hatePct}%` }}
                      title={`${b.hateCount} nope`}
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs font-bold tabular-nums text-[#0c0c0c] sm:justify-end">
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

      {/* Tier lists */}
      <div className="flex flex-col gap-6">
        {tierGroups.map(({ rating, meta, items }) => (
          <section key={rating} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div
                className="neo-card inline-flex items-center gap-2 px-3.5 py-2"
                style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
              >
                <span className="text-2xl leading-none" aria-hidden="true">
                  {meta.emoji}
                </span>
                <span className="text-sm font-black tracking-[0.06em] uppercase sm:text-base">
                  {meta.label}
                </span>
                <span className="bg-[#0c0c0c] px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
                  {items.length}
                </span>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="border-[3px] border-dashed border-[#0c0c0c] bg-white/70 px-4 py-3 font-mono text-xs font-bold text-[#0c0c0c]/70">
                Nothing picked for {meta.emoji} {meta.label.toLowerCase()}.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((ch) => {
                  const col = COLLECTION_BY_ID[ch.collectionId];
                  const note = (notes[ch.id] || '').trim();
                  return (
                    <article
                      key={ch.id}
                      className="neo-card flex items-center gap-3.5 bg-white p-3"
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
                        <h4 className="text-base font-black leading-tight text-[#0c0c0c]">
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
                          <p className="mt-1.5 break-words border-l-[3px] border-[#0c0c0c] bg-[#ffe500]/55 px-2 py-1 font-mono text-xs italic text-[#0c0c0c]">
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

      {/* Action CTAs: Share & Download image with live thumbnail preview (matches Wireframe 3) */}
      <div className="neo-panel mt-2 flex flex-col gap-3 bg-[#00d3c1] p-4 sm:flex-row sm:items-stretch sm:justify-center sm:p-5">
        <button
          type="button"
          onClick={handleShare}
          className="neo-btn flex flex-1 flex-col items-center justify-center gap-1 bg-[#ffe500] px-5 py-4 text-center text-[#0c0c0c]"
        >
          <span className="text-lg font-black tracking-[0.04em] uppercase">
            {shareFeedback === 'copied'
              ? '✓ Link Copied!'
              : shareFeedback === 'error'
                ? 'Copy failed — try URL'
                : 'Share'}
          </span>
          <span className="font-mono text-[0.7rem] font-bold opacity-85">
            {shareFeedback === 'copied'
              ? 'Send it to your friends'
              : 'URL encodes your picks & notes'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={stats.totalRated === 0}
          className="neo-btn flex flex-1 items-center justify-between gap-4 bg-[#ffe500] px-5 py-3 text-left text-[#0c0c0c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex flex-col gap-1">
            <span className="text-lg font-black leading-tight tracking-[0.04em] uppercase">
              Download image
            </span>
            <span className="font-mono text-[0.7rem] font-bold opacity-85">
              {rendering ? 'Rendering preview...' : 'Save PNG poster'}
            </span>
          </div>

          {/* Live miniature preview thumbnail inside the button */}
          <div className="flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden border-[3px] border-[#0c0c0c] bg-[#f4f1e8] shadow-[2px_2px_0_0_#0c0c0c]">
            {rendered?.thumbnailUrl ? (
              <img
                src={rendered.thumbnailUrl}
                alt="Preview of downloadable summary poster"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <span className="font-mono text-[0.6rem] font-bold text-[#0c0c0c]">
                PNG
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Bottom CTA for shared view */}
      {isSharedView && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onCreateOwn}
            className="neo-btn bg-[#22e56b] px-6 py-3.5 text-base font-black tracking-[0.06em] uppercase text-[#0c0c0c]"
          >
            Make your own chocolate tier list →
          </button>
        </div>
      )}
    </div>
  );
}
