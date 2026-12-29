import { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  ChoicesState,
  buildEditUrl,
  buildShareUrl,
  encodeChoices,
  getBaseUrl,
  readRouteFromUrl,
} from './utils/shareCodec';

const DRAFT_KEY = 'chocolate-choice-draft-v1';
const THEME_KEY = 'chocolate-choice-theme-v1';
const OWN_RESULT_KEY = 'chocolate-choice-own-c';
const PICKED_ONCE_KEY = 'chocolate-choice-picked-once-v1';

function loadHasPickedOnce(hasInitialRatings: boolean): boolean {
  if (hasInitialRatings) return true;
  try {
    return localStorage.getItem(PICKED_ONCE_KEY) === '1';
  } catch {
    return false;
  }
}

function loadDraft(): ChoicesState {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return { ratings: {}, notes: {} };
    const parsed = JSON.parse(raw) as Partial<ChoicesState>;
    return {
      ratings: parsed.ratings && typeof parsed.ratings === 'object' ? parsed.ratings : {},
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    };
  } catch {
    return { ratings: {}, notes: {} };
  }
}

function clearDraftStorage(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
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

function isOwnResult(encoded: string | null): boolean {
  if (!encoded) return false;
  try {
    return sessionStorage.getItem(OWN_RESULT_KEY) === encoded;
  } catch {
    return false;
  }
}

function markOwnResult(encoded: string): void {
  try {
    sessionStorage.setItem(OWN_RESULT_KEY, encoded);
  } catch {
    // ignore
  }
}

export function App() {
  const initialRoute = useMemo(() => readRouteFromUrl(), []);

  const [view, setView] = useState<'rate' | 'summary'>(
    initialRoute.mode === 'results' ? 'summary' : 'rate'
  );
  const [isSharedView, setIsSharedView] = useState<boolean>(
    initialRoute.mode === 'results' && !isOwnResult(initialRoute.encoded)
  );

  // Active editor inputs (cleared whenever user navigates to Results)
  const [ratings, setRatings] = useState<Record<string, Rating>>(() => {
    if (initialRoute.mode === 'edit') return initialRoute.state.ratings;
    if (initialRoute.mode === 'results') return {};
    return loadDraft().ratings;
  });
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    if (initialRoute.mode === 'edit') return initialRoute.state.notes;
    if (initialRoute.mode === 'results') return {};
    return loadDraft().notes;
  });

  // Snapshot rendered on the Results page (also used to build the Base64 ?edit= link)
  const [resultsState, setResultsState] = useState<ChoicesState>(() =>
    initialRoute.mode === 'results' ? initialRoute.state : { ratings: {}, notes: {} }
  );

  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);
  const [hasPickedOnce, setHasPickedOnce] = useState<boolean>(() =>
    loadHasPickedOnce(
      initialRoute.mode === 'edit'
        ? Object.keys(initialRoute.state.ratings).length > 0
        : initialRoute.mode === 'rate'
          ? Object.keys(loadDraft().ratings).length > 0
          : false
    )
  );
  const bottomCtaRef = useRef<HTMLDivElement | null>(null);
  const [pickOrder, setPickOrder] = useState<string[]>(() => {
    const src = initialRoute.mode === 'edit' ? initialRoute.state.ratings : initialRoute.mode === 'rate' ? loadDraft().ratings : {};
    return Object.keys(src);
  });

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

  // Persist draft only while actively rating
  useEffect(() => {
    if (view !== 'rate') return;
    try {
      if (Object.keys(ratings).length === 0 && Object.keys(notes).length === 0) {
        localStorage.removeItem(DRAFT_KEY);
      } else {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ratings, notes }));
      }
    } catch {
      // ignore
    }
  }, [ratings, notes, view]);

  // Handle browser Back/Forward across ?c=, ?edit=, and root /
  useEffect(() => {
    const onPopState = () => {
      const route = readRouteFromUrl();
      setOpenCardId(null);
      if (route.mode === 'results') {
        setResultsState(route.state);
        setRatings({});
        setNotes({});
        setPickOrder([]);
        setIsSharedView(!isOwnResult(route.encoded));
        setView('summary');
      } else if (route.mode === 'edit') {
        setRatings(route.state.ratings);
        setNotes(route.state.notes);
        setPickOrder(Object.keys(route.state.ratings));
        setHasReachedEnd(false);
        setIsSharedView(false);
        setView('rate');
      } else {
        setRatings({});
        setNotes({});
        setPickOrder([]);
        setHasReachedEnd(false);
        setIsSharedView(false);
        setView('rate');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const pickedEmojis = useMemo<string[]>(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const id of pickOrder) {
      const r = ratings[id];
      if (r) {
        ordered.push(RATING_META[r].emoji);
        seen.add(id);
      }
    }
    for (const [id, r] of Object.entries(ratings)) {
      if (!seen.has(id)) {
        ordered.push(RATING_META[r].emoji);
      }
    }
    return ordered;
  }, [pickOrder, ratings]);

  const totalRated = pickedEmojis.length;

  // Reveal Results button in the sticky top bar only once user reaches the bottom Results CTA
  useEffect(() => {
    if (view !== 'rate' || totalRated === 0 || hasReachedEnd) return;
    const el = bottomCtaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasReachedEnd(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [view, totalRated, hasReachedEnd]);

  const handleToggleOpen = (id: string) => {
    setOpenCardId((prev) => (prev === id ? null : id));
  };

  const handleSelectRating = (id: string, nextRating: Rating) => {
    const existing = ratings[id];
    if (existing === nextRating) {
      // Tapping active emoji turns it off and clears its note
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
      setPickOrder((prev) => prev.filter((item) => item !== id));
    } else {
      // Set or switch emoji (keeps any existing note)
      setRatings((prev) => ({ ...prev, [id]: nextRating }));
      setPickOrder((prev) => (prev.includes(id) ? prev : [...prev, id]));
      if (!hasPickedOnce) {
        setHasPickedOnce(true);
        try {
          localStorage.setItem(PICKED_ONCE_KEY, '1');
        } catch {
          // ignore
        }
      }
    }
  };

  const handleChangeNote = (id: string, value: string) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
  };

  const handleGoToResults = () => {
    if (totalRated === 0) return;
    const snapshot: ChoicesState = {
      ratings: { ...ratings },
      notes: { ...notes },
    };
    const encoded = encodeChoices(snapshot);
    const resultsUrl = buildShareUrl(snapshot);

    // Save snapshot for Results view, remember as own result in this session, then CLEAR inputs
    setResultsState(snapshot);
    markOwnResult(encoded);
    setRatings({});
    setNotes({});
    setPickOrder([]);
    setOpenCardId(null);
    clearDraftStorage();

    setIsSharedView(false);
    setView('summary');
    window.history.pushState({}, '', resultsUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditChoices = () => {
    const url = buildEditUrl(resultsState);
    setRatings({ ...resultsState.ratings });
    setNotes({ ...resultsState.notes });
    setPickOrder(Object.keys(resultsState.ratings));
    setOpenCardId(null);
    setHasReachedEnd(false);
    setIsSharedView(false);
    setView('rate');
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateOwn = () => {
    const base = getBaseUrl();
    setRatings({});
    setNotes({});
    setPickOrder([]);
    setOpenCardId(null);
    setHasReachedEnd(false);
    clearDraftStorage();
    setIsSharedView(false);
    setView('rate');
    window.history.pushState({}, '', base);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    if (totalRated > 0 && !window.confirm('Clear all your chocolate picks and notes?')) {
      return;
    }
    setRatings({});
    setNotes({});
    setPickOrder([]);
    setOpenCardId(null);
    setHasReachedEnd(false);
    setHasPickedOnce(false);
    clearDraftStorage();
    try {
      localStorage.removeItem(PICKED_ONCE_KEY);
    } catch {
      // ignore
    }
    window.history.replaceState({}, '', getBaseUrl());
  };

  const editUrl = useMemo(() => buildEditUrl(resultsState), [resultsState]);
  const homeUrl = useMemo(() => getBaseUrl(), []);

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

        {view === 'rate' && totalRated > 0 && (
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

      {/* Minimal masthead — title only */}
      <header className="relative z-20 mx-auto max-w-5xl px-3 pt-4 pb-1 sm:px-5 sm:pt-5">
        <h1 className="text-2xl font-black leading-[0.95] tracking-[-0.04em] uppercase sm:text-4xl">
          Rate These Chocolates
        </h1>
      </header>

      {view === 'rate' ? (
        <main className="relative z-10 pb-8">
          <FloatingStepBar
            pickedEmojis={pickedEmojis}
            showResultsButton={hasReachedEnd}
            onResults={handleGoToResults}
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
                  <div className="mb-3.5 flex items-center justify-between gap-2 border-b-[3px] border-[#0c0c0c] pb-2.5 sm:mb-5">
                    <h2
                      id={`section-${collection.id}`}
                      className="text-2xl font-black leading-none tracking-[-0.03em] uppercase sm:text-3xl"
                      style={{
                        color: collection.textColor,
                        textShadow: '3px 3px 0 #0c0c0c',
                      }}
                    >
                      {collection.name}
                    </h2>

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
                        isOpen={openCardId === chocolate.id}
                        showEmojiHint={
                          !hasPickedOnce &&
                          openCardId === chocolate.id &&
                          !ratings[chocolate.id]
                        }
                        onToggleOpen={handleToggleOpen}
                        onSelectRating={handleSelectRating}
                        onChangeNote={handleChangeNote}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Bottom Results CTA — only shown when at least 1 emoji is picked */}
          {totalRated > 0 && (
            <div
              ref={bottomCtaRef}
              className="mx-auto mt-7 mb-2 flex max-w-5xl justify-center px-3 sm:px-5"
            >
              <button
                type="button"
                onClick={handleGoToResults}
                className="neo-btn bg-[#22e56b] px-7 py-3.5 text-base font-black tracking-[0.06em] uppercase text-[#0c0c0c]"
              >
                Results →
              </button>
            </div>
          )}

          <ScrollHint />
        </main>
      ) : (
        <main className="relative z-10">
          <SummaryView
            ratings={resultsState.ratings}
            notes={resultsState.notes}
            theme={theme}
            isSharedView={isSharedView}
            editUrl={editUrl}
            homeUrl={homeUrl}
            onEditChoices={handleEditChoices}
            onStartAgain={handleCreateOwn}
            onCreateOwn={handleCreateOwn}
          />
        </main>
      )}

      {footerBox}
    </div>
  );
}
