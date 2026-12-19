import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, FolderHeart, LogOut, Plus } from 'lucide-react';
import { getInitials, isSafeHttpUrl } from '../lib/firestoreValidation';
import { LiquidButton } from './LiquidButton';

interface AuthButtonProps {
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenMyBoards: () => void;
  onOpenCreatePin: () => void;
}

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthButton({
  user,
  authLoading,
  signingIn,
  onSignIn,
  onSignOut,
  onOpenMyBoards,
  onOpenCreatePin,
}: AuthButtonProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
    setMenuOpen(false);
  }, [user?.uid, user?.photoURL]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  if (authLoading) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-pulse rounded-full border border-white/90 bg-white/60 sm:h-9 sm:w-28"
      />
    );
  }

  if (!user) {
    return (
      <LiquidButton
        type="button"
        onClick={onSignIn}
        disabled={signingIn}
        data-testid="google-signin-button"
        aria-label="Sign in with Google"
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e7b4c8]/85 bg-white/84 px-2.5 py-1.5 text-xs font-medium text-[#52243b] shadow-[0_6px_18px_-8px_rgba(182,86,126,0.34)] backdrop-blur-md hover:border-[#d88fad] hover:bg-[#fff3f8]/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/70 disabled:opacity-65 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[13px]"
      >
        <GoogleMark />
        <span className="hidden xl:inline">{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
        <span className="xl:hidden">{signingIn ? '...' : 'Sign in'}</span>
      </LiquidButton>
    );
  }

  const displayName = user.displayName?.trim() || user.email?.split('@')[0] || 'Dreamer';
  const showPhoto = Boolean(user.photoURL && isSafeHttpUrl(user.photoURL) && !avatarFailed);
  const initials = getInitials(displayName);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <LiquidButton
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Account menu for ${displayName}`}
        data-testid="profile-menu-button"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/82 p-1 pr-2 text-xs font-medium text-[#4a2337] shadow-sm backdrop-blur-md hover:bg-[#fff3f8]/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c85c82]/70 sm:pr-2.5"
      >
        {showPhoto ? (
          <img
            src={user.photoURL!}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setAvatarFailed(true)}
            className="h-7 w-7 rounded-full border border-white object-cover shadow-xs"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#ffd2e3] via-[#f6e8ff] to-[#ffece1] text-[11px] font-semibold text-[#542a3e]"
          >
            {initials}
          </span>
        )}
        <span className="hidden max-w-[96px] truncate xl:inline">{displayName.split(' ')[0]}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#8a5d72] transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </LiquidButton>

      {menuOpen && (
        <div
          role="menu"
          aria-label="Profile options"
          className="animate-toast-in absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-[22px] border border-white/95 bg-[#fffdf9]/96 p-2 shadow-[0_22px_48px_-16px_rgba(140,62,98,0.34)] backdrop-blur-xl"
        >
          <div className="mb-1.5 flex items-center gap-2.5 rounded-2xl bg-[#fff3f8]/80 px-3 py-2.5">
            {showPhoto ? (
              <img
                src={user.photoURL!}
                alt=""
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full border border-white object-cover shadow-xs"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white bg-gradient-to-br from-[#ffd2e3] via-[#f6e8ff] to-[#ffece1] text-xs font-semibold text-[#542a3e]"
              >
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-[#3d2130]">
                {displayName}
              </p>
              {user.email && (
                <p className="truncate text-[11px] text-[#8a6073]">{user.email}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpenMyBoards();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[#4e283b] transition-colors hover:bg-[#fff0f6]"
          >
            <FolderHeart className="h-4 w-4 text-[#c85c82]" aria-hidden="true" />
            <span>My Boards</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpenCreatePin();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[#4e283b] transition-colors hover:bg-[#f6edff]"
          >
            <Plus className="h-4 w-4 text-[#9a65b8]" aria-hidden="true" />
            <span>Create Pin</span>
          </button>

          <div className="my-1 border-t border-[#f0d8e2]/80" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onSignOut();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[#9e355c] transition-colors hover:bg-[#ffe8f0]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
