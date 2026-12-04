import { createSeedState } from '../data/seedData';
import {
  GlossaryTerm,
  Passage,
  ReviewQuestion,
  StudioState,
  StudyNote,
  TrashItem,
} from '../types/studio';

export const STORAGE_KEY = 'cs_reading_note_studio_v1';
const LEGACY_STORAGE_KEY = 'cs_reading_studio_v1';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface LoadStateResult {
  state: StudioState;
  error?: string;
}

export interface SaveStateResult {
  ok: boolean;
  error?: string;
}

export interface ValidateStateResult {
  ok: boolean;
  state?: StudioState;
  error?: string;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidPassage(item: unknown): item is Passage {
  if (!isObject(item)) return false;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.title === 'string' &&
    typeof item.content === 'string'
  );
}

function isValidNote(item: unknown): item is StudyNote {
  if (!isObject(item)) return false;
  return (
    typeof item.id === 'string' &&
    typeof item.passageId === 'string' &&
    typeof item.content === 'string'
  );
}

function isValidQuestion(item: unknown): item is ReviewQuestion {
  if (!isObject(item)) return false;
  const rawType = item.type === 'flashcard' ? 'qa' : item.type;
  return (
    typeof item.id === 'string' &&
    typeof item.passageId === 'string' &&
    (rawType === 'qa' || rawType === 'mcq') &&
    typeof item.prompt === 'string'
  );
}

function isValidTerm(item: unknown): item is GlossaryTerm {
  if (!isObject(item)) return false;
  return (
    typeof item.id === 'string' &&
    typeof item.term === 'string' &&
    typeof item.meaningVi === 'string'
  );
}

export function validateAndNormalizeState(candidate: unknown): ValidateStateResult {
  if (!isObject(candidate)) {
    return {
      ok: false,
      error: 'Dữ liệu JSON phải là một đối tượng hợp lệ.',
    };
  }

  if (
    !Array.isArray(candidate.passages) ||
    !Array.isArray(candidate.notes) ||
    !Array.isArray(candidate.questions)
  ) {
    return {
      ok: false,
      error:
        'Cấu trúc dữ liệu không hợp lệ: thiếu danh sách passages, notes hoặc questions.',
    };
  }

  const rawTerms = Array.isArray(candidate.terms)
    ? candidate.terms
    : Array.isArray(candidate.customKeywords)
      ? candidate.customKeywords
      : null;

  if (!rawTerms) {
    return {
      ok: false,
      error: 'Cấu trúc dữ liệu không hợp lệ: thiếu danh sách từ khóa.',
    };
  }

  if (
    !candidate.passages.every(isValidPassage) ||
    !candidate.notes.every(isValidNote) ||
    !candidate.questions.every(isValidQuestion) ||
    !rawTerms.every(isValidTerm)
  ) {
    return {
      ok: false,
      error: 'Một số bản ghi trong dữ liệu không đúng định dạng bắt buộc.',
    };
  }

  const seed = createSeedState();
  const normalizedPassages = candidate.passages.map((p) => ({
    ...p,
    category: p.category ?? 'Custom',
    difficulty: p.difficulty ?? 'Cơ bản',
    readingMinutes:
      typeof p.readingMinutes === 'number' && p.readingMinutes > 0
        ? p.readingMinutes
        : 3,
    learningGoalVi: typeof p.learningGoalVi === 'string' ? p.learningGoalVi : '',
    updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : seed.passages[0].updatedAt,
  }));

  const normalizedQuestions: ReviewQuestion[] = candidate.questions.map((q) => {
    const raw = q as unknown as Record<string, unknown>;
    const normalizedType = raw.type === 'flashcard' ? 'qa' : (q.type as 'qa' | 'mcq');
    return {
      ...q,
      type: normalizedType,
      answer: typeof q.answer === 'string' ? q.answer : '',
      mastered: Boolean(q.mastered),
      createdAt: typeof q.createdAt === 'string' ? q.createdAt : new Date().toISOString(),
      updatedAt: typeof q.updatedAt === 'string' ? q.updatedAt : new Date().toISOString(),
    };
  });

  const normalizedNotes: StudyNote[] = candidate.notes.map((n) => ({
    ...n,
    title: typeof n.title === 'string' ? n.title : 'Ghi chú tóm tắt',
    keyPoints: Array.isArray(n.keyPoints)
      ? n.keyPoints.filter((kp): kp is string => typeof kp === 'string')
      : [],
    createdAt: typeof n.createdAt === 'string' ? n.createdAt : new Date().toISOString(),
    updatedAt: typeof n.updatedAt === 'string' ? n.updatedAt : new Date().toISOString(),
  }));

  const normalizedTerms: GlossaryTerm[] = rawTerms.map((t) => ({
    ...t,
    partOfSpeech: typeof t.partOfSpeech === 'string' ? t.partOfSpeech : 'noun',
    explanationEn:
      typeof t.explanationEn === 'string'
        ? t.explanationEn
        : 'Technical computer science concept.',
    bookmarked: Boolean(t.bookmarked),
    createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
  }));

  const rawTrash = Array.isArray(candidate.trash)
    ? (candidate.trash.filter(
        (item) => isObject(item) && typeof item.id === 'string' && typeof item.itemType === 'string'
      ) as TrashItem[])
    : [];

  const activeId =
    typeof candidate.activePassageId === 'string' &&
    normalizedPassages.some((p) => p.id === candidate.activePassageId)
      ? candidate.activePassageId
      : normalizedPassages[0]?.id ?? '';

  const rawReviewMode = isObject(candidate.reviewMode) ? candidate.reviewMode : {};

  const normalizedState: StudioState = {
    version: 1,
    passages: normalizedPassages,
    terms: normalizedTerms,
    notes: normalizedNotes,
    questions: normalizedQuestions,
    trash: rawTrash,
    glossaryMode:
      typeof candidate.glossaryMode === 'boolean' ? candidate.glossaryMode : true,
    activePassageId: activeId,
    filterScope: candidate.filterScope === 'all' ? 'all' : 'current',
    reviewMode: {
      hideQaAnswers:
        typeof rawReviewMode.hideQaAnswers === 'boolean'
          ? rawReviewMode.hideQaAnswers
          : true,
      hideQuizAnswers:
        typeof rawReviewMode.hideQuizAnswers === 'boolean'
          ? rawReviewMode.hideQuizAnswers
          : true,
    },
  };

  return { ok: true, state: normalizedState };
}

function getDefaultStorage(): StorageAdapter | null {
  if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
    try {
      return globalThis.localStorage;
    } catch {
      return null;
    }
  }
  return null;
}

export function loadState(
  storage: StorageAdapter | null = getDefaultStorage()
): LoadStateResult {
  if (!storage) {
    return { state: createSeedState() };
  }

  try {
    let raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      raw = storage.getItem(LEGACY_STORAGE_KEY);
    }
    if (!raw) {
      const seed = createSeedState();
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(seed));
      } catch {
        // Ignore initial write error
      }
      return { state: seed };
    }

    const parsed: unknown = JSON.parse(raw);
    const validated = validateAndNormalizeState(parsed);
    if (!validated.ok || !validated.state) {
      return {
        state: createSeedState(),
        error:
          validated.error ??
          'Dữ liệu localStorage không đúng định dạng, đã nạp lại dữ liệu mẫu an toàn.',
      };
    }

    return { state: validated.state };
  } catch {
    return {
      state: createSeedState(),
      error:
        'Dữ liệu lưu trong localStorage bị lỗi cú pháp JSON. Ứng dụng đã nạp dữ liệu mẫu an toàn.',
    };
  }
}

export function saveState(
  state: StudioState,
  storage: StorageAdapter | null = getDefaultStorage()
): SaveStateResult {
  if (!storage) {
    return { ok: true };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof Error &&
      (err.name === 'QuotaExceededError' ||
        err.message.toLowerCase().includes('quota'));

    return {
      ok: false,
      error: isQuota
        ? 'Bộ nhớ localStorage đã đầy (QuotaExceededError). Hãy dọn sạch thùng rác hoặc xuất tệp sao lưu JSON trước khi xóa bớt dữ liệu.'
        : 'Không thể lưu dữ liệu vào localStorage. Vui lòng kiểm tra quyền lưu trữ trình duyệt.',
    };
  }
}

export function exportStateJson(state: StudioState): string {
  return JSON.stringify(state, null, 2);
}

export function importStateJson(rawText: string): ValidateStateResult {
  try {
    const parsed: unknown = JSON.parse(rawText);
    return validateAndNormalizeState(parsed);
  } catch {
    return {
      ok: false,
      error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra cú pháp JSON hợp lệ.',
    };
  }
}

export function resetState(
  storage: StorageAdapter | null = getDefaultStorage()
): { state: StudioState; saveResult: SaveStateResult } {
  const seed = createSeedState();
  const saveResult = saveState(seed, storage);
  return { state: seed, saveResult };
}
