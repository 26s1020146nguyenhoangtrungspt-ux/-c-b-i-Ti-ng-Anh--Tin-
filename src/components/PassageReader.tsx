import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  CopyPlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { tokenizeTextWithKeywords } from '../core/highlighter';
import { AddTermInput } from '../core/store';
import { ActionResult, GlossaryTerm, Passage } from '../types/studio';

interface PassageReaderProps {
  passage: Passage;
  terms: GlossaryTerm[];
  glossaryMode: boolean;
  onToggleGlossaryMode: () => void;
  onEditPassage: (passage: Passage) => void;
  onDeletePassage: (id: string) => void;
  onToggleBookmarkTerm: (id: string) => void;
  onAddTerm: (input: AddTermInput) => ActionResult<GlossaryTerm>;
  onUpdateTerm: (
    id: string,
    updates: Partial<Omit<GlossaryTerm, 'id' | 'createdAt'>>
  ) => ActionResult<GlossaryTerm>;
  onDeleteTerm: (id: string) => void;
  onCopyTermToNote: (term: GlossaryTerm) => void;
}

export function PassageReader({
  passage,
  terms,
  glossaryMode,
  onToggleGlossaryMode,
  onEditPassage,
  onDeletePassage,
  onToggleBookmarkTerm,
  onAddTerm,
  onUpdateTerm,
  onDeleteTerm,
  onCopyTermToNote,
}: PassageReaderProps) {
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showTermForm, setShowTermForm] = useState(false);
  const [editingTerm, setEditingTerm] = useState<GlossaryTerm | null>(null);
  const [termText, setTermText] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun phrase');
  const [phonetic, setPhonetic] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [explanationEn, setExplanationEn] = useState('');
  const [termFormError, setTermFormError] = useState('');

  const matchingTerms = useMemo(() => {
    const lowerContent = passage.content.toLowerCase();
    return terms.filter(
      (t) =>
        t.passageId === passage.id ||
        lowerContent.includes(t.term.toLowerCase())
    );
  }, [terms, passage.id, passage.content]);

  const activeTerm = useMemo(() => {
    if (!selectedTermId) return null;
    return matchingTerms.find((t) => t.id === selectedTermId) ?? null;
  }, [matchingTerms, selectedTermId]);

  const paragraphs = useMemo(
    () =>
      passage.content
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    [passage.content]
  );

  const openNewTermForm = () => {
    const selectedText = window.getSelection()?.toString().trim() ?? '';
    setEditingTerm(null);
    setTermText(
      selectedText.length > 0 && selectedText.length < 48 ? selectedText : ''
    );
    setPartOfSpeech('noun phrase');
    setPhonetic('');
    setMeaningVi('');
    setExplanationEn('');
    setTermFormError('');
    setShowTermForm(true);
  };

  const openEditTermForm = (term: GlossaryTerm) => {
    setEditingTerm(term);
    setTermText(term.term);
    setPartOfSpeech(term.partOfSpeech);
    setPhonetic(term.phonetic ?? '');
    setMeaningVi(term.meaningVi);
    setExplanationEn(term.explanationEn);
    setTermFormError('');
    setShowTermForm(true);
  };

  const handleSaveTermForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTerm) {
      const res = onUpdateTerm(editingTerm.id, {
        term: termText,
        partOfSpeech: partOfSpeech.trim() || 'noun',
        phonetic: phonetic.trim() || undefined,
        meaningVi,
        explanationEn:
          explanationEn.trim() || 'Technical computer science concept.',
      });
      if (!res.ok) {
        setTermFormError(res.error ?? 'Không thể cập nhật từ khóa.');
        return;
      }
      setSelectedTermId(editingTerm.id);
    } else {
      const res = onAddTerm({
        term: termText,
        partOfSpeech: partOfSpeech.trim() || 'noun',
        phonetic: phonetic.trim() || undefined,
        meaningVi,
        explanationEn:
          explanationEn.trim() || 'Technical computer science concept.',
        passageId: passage.id,
        bookmarked: true,
      });
      if (!res.ok || !res.data) {
        setTermFormError(res.error ?? 'Không thể thêm từ khóa.');
        return;
      }
      setSelectedTermId(res.data.id);
    }
    setShowTermForm(false);
  };

  const handleCopyToNote = (term: GlossaryTerm) => {
    onCopyTermToNote(term);
    setCopiedId(term.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === term.id ? null : curr));
    }, 1600);
  };

  const renderParagraph = (paragraph: string, pIndex: number) => {
    if (!glossaryMode || matchingTerms.length === 0) {
      return (
        <p
          key={pIndex}
          className="font-serif text-[17px] leading-[1.78] text-slate-800"
        >
          {paragraph}
        </p>
      );
    }

    const tokens = tokenizeTextWithKeywords(paragraph, matchingTerms);
    return (
      <p
        key={pIndex}
        className="font-serif text-[17px] leading-[1.78] text-slate-800"
      >
        {tokens.map((token, idx) => {
          const matched = token.keyword;
          if (!matched) {
            return <React.Fragment key={idx}>{token.text}</React.Fragment>;
          }
          const isSelected = activeTerm?.id === matched.id;
          return (
            <button
              key={`${matched.id}-${idx}`}
              type="button"
              onClick={() =>
                setSelectedTermId(isSelected ? null : matched.id)
              }
              className={`inline cursor-pointer rounded px-1 py-0.5 font-serif text-[17px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                isSelected
                  ? 'bg-sky-600 text-white underline decoration-sky-200 decoration-2 underline-offset-4'
                  : 'bg-sky-50 text-sky-900 underline decoration-sky-400/80 decoration-dotted decoration-2 underline-offset-4 hover:bg-sky-100'
              }`}
              title={`Xem nghĩa: ${matched.meaningVi}`}
            >
              {token.text}
            </button>
          );
        })}
      </p>
    );
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 tabular-nums">
          <span className="text-sky-700">{passage.category}</span>
          <span aria-hidden="true">·</span>
          <span>{passage.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{passage.readingMinutes} phút đọc</span>
          <span aria-hidden="true">·</span>
          <span>{matchingTerms.length} từ khóa chuyên ngành</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEditPassage(passage)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Sửa bài
          </button>
          <button
            type="button"
            onClick={() => onDeletePassage(passage.id)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa bài
          </button>
        </div>
      </div>

      <div className="mt-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] leading-snug">
          {passage.title}
        </h1>
        {passage.learningGoalVi && (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Mục tiêu đọc hiểu: {passage.learningGoalVi}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={glossaryMode}
            onClick={onToggleGlossaryMode}
            className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                glossaryMode ? 'bg-sky-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  glossaryMode ? 'translate-x-[18px]' : 'translate-x-1'
                }`}
              />
            </span>
            <span>Chế độ tra từ nhanh</span>
          </button>
          <span className="hidden sm:inline text-xs text-slate-500">
            {glossaryMode
              ? 'Bấm vào từ gạch chân trong đoạn văn để xem nghĩa'
              : 'Đang tắt gợi ý từ khóa để luyện đọc tự nhiên'}
          </span>
        </div>

        <button
          type="button"
          onClick={openNewTermForm}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Gắn từ khóa mới
        </button>
      </div>

      <div className="mt-6 max-w-[66ch] space-y-5">
        {paragraphs.map((paragraph, idx) => renderParagraph(paragraph, idx))}
      </div>

      {activeTerm && (
        <section
          aria-label="Nghĩa từ khóa chuyên ngành"
          className="mt-7 rounded-lg border border-sky-200 bg-sky-50/70 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2 className="font-mono text-base font-semibold text-slate-900">
                  {activeTerm.term}
                </h2>
                {activeTerm.phonetic && (
                  <span className="font-mono text-xs text-slate-500">
                    {activeTerm.phonetic}
                  </span>
                )}
                <span className="text-xs text-slate-500">
                  {activeTerm.partOfSpeech}
                </span>
              </div>
              <p className="mt-1.5 text-base font-semibold text-sky-800">
                {activeTerm.meaningVi}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTermId(null)}
              aria-label="Đóng khung nghĩa từ"
              className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-sky-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
            {activeTerm.explanationEn}
          </p>
          {activeTerm.example && (
            <p className="mt-2 font-serif text-sm italic text-slate-600">
              “{activeTerm.example}”
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sky-200/70 pt-3">
            <button
              type="button"
              onClick={() => onToggleBookmarkTerm(activeTerm.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTerm.bookmarked
                  ? 'bg-sky-600 text-white hover:bg-sky-700'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {activeTerm.bookmarked ? 'Đã lưu từ vựng' : 'Lưu từ vựng'}
            </button>

            <button
              type="button"
              onClick={() => handleCopyToNote(activeTerm)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiedId === activeTerm.id ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  Đã chép vào khung ghi chú
                </>
              ) : (
                <>
                  <CopyPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Chép vào ghi chú
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => openEditTermForm(activeTerm)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Sửa nghĩa
            </button>

            <button
              type="button"
              onClick={() => {
                onDeleteTerm(activeTerm.id);
                setSelectedTermId(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Xóa từ
            </button>
          </div>
        </section>
      )}

      <div className="mt-7 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Từ khóa trong bài ({matchingTerms.length})</span>
        </div>
        {matchingTerms.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Chưa có từ khóa nào gắn cho bài này. Bôi đen một cụm từ rồi bấm “Gắn từ khóa mới” để thêm.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {matchingTerms.map((term) => {
              const isSelected = activeTerm?.id === term.id;
              return (
                <button
                  key={term.id}
                  type="button"
                  onClick={() =>
                    setSelectedTermId(isSelected ? null : term.id)
                  }
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  {term.term}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {showTermForm && (
        <form
          onSubmit={handleSaveTermForm}
          className="mt-6 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              {editingTerm
                ? 'Chỉnh sửa từ khóa chuyên ngành'
                : 'Thêm từ khóa chuyên ngành mới'}
            </h3>
            <button
              type="button"
              onClick={() => setShowTermForm(false)}
              className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-200"
              aria-label="Đóng biểu mẫu từ khóa"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {termFormError && (
            <p className="text-xs font-medium text-rose-600">{termFormError}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Thuật ngữ tiếng Anh
              </label>
              <input
                type="text"
                value={termText}
                onChange={(e) => setTermText(e.target.value)}
                placeholder="VD: C++, O(n log n)"
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Từ loại
              </label>
              <input
                type="text"
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value)}
                placeholder="noun phrase"
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Phiên âm (tùy chọn)
              </label>
              <input
                type="text"
                value={phonetic}
                onChange={(e) => setPhonetic(e.target.value)}
                placeholder="/ˈpeɪ.dʒɪŋ/"
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Nghĩa tiếng Việt
              </label>
              <input
                type="text"
                value={meaningVi}
                onChange={(e) => setMeaningVi(e.target.value)}
                placeholder="VD: Phân tích tiệm cận"
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Giải thích hoặc ví dụ ngắn
              </label>
              <input
                type="text"
                value={explanationEn}
                onChange={(e) => setExplanationEn(e.target.value)}
                placeholder="Short technical definition..."
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowTermForm(false)}
              className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-sky-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-700"
            >
              {editingTerm ? 'Lưu thay đổi' : 'Thêm từ khóa'}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
