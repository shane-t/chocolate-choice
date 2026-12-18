import { useEffect, useMemo, useState } from 'react';
import { ChocolateCard } from './components/ChocolateCard';
import { FloatingStepBar } from './components/FloatingStepBar';
import { PixelSnow, isDecemberNow } from './components/PixelSnow';
import { ScrollHint } from './components/ScrollHint';
import { SummaryView } from './components/SummaryView';
import {
  COLLECTIONS,
  RATING_META,
  Rating,
  getChocolatesByCollection,
} from './data/chocolates';
import { readSharedChoicesFromUrl } from './utils/shareCodec';

const DRAFT_KEY = 'chocolate-choice-draft-v1';

interface DraftData {
  ratings: Record<string, Rating>;
  notes: Record<string, string>;
}

function loadDraft(): DraftData {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return { ratings: {}, notes: {} };
    const parsed = JSON.parse(raw) as Partial<DraftData>;
    return {
      ratings: parsed.ratings && typeof parsed.ratings === 'object' ? parsed.ratings : {},
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    };
  } catch {
    return { ratings: {}, notes: {} };
  }
}

export function App() {
  const initialShared = useMemo(() => readSharedChoicesFromUrl(), []);

  const [isSharedView, setIsSharedView] = useState(initialShared.hadParam);
  const [view, setView] = useState<'rate' | 'summary'>(
    initialShared.hadParam ? 'summary' : 'rate'
  );
  const [activeStep, setActiveStep] = useState<Rating>('love');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [ratings, setRatings] = useState<Record<string, Rating>>(() =>
    initialShared.hadParam ? initialShared.state.ratings : loadDraft().ratings
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    initialShared.hadParam ? initialShared.state.notes : loadDraft().notes
  );

  // Pixel snow auto-on during December, toggleable anytime
  const [snowEnabled, setSnowEnabled] = useState<boolean>(() => isDecemberNow());

  // Persist draft when not viewing a shared URL
  useEffect(() => {
    if (isSharedView) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ratings, notes }));
    } catch {
      // ignore storage quota / privacy mode errors
    }
  }, [ratings, notes, isSharedView]);

  const counts = useMemo<Record<Rating, number>>(() => {
    const c: Record<Rating, number> = { love: 0, meh: 0, hate: 0 };
    for (const r of Object.values(ratings)) {
      c[r]++;
    }
    return c;
  }, [ratings]);

  const totalRated = counts.love + counts.meh + counts.hate;

  const handleTapChocolate = (id: string) => {
    const existing = ratings[id];
    if (!existing) {
      // Unrated: stamp current step's emoji and open inline yellow note input
      setRatings((prev) => ({ ...prev, [id]: activeStep }));
      setExpandedId(id);
    } else {
      // Already rated: toggle inline quick-switcher & note editor
      setExpandedId((prev) => (prev === id ? null : id));
    }
  };

  const handleSetRating = (id: string, nextRating: Rating) => {
    setRatings((prev) => ({ ...prev, [id]: nextRating }));
  };

  const handleClearRating = (id: string) => {
    setRatings((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setNotes((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    if (expandedId === id) setExpandedId(null);
  };

  const handleChangeNote = (id: string, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
  };

  const handleNextStep = () => {
    setExpandedId(null);
    if (activeStep === 'love') {
      setActiveStep('meh');
    } else if (activeStep === 'meh') {
      setActiveStep('hate');
    } else {
      setView('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectStep = (step: Rating) => {
    setActiveStep(step);
    setExpandedId(null);
  };

  const handleReset = () => {
    if (totalRated > 0 && !window.confirm('Clear all your chocolate picks and notes?')) {
      return;
    }
    setRatings({});
    setNotes({});
    setExpandedId(null);
    setActiveStep('love');
    setView('rate');
  };

  const handleCreateOwn = () => {
    // Strip ?c= from URL so the user starts fresh (or restores their own draft)
    const url = new URL(window.location.href);
    url.searchParams.delete('c');
    url.hash = '';
    window.history.replaceState({}, '', url.toString());

    const draft = loadDraft();
    setRatings(draft.ratings);
    setNotes(draft.notes);
    setIsSharedView(false);
    setActiveStep('love');
    setView('rate');
    setExpandedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeMeta = RATING_META[activeStep];

  return (
    <div className="paper-grid relative min-h-svh text-[#0c0c0c]">
      <PixelSnow enabled={snowEnabled} />

      {/* Top masthead bar */}
      <header className="relative z-20 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-3 pt-4 pb-2 sm:px-5 sm:pt-5">
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] font-bold tracking-[0.14em] uppercase text-[#0c0c0c]">
            Quality Street · Roses · Heroes · Celebrations
          </p>
          <h1 className="mt-0.5 text-2xl font-black leading-[0.95] tracking-[-0.04em] uppercase sm:text-4xl">
            Chocolate Choices
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSnowEnabled((s) => !s)}
            aria-pressed={snowEnabled}
            className="neo-btn-sm flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[0.72rem] font-bold tracking-[0.06em] uppercase"
            style={{
              backgroundColor: snowEnabled ? '#00d3c1' : '#ffffff',
              color: '#0c0c0c',
            }}
          >
            <span aria-hidden="true">❄</span>
            <span>Snow {snowEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {!isSharedView && view === 'rate' && totalRated > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="neo-btn-sm bg-white px-2.5 py-1.5 font-mono text-[0.72rem] font-bold tracking-[0.06em] uppercase text-[#0c0c0c]"
            >
              Reset
            </button>
          )}
        </div>
      </header>

      {view === 'rate' ? (
        <main className="relative z-10 pb-24">
          <FloatingStepBar
            activeStep={activeStep}
            onSelectStep={handleSelectStep}
            counts={counts}
            onNext={handleNextStep}
          />

          {/* Compact how-to tags */}
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-3 pt-2 pb-3 sm:px-5">
            <span className="border-[2px] border-[#0c0c0c] bg-[#0c0c0c] px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-white">
              Tap to stamp {activeMeta.emoji}
            </span>
            <span className="border-[2px] border-[#0c0c0c] bg-[#ffe500] px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#0c0c0c]">
              Tap again to switch / note
            </span>
            {totalRated > 0 && (
              <button
                type="button"
                onClick={() => {
                  setExpandedId(null);
                  setView('summary');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="border-[2px] border-[#0c0c0c] bg-white px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#0c0c0c] underline decoration-2 underline-offset-2 cursor-pointer"
              >
                {totalRated} rated · jump to summary
              </button>
            )}
          </div>

          {/* 4 brand-colored collection sections */}
          <div className="mx-auto flex max-w-5xl flex-col gap-6 px-3 sm:gap-8 sm:px-5">
            {COLLECTIONS.map((collection) => {
              const items = getChocolatesByCollection(collection.id);
              const boxRated = items.filter((i) => Boolean(ratings[i.id])).length;

              return (
                <section
                  key={collection.id}
                  aria-labelledby={`section-${collection.id}`}
                  className="neo-panel p-4 sm:p-6"
                  style={{
                    backgroundColor: collection.bgColor,
                    color: collection.textColor,
                  }}
                >
                  {/* Section header */}
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-[#0c0c0c] pb-3 sm:mb-5">
                    <div>
                      <p
                        className="font-mono text-[0.7rem] font-bold tracking-[0.14em] uppercase"
                        style={{ color: collection.eyebrowColor }}
                      >
                        {collection.maker} · {items.length} treats
                      </p>
                      <h2
                        id={`section-${collection.id}`}
                        className="mt-0.5 text-2xl font-black leading-none tracking-[-0.03em] uppercase sm:text-3xl"
                        style={{
                          color: collection.textColor,
                          textShadow: '3px 3px 0 #0c0c0c',
                        }}
                      >
                        {collection.name}
                      </h2>
                    </div>

                    <span
                      className="border-[3px] border-[#0c0c0c] px-2.5 py-1 font-mono text-xs font-bold tabular-nums shadow-[3px_3px_0_0_#0c0c0c]"
                      style={{
                        backgroundColor: collection.accentColor,
                        color: collection.accentTextColor,
                      }}
                    >
                      {boxRated}/{items.length} rated
                    </span>
                  </div>

                  {/* Chocolates grid — transparent PNGs directly on brand color */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
                    {items.map((chocolate) => (
                      <ChocolateCard
                        key={chocolate.id}
                        chocolate={chocolate}
                        rating={ratings[chocolate.id]}
                        note={notes[chocolate.id] || ''}
                        activeStep={activeStep}
                        isExpanded={expandedId === chocolate.id}
                        onTap={handleTapChocolate}
                        onSetRating={handleSetRating}
                        onClearRating={handleClearRating}
                        onChangeNote={handleChangeNote}
                        onCloseEditor={() => setExpandedId(null)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Bottom finish button */}
          <div className="mx-auto mt-8 flex max-w-5xl justify-center px-3 sm:px-5">
            <button
              type="button"
              onClick={handleNextStep}
              className="neo-btn px-7 py-4 text-base font-black tracking-[0.06em] uppercase text-[#0c0c0c] sm:text-lg"
              style={{
                backgroundColor:
                  activeStep === 'hate' ? '#22e56b' : '#ffe500',
              }}
            >
              {activeStep === 'love'
                ? `Done with ${RATING_META.love.emoji}? Next: ${RATING_META.meh.emoji} →`
                : activeStep === 'meh'
                  ? `Done with ${RATING_META.meh.emoji}? Next: ${RATING_META.hate.emoji} →`
                  : 'Finish & see summary →'}
            </button>
          </div>

          <ScrollHint />
        </main>
      ) : (
        <main className="relative z-10">
          <SummaryView
            ratings={ratings}
            notes={notes}
            isSharedView={isSharedView}
            onEditChoices={() => {
              setView('rate');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCreateOwn={handleCreateOwn}
          />
        </main>
      )}
    </div>
  );
}
