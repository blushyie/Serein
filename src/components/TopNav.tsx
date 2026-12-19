import type { RefObject } from 'react';
import type { User } from 'firebase/auth';
import { Camera, Heart, LayoutDashboard, Plus, Search, Sparkles, X } from 'lucide-react';
import type { AppTab } from '../types/moodboard';
import { AuthButton } from './AuthButton';
import { BowMark, SparkleStar } from './Icons';
import { LiquidButton } from './LiquidButton';

interface TopNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  totalSavedCount: number;
  boardCount: number;
  photoTrailEnabled: boolean;
  onTogglePhotoTrail: () => void;
  onOpenCreateBoard: () => void;
  onOpenSavedBoards: () => void;
  onOpenCreatePin: () => void;
  onResetHome: () => void;
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function TopNav({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchInputRef,
  totalSavedCount,
  boardCount,
  photoTrailEnabled,
  onTogglePhotoTrail,
  onOpenCreateBoard,
  onOpenSavedBoards,
  onOpenCreatePin,
  onResetHome,
  user,
  authLoading,
  signingIn,
  onSignIn,
  onSignOut,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/80 bg-[#fffaf8]/78 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        {/* Brand mark + view tabs */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
          <button
            type="button"
            onClick={onResetHome}
            aria-label="Serein home — show all pins"
            className="liquid-btn group flex shrink-0 items-center gap-1.5 rounded-full pr-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/60 sm:gap-2"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#ffe6ef] via-[#fffdf9] to-[#f3e8ff] shadow-sm sm:h-9 sm:w-9">
              <BowMark className="h-4 w-5 transition-transform duration-300 group-hover:scale-110 sm:h-5 sm:w-6" />
              <SparkleStar className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 text-[#d98eb2] sm:h-3 sm:w-3" />
            </span>
            <span className="pearlescent-text font-display whitespace-nowrap text-[19px] font-semibold tracking-tight sm:text-[25px]">
              Serein
            </span>
          </button>

          {/* Primary tab switcher (desktop & tablet) */}
          <nav
            aria-label="Main views"
            className="hidden items-center gap-1 rounded-full border border-white/95 bg-white/65 p-1 shadow-xs sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => onTabChange('discover')}
              aria-current={activeTab === 'discover' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'discover'
                  ? 'text-[#5b233d] shadow-xs'
                  : 'text-[#7c5367] hover:text-[#4b2236]'
              }`}
              style={activeTab === 'discover' ? { background: 'var(--vibe-pill-bg)' } : undefined}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Discover
            </button>
            <button
              type="button"
              onClick={() => onTabChange('studio')}
              aria-current={activeTab === 'studio' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'studio'
                  ? 'text-[#5b233d] shadow-xs'
                  : 'text-[#7c5367] hover:text-[#4b2236]'
              }`}
              style={activeTab === 'studio' ? { background: 'var(--vibe-pill-bg)' } : undefined}
            >
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              Canvas Studio
            </button>
          </nav>
        </div>

        {/* Search input (desktop & tablet centered) */}
        <div className="relative hidden flex-1 max-w-sm lg:block">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a06b82]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeTab === 'studio') onTabChange('discover');
            }}
            placeholder="Search your dream aesthetic..."
            aria-label="Search your dream aesthetic"
            className="w-full rounded-full border border-white/95 bg-white/75 py-2 pl-11 pr-9 text-sm text-[#3d2130] shadow-[inset_0_1px_4px_rgba(182,110,142,0.1)] placeholder:text-[#9c7285] transition-all duration-200 focus:border-[#e6a9c0] focus:bg-white/95 focus:outline-none focus:ring-4 focus:ring-[#ffe4ed]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#8c6377] hover:bg-[#ffe4ed] hover:text-[#3d2130]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Action controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LiquidButton
            type="button"
            onClick={onTogglePhotoTrail}
            aria-pressed={photoTrailEnabled}
            aria-label={`Photo Trail: ${photoTrailEnabled ? 'ON' : 'OFF'}`}
            title="Toggle floating Polaroid photo cursor trail"
            className={`hidden items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/60 xl:inline-flex ${
              photoTrailEnabled
                ? 'border-[#e4a9c2] bg-[#fff0f6]/88 text-[#8a2e55]'
                : 'border-white/95 bg-white/72 text-[#7f566b] hover:bg-white/92'
            }`}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Photo Trail: {photoTrailEnabled ? 'ON' : 'OFF'}</span>
          </LiquidButton>

          <LiquidButton
            type="button"
            onClick={onOpenCreateBoard}
            aria-label="Create Board"
            className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-[#e7b4c8]/75 bg-white/78 px-2.5 py-1.5 text-xs font-medium text-[#5c2c42] shadow-sm hover:border-[#d88fad] hover:bg-[#fff0f6]/92 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/60 sm:inline-flex sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[13px]"
          >
            <Plus className="h-3.5 w-3.5 text-[#c85c82] sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="hidden md:inline">Create Board</span>
            <span className="md:hidden">Board</span>
          </LiquidButton>

          <LiquidButton
            type="button"
            onClick={onOpenSavedBoards}
            aria-label={`Saved Boards (${boardCount} boards, ${totalSavedCount} saved pins)`}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#d99ab5]/60 px-2.5 py-1.5 text-xs font-medium text-white shadow-[0_6px_18px_-6px_rgba(200,92,130,0.55)] hover:shadow-[0_10px_24px_-6px_rgba(200,92,130,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[13px]"
            style={{ background: 'var(--vibe-gradient)' }}
          >
            <Heart className="h-3.5 w-3.5 fill-white/90 text-white" aria-hidden="true" />
            <span className="hidden md:inline">Saved</span>
            <span className="tabular-nums opacity-95">({totalSavedCount})</span>
          </LiquidButton>

          <AuthButton
            user={user}
            authLoading={authLoading}
            signingIn={signingIn}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
            onOpenMyBoards={onOpenSavedBoards}
            onOpenCreatePin={onOpenCreatePin}
          />
        </div>
      </div>

      {/* Compact mobile view switcher + Photo Trail toggle */}
      <div className="flex items-center justify-center gap-2 border-t border-white/60 px-3 py-1.5 sm:hidden">
        <div className="inline-flex flex-1 max-w-[230px] items-center gap-1 rounded-full border border-white/95 bg-white/75 p-1">
          <button
            type="button"
            onClick={() => onTabChange('discover')}
            className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${
              activeTab === 'discover' ? 'text-[#5b233d] shadow-xs' : 'text-[#7c5367]'
            }`}
            style={activeTab === 'discover' ? { background: 'var(--vibe-pill-bg)' } : undefined}
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => onTabChange('studio')}
            className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-all ${
              activeTab === 'studio' ? 'text-[#5b233d] shadow-xs' : 'text-[#7c5367]'
            }`}
            style={activeTab === 'studio' ? { background: 'var(--vibe-pill-bg)' } : undefined}
          >
            Canvas Studio
          </button>
        </div>

        <LiquidButton
          type="button"
          onClick={onTogglePhotoTrail}
          aria-pressed={photoTrailEnabled}
          aria-label={`Photo Trail: ${photoTrailEnabled ? 'ON' : 'OFF'}`}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium ${
            photoTrailEnabled
              ? 'border-[#e4a9c2] bg-[#fff0f6]/90 text-[#8a2e55]'
              : 'border-white/95 bg-white/75 text-[#7f566b]'
          }`}
        >
          <Camera className="h-3 w-3" aria-hidden="true" />
          <span>{photoTrailEnabled ? 'ON' : 'OFF'}</span>
        </LiquidButton>
      </div>
    </header>
  );
}

