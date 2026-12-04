import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  HelpCircle,
  Minus,
  NotebookPen,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AddNoteInput,
  AddQuestionInput,
  UpdateNoteInput,
  UpdateQuestionInput,
} from '../core/store';
import {
  ActionResult,
  DeckTab,
  FilterScope,
  Passage,
  QuestionType,
  ReviewModeConfig,
  ReviewQuestion,
  StudyNote,
} from '../types/studio';

interface StudyDeckProps {
  passageId: string;
  passageTitle: string;
  allPassages: Passage[];
  notes: StudyNote[];
  questions: ReviewQuestion[];
  filterScope: FilterScope;
  onChangeFilterScope: (scope: FilterScope) => void;
  reviewMode: ReviewModeConfig;
  onToggleHideQaAnswers: () => void;
  onToggleHideQuizAnswers: () => void;
  activeTab: DeckTab;
  onChangeTab: (tab: DeckTab) => void;
  pendingSnippet: string | null;
  onConsumePendingSnippet: () => void;
  onAddNote: (input: AddNoteInput) => ActionResult<StudyNote>;
  onUpdateNote: (id: string, updates: UpdateNoteInput) => ActionResult<StudyNote>;
  onDeleteNote: (id: string) => void;
  onAddQuestion: (input: AddQuestionInput) => ActionResult<ReviewQuestion>;
  onUpdateQuestion: (
    id: string,
    updates: UpdateQuestionInput
  ) => ActionResult<ReviewQuestion>;
  onToggleQuestionMastered: (id: string) => void;
  onDeleteQuestion: (id: string) => void;
}

export function StudyDeck({
  passageId,
  passageTitle,
  allPassages,
  notes,
  questions,
  filterScope,
  onChangeFilterScope,
  reviewMode,
  onToggleHideQaAnswers,
  onToggleHideQuizAnswers,
  activeTab,
  onChangeTab,
  pendingSnippet,
  onConsumePendingSnippet,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddQuestion,
  onUpdateQuestion,
  onToggleQuestionMastered,
  onDeleteQuestion,
}: StudyDeckProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [notePointsRaw, setNotePointsRaw] = useState('');
  const [noteError, setNoteError] = useState('');

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionType, setQuestionType] = useState<QuestionType>('qa');
  const [promptText, setPromptText] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [mcqOptions, setMcqOptions] = useState<string[]>(['', '', '']);
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [questionError, setQuestionError] = useState('');

  const [revealedOverrides, setRevealedOverrides] = useState<
    Record<string, boolean>
  >({});
  const [selectedMcqAnswer, setSelectedMcqAnswer] = useState<
    Record<string, number>
  >({});

  const passageMap = useMemo(() => {
    const map = new Map<string, Passage>();
    for (const p of allPassages) map.set(p.id, p);
    return map;
  }, [allPassages]);

  const visibleNotes = useMemo(
    () =>
      filterScope === 'all'
        ? notes
        : notes.filter((n) => n.passageId === passageId),
    [notes, filterScope, passageId]
  );

  const visibleQuestions = useMemo(
    () =>
      filterScope === 'all'
        ? questions
        : questions.filter((q) => q.passageId === passageId),
    [questions, filterScope, passageId]
  );

  useEffect(() => {
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNotePointsRaw('');
    setNoteError('');
    setEditingQuestionId(null);
    setPromptText('');
    setAnswerText('');
    setMcqOptions(['', '', '']);
    setCorrectIndex(0);
    setQuestionError('');
    setRevealedOverrides({});
    setSelectedMcqAnswer({});
  }, [passageId]);

  useEffect(() => {
    setRevealedOverrides({});
  }, [reviewMode.hideQaAnswers, reviewMode.hideQuizAnswers]);

  useEffect(() => {
    if (!pendingSnippet) return;
    onChangeTab('notes');
    setNotePointsRaw((prev) =>
      prev.trim() ? `${prev.trim()}\n${pendingSnippet}` : pendingSnippet
    );
    onConsumePendingSnippet();
  }, [pendingSnippet, onChangeTab, onConsumePendingSnippet]);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const keyPoints = notePointsRaw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (editingNoteId) {
      const res = onUpdateNote(editingNoteId, {
        title: noteTitle,
        content: noteContent,
        keyPoints,
      });
      if (!res.ok) {
        setNoteError(res.error ?? 'Không thể cập nhật ghi chú.');
        return;
      }
    } else {
      const res = onAddNote({
        passageId,
        title: noteTitle,
        content: noteContent,
        keyPoints,
      });
      if (!res.ok) {
        setNoteError(res.error ?? 'Không thể lưu ghi chú.');
        return;
      }
    }

    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNotePointsRaw('');
    setNoteError('');
  };

  const startEditNote = (note: StudyNote) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNotePointsRaw(note.keyPoints.join('\n'));
    setNoteError('');
  };

  const cancelEditNote = () => {
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNotePointsRaw('');
    setNoteError('');
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionType === 'qa') {
      const res = editingQuestionId
        ? onUpdateQuestion(editingQuestionId, {
            type: 'qa',
            prompt: promptText,
            answer: answerText,
            options: undefined,
            correctOptionIndex: undefined,
          })
        : onAddQuestion({
            passageId,
            type: 'qa',
            prompt: promptText,
            answer: answerText,
          });
      if (!res.ok) {
        setQuestionError(res.error ?? 'Không thể lưu câu hỏi Q&A.');
        return;
      }
    } else {
      const res = editingQuestionId
        ? onUpdateQuestion(editingQuestionId, {
            type: 'mcq',
            prompt: promptText,
            answer: answerText,
            options: mcqOptions,
            correctOptionIndex: correctIndex,
          })
        : onAddQuestion({
            passageId,
            type: 'mcq',
            prompt: promptText,
            answer: answerText,
            options: mcqOptions,
            correctOptionIndex: correctIndex,
          });
      if (!res.ok) {
        setQuestionError(res.error ?? 'Không thể lưu câu hỏi trắc nghiệm.');
        return;
      }
    }

    setEditingQuestionId(null);
    setPromptText('');
    setAnswerText('');
    setMcqOptions(['', '', '']);
    setCorrectIndex(0);
    setQuestionError('');
  };

  const startEditQuestion = (q: ReviewQuestion) => {
    setEditingQuestionId(q.id);
    setQuestionType(q.type);
    setPromptText(q.prompt);
    setAnswerText(q.answer);
    if (q.type === 'mcq' && q.options && q.options.length >= 2) {
      setMcqOptions(q.options);
      setCorrectIndex(q.correctOptionIndex ?? 0);
    } else {
      setMcqOptions(['', '', '']);
      setCorrectIndex(0);
    }
    setQuestionError('');
  };

  const cancelEditQuestion = () => {
    setEditingQuestionId(null);
    setPromptText('');
    setAnswerText('');
    setMcqOptions(['', '', '']);
    setCorrectIndex(0);
    setQuestionError('');
  };

  const addMcqOptionSlot = () => {
    if (mcqOptions.length < 4) {
      setMcqOptions((prev) => [...prev, '']);
    }
  };

  const removeMcqOptionSlot = (idx: number) => {
    if (mcqOptions.length <= 2) return;
    setMcqOptions((prev) => prev.filter((_, i) => i !== idx));
    if (correctIndex === idx) {
      setCorrectIndex(0);
    } else if (correctIndex > idx) {
      setCorrectIndex((c) => c - 1);
    }
  };

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      {/* Scope Filter Bar: Bài hiện tại / Tất cả bài */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">Phạm vi hiển thị</span>
        <div className="inline-flex rounded-md bg-slate-100 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeFilterScope('current')}
            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
              filterScope === 'current'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bài hiện tại
          </button>
          <button
            type="button"
            onClick={() => onChangeFilterScope('all')}
            className={`cursor-pointer rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
              filterScope === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả bài
          </button>
        </div>
      </div>

      {/* Segmented tab switcher */}
      <div
        role="tablist"
        aria-label="Bảng ghi chú và câu hỏi ôn tập"
        className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'notes'}
          onClick={() => onChangeTab('notes')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
            activeTab === 'notes'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
          Ghi chú ({visibleNotes.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'questions'}
          onClick={() => onChangeTab('questions')}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
            activeTab === 'questions'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Câu hỏi ({visibleQuestions.length})
        </button>
      </div>

      {/* TAB 1: NOTES */}
      {activeTab === 'notes' && (
        <div className="mt-5 space-y-6">
          <form onSubmit={handleSaveNote} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                {editingNoteId ? 'Chỉnh sửa ghi chú' : 'Tóm tắt ý chính'}
              </h2>
              <span className="max-w-[180px] truncate text-xs text-slate-500">
                {passageTitle}
              </span>
            </div>

            {noteError && (
              <p className="text-xs font-medium text-rose-600">{noteError}</p>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Tiêu đề ý chính (tùy chọn)
              </label>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="VD: Nguyên lý cốt lõi của Big-O"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Nội dung tóm tắt *
              </label>
              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Tóm tắt nội dung đoạn vừa đọc bằng lời của bạn..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Từ khóa / ý phụ (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={2}
                value={notePointsRaw}
                onChange={(e) => setNotePointsRaw(e.target.value)}
                placeholder="VD: O(1) truy cập trực tiếp qua chỉ số..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              {editingNoteId && (
                <button
                  type="button"
                  onClick={cancelEditNote}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy sửa
                </button>
              )}
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {editingNoteId ? 'Cập nhật ghi chú' : 'Lưu ghi chú'}
              </button>
            </div>
          </form>

          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold text-slate-500">
              {filterScope === 'all'
                ? `Tất cả ghi chú đã lưu (${visibleNotes.length})`
                : `Ghi chú đã lưu cho bài này (${visibleNotes.length})`}
            </h3>

            {visibleNotes.length === 0 ? (
              <p className="mt-3 rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs leading-relaxed text-slate-500">
                Chưa có ghi chú nào phù hợp. Hãy viết tóm tắt ngắn bên trên hoặc bấm “Chép vào ghi chú” khi tra từ khóa.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {visibleNotes.map((note) => {
                  const sourcePassage = passageMap.get(note.passageId);
                  return (
                    <li key={note.id} className="py-4 first:pt-1 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {filterScope === 'all' && sourcePassage && (
                            <p className="mb-0.5 text-[11px] font-medium text-sky-700">
                              {sourcePassage.title}
                            </p>
                          )}
                          <h4 className="text-sm font-semibold text-slate-900">
                            {note.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditNote(note)}
                            aria-label={`Sửa ghi chú ${note.title}`}
                            className="cursor-pointer rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label={`Xóa ghi chú ${note.title}`}
                            className="cursor-pointer rounded p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {note.content && (
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          {note.content}
                        </p>
                      )}

                      {note.keyPoints.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-600">
                          {note.keyPoints.map((pt, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span aria-hidden="true" className="mt-1 text-sky-600">
                                •
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: REVIEW QUESTIONS */}
      {activeTab === 'questions' && (
        <div className="mt-5 space-y-6">
          <form onSubmit={handleSaveQuestion} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                {editingQuestionId
                  ? 'Chỉnh sửa câu hỏi ôn tập'
                  : 'Tự tạo câu hỏi từ bài đọc'}
              </h2>
              <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setQuestionType('qa')}
                  className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors whitespace-nowrap ${
                    questionType === 'qa'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Hỏi đáp (Q&amp;A)
                </button>
                <button
                  type="button"
                  onClick={() => setQuestionType('mcq')}
                  className={`cursor-pointer rounded px-2 py-1 font-medium transition-colors whitespace-nowrap ${
                    questionType === 'mcq'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Trắc nghiệm
                </button>
              </div>
            </div>

            {questionError && (
              <p className="text-xs font-medium text-rose-600">{questionError}</p>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Câu hỏi ôn tập *
              </label>
              <textarea
                rows={2}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="VD: Cơ chế nào giúp TCP phát hiện mất gói tin?"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            {questionType === 'mcq' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700">
                    2–4 lựa chọn (chọn nút tròn ở đáp án đúng)
                  </label>
                  {mcqOptions.length < 4 && (
                    <button
                      type="button"
                      onClick={addMcqOptionSlot}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      Thêm lựa chọn
                    </button>
                  )}
                </div>

                {mcqOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correct-mcq-option"
                      checked={correctIndex === idx}
                      onChange={() => setCorrectIndex(idx)}
                      aria-label={`Đặt phương án ${idx + 1} là đáp án đúng`}
                      className="h-4 w-4 cursor-pointer accent-sky-600"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...mcqOptions];
                        next[idx] = e.target.value;
                        setMcqOptions(next);
                      }}
                      placeholder={`Lựa chọn ${String.fromCharCode(65 + idx)}`}
                      className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                    {mcqOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeMcqOptionSlot(idx)}
                        aria-label={`Xóa lựa chọn ${String.fromCharCode(65 + idx)}`}
                        className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700">
                {questionType === 'qa'
                  ? 'Đáp án gợi ý *'
                  : 'Giải thích thêm (tùy chọn)'}
              </label>
              <textarea
                rows={2}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Ghi câu trả lời ngắn gọn để tự kiểm tra sau..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              {editingQuestionId && (
                <button
                  type="button"
                  onClick={cancelEditQuestion}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy sửa
                </button>
              )}
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {editingQuestionId ? 'Cập nhật câu hỏi' : 'Thêm câu hỏi'}
              </button>
            </div>
          </form>

          {/* Review mode global toggles & Saved Questions List */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-500">
                {filterScope === 'all'
                  ? `Tất cả câu hỏi (${visibleQuestions.length})`
                  : `Bộ câu hỏi bài này (${visibleQuestions.length})`}
              </h3>

              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={onToggleHideQaAnswers}
                  className={`cursor-pointer rounded border px-2 py-1 font-medium transition-colors ${
                    reviewMode.hideQaAnswers
                      ? 'border-slate-200 bg-slate-50 text-slate-700'
                      : 'border-sky-200 bg-sky-50 text-sky-700'
                  }`}
                >
                  {reviewMode.hideQaAnswers ? 'Đang ẩn đáp án Q&A' : 'Đang hiện đáp án Q&A'}
                </button>
                <button
                  type="button"
                  onClick={onToggleHideQuizAnswers}
                  className={`cursor-pointer rounded border px-2 py-1 font-medium transition-colors ${
                    reviewMode.hideQuizAnswers
                      ? 'border-slate-200 bg-slate-50 text-slate-700'
                      : 'border-sky-200 bg-sky-50 text-sky-700'
                  }`}
                >
                  {reviewMode.hideQuizAnswers ? 'Đang ẩn đáp án TN' : 'Đang hiện đáp án TN'}
                </button>
              </div>
            </div>

            {visibleQuestions.length === 0 ? (
              <p className="mt-3 rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs leading-relaxed text-slate-500">
                Chưa có câu hỏi ôn tập nào. Tự đặt 1–2 câu hỏi để nhớ kiến thức lâu hơn.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {visibleQuestions.map((q) => {
                  const defaultHidden =
                    q.type === 'qa'
                      ? reviewMode.hideQaAnswers
                      : reviewMode.hideQuizAnswers;
                  const isRevealed =
                    revealedOverrides[q.id] !== undefined
                      ? revealedOverrides[q.id]
                      : !defaultHidden;
                  const pickedIndex = selectedMcqAnswer[q.id];
                  const sourcePassage = passageMap.get(q.passageId);

                  return (
                    <li key={q.id} className="py-4 first:pt-1 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          {filterScope === 'all' && sourcePassage && (
                            <p className="text-[11px] font-medium text-sky-700">
                              {sourcePassage.title}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>
                              {q.type === 'mcq' ? 'Trắc nghiệm' : 'Hỏi đáp (Q&A)'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => onToggleQuestionMastered(q.id)}
                              className={`inline-flex cursor-pointer items-center gap-1 font-medium ${
                                q.mastered ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {q.mastered ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {q.mastered ? 'Đã thuộc' : 'Cần ôn'}
                            </button>
                          </div>
                          <p className="text-sm font-medium text-slate-900">
                            {q.prompt}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditQuestion(q)}
                            aria-label="Sửa câu hỏi"
                            className="cursor-pointer rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteQuestion(q.id)}
                            aria-label="Xóa câu hỏi"
                            className="cursor-pointer rounded p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {q.type === 'mcq' && q.options && (
                        <div className="mt-2.5 space-y-1.5">
                          {q.options.map((opt, idx) => {
                            const hasAnswered =
                              pickedIndex !== undefined || !reviewMode.hideQuizAnswers;
                            const isPicked = pickedIndex === idx;
                            const isCorrect = q.correctOptionIndex === idx;
                            let btnStyle =
                              'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300';
                            if (hasAnswered) {
                              if (isCorrect) {
                                btnStyle =
                                  'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                              } else if (isPicked && !isCorrect) {
                                btnStyle =
                                  'border-rose-300 bg-rose-50 text-rose-800';
                              }
                            }
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setSelectedMcqAnswer((prev) => ({
                                    ...prev,
                                    [q.id]: idx,
                                  }))
                                }
                                className={`flex w-full cursor-pointer items-center justify-between rounded-md border px-3 py-1.5 text-left text-xs transition-colors ${btnStyle}`}
                              >
                                <span>
                                  {String.fromCharCode(65 + idx)}. {opt}
                                </span>
                                {hasAnswered && isCorrect && (
                                  <span className="text-[11px] font-semibold text-emerald-700">
                                    Đúng
                                  </span>
                                )}
                                {hasAnswered && isPicked && !isCorrect && (
                                  <span className="text-[11px] font-semibold text-rose-700">
                                    Sai
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedOverrides((prev) => ({
                              ...prev,
                              [q.id]: !isRevealed,
                            }))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
                        >
                          {isRevealed ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              Ẩn đáp án
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Xem đáp án
                            </>
                          )}
                        </button>

                        {isRevealed && (
                          <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700">
                            {q.answer}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
