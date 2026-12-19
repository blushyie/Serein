import type { User } from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Board, Category, Pin, PinComment } from '../types/moodboard';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  getInitials,
  isSafeHttpUrl,
  PIN_CATEGORY_VALUES,
  type SanitizedBoardDraft,
  type SanitizedPinDraft,
} from './firestoreValidation';

const DEFAULT_PALETTES: Record<Exclude<Category, 'All'>, string[]> = {
  'Coquette & Bows': ['#FFE4ED', '#F5C4D0', '#FFFDF9', '#E6B7B0'],
  Fairycore: ['#F7D9E3', '#DCE8D5', '#FFFDF9', '#D6B06D'],
  'Pastel Cafés': ['#F4C6CE', '#FFF0E6', '#D5DEC8', '#FFFDF9'],
  'Soft Florals': ['#FFF2F6', '#F4C1D1', '#DDE8D4', '#FFFDF9'],
  'Dream Room': ['#FFFDF9', '#E6D4EE', '#F1C6CE', '#C9A46B'],
  'Princess Vibe': ['#E9D5FF', '#F8C9D9', '#FFEDE1', '#FFFDF9'],
  'Vintage Lace': ['#FFFDF9', '#F0C7D2', '#EEDFD0', '#F3E8FF'],
  'Nail Art': ['#FFE6EF', '#F3E8FF', '#FFFDF9', '#E5B4C6'],
};

const DEFAULT_ASPECTS = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-square', 'aspect-[4/3]'];

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function toDateLabel(value: unknown): string {
  const ms = toMillis(value);
  if (!ms) return new Date().toISOString().slice(0, 10);
  return new Date(ms).toISOString().slice(0, 10);
}

function normalizeCategory(raw: unknown): Exclude<Category, 'All'> {
  if (typeof raw === 'string' && PIN_CATEGORY_VALUES.includes(raw as Exclude<Category, 'All'>)) {
    return raw as Exclude<Category, 'All'>;
  }
  return 'Coquette & Bows';
}

function mapFirestorePin(id: string, data: Record<string, unknown>): Pin | null {
  const imageUrl = typeof data.imageUrl === 'string' ? data.imageUrl : '';
  if (!isSafeHttpUrl(imageUrl)) return null;

  const category = normalizeCategory(data.category);
  const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Untitled daydream';
  const description = typeof data.description === 'string' ? data.description : '';
  const tags = Array.isArray(data.tags)
    ? data.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 10)
    : [];
  const userName =
    typeof data.userName === 'string' && data.userName.trim() ? data.userName.trim() : 'Serein Member';
  const userAvatar =
    typeof data.userAvatar === 'string' && isSafeHttpUrl(data.userAvatar) ? data.userAvatar : undefined;
  const userId = typeof data.userId === 'string' ? data.userId : undefined;
  const handleSlug = userName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'serein';
  const palette = Array.isArray(data.palette)
    ? data.palette.filter((c): c is string => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)).slice(0, 6)
    : DEFAULT_PALETTES[category];
  const comments: PinComment[] = Array.isArray(data.comments)
    ? data.comments
        .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
        .map((c, idx) => ({
          id: typeof c.id === 'string' ? c.id : `fc-${id}-${idx}`,
          author: typeof c.author === 'string' ? c.author : 'Member',
          initials: typeof c.initials === 'string' ? c.initials : 'SR',
          avatarBg:
            typeof c.avatarBg === 'string'
              ? c.avatarBg
              : 'linear-gradient(135deg, #ffd6e5 0%, #e9d5ff 100%)',
          text: typeof c.text === 'string' ? c.text : '',
          createdAt: typeof c.createdAt === 'string' ? c.createdAt : 'Recently',
        }))
        .filter((c) => c.text.length > 0)
    : [];

  return {
    id,
    title,
    description,
    category,
    tags,
    aspectClass:
      typeof data.aspectClass === 'string' && DEFAULT_ASPECTS.includes(data.aspectClass)
        ? data.aspectClass
        : 'aspect-[3/4]',
    mediaType: 'image',
    imageSrc: imageUrl,
    imageAlt: title,
    accentGradient:
      typeof data.accentGradient === 'string'
        ? data.accentGradient
        : 'linear-gradient(135deg, #ffe4ed 0%, #f3e8ff 55%, #fffdf9 100%)',
    creator: {
      name: userName,
      handle: typeof data.creatorHandle === 'string' ? data.creatorHandle : `@${handleSlug}`,
      initials: getInitials(userName),
      avatarGradient: 'linear-gradient(135deg, #ffd1e2 0%, #f3e8ff 100%)',
      avatarUrl: userAvatar,
    },
    likes: typeof data.likes === 'number' && Number.isFinite(data.likes) ? Math.max(0, data.likes) : 0,
    boardIds: [],
    comments,
    palette: palette.length > 0 ? palette : DEFAULT_PALETTES[category],
    ownerId: userId,
    isSeed: false,
    createdAtMs: toMillis(data.createdAt),
  };
}

function mapFirestoreBoard(id: string, data: Record<string, unknown>): Board {
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : typeof data.name === 'string' && data.name.trim()
        ? data.name.trim()
        : 'Untitled Board';
  const savedPinIds = Array.isArray(data.savedPinIds)
    ? data.savedPinIds.filter((pid): pid is string => typeof pid === 'string' && pid.length > 0)
    : [];

  return {
    id,
    name: title,
    emoji: typeof data.emoji === 'string' && data.emoji.trim() ? data.emoji : '🌸',
    description:
      typeof data.description === 'string' && data.description.trim()
        ? data.description.trim()
        : 'A curated corner of soft inspiration.',
    themeGradient:
      typeof data.themeGradient === 'string' && data.themeGradient.trim()
        ? data.themeGradient
        : 'linear-gradient(135deg, #ffe0eb 0%, #fff2f6 55%, #fffdf9 100%)',
    isDefault: false,
    createdAt: toDateLabel(data.createdAt),
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    ownerName: typeof data.ownerName === 'string' ? data.ownerName : undefined,
    isPublic: typeof data.isPublic === 'boolean' ? data.isPublic : true,
    savedPinIds,
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function subscribePublicPins(
  onChange: (pins: Pin[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'pins'), orderBy('createdAt', 'desc'), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const mapped: Pin[] = [];
      for (const snapDoc of snapshot.docs) {
        const pin = mapFirestorePin(snapDoc.id, snapDoc.data() as Record<string, unknown>);
        if (pin) mapped.push(pin);
      }
      onChange(mapped);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'pins');
      onError?.(err);
    }
  );
}

export function subscribeUserBoards(
  uid: string,
  onChange: (boards: Board[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'boards'), where('ownerId', '==', uid), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const mapped = snapshot.docs
        .map((snapDoc) => mapFirestoreBoard(snapDoc.id, snapDoc.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs ?? 0) - (a.updatedAtMs ?? 0));
      onChange(mapped);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'boards');
      onError?.(err);
    }
  );
}

export async function createFirestorePin(
  user: User,
  draft: SanitizedPinDraft
): Promise<string> {
  const displayName = user.displayName?.trim() || user.email?.split('@')[0] || 'Serein Member';
  const avatarUrl = isSafeHttpUrl(user.photoURL) ? user.photoURL : '';
  const handleSlug =
    displayName.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') || 'member';
  const aspectClass = DEFAULT_ASPECTS[Math.floor(Math.random() * DEFAULT_ASPECTS.length)];

  try {
    const docRef = await addDoc(collection(db, 'pins'), {
      title: draft.title,
      description: draft.description,
      category: draft.category,
      tags: draft.tags,
      imageUrl: draft.imageUrl,
      aspectClass,
      accentGradient: 'linear-gradient(135deg, #ffe4ed 0%, #f3e8ff 55%, #fffdf9 100%)',
      palette: DEFAULT_PALETTES[draft.category],
      userId: user.uid,
      userName: displayName,
      userAvatar: avatarUrl,
      creatorHandle: `@${handleSlug}`,
      likes: 0,
      comments: [],
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'pins');
    throw err;
  }
}

export async function deleteFirestorePin(pinId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'pins', pinId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `pins/${pinId}`);
    throw err;
  }
}

export async function createFirestoreBoard(
  user: User,
  draft: SanitizedBoardDraft
): Promise<string> {
  const ownerName = user.displayName?.trim() || user.email?.split('@')[0] || 'Serein Member';
  try {
    const docRef = await addDoc(collection(db, 'boards'), {
      title: draft.title,
      description: draft.description,
      emoji: draft.emoji,
      themeGradient: draft.themeGradient,
      isPublic: draft.isPublic,
      ownerId: user.uid,
      ownerName,
      savedPinIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'boards');
    throw err;
  }
}

export async function updateFirestoreBoard(
  boardId: string,
  draft: SanitizedBoardDraft
): Promise<void> {
  try {
    await updateDoc(doc(db, 'boards', boardId), {
      title: draft.title,
      description: draft.description,
      emoji: draft.emoji,
      themeGradient: draft.themeGradient,
      isPublic: draft.isPublic,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `boards/${boardId}`);
    throw err;
  }
}

export async function deleteFirestoreBoard(boardId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'boards', boardId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `boards/${boardId}`);
    throw err;
  }
}

export async function togglePinInFirestoreBoard(
  boardId: string,
  shouldAdd: boolean,
  pinId: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'boards', boardId), {
      savedPinIds: shouldAdd ? arrayUnion(pinId) : arrayRemove(pinId),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `boards/${boardId}`);
    throw err;
  }
}
