import type { Board, Category, Pin, PinComment } from '../types/moodboard';

export interface FilterCriteria {
  category: Category;
  searchQuery: string;
  activeBoardId: string | null;
}

export function filterPins(pins: Pin[], criteria: FilterCriteria): Pin[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return pins.filter((pin) => {
    if (criteria.activeBoardId && !pin.boardIds.includes(criteria.activeBoardId)) {
      return false;
    }

    if (criteria.category !== 'All' && pin.category !== criteria.category) {
      return false;
    }

    if (query.length > 0) {
      const haystack = [
        pin.title,
        pin.description,
        pin.category,
        pin.creator.name,
        pin.creator.handle,
        ...pin.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    }

    return true;
  });
}

export function isPinSaved(pin: Pin): boolean {
  return pin.boardIds.length > 0;
}

export function isPinInBoard(pin: Pin, boardId: string): boolean {
  return pin.boardIds.includes(boardId);
}

export function togglePinInBoard(pins: Pin[], pinId: string, boardId: string): Pin[] {
  return pins.map((pin) => {
    if (pin.id !== pinId) return pin;
    const exists = pin.boardIds.includes(boardId);
    const nextBoardIds = exists
      ? pin.boardIds.filter((id) => id !== boardId)
      : [...pin.boardIds, boardId];
    const nextLikes = exists ? Math.max(0, pin.likes - 1) : pin.likes + 1;
    return { ...pin, boardIds: nextBoardIds, likes: nextLikes };
  });
}

export function quickToggleSave(pins: Pin[], pinId: string, fallbackBoardId: string): {
  pins: Pin[];
  savedNow: boolean;
} {
  let savedNow = false;
  const nextPins = pins.map((pin) => {
    if (pin.id !== pinId) return pin;
    if (pin.boardIds.length > 0) {
      savedNow = false;
      return { ...pin, boardIds: [], likes: Math.max(0, pin.likes - 1) };
    }
    savedNow = true;
    return { ...pin, boardIds: [fallbackBoardId], likes: pin.likes + 1 };
  });
  return { pins: nextPins, savedNow };
}

export function addCommentToPin(
  pins: Pin[],
  pinId: string,
  text: string,
  author = 'You'
): { pins: Pin[]; added: PinComment | null; error: string | null } {
  const cleaned = text.trim();
  if (!cleaned) {
    return { pins, added: null, error: 'Write a sweet note before posting.' };
  }
  if (cleaned.length > 280) {
    return { pins, added: null, error: 'Please keep your note under 280 characters.' };
  }

  const comment: PinComment = {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    author,
    initials: author
      .split(/\s+/)
      .map((part) => part[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    avatarBg: 'linear-gradient(135deg, #ffd6e5 0%, #e9d5ff 100%)',
    text: cleaned,
    createdAt: 'Just now',
  };

  const nextPins = pins.map((pin) =>
    pin.id === pinId ? { ...pin, comments: [...pin.comments, comment] } : pin
  );
  return { pins: nextPins, added: comment, error: null };
}

export function validateAndCreateBoard(
  existingBoards: Board[],
  input: { name: string; emoji: string; description: string; themeGradient: string }
): { board: Board | null; error: string | null } {
  const name = input.name.trim();
  if (!name) {
    return { board: null, error: 'Please give your board a dreamy name.' };
  }
  if (name.length > 36) {
    return { board: null, error: 'Board names must be 36 characters or fewer.' };
  }
  const duplicate = existingBoards.some(
    (b) => b.name.trim().toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return { board: null, error: 'You already have a board with that name.' };
  }

  const board: Board = {
    id: `board-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    emoji: input.emoji || '🌸',
    description: input.description.trim() || 'A curated corner of soft inspiration.',
    themeGradient:
      input.themeGradient || 'linear-gradient(135deg, #ffe4ed 0%, #f3e8ff 55%, #fff3e6 100%)',
    isDefault: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  return { board, error: null };
}

export function removePinById(
  pins: Pin[],
  pinId: string
): { pins: Pin[]; removed: Pin | null; index: number } {
  const index = pins.findIndex((p) => p.id === pinId);
  if (index === -1) {
    return { pins, removed: null, index: -1 };
  }
  const removed = pins[index];
  const next = [...pins.slice(0, index), ...pins.slice(index + 1)];
  return { pins: next, removed, index };
}

export function restorePinAtIndex(pins: Pin[], pin: Pin, index: number): Pin[] {
  if (pins.some((p) => p.id === pin.id)) return pins;
  const clamped = Math.max(0, Math.min(index, pins.length));
  return [...pins.slice(0, clamped), pin, ...pins.slice(clamped)];
}

export function getRelatedPins(allPins: Pin[], target: Pin, limit = 4): Pin[] {
  const targetTags = new Set(target.tags.map((t) => t.toLowerCase()));

  return allPins
    .filter((pin) => pin.id !== target.id)
    .map((pin) => {
      let score = pin.category === target.category ? 3 : 0;
      for (const tag of pin.tags) {
        if (targetTags.has(tag.toLowerCase())) score += 2;
      }
      if (pin.boardIds.some((id) => target.boardIds.includes(id))) {
        score += 1;
      }
      return { pin, score };
    })
    .sort((a, b) => b.score - a.score || b.pin.likes - a.pin.likes)
    .slice(0, limit)
    .map((entry) => entry.pin);
}

export function getBoardPins(pins: Pin[], boardId: string): Pin[] {
  return pins.filter((pin) => pin.boardIds.includes(boardId));
}

export function computeTiltState(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 10
): { rotateX: number; rotateY: number; sheenX: number; sheenY: number } {
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const relX = Math.max(0, Math.min(1, (pointerX - rect.left) / width));
  const relY = Math.max(0, Math.min(1, (pointerY - rect.top) / height));

  const rotateY = (relX - 0.5) * 2 * maxDeg;
  const rotateX = (0.5 - relY) * 2 * maxDeg;

  return {
    rotateX: Number(rotateX.toFixed(2)),
    rotateY: Number(rotateY.toFixed(2)),
    sheenX: Number((relX * 100).toFixed(1)),
    sheenY: Number((relY * 100).toFixed(1)),
  };
}
