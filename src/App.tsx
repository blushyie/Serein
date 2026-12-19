import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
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
import { SEED_PINS } from './data/seedData';
import { auth, googleProvider } from './lib/firebase';
import {
  createFirestoreBoard,
  createFirestorePin,
  deleteFirestoreBoard,
  deleteFirestorePin,
  subscribePublicPins,
  subscribeUserBoards,
  togglePinInFirestoreBoard,
  updateFirestoreBoard,
} from './lib/firestoreService';
import {
  canDeletePin,
  getFriendlyAuthError,
  getFriendlyFirestoreError,
  mergeGalleryPins,
  type SanitizedBoardDraft,
  type SanitizedPinDraft,
} from './lib/firestoreValidation';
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
import { addCommentToPin, filterPins } from './utils/moodboardLogic';
import type { ScrapbookPolaroid } from './utils/scrapbookLogic';
import { nextVibeTheme, seedInitialCanvasItems, VIBE_THEMES } from './utils/studioLogic';
import {
  loadCanvasItems,
  loadCanvasSurface,
  loadScrapbookItems,
  loadVibeTheme,
  saveCanvasItems,
  saveCanvasSurface,
  saveScrapbookItems,
  saveVibeTheme,
} from './utils/storage';

interface ToastState {
  message: string;
  undoKind?: 'canvas';
}

export default function App() {
  const effectsRef = useRef<EffectsOverlayHandle | null>(null);
  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const vibePulseRef = useRef<number | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  const [firestorePins, setFirestorePins] = useState<Pin[]>([]);
  const [userBoards, setUserBoards] = useState<Board[]>([]);
  const [localCommentsByPinId, setLocalCommentsByPinId] = useState<Record<string, Pin['comments']>>({});

  const [activeTab, setActiveTab] = useState<AppTab>('discover');
  const [vibe, setVibe] = useState<VibeTheme>(() => loadVibeTheme());
  const [vibeFlash, setVibeFlash] = useState(false);

  const [canvasSurface, setCanvasSurface] = useState<CanvasSurface>(() => loadCanvasSurface());
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>(() => {
    const saved = loadCanvasItems();
    if (saved !== null) return saved;
    return seedInitialCanvasItems(SEED_PINS.slice(0, 6));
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
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [createPinOpen, setCreatePinOpen] = useState(false);
  const [savedBoardsOpen, setSavedBoardsOpen] = useState(false);
  const [photoTrailEnabled, setPhotoTrailEnabled] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, undoKind?: 'canvas') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoKind });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      if (undoKind === 'canvas') setLastClearedCanvas(null);
    }, undoKind ? 5500 : 3200);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        setUserBoards([]);
        setActiveBoardId(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Public gallery real-time Firestore subscription (open to everyone)
  useEffect(() => {
    const unsubscribe = subscribePublicPins(
      (nextPins) => {
        setFirestorePins(nextPins);
      },
      () => {
        // Starter fallback pins keep the gallery lush if rules or network block live reads
      }
    );
    return () => unsubscribe();
  }, []);

  // Personal user boards real-time subscription (only when signed in)
  useEffect(() => {
    if (!user) {
      setUserBoards([]);
      return;
    }
    const unsubscribe = subscribeUserBoards(
      user.uid,
      (nextBoards) => {
        setUserBoards(nextBoards);
      },
      (err) => {
        showToast(getFriendlyFirestoreError(err, 'load your boards'));
      }
    );
    return () => unsubscribe();
  }, [user, showToast]);

  // Keep UI preferences in localStorage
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

  const pins = useMemo(() => {
    const merged = mergeGalleryPins(firestorePins, SEED_PINS, userBoards);
    if (Object.keys(localCommentsByPinId).length === 0) return merged;
    return merged.map((pin) => {
      const extra = localCommentsByPinId[pin.id];
      return extra ? { ...pin, comments: extra } : pin;
    });
  }, [firestorePins, userBoards, localCommentsByPinId]);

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
    () => userBoards.find((b) => b.id === activeBoardId) ?? null,
    [userBoards, activeBoardId]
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

  const handleSignIn = useCallback(async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const firstName = cred.user.displayName?.split(' ')[0] || 'Dreamer';
      showToast(`Welcome back, ${firstName}`);
    } catch (err) {
      showToast(getFriendlyAuthError(err));
    } finally {
      setSigningIn(false);
    }
  }, [signingIn, showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setSavedBoardsOpen(false);
      setCreateBoardOpen(false);
      setCreatePinOpen(false);
      setActiveBoardId(null);
      showToast('Signed out gracefully');
    } catch {
      showToast('Could not sign out right now.');
    }
  }, [showToast]);

  const requireSignedIn = useCallback(
    (actionLabel: string): User | null => {
      if (user) return user;
      showToast(`Sign in with Google to ${actionLabel}`);
      return null;
    },
    [user, showToast]
  );

  const handleResetHome = () => {
    setActiveTab('discover');
    setSavedBoardsOpen(false);
    setCreatePinOpen(false);
    setCreateBoardOpen(false);
    setEditingBoard(null);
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

  const handleOpenCreateBoard = () => {
    if (!requireSignedIn('create a board')) return;
    setEditingBoard(null);
    setCreateBoardOpen(true);
  };

  const handleOpenEditBoard = (board: Board) => {
    if (!requireSignedIn('edit a board')) return;
    setEditingBoard(board);
    setCreateBoardOpen(true);
  };

  const handleOpenCreatePin = () => {
    if (!requireSignedIn('create a pin')) return;
    setCreatePinOpen(true);
  };

  const handleOpenPin = (pin: Pin, origin: BurstOrigin) => {
    effectsRef.current?.triggerHeartBurst(origin);
    setSelectedPinId(pin.id);
  };

  const handleQuickSave = async (pin: Pin, origin: BurstOrigin) => {
    if (!requireSignedIn('save pins')) return;

    const targetBoard =
      userBoards.find((b) => b.id === activeBoardId) ?? userBoards[0];

    if (!targetBoard) {
      showToast('Create a board first to save pins');
      setEditingBoard(null);
      setCreateBoardOpen(true);
      return;
    }

    const alreadySaved = (targetBoard.savedPinIds ?? []).includes(pin.id);
    try {
      await togglePinInFirestoreBoard(targetBoard.id, !alreadySaved, pin.id);
      if (!alreadySaved) {
        effectsRef.current?.triggerSaveHearts(origin);
        showToast(`Saved "${pin.title}" to ${targetBoard.name}`);
      } else {
        showToast(`Removed "${pin.title}" from ${targetBoard.name}`);
      }
    } catch (err) {
      showToast(getFriendlyFirestoreError(err, 'update your board'));
    }
  };

  const handleTogglePinBoard = async (pinId: string, boardId: string, origin: BurstOrigin) => {
    if (!requireSignedIn('save pins to boards')) return;
    const board = userBoards.find((b) => b.id === boardId);
    if (!board) return;

    const willAdd = !(board.savedPinIds ?? []).includes(pinId);
    try {
      await togglePinInFirestoreBoard(boardId, willAdd, pinId);
      if (willAdd) {
        effectsRef.current?.triggerSaveHearts(origin);
        showToast(`Saved to ${board.name}`);
      } else {
        showToast(`Removed from ${board.name}`);
      }
    } catch (err) {
      showToast(getFriendlyFirestoreError(err, 'save to board'));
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

  const handleDeletePin = async (pin: Pin, rect?: ShatterRect) => {
    const currentUser = requireSignedIn('delete your pins');
    if (!currentUser) return;
    if (!canDeletePin(pin, currentUser.uid)) {
      showToast('You can only delete pins you created');
      return;
    }

    if (rect) {
      effectsRef.current?.triggerGlassShatter(rect);
    }

    try {
      await deleteFirestorePin(pin.id);
      if (selectedPinId === pin.id) setSelectedPinId(null);
      showToast(`Deleted "${pin.title}"`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err, 'delete that pin'));
    }
  };

  const handleUndoAction = () => {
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
    if (!user) {
      showToast('Sign in with Google to leave a note');
      return { error: 'Please sign in first.' };
    }
    const authorName = user.displayName?.trim() || user.email?.split('@')[0] || 'You';
    const result = addCommentToPin(pins, pinId, text, authorName);
    if (!result.error) {
      const updated = result.pins.find((p) => p.id === pinId);
      if (updated) {
        setLocalCommentsByPinId((prev) => ({ ...prev, [pinId]: updated.comments }));
      }
    }
    return { error: result.error };
  };

  const handleSubmitBoard = async (
    draft: SanitizedBoardDraft,
    editingBoardId?: string | null
  ): Promise<{ error: string | null }> => {
    const currentUser = requireSignedIn('save a board');
    if (!currentUser) return { error: 'Please sign in with Google first.' };

    try {
      if (editingBoardId) {
        await updateFirestoreBoard(editingBoardId, draft);
        showToast(`Updated "${draft.title}"`);
      } else {
        await createFirestoreBoard(currentUser, draft);
        showToast(`Created board "${draft.title}"`);
      }
      setEditingBoard(null);
      return { error: null };
    } catch (err) {
      const msg = getFriendlyFirestoreError(
        err,
        editingBoardId ? 'update that board' : 'create that board'
      );
      return { error: msg };
    }
  };

  const handleCreatePin = async (
    draft: SanitizedPinDraft
  ): Promise<{ error: string | null }> => {
    const currentUser = requireSignedIn('create a pin');
    if (!currentUser) return { error: 'Please sign in with Google first.' };

    try {
      const newPinId = await createFirestorePin(currentUser, draft);
      if (draft.boardId) {
        await togglePinInFirestoreBoard(draft.boardId, true, newPinId);
      }
      effectsRef.current?.triggerHeartBurst({
        x: Math.round(window.innerWidth / 2),
        y: Math.round(window.innerHeight * 0.42),
      });
      showToast(`Published "${draft.title}" to Serein`);
      return { error: null };
    } catch (err) {
      return { error: getFriendlyFirestoreError(err, 'publish that pin') };
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    if (!requireSignedIn('delete a board')) return;
    const target = userBoards.find((b) => b.id === boardId);
    if (!target) return;

    try {
      await deleteFirestoreBoard(boardId);
      if (activeBoardId === boardId) setActiveBoardId(null);
      showToast(`Removed board "${target.name}"`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err, 'delete that board'));
    }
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
          boardCount={userBoards.length}
          photoTrailEnabled={photoTrailEnabled}
          onTogglePhotoTrail={() => {
            setPhotoTrailEnabled((prev) => {
              const next = !prev;
              showToast(`Photo Trail turned ${next ? 'ON' : 'OFF'}`);
              return next;
            });
          }}
          onOpenCreateBoard={handleOpenCreateBoard}
          onOpenSavedBoards={() => setSavedBoardsOpen(true)}
          onOpenCreatePin={handleOpenCreatePin}
          onResetHome={handleResetHome}
          user={user}
          authLoading={authLoading}
          signingIn={signingIn}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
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
                isSignedIn={Boolean(user)}
                boards={userBoards}
                pins={pins}
                activeBoardId={activeBoardId}
                onSelectBoard={setActiveBoardId}
                onSignIn={handleSignIn}
                onCreateBoard={handleOpenCreateBoard}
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
                      No matching daydreams yet
                    </h2>
                    <p className="mt-2 text-sm text-[#7c5367]">
                      {activeBoard
                        ? 'Save pins from the gallery to fill this board.'
                        : 'Try another aesthetic keyword or clear your filters to explore all pins.'}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleResetHome}
                        className="liquid-btn inline-flex items-center gap-1.5 rounded-full bg-[#c85c82] px-5 py-2.5 text-sm font-medium text-white shadow-sm"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Show All Pins
                      </button>
                    </div>
                  </div>
                ) : (
                  <div data-testid="masonry-grid" className="masonry-grid">
                    {filteredPins.map((pin) => (
                      <PinCard
                        key={pin.id}
                        pin={pin}
                        canDelete={canDeletePin(pin, user?.uid)}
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
                onClick={handleOpenCreatePin}
                className="hover:text-[#ab4369] hover:underline underline-offset-4"
              >
                + New Pin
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
        boards={userBoards}
        isSignedIn={Boolean(user)}
        canDelete={selectedPin ? canDeletePin(selectedPin, user?.uid) : false}
        highlightPaletteSignal={highlightPaletteSignal}
        onClose={() => setSelectedPinId(null)}
        onSignIn={handleSignIn}
        onOpenCreateBoard={handleOpenCreateBoard}
        onToggleBoard={handleTogglePinBoard}
        onAddComment={handleAddComment}
        onShare={handleSharePin}
        onDelete={(pin) => handleDeletePin(pin)}
        onCopyHex={handleCopyHex}
        onSelectRelated={(nextPin) => setSelectedPinId(nextPin.id)}
      />

      {/* Create / Edit Board Modal */}
      <CreateBoardModal
        open={createBoardOpen}
        existingBoards={userBoards}
        editingBoard={editingBoard}
        onClose={() => {
          setCreateBoardOpen(false);
          setEditingBoard(null);
        }}
        onSubmit={handleSubmitBoard}
      />

      {/* Create New Pin Modal */}
      <CreatePinModal
        open={createPinOpen}
        boards={userBoards}
        onClose={() => setCreatePinOpen(false)}
        onCreate={handleCreatePin}
      />

      {/* Saved Boards Manager Modal */}
      <SavedBoardsModal
        open={savedBoardsOpen}
        isSignedIn={Boolean(user)}
        boards={userBoards}
        pins={pins}
        activeBoardId={activeBoardId}
        onClose={() => setSavedBoardsOpen(false)}
        onSignIn={handleSignIn}
        onSelectBoard={(id) => {
          setActiveBoardId(id);
          setActiveTab('discover');
        }}
        onEditBoard={handleOpenEditBoard}
        onDeleteBoard={handleDeleteBoard}
        onOpenCreate={handleOpenCreateBoard}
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
          {toast.undoKind && lastClearedCanvas && (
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
