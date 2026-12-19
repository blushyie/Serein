import { CATEGORIES, type Board, type Category, type Pin } from '../types/moodboard';

export const PIN_CATEGORY_VALUES = CATEGORIES.filter(
  (c): c is Exclude<Category, 'All'> => c !== 'All'
);

export function isSafeHttpUrl(raw: string | undefined | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseTags(tagsRaw: string, maxTags = 10): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of tagsRaw.split(',')) {
    const cleaned = part.trim().replace(/^#+/, '').toLowerCase().slice(0, 28);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    tags.push(cleaned);
    if (tags.length >= maxTags) break;
  }
  return tags;
}

export interface PinDraftInput {
  title: string;
  description?: string;
  category: Exclude<Category, 'All'>;
  tagsRaw: string;
  imageUrl: string;
  boardId?: string | null;
}

export interface SanitizedPinDraft {
  title: string;
  description: string;
  category: Exclude<Category, 'All'>;
  tags: string[];
  imageUrl: string;
  boardId: string | null;
}

export function validatePinDraft(
  input: PinDraftInput
): { data: SanitizedPinDraft | null; error: string | null } {
  const title = input.title.trim();
  if (!title) {
    return { data: null, error: 'Please add a dreamy title for your pin.' };
  }
  if (title.length > 80) {
    return { data: null, error: 'Pin titles must be 80 characters or fewer.' };
  }

  const imageUrl = input.imageUrl.trim();
  if (!imageUrl) {
    return { data: null, error: 'Please paste an image URL (https://...).' };
  }
  if (!isSafeHttpUrl(imageUrl)) {
    return {
      data: null,
      error: 'Please enter a valid web image URL starting with https:// or http://.',
    };
  }
  if (imageUrl.length > 2000) {
    return { data: null, error: 'That image URL is too long.' };
  }

  if (!PIN_CATEGORY_VALUES.includes(input.category)) {
    return { data: null, error: 'Please choose a valid category.' };
  }

  const description = (input.description ?? '').trim().slice(0, 320);
  const tags = parseTags(input.tagsRaw);

  return {
    data: {
      title,
      description:
        description || `A soft ${input.category.toLowerCase()} daydream shared on Serein.`,
      category: input.category,
      tags: tags.length > 0 ? tags : [input.category.toLowerCase()],
      imageUrl,
      boardId: input.boardId || null,
    },
    error: null,
  };
}

export interface BoardDraftInput {
  title: string;
  description?: string;
  emoji: string;
  themeGradient: string;
  isPublic: boolean;
}

export interface SanitizedBoardDraft {
  title: string;
  description: string;
  emoji: string;
  themeGradient: string;
  isPublic: boolean;
}

export function validateBoardDraft(
  existingBoards: Board[],
  input: BoardDraftInput,
  editingBoardId?: string | null
): { data: SanitizedBoardDraft | null; error: string | null } {
  const title = input.title.trim();
  if (!title) {
    return { data: null, error: 'Please give your board a dreamy title.' };
  }
  if (title.length > 40) {
    return { data: null, error: 'Board titles must be 40 characters or fewer.' };
  }

  const duplicate = existingBoards.some(
    (b) =>
      b.id !== editingBoardId &&
      b.name.trim().toLowerCase() === title.toLowerCase()
  );
  if (duplicate) {
    return { data: null, error: 'You already have a board with that title.' };
  }

  const description = (input.description ?? '').trim().slice(0, 160);
  const emoji = (input.emoji || '🌸').trim().slice(0, 8) || '🌸';
  const themeGradient =
    input.themeGradient ||
    'linear-gradient(135deg, #ffe0eb 0%, #fff2f6 55%, #fffdf9 100%)';

  return {
    data: {
      title,
      description: description || 'A curated corner of soft inspiration.',
      emoji,
      themeGradient,
      isPublic: Boolean(input.isPublic),
    },
    error: null,
  };
}

export function canDeletePin(pin: Pin, currentUserId: string | null | undefined): boolean {
  if (!currentUserId || pin.isSeed) return false;
  return Boolean(pin.ownerId && pin.ownerId === currentUserId);
}

export function toggleSavedPinId(savedPinIds: string[], pinId: string): {
  nextIds: string[];
  added: boolean;
} {
  if (savedPinIds.includes(pinId)) {
    return {
      nextIds: savedPinIds.filter((id) => id !== pinId),
      added: false,
    };
  }
  return {
    nextIds: [...savedPinIds, pinId],
    added: true,
  };
}

/**
 * Combines live Firestore pins with starter fallback pins (so the gallery is
 * never blank on day one) and overlays the signed-in user's board memberships
 * derived from `boards[i].savedPinIds`.
 */
export function mergeGalleryPins(
  firestorePins: Pin[],
  seedPins: Pin[],
  userBoards: Board[]
): Pin[] {
  const boardMembership = new Map<string, string[]>();
  for (const board of userBoards) {
    for (const pinId of board.savedPinIds ?? []) {
      const list = boardMembership.get(pinId);
      if (list) {
        if (!list.includes(board.id)) list.push(board.id);
      } else {
        boardMembership.set(pinId, [board.id]);
      }
    }
  }

  const seenIds = new Set<string>();
  const combined: Pin[] = [];

  for (const pin of firestorePins) {
    if (seenIds.has(pin.id)) continue;
    seenIds.add(pin.id);
    combined.push({
      ...pin,
      isSeed: false,
      boardIds: boardMembership.get(pin.id) ?? [],
    });
  }

  // Keep starter sample pins as a fallback alongside/behind live pins so the feed feels lush immediately
  const fallbackPool = seedPins.map((pin) => ({
    ...pin,
    isSeed: true,
    boardIds: boardMembership.get(pin.id) ?? [],
  }));

  for (const pin of fallbackPool) {
    if (seenIds.has(pin.id)) continue;
    seenIds.add(pin.id);
    combined.push(pin);
  }

  return combined;
}

export function getInitials(name: string | null | undefined): string {
  const cleaned = (name ?? '').trim();
  if (!cleaned) return 'SR';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function getFriendlyAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was canceled.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'Add this preview domain in Firebase Console → Authentication → Authorized domains to enable Google Sign-In.';
    case 'auth/operation-not-allowed':
      return 'Enable Google Sign-In in Firebase Console → Authentication → Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network issue while signing in. Please check your connection and try again.';
    default:
      return 'Could not sign in right now. Please try again in a moment.';
  }
}

export function getFriendlyFirestoreError(error: unknown, action: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  if (code === 'permission-denied') {
    return `Permission denied while trying to ${action}. Make sure your Firestore rules are published.`;
  }
  if (code === 'unavailable' || code === 'failed-precondition') {
    return `Unable to reach the gallery right now. Please try again soon.`;
  }
  return `Could not ${action}. Please try again.`;
}
