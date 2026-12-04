import { createSeedState } from '../data/seedData';
import {
  ActionResult,
  FilterScope,
  GlossaryTerm,
  Passage,
  QuestionType,
  ReviewQuestion,
  StudioState,
  StudyNote,
  TrashItem,
} from '../types/studio';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface AddNoteInput {
  passageId: string;
  title?: string;
  content: string;
  keyPoints?: string[];
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
  keyPoints?: string[];
}

export interface AddQuestionInput {
  passageId: string;
  type: QuestionType;
  prompt: string;
  answer?: string;
  options?: string[];
  correctOptionIndex?: number;
  mastered?: boolean;
}

export interface UpdateQuestionInput {
  type?: QuestionType;
  prompt?: string;
  answer?: string;
  options?: string[];
  correctOptionIndex?: number;
  mastered?: boolean;
}

export interface AddTermInput {
  term: string;
  meaningVi: string;
  partOfSpeech?: string;
  phonetic?: string;
  explanationEn?: string;
  example?: string;
  passageId?: string;
  bookmarked?: boolean;
}

export class StudioStore {
  private state: StudioState;

  constructor(initialState: StudioState = createSeedState()) {
    this.state = initialState;
  }

  getState(): StudioState {
    return this.state;
  }

  setState(nextState: StudioState): void {
    this.state = nextState;
  }

  setActivePassageId(id: string): void {
    this.state = { ...this.state, activePassageId: id };
  }

  toggleGlossaryMode(): void {
    this.state = { ...this.state, glossaryMode: !this.state.glossaryMode };
  }

  setFilterScope(scope: FilterScope): void {
    this.state = { ...this.state, filterScope: scope };
  }

  toggleHideQaAnswers(): void {
    this.state = {
      ...this.state,
      reviewMode: {
        ...this.state.reviewMode,
        hideQaAnswers: !this.state.reviewMode.hideQaAnswers,
      },
    };
  }

  toggleHideQuizAnswers(): void {
    this.state = {
      ...this.state,
      reviewMode: {
        ...this.state.reviewMode,
        hideQuizAnswers: !this.state.reviewMode.hideQuizAnswers,
      },
    };
  }

  // Passages
  addPassage(
    input: Omit<Passage, 'id' | 'updatedAt' | 'isCustom'>
  ): ActionResult<Passage> {
    const title = input.title.trim();
    const content = input.content.trim();
    if (!title || !content) {
      return {
        ok: false,
        error: 'Vui lòng nhập tiêu đề và nội dung đoạn văn tiếng Anh.',
      };
    }

    const newPassage: Passage = {
      ...input,
      title,
      content,
      learningGoalVi: input.learningGoalVi.trim(),
      id: createId('p'),
      isCustom: true,
      updatedAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      passages: [newPassage, ...this.state.passages],
      activePassageId: newPassage.id,
    };

    return { ok: true, data: newPassage };
  }

  updatePassage(
    id: string,
    updates: Partial<Omit<Passage, 'id'>>
  ): ActionResult<Passage> {
    const existing = this.state.passages.find((p) => p.id === id);
    if (!existing) {
      return { ok: false, error: 'Không tìm thấy bài đọc cần cập nhật.' };
    }

    const nextTitle =
      updates.title !== undefined ? updates.title.trim() : existing.title;
    const nextContent =
      updates.content !== undefined ? updates.content.trim() : existing.content;
    if (!nextTitle || !nextContent) {
      return {
        ok: false,
        error: 'Tiêu đề và nội dung bài đọc không được để trống.',
      };
    }

    const updated: Passage = {
      ...existing,
      ...updates,
      title: nextTitle,
      content: nextContent,
      updatedAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      passages: this.state.passages.map((p) => (p.id === id ? updated : p)),
    };

    return { ok: true, data: updated };
  }

  softDeletePassage(id: string): ActionResult<TrashItem> {
    const target = this.state.passages.find((p) => p.id === id);
    if (!target) {
      return { ok: false, error: 'Không tìm thấy bài đọc cần xóa.' };
    }

    const relatedNotes = this.state.notes.filter((n) => n.passageId === id);
    const relatedQuestions = this.state.questions.filter(
      (q) => q.passageId === id
    );

    const trashItem: TrashItem = {
      id: createId('trash'),
      itemType: 'passage',
      label: target.title,
      deletedAt: new Date().toISOString(),
      payload: target,
      relatedNotes,
      relatedQuestions,
    };

    const remainingPassages = this.state.passages.filter((p) => p.id !== id);
    const nextActiveId =
      this.state.activePassageId === id
        ? remainingPassages[0]?.id ?? ''
        : this.state.activePassageId;

    this.state = {
      ...this.state,
      passages: remainingPassages,
      notes: this.state.notes.filter((n) => n.passageId !== id),
      questions: this.state.questions.filter((q) => q.passageId !== id),
      activePassageId: nextActiveId,
      trash: [trashItem, ...this.state.trash],
    };

    return { ok: true, data: trashItem };
  }

  // Notes (BR-02: content is mandatory and non-whitespace)
  addNote(input: AddNoteInput): ActionResult<StudyNote> {
    const cleanContent = input.content.trim();
    if (!cleanContent) {
      return {
        ok: false,
        error: 'Nội dung ghi chú không được để trống.',
      };
    }

    const now = new Date().toISOString();
    const newNote: StudyNote = {
      id: createId('n'),
      passageId: input.passageId,
      title: input.title?.trim() || 'Ghi chú tóm tắt',
      content: cleanContent,
      keyPoints: (input.keyPoints ?? []).map((k) => k.trim()).filter(Boolean),
      createdAt: now,
      updatedAt: now,
    };

    this.state = {
      ...this.state,
      notes: [newNote, ...this.state.notes],
    };

    return { ok: true, data: newNote };
  }

  updateNote(id: string, updates: UpdateNoteInput): ActionResult<StudyNote> {
    const existing = this.state.notes.find((n) => n.id === id);
    if (!existing) {
      return { ok: false, error: 'Không tìm thấy ghi chú cần sửa.' };
    }

    const nextContent =
      updates.content !== undefined ? updates.content.trim() : existing.content;
    if (!nextContent) {
      return {
        ok: false,
        error: 'Nội dung ghi chú không được để trống.',
      };
    }

    const updated: StudyNote = {
      ...existing,
      title:
        updates.title !== undefined
          ? updates.title.trim() || 'Ghi chú tóm tắt'
          : existing.title,
      content: nextContent,
      keyPoints:
        updates.keyPoints !== undefined
          ? updates.keyPoints.map((k) => k.trim()).filter(Boolean)
          : existing.keyPoints,
      updatedAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      notes: this.state.notes.map((n) => (n.id === id ? updated : n)),
    };

    return { ok: true, data: updated };
  }

  softDeleteNote(id: string): ActionResult<TrashItem> {
    const target = this.state.notes.find((n) => n.id === id);
    if (!target) {
      return { ok: false, error: 'Không tìm thấy ghi chú cần xóa.' };
    }

    const trashItem: TrashItem = {
      id: createId('trash'),
      itemType: 'note',
      label: target.title || target.content.slice(0, 40),
      deletedAt: new Date().toISOString(),
      payload: target,
    };

    this.state = {
      ...this.state,
      notes: this.state.notes.filter((n) => n.id !== id),
      trash: [trashItem, ...this.state.trash],
    };

    return { ok: true, data: trashItem };
  }

  // Questions (qa & mcq with 2-4 valid options)
  private validateQuestionPayload(
    type: QuestionType,
    prompt: string,
    answer: string,
    options?: string[],
    correctOptionIndex?: number
  ): ActionResult<{
    prompt: string;
    answer: string;
    options?: string[];
    correctOptionIndex?: number;
  }> {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      return { ok: false, error: 'Vui lòng nhập nội dung câu hỏi ôn tập.' };
    }

    if (type === 'qa') {
      const cleanAnswer = answer.trim();
      if (!cleanAnswer) {
        return {
          ok: false,
          error: 'Vui lòng nhập đáp án cho câu hỏi mở (Q&A).',
        };
      }
      return {
        ok: true,
        data: { prompt: cleanPrompt, answer: cleanAnswer },
      };
    }

    const cleanOptions = (options ?? []).map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2 || cleanOptions.length > 4) {
      return {
        ok: false,
        error: 'Câu hỏi trắc nghiệm phải có từ 2 đến 4 phương án hợp lệ.',
      };
    }

    if (
      correctOptionIndex === undefined ||
      correctOptionIndex < 0 ||
      correctOptionIndex >= cleanOptions.length
    ) {
      return {
        ok: false,
        error: 'Vui lòng chọn một đáp án đúng hợp lệ cho câu trắc nghiệm.',
      };
    }

    const cleanAnswer =
      answer.trim() || `Đáp án đúng: ${cleanOptions[correctOptionIndex]}`;

    return {
      ok: true,
      data: {
        prompt: cleanPrompt,
        answer: cleanAnswer,
        options: cleanOptions,
        correctOptionIndex,
      },
    };
  }

  addQuestion(input: AddQuestionInput): ActionResult<ReviewQuestion> {
    const check = this.validateQuestionPayload(
      input.type,
      input.prompt,
      input.answer ?? '',
      input.options,
      input.correctOptionIndex
    );
    if (!check.ok || !check.data) {
      return { ok: false, error: check.error };
    }

    const now = new Date().toISOString();
    const newQuestion: ReviewQuestion = {
      id: createId('q'),
      passageId: input.passageId,
      type: input.type,
      prompt: check.data.prompt,
      answer: check.data.answer,
      options: check.data.options,
      correctOptionIndex: check.data.correctOptionIndex,
      mastered: Boolean(input.mastered),
      createdAt: now,
      updatedAt: now,
    };

    this.state = {
      ...this.state,
      questions: [newQuestion, ...this.state.questions],
    };

    return { ok: true, data: newQuestion };
  }

  updateQuestion(
    id: string,
    updates: UpdateQuestionInput
  ): ActionResult<ReviewQuestion> {
    const existing = this.state.questions.find((q) => q.id === id);
    if (!existing) {
      return { ok: false, error: 'Không tìm thấy câu hỏi cần sửa.' };
    }

    const nextType = updates.type ?? existing.type;
    const nextPrompt = updates.prompt ?? existing.prompt;
    const nextAnswer = updates.answer ?? existing.answer;
    const nextOptions =
      updates.options !== undefined ? updates.options : existing.options;
    const nextCorrectIndex =
      updates.correctOptionIndex !== undefined
        ? updates.correctOptionIndex
        : existing.correctOptionIndex;

    const check = this.validateQuestionPayload(
      nextType,
      nextPrompt,
      nextAnswer,
      nextOptions,
      nextCorrectIndex
    );
    if (!check.ok || !check.data) {
      return { ok: false, error: check.error };
    }

    const updated: ReviewQuestion = {
      ...existing,
      type: nextType,
      prompt: check.data.prompt,
      answer: check.data.answer,
      options: check.data.options,
      correctOptionIndex: check.data.correctOptionIndex,
      mastered:
        updates.mastered !== undefined ? updates.mastered : existing.mastered,
      updatedAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      questions: this.state.questions.map((q) => (q.id === id ? updated : q)),
    };

    return { ok: true, data: updated };
  }

  toggleQuestionMastered(id: string): void {
    this.state = {
      ...this.state,
      questions: this.state.questions.map((q) =>
        q.id === id
          ? { ...q, mastered: !q.mastered, updatedAt: new Date().toISOString() }
          : q
      ),
    };
  }

  softDeleteQuestion(id: string): ActionResult<TrashItem> {
    const target = this.state.questions.find((q) => q.id === id);
    if (!target) {
      return { ok: false, error: 'Không tìm thấy câu hỏi cần xóa.' };
    }

    const trashItem: TrashItem = {
      id: createId('trash'),
      itemType: 'question',
      label: target.prompt,
      deletedAt: new Date().toISOString(),
      payload: target,
    };

    this.state = {
      ...this.state,
      questions: this.state.questions.filter((q) => q.id !== id),
      trash: [trashItem, ...this.state.trash],
    };

    return { ok: true, data: trashItem };
  }

  // Glossary Terms (BR-02: term and meaningVi mandatory)
  addTerm(input: AddTermInput): ActionResult<GlossaryTerm> {
    const cleanTerm = input.term.trim();
    const cleanMeaning = input.meaningVi.trim();
    if (!cleanTerm || !cleanMeaning) {
      return {
        ok: false,
        error: 'Vui lòng nhập đầy đủ từ khóa tiếng Anh và nghĩa tiếng Việt.',
      };
    }

    const newTerm: GlossaryTerm = {
      id: createId('t'),
      term: cleanTerm,
      meaningVi: cleanMeaning,
      partOfSpeech: input.partOfSpeech?.trim() || 'noun phrase',
      phonetic: input.phonetic?.trim() || undefined,
      explanationEn:
        input.explanationEn?.trim() || 'Technical computer science concept.',
      example: input.example?.trim() || undefined,
      passageId: input.passageId,
      bookmarked: input.bookmarked ?? true,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      terms: [newTerm, ...this.state.terms],
    };

    return { ok: true, data: newTerm };
  }

  updateTerm(
    id: string,
    updates: Partial<Omit<GlossaryTerm, 'id' | 'createdAt'>>
  ): ActionResult<GlossaryTerm> {
    const existing = this.state.terms.find((t) => t.id === id);
    if (!existing) {
      return { ok: false, error: 'Không tìm thấy từ khóa cần sửa.' };
    }

    const nextTerm =
      updates.term !== undefined ? updates.term.trim() : existing.term;
    const nextMeaning =
      updates.meaningVi !== undefined
        ? updates.meaningVi.trim()
        : existing.meaningVi;

    if (!nextTerm || !nextMeaning) {
      return {
        ok: false,
        error: 'Từ khóa tiếng Anh và nghĩa tiếng Việt không được để trống.',
      };
    }

    const updated: GlossaryTerm = {
      ...existing,
      ...updates,
      term: nextTerm,
      meaningVi: nextMeaning,
    };

    this.state = {
      ...this.state,
      terms: this.state.terms.map((t) => (t.id === id ? updated : t)),
    };

    return { ok: true, data: updated };
  }

  toggleBookmarkTerm(id: string): void {
    this.state = {
      ...this.state,
      terms: this.state.terms.map((t) =>
        t.id === id ? { ...t, bookmarked: !t.bookmarked } : t
      ),
    };
  }

  softDeleteTerm(id: string): ActionResult<TrashItem> {
    const target = this.state.terms.find((t) => t.id === id);
    if (!target) {
      return { ok: false, error: 'Không tìm thấy từ khóa cần xóa.' };
    }

    const trashItem: TrashItem = {
      id: createId('trash'),
      itemType: 'term',
      label: target.term,
      deletedAt: new Date().toISOString(),
      payload: target,
    };

    this.state = {
      ...this.state,
      terms: this.state.terms.filter((t) => t.id !== id),
      trash: [trashItem, ...this.state.trash],
    };

    return { ok: true, data: trashItem };
  }

  // Trash & Restore
  restoreTrashItem(trashId: string): boolean {
    const item = this.state.trash.find((t) => t.id === trashId);
    if (!item) return false;

    const remainingTrash = this.state.trash.filter((t) => t.id !== trashId);

    if (item.itemType === 'passage') {
      const exists = this.state.passages.some((p) => p.id === item.payload.id);
      const restoredPassages = exists
        ? this.state.passages
        : [item.payload, ...this.state.passages];
      const existingNoteIds = new Set(this.state.notes.map((n) => n.id));
      const restoredNotes = [
        ...item.relatedNotes.filter((n) => !existingNoteIds.has(n.id)),
        ...this.state.notes,
      ];
      const existingQuestionIds = new Set(
        this.state.questions.map((q) => q.id)
      );
      const restoredQuestions = [
        ...item.relatedQuestions.filter((q) => !existingQuestionIds.has(q.id)),
        ...this.state.questions,
      ];
      this.state = {
        ...this.state,
        passages: restoredPassages,
        notes: restoredNotes,
        questions: restoredQuestions,
        activePassageId: this.state.activePassageId || item.payload.id,
        trash: remainingTrash,
      };
      return true;
    }

    if (item.itemType === 'note') {
      const exists = this.state.notes.some((n) => n.id === item.payload.id);
      this.state = {
        ...this.state,
        notes: exists ? this.state.notes : [item.payload, ...this.state.notes],
        trash: remainingTrash,
      };
      return true;
    }

    if (item.itemType === 'question') {
      const exists = this.state.questions.some((q) => q.id === item.payload.id);
      this.state = {
        ...this.state,
        questions: exists
          ? this.state.questions
          : [item.payload, ...this.state.questions],
        trash: remainingTrash,
      };
      return true;
    }

    const exists = this.state.terms.some((t) => t.id === item.payload.id);
    this.state = {
      ...this.state,
      terms: exists ? this.state.terms : [item.payload, ...this.state.terms],
      trash: remainingTrash,
    };
    return true;
  }

  restoreAllTrash(): void {
    let passages = [...this.state.passages];
    let notes = [...this.state.notes];
    let questions = [...this.state.questions];
    let terms = [...this.state.terms];

    for (const item of this.state.trash) {
      if (item.itemType === 'passage') {
        if (!passages.some((p) => p.id === item.payload.id)) {
          passages = [item.payload, ...passages];
        }
        for (const rn of item.relatedNotes) {
          if (!notes.some((n) => n.id === rn.id)) notes = [rn, ...notes];
        }
        for (const rq of item.relatedQuestions) {
          if (!questions.some((q) => q.id === rq.id)) {
            questions = [rq, ...questions];
          }
        }
      } else if (item.itemType === 'note') {
        if (!notes.some((n) => n.id === item.payload.id)) {
          notes = [item.payload, ...notes];
        }
      } else if (item.itemType === 'question') {
        if (!questions.some((q) => q.id === item.payload.id)) {
          questions = [item.payload, ...questions];
        }
      } else if (item.itemType === 'term') {
        if (!terms.some((t) => t.id === item.payload.id)) {
          terms = [item.payload, ...terms];
        }
      }
    }

    this.state = {
      ...this.state,
      passages,
      notes,
      questions,
      terms,
      activePassageId: this.state.activePassageId || passages[0]?.id || '',
      trash: [],
    };
  }

  permanentlyDeleteTrashItem(trashId: string): void {
    this.state = {
      ...this.state,
      trash: this.state.trash.filter((t) => t.id !== trashId),
    };
  }

  emptyTrash(): void {
    this.state = { ...this.state, trash: [] };
  }

  resetToSeed(): void {
    this.state = createSeedState();
  }
}
