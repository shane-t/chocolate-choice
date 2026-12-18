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
const THEME_KEY = 'chocolate-choice-theme-v1';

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

function loadTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function App() {
  const initialShared = useMemo(() => readSharedChoicesFromUrl(), []);

  const [isSharedView, setIsSharedView] = useState(initialShared.hadParam);
  const [view, setView] = useState<'rate' | 'summary'>(
    initialShared.hadParam ? 'summary' : 'rate'
  );
  const [activeStep, setActiveStep] = useState<Rating>('love');

  const [ratings, setRatings] = useState<Record<string, Rating>>(() =>
    initialShared.hadParam ? initialShared.state.ratings : loadDraft().ratings
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    initialShared.hadParam ? initialShared.state.notes : loadDraft().notes
  );

  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [snowEnabled, setSnowEnabled] = useState<boolean>(() => isDecemberNow());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (isSharedView) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ratings, notes }));
    } catch {
      // ignore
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

  // Stage-locked tap: unrated -> stamp current step; same step -> unselect; other step -> no-op
  const handleTapChocolate = (id: string) => {
    const existing = ratings[id];
    if (!existing) {
      setRatings((prev) => ({ ...prev, [id]: activeStep }));
    } else if (existing === activeStep) {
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
    }
  };

  const handleChangeNote = (id: string, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
  };

  const handleBackStep = () => {
    if (activeStep === 'hate') {
      setActiveStep('meh');
    } else if (activeStep === 'meh') {
      setActiveStep('love');
    }
  };

  const handleNextStep = () => {
    if (activeStep === 'love') {
      setActiveStep('meh');
    } else if (activeStep === 'meh') {
      setActiveStep('hate');
    } else {
      setView('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    if (totalRated > 0 && !window.confirm('Clear all your chocolate picks and notes?')) {
      return;
    }
    setRatings({});
    setNotes({});
    setActiveStep('love');
    setView('rate');
  };

  const handleCreateOwn = () => {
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerBox = (
    <footer className="relative z-10 mx-auto w-full max-w-5xl px-3 pt-2 pb-10 sm:px-5">
      <div
        className="flex flex-wrap items-center justify-center gap-2 border-[2px] px-3 py-2.5 sm:justify-between"
        style={{
          borderColor: theme === 'dark' ? 'rgba(244,241,232,0.28)' : 'rgba(12,12,12,0.25)',
          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(12,12,12,0.03)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-pressed={theme === 'dark'}
            className="cursor-pointer border-[2px] px-2.5 py-1 font-mono text-[0.7rem] font-bold tracking-[0.06em] uppercase"
            style={{
              borderColor: theme === 'dark' ? '#f4f1e8' : '#0c0c0c',
              backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
              color: theme === 'dark' ? '#f4f1e8' : '#0c0c0c',
            }}
          >
            {theme === 'dark' ? '🌙 Dark' : '☀ Light'}
          </button>

          <button
            type="button"
            onClick={() => setSnowEnabled((s) => !s)}
            aria-pressed={snowEnabled}
            className="cursor-pointer border-[2px] px-2.5 py-1 font-mono text-[0.7rem] font-bold tracking-[0.06em] uppercase"
            style={{
              borderColor: theme === 'dark' ? '#f4f1e8' : '#0c0c0c',
              backgroundColor: snowEnabled ? '#00d3c1' : theme === 'dark' ? '#1e1e1e' : '#ffffff',
              color: snowEnabled ? '#0c0c0c' : theme === 'dark' ? '#f4f1e8' : '#0c0c0c',
            }}
          >
            ❄ Snow {snowEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {!isSharedView && view === 'rate' && totalRated > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer border-[2px] px-2.5 py-1 font-mono text-[0.7rem] font-bold tracking-[0.06em] uppercase"
            style={{
              borderColor: theme === 'dark' ? 'rgba(244,241,232,0.5)' : 'rgba(12,12,12,0.5)',
              color: theme === 'dark' ? '#f4f1e8' : '#0c0c0c',
            }}
          >
            Reset
          </button>
        )}
      </div>
    </footer>
  );

  return (
    <div className="paper-grid relative min-h-svh">
      <PixelSnow enabled={snowEnabled} />

      {/* Clean minimal masthead */}
      <header className="relative z-20 mx-auto max-w-5xl px-3 pt-4 pb-1 sm:px-5 sm:pt-5">
        <p className="font-mono text-[0.66rem] font-bold tracking-[0.14em] uppercase opacity-75">
          Quality Street · Roses · Heroes · Celebrations
        </p>
        <h1 className="mt-0.5 text-2xl font-black leading-[0.95] tracking-[-0.04em] uppercase sm:text-4xl">
          Chocolate Choices
        </h1>
      </header>

      {view === 'rate' ? (
        <main className="relative z-10 pb-8">
          <FloatingStepBar
            activeStep={activeStep}
            counts={counts}
            onBack={handleBackStep}
            onNext={handleNextStep}
          />

          {/* 4 brand-colored collection sections */}
          <div className="mx-auto mt-2 flex max-w-5xl flex-col gap-5 px-3 sm:mt-3 sm:gap-7 sm:px-5">
            {COLLECTIONS.map((collection) => {
              const items = getChocolatesByCollection(collection.id);
              const boxRated = items.filter((i) => Boolean(ratings[i.id])).length;

              return (
                <section
                  key={collection.id}
                  aria-labelledby={`section-${collection.id}`}
                  className="neo-panel p-3.5 sm:p-6"
                  style={{
                    backgroundColor: collection.bgColor,
                    color: collection.textColor,
                  }}
                >
                  <div className="mb-3.5 flex items-end justify-between gap-2 border-b-[3px] border-[#0c0c0c] pb-2.5 sm:mb-5">
                    <div>
                      <p
                        className="font-mono text-[0.68rem] font-bold tracking-[0.14em] uppercase"
                        style={{ color: collection.eyebrowColor }}
                      >
                        {collection.maker} · {items.length}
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
                      className="border-[3px] border-[#0c0c0c] px-2 py-0.5 font-mono text-xs font-bold tabular-nums shadow-[3px_3px_0_0_#0c0c0c]"
                      style={{
                        backgroundColor: collection.accentColor,
                        color: collection.accentTextColor,
                      }}
                    >
                      {boxRated}/{items.length}
                    </span>
                  </div>

                  {/* Mobile-first 2-column grid, 3-col sm, 4-col md */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
                    {items.map((chocolate) => (
                      <ChocolateCard
                        key={chocolate.id}
                        chocolate={chocolate}
                        rating={ratings[chocolate.id]}
                        note={notes[chocolate.id] || ''}
                        activeStep={activeStep}
                        onTap={handleTapChocolate}
                        onChangeNote={handleChangeNote}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Bottom step button */}
          <div className="mx-auto mt-7 mb-2 flex max-w-5xl justify-center px-3 sm:px-5">
            <button
              type="button"
              onClick={handleNextStep}
              className="neo-btn px-7 py-3.5 text-base font-black tracking-[0.06em] uppercase text-[#0c0c0c]"
              style={{
                backgroundColor:
                  activeStep === 'hate' ? '#22e56b' : '#ffe500',
              }}
            >
              {activeStep === 'love'
                ? `Next ${RATING_META.meh.emoji} →`
                : activeStep === 'meh'
                  ? `Next ${RATING_META.hate.emoji} →`
                  : 'Results →'}
            </button>
          </div>

          <ScrollHint />
        </main>
      ) : (
        <main className="relative z-10">
          <SummaryView
            ratings={ratings}
            notes={notes}
            theme={theme}
            isSharedView={isSharedView}
            onEditChoices={() => {
              setView('rate');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCreateOwn={handleCreateOwn}
          />
        </main>
      )}

      {footerBox}
    </div>
  );
}
