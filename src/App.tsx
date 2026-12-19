import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { RotateCcw, Search, Undo2, X } from 'lucide-react';
import { BoardsStrip } from './components/BoardsStrip';
import { BottomDock, type DockActiveSlot } from './components/BottomDock';
import { CanvasStudio } from './components/CanvasStudio';
import { CreateBoardModal } from './components/CreateBoardModal';
import { CreatePinModal } from './components/CreatePinModal';
import { CreditBadge } from './components/CreditBadge';
import { DreamyBackground } from './components/DreamyBackground';
import { DreamyScrapbookOverlay } from './components/DreamyScrapbookOverlay';
import { SparkleStar } from './components/Icons';
import { LiquidButton } from './components/LiquidButton';
import { ParticleEffects, type EffectsOverlayHandle } from './components/ParticleEffects';
import { PhotoTrailOverlay } from './components/PhotoTrailOverlay';
import { PinCard } from './components/PinCard';
import { PinDetailModal } from './components/PinDetailModal';
import { PondRippleCanvas } from './components/PondRippleCanvas';
import { SavedBoardsModal } from './components/SavedBoardsModal';
import { SparkleTrailCanvas } from './components/SparkleTrailCanvas';
import { TopNav } from './components/TopNav';
import { DEFAULT_BOARDS, SEED_PINS } from './data/seedData';
import {
  CATEGORIES,
  type AppTab,
  type Board,
  type BurstOrigin,
  type CanvasItem,
  type CanvasSurface,
  type Category,
  type Pin,
  type ShatterRect,
  type VibeTheme,
} from './types/moodboard';
import {
  addCommentToPin,
  filterPins,
  quickToggleSave,
  removePinById,
  restorePinAtIndex,
  togglePinInBoard,
} from './utils/moodboardLogic';
import type { ScrapbookPolaroid } from './utils/scrapbookLogic';
import { nextVibeTheme, seedInitialCanvasItems, VIBE_THEMES } from './utils/studioLogic';
import {
  loadBoards,
  loadCanvasItems,
  loadCanvasSurface,
  loadPins,
  loadScrapbookItems,
  loadVibeTheme,
  saveBoards,
  saveCanvasItems,
  saveCanvasSurface,
  savePins,
  saveScrapbookItems,
  saveVibeTheme,
} from './utils/storage';

interface UndoEntry {
  pin: Pin;
  index: number;
}

interface ToastState {
  message: string;
  undoKind?: 'pin' | 'canvas';
}

export default function App() {
  const effectsRef = useRef<EffectsOverlayHandle | null>(null);
  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const vibePulseRef = useRef<number | null>(null);

  const [boards, setBoards] = useState<Board[]>(() => loadBoards());
  const [pins, setPins] = useState<Pin[]>(() => loadPins());
  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [vibe, setVibe] = useState<VibeTheme>(() => loadVibeTheme());
  const [vibeFlash, setVibeFlash] = useState(false);

  const [canvasSurface, setCanvasSurface] = useState<CanvasSurface>(() => loadCanvasSurface());
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>(() => {
    const saved = loadCanvasItems();
    if (saved !== null) return saved;
    const initialSavedPins = loadPins().filter((p) => p.boardIds.length > 0);
    return seedInitialCanvasItems(initialSavedPins);
  });
  const [lastClearedCanvas, setLastClearedCanvas] = useState<CanvasItem[] | null>(null);

  const [scrapbookOpen, setScrapbookOpen] = useState(false);
  const [scrapbookItems, setScrapbookItems] = useState<ScrapbookPolaroid[]>(() =>
    loadScrapbookItems()
  );
  const [highlightPaletteSignal, setHighlightPaletteSignal] = useState(0);

  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [createPinOpen, setCreatePinOpen] = useState(false);
  const [savedBoardsOpen, setSavedBoardsOpen] = useState(false);
  const [photoTrailEnabled, setPhotoTrailEnabled] = useState(true);
  const [lastDeleted, setLastDeleted] = useState<UndoEntry | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveBoards(boards);
  }, [boards]);

  useEffect(() => {
    savePins(pins);
  }, [pins]);

  useEffect(() => {
    saveVibeTheme(vibe);
    document.documentElement.dataset.vibe = vibe;
  }, [vibe]);

  useEffect(() => {
    saveCanvasSurface(canvasSurface);
  }, [canvasSurface]);

  useEffect(() => {
    saveCanvasItems(canvasItems);
  }, [canvasItems]);

  useEffect(() => {
    saveScrapbookItems(scrapbookItems);
  }, [scrapbookItems]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (vibePulseRef.current) window.clearTimeout(vibePulseRef.current);
    };
  }, []);

  const showToast = useCallback((message: string, undoKind?: 'pin' | 'canvas') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoKind });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      if (undoKind === 'pin') setLastDeleted(null);
      if (undoKind === 'canvas') setLastClearedCanvas(null);
    }, undoKind ? 5500 : 2800);
  }, []);

  const filteredPins = useMemo(
    () =>
      filterPins(pins, {
        category: activeCategory,
        searchQuery,
        activeBoardId,
      }),
    [pins, activeCategory, searchQuery, activeBoardId]
  );

  const savedPins = useMemo(
    () => pins.filter((p) => p.boardIds.length > 0),
    [pins]
  );

  const trailImages = useMemo(
    () => pins.filter((p) => p.mediaType === 'image' && Boolean(p.imageSrc)).map((p) => p.imageSrc!),
    [pins]
  );

  const anyModalOpen =
    Boolean(selectedPinId) ||
    createBoardOpen ||
    createPinOpen ||
    savedBoardsOpen ||
    scrapbookOpen;

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? null,
    [boards, activeBoardId]
  );

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedPinId) ?? null,
    [pins, selectedPinId]
  );

  const totalSavedCount = savedPins.length;

  const dockActiveSlot: DockActiveSlot = scrapbookOpen
    ? 'scrapbook'
    : savedBoardsOpen
      ? 'saved'
      : selectedPinId
        ? 'palettes'
        : vibeFlash
          ? 'home'
          : 'home';

  const handleResetHome = () => {
    setActiveTab('discover');
    setSavedBoardsOpen(false);
    setCreatePinOpen(false);
    setScrapbookOpen(false);
    setSelectedPinId(null);
    setActiveCategory('All');
    setActiveBoardId(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDockSearch = () => {
    setScrapbookOpen(false);
    setSavedBoardsOpen(false);
    setSelectedPinId(null);
    setActiveTab('discover');
    window.setTimeout(() => {
      const desktopEl = desktopSearchRef.current;
      const mobileEl = mobileSearchRef.current;
      if (desktopEl && desktopEl.offsetParent !== null) {
        desktopEl.focus({ preventScroll: false });
        desktopEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (mobileEl) {
        mobileEl.focus({ preventScroll: false });
        mobileEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 40);
  };

  const handleDockPalettes = () => {
    setScrapbookOpen(false);
    setSavedBoardsOpen(false);
    if (!selectedPinId) {
      const target = filteredPins[0] ?? pins[0];
      if (!target) {
        showToast('Add a pin to inspect its color palette');
        return;
      }
      setSelectedPinId(target.id);
      window.setTimeout(() => {
        setHighlightPaletteSignal((n) => n + 1);
      }, 220);
      return;
    }
    setHighlightPaletteSignal((n) => n + 1);
  };

  const handleCycleVibe = () => {
    const next = nextVibeTheme(vibe);
    setVibe(next);
    setVibeFlash(true);
    if (vibePulseRef.current) window.clearTimeout(vibePulseRef.current);
    vibePulseRef.current = window.setTimeout(() => setVibeFlash(false), 620);
    const label = VIBE_THEMES.find((v) => v.id === next)?.label ?? next;
    showToast(`Switched vibe to ${label}`);
  };

  const handleOpenPin = (pin: Pin, origin: BurstOrigin) => {
    effectsRef.current?.triggerHeartBurst(origin);
    setSelectedPinId(pin.id);
  };

  const handleQuickSave = (pin: Pin, origin: BurstOrigin) => {
    const targetBoardId = activeBoardId ?? boards[0]?.id ?? DEFAULT_BOARDS[0].id;
    const result = quickToggleSave(pins, pin.id, targetBoardId);
    setPins(result.pins);

    if (result.savedNow) {
      effectsRef.current?.triggerSaveHearts(origin);
      const boardName = boards.find((b) => b.id === targetBoardId)?.name ?? 'your board';
      showToast(`Saved "${pin.title}" to ${boardName}`);
    } else {
      showToast(`Removed "${pin.title}" from saved boards`);
    }
  };

  const handleTogglePinBoard = (pinId: string, boardId: string, origin: BurstOrigin) => {
    const current = pins.find((p) => p.id === pinId);
    const willAdd = current ? !current.boardIds.includes(boardId) : false;
    setPins((prev) => togglePinInBoard(prev, pinId, boardId));
    if (willAdd) {
      effectsRef.current?.triggerSaveHearts(origin);
    }
  };

  const handleCopyHex = async (hex: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
      }
    } catch {
      // Clipboard may be restricted in sandboxed preview iframes
    }
    showToast(`copied ${hex} ✦`);
  };

  const handleSharePin = async (pin: Pin) => {
    const shareText = `${pin.title} — ${pin.category} on Serein`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    showToast(`Link copied for "${pin.title}"`);
  };

  const handleDeletePin = (pin: Pin, rect: ShatterRect) => {
    effectsRef.current?.triggerGlassShatter(rect);
    const { pins: nextPins, removed, index } = removePinById(pins, pin.id);
    if (removed) {
      setPins(nextPins);
      setLastDeleted({ pin: removed, index });
      if (selectedPinId === pin.id) setSelectedPinId(null);
      showToast(`Shattered "${removed.title}"`, 'pin');
    }
  };

  const handleUndoAction = () => {
    if (toast?.undoKind === 'pin' && lastDeleted) {
      setPins((prev) => restorePinAtIndex(prev, lastDeleted.pin, lastDeleted.index));
      showToast(`Restored "${lastDeleted.pin.title}"`);
      setLastDeleted(null);
      return;
    }
    if (toast?.undoKind === 'canvas' && lastClearedCanvas) {
      setCanvasItems(lastClearedCanvas);
      showToast('Restored your Canvas Studio collage');
      setLastClearedCanvas(null);
    }
  };

  const handleClearCanvas = () => {
    if (canvasItems.length === 0) {
      showToast('Your canvas is already clear');
      return;
    }
    setLastClearedCanvas(canvasItems);
    setCanvasItems([]);
    showToast('Cleared Canvas Studio', 'canvas');
  };

  const handleAddComment = (pinId: string, text: string) => {
    const result = addCommentToPin(pins, pinId, text);
    if (!result.error) {
      setPins(result.pins);
    }
    return { error: result.error };
  };

  const handleCreateBoard = (board: Board) => {
    setBoards((prev) => [...prev, board]);
    showToast(`Created board "${board.name}"`);
  };

  const handleCreatePin = (pin: Pin) => {
    setPins((prev) => [pin, ...prev]);
    effectsRef.current?.triggerHeartBurst({
      x: Math.round(window.innerWidth / 2),
      y: Math.round(window.innerHeight * 0.42),
    });
    showToast(`Added "${pin.title}" to Serein`);
  };

  const handleDeleteBoard = (boardId: string) => {
    const target = boards.find((b) => b.id === boardId);
    if (!target || target.isDefault) return;
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
    setPins((prev) =>
      prev.map((p) => ({
        ...p,
        boardIds: p.boardIds.filter((id) => id !== boardId),
      }))
    );
    if (activeBoardId === boardId) setActiveBoardId(null);
    showToast(`Removed board "${target.name}"`);
  };

  const handleRestoreAllSeedPins = () => {
    setPins(SEED_PINS);
    setBoards(DEFAULT_BOARDS);
    setCanvasItems(seedInitialCanvasItems(SEED_PINS));
    handleResetHome();
    showToast('Restored the full Serein gallery');
  };

  const currentVibeBg = VIBE_THEMES.find((v) => v.id === vibe)?.bg ?? '#FFF2F6';

  return (
    <MotionConfig reducedMotion="user">
    <div
      data-vibe={vibe}
      className="relative min-h-screen transition-colors duration-500"
      style={{ backgroundColor: currentVibeBg }}
    >
      {/* Ambient floating iridescent bubbles & star sparkles (pure CSS) */}
      <DreamyBackground />

      {/* Interactive Pond Ripple Water-Touch HTML5 Canvas overlay (pointer-events-none, idle-paused) */}
      <PondRippleCanvas />

      {/* Floating miniature Polaroid Photo Trail overlay (pointer-events-none, max 9 visible) */}
      <PhotoTrailOverlay
        images={trailImages}
        enabled={photoTrailEnabled}
        paused={anyModalOpen || activeTab === 'studio'}
      />

      {/* Pastel glyph Sparkle Trail Canvas (✦ ✧ ✨ 🌸, pointer-events-none, touchmove-ready) */}
      <SparkleTrailCanvas />

      {/* Full-viewport pure CSS particle layer for glass-shatter & heart bursts (idle = unmounted) */}
      <ParticleEffects ref={effectsRef} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchInputRef={desktopSearchRef}
          totalSavedCount={totalSavedCount}
          boardCount={boards.length}
          photoTrailEnabled={photoTrailEnabled}
          onTogglePhotoTrail={() => {
            setPhotoTrailEnabled((prev) => {
              const next = !prev;
              showToast(`Photo Trail turned ${next ? 'ON' : 'OFF'}`);
              return next;
            });
          }}
          onOpenCreateBoard={() => setCreateBoardOpen(true)}
          onOpenSavedBoards={() => setSavedBoardsOpen(true)}
          onResetHome={handleResetHome}
        />

        <main className="flex-1 pb-36">
          {activeTab === 'studio' ? (
            <CanvasStudio
              items={canvasItems}
              savedPins={savedPins}
              allPins={pins}
              surface={canvasSurface}
              onSurfaceChange={setCanvasSurface}
              onItemsChange={setCanvasItems}
              onClear={handleClearCanvas}
              onOpenPin={(pin) => setSelectedPinId(pin.id)}
              onNotify={(msg) => showToast(msg)}
            />
          ) : (
            <>
              {/* Mobile/tablet search input inside normal flow to keep sticky header compact */}
              <div className="px-4 pt-4 lg:hidden">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a06b82]"
                    aria-hidden="true"
                  />
                  <input
                    ref={mobileSearchRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search your dream aesthetic..."
                    aria-label="Search your dream aesthetic"
                    className="w-full rounded-full border border-white/95 bg-white/80 py-2.5 pl-11 pr-9 text-sm text-[#3d2130] placeholder:text-[#9c7285] shadow-sm focus:border-[#e6a9c0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ffe4ed]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8c6377]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Saved Boards mini visual switcher */}
              <BoardsStrip
                boards={boards}
                pins={pins}
                activeBoardId={activeBoardId}
                onSelectBoard={setActiveBoardId}
              />

              {/* Quick Category Pills Bar */}
              <nav
                aria-label="Aesthetic categories"
                className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8"
              >
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2 pt-1">
                  {CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <LiquidButton
                        key={category}
                        type="button"
                        onClick={() => setActiveCategory(category)}
                        aria-pressed={isActive}
                        className={`whitespace-nowrap shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/70 sm:text-[13px] ${
                          isActive
                            ? 'border border-[#d88fad] text-white shadow-[0_8px_20px_-8px_rgba(200,92,130,0.58)]'
                            : 'border border-white/90 bg-white/68 text-[#5c3246] shadow-[0_4px_12px_-6px_rgba(176,98,130,0.18)] hover:border-[#e7b5c9] hover:bg-white/92'
                        }`}
                        style={isActive ? { background: 'var(--vibe-gradient)' } : undefined}
                      >
                        {category}
                      </LiquidButton>
                    );
                  })}
                </div>
              </nav>

              {/* Subtle contextual gallery header */}
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-2 px-4 pb-4 pt-4 sm:px-6 lg:px-8">
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-[#3d2130] sm:text-3xl">
                    {activeBoard ? (
                      <>
                        <span aria-hidden="true" className="mr-2">
                          {activeBoard.emoji}
                        </span>
                        {activeBoard.name}
                      </>
                    ) : activeCategory === 'All' ? (
                      'Daydream Gallery'
                    ) : (
                      activeCategory
                    )}
                  </h1>
                  {activeBoard && (
                    <p className="mt-1 text-sm text-[#7a5064]">{activeBoard.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-[#885d72]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <SparkleStar className="h-3 w-3 text-[#d58db0]" />
                    {filteredPins.length} {filteredPins.length === 1 ? 'pin' : 'pins'}
                  </span>
                  {(activeBoardId || activeCategory !== 'All' || searchQuery) && (
                    <button
                      type="button"
                      onClick={handleResetHome}
                      className="font-medium text-[#ab4369] underline decoration-[#e5a8c0] underline-offset-4 hover:text-[#7e2e4c]"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Masonry Grid */}
              <section
                aria-label="Moodboard pins"
                className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8"
              >
                {filteredPins.length === 0 ? (
                  <div className="glass-panel mx-auto my-10 flex max-w-md flex-col items-center rounded-[30px] px-8 py-12 text-center">
                    <SparkleStar className="h-7 w-7 text-[#d794b5]" />
                    <h2 className="font-display mt-3 text-xl font-semibold text-[#3d2130]">
                      {pins.length === 0 ? 'Every glass card floated away' : 'No matching daydreams yet'}
                    </h2>
                    <p className="mt-2 text-sm text-[#7c5367]">
                      {pins.length === 0
                        ? 'Bring back the curated collection to continue pinning.'
                        : 'Try another aesthetic keyword or clear your filters to explore all pins.'}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      {pins.length === 0 ? (
                        <button
                          type="button"
                          onClick={handleRestoreAllSeedPins}
                          className="liquid-btn inline-flex items-center gap-1.5 rounded-full bg-[#c85c82] px-5 py-2.5 text-sm font-medium text-white shadow-sm"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Restore Gallery
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleResetHome}
                          className="liquid-btn rounded-full bg-[#c85c82] px-5 py-2.5 text-sm font-medium text-white shadow-sm"
                        >
                          Show All Pins
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div data-testid="masonry-grid" className="masonry-grid">
                    {filteredPins.map((pin) => (
                      <PinCard
                        key={pin.id}
                        pin={pin}
                        onOpen={handleOpenPin}
                        onQuickSave={handleQuickSave}
                        onShare={handleSharePin}
                        onDelete={handleDeletePin}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>

        {/* Quiet poetic footer with extra space so bottom dock never overlaps */}
        <footer className="mt-auto border-t border-white/75 bg-white/35 pb-28 backdrop-blur-sm sm:pb-32">
          <div className="lace-divider opacity-60" aria-hidden="true" />
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-[#8d6478] sm:flex-row">
            <p className="font-display text-sm italic text-[#6e4156]">
              Serein — Curated in soft pastel light
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleCycleVibe}
                className="hover:text-[#ab4369] hover:underline underline-offset-4"
              >
                Vibe: {VIBE_THEMES.find((v) => v.id === vibe)?.label ?? 'Blush Rose'}
              </button>
              <button
                type="button"
                onClick={() => setCreatePinOpen(true)}
                className="hover:text-[#ab4369] hover:underline underline-offset-4"
              >
                + New Pin
              </button>
              <button
                type="button"
                onClick={handleRestoreAllSeedPins}
                className="hover:text-[#ab4369] hover:underline underline-offset-4"
              >
                Restore default gallery
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating frosted-glass macOS-style bottom dock (5 round magnifying icons) */}
      <BottomDock
        activeSlot={dockActiveSlot}
        savedCount={totalSavedCount}
        onHome={handleResetHome}
        onSearch={handleDockSearch}
        onSaved={() => {
          setScrapbookOpen(false);
          setSavedBoardsOpen(true);
        }}
        onScrapbook={() => {
          setSavedBoardsOpen(false);
          setSelectedPinId(null);
          setScrapbookOpen(true);
        }}
        onPalettes={handleDockPalettes}
      />

      {/* Tiny frosted-glass attribution pill in the bottom-right corner */}
      <CreditBadge />

      {/* Dreamy Scrapbook full-screen frosted overlay */}
      <DreamyScrapbookOverlay
        open={scrapbookOpen}
        savedPins={savedPins}
        allPins={pins}
        items={scrapbookItems}
        onItemsChange={setScrapbookItems}
        onClose={() => setScrapbookOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />

      {/* Liquid Bubble-Morph Pin Detail Modal with Live Color Palette Extractor */}
      <PinDetailModal
        pin={selectedPin}
        allPins={pins}
        boards={boards}
        highlightPaletteSignal={highlightPaletteSignal}
        onClose={() => setSelectedPinId(null)}
        onToggleBoard={handleTogglePinBoard}
        onAddComment={handleAddComment}
        onShare={handleSharePin}
        onCopyHex={handleCopyHex}
        onSelectRelated={(nextPin) => setSelectedPinId(nextPin.id)}
      />

      {/* Create Board Modal */}
      <CreateBoardModal
        open={createBoardOpen}
        existingBoards={boards}
        onClose={() => setCreateBoardOpen(false)}
        onCreate={handleCreateBoard}
      />

      {/* Create New Pin Modal */}
      <CreatePinModal
        open={createPinOpen}
        boards={boards}
        onClose={() => setCreatePinOpen(false)}
        onCreate={handleCreatePin}
      />

      {/* Saved Boards Manager Modal */}
      <SavedBoardsModal
        open={savedBoardsOpen}
        boards={boards}
        pins={pins}
        activeBoardId={activeBoardId}
        onClose={() => setSavedBoardsOpen(false)}
        onSelectBoard={(id) => {
          setActiveBoardId(id);
          setActiveTab('discover');
        }}
        onDeleteBoard={handleDeleteBoard}
        onOpenCreate={() => setCreateBoardOpen(true)}
      />

      {/* Floating toast notification (positioned above bottom dock) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in glass-panel-strong fixed bottom-28 left-1/2 z-[60] flex max-w-[92vw] items-center gap-3 rounded-full px-5 py-2.5 text-sm text-[#3d2130]"
        >
          <SparkleStar className="h-3.5 w-3.5 shrink-0 text-[#d486ab]" />
          <span className="truncate">{toast.message}</span>
          {toast.undoKind && (lastDeleted || lastClearedCanvas) && (
            <LiquidButton
              type="button"
              subtle
              onClick={handleUndoAction}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ffe4ed] px-3 py-1 text-xs font-medium text-[#9f345d] hover:bg-[#ffd2e2]"
            >
              <Undo2 className="h-3 w-3" />
              Undo
            </LiquidButton>
          )}
        </div>
      )}
    </div>
    </MotionConfig>
  );
}
