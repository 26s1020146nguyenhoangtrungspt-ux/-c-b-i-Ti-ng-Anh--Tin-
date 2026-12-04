import React, { useMemo, useState } from 'react';
import { Bookmark, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AddTermInput } from '../core/store';
import { ActionResult, GlossaryTerm, Passage } from '../types/studio';

interface GlossaryViewProps {
  terms: GlossaryTerm[];
  passages: Passage[];
  onToggleBookmark: (id: string) => void;
  onAddTerm: (input: AddTermInput) => ActionResult<GlossaryTerm>;
  onUpdateTerm: (
    id: string,
    updates: Partial<Omit<GlossaryTerm, 'id' | 'createdAt'>>
  ) => ActionResult<GlossaryTerm>;
  onDeleteTerm: (id: string) => void;
  onJumpToPassage: (passageId: string) => void;
}

export function GlossaryView({
  terms,
  passages,
  onToggleBookmark,
  onAddTerm,
  onUpdateTerm,
  onDeleteTerm,
  onJumpToPassage,
}: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'bookmarked'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [termText, setTermText] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun phrase');
  const [phonetic, setPhonetic] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [explanationEn, setExplanationEn] = useState('');
  const [passageId, setPassageId] = useState<string>('');
  const [error, setError] = useState('');

  const passageMap = useMemo(() => {
    const map = new Map<string, Passage>();
    for (const p of passages) map.set(p.id, p);
    return map;
  }, [passages]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((t) => {
      if (filterMode === 'bookmarked' && !t.bookmarked) return false;
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.meaningVi.toLowerCase().includes(q) ||
        t.explanationEn.toLowerCase().includes(q)
      );
    });
  }, [terms, query, filterMode]);

  const openCreate = () => {
    setEditingId(null);
    setTermText('');
    setPartOfSpeech('noun phrase');
    setPhonetic('');
    setMeaningVi('');
    setExplanationEn('');
    setPassageId(passages[0]?.id ?? '');
    setError('');
    setShowForm(true);
  };

  const openEdit = (term: GlossaryTerm) => {
    setEditingId(term.id);
    setTermText(term.term);
    setPartOfSpeech(term.partOfSpeech);
    setPhonetic(term.phonetic ?? '');
    setMeaningVi(term.meaningVi);
    setExplanationEn(term.explanationEn);
    setPassageId(term.passageId ?? '');
    setError('');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const res = onUpdateTerm(editingId, {
        term: termText,
        partOfSpeech: partOfSpeech.trim() || 'noun',
        phonetic: phonetic.trim() || undefined,
        meaningVi,
        explanationEn:
          explanationEn.trim() || 'Technical computer science concept.',
        passageId: passageId || undefined,
      });
      if (!res.ok) {
        setError(res.error ?? 'Không thể cập nhật thuật ngữ.');
        return;
      }
    } else {
      const res = onAddTerm({
        term: termText,
        partOfSpeech: partOfSpeech.trim() || 'noun',
        phonetic: phonetic.trim() || undefined,
        meaningVi,
        explanationEn:
          explanationEn.trim() || 'Technical computer science concept.',
        passageId: passageId || undefined,
        bookmarked: true,
      });
      if (!res.ok) {
        setError(res.error ?? 'Không thể thêm thuật ngữ.');
        return;
      }
    }

    setShowForm(false);
  };

  const bookmarkedCount = terms.filter((t) => t.bookmarked).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Kho từ vựng chuyên ngành
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Tổng cộng {terms.length} thuật ngữ · {bookmarkedCount} từ đã đánh dấu lưu
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm thuật ngữ
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filterMode === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({terms.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('bookmarked')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filterMode === 'bookmarked'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đã đánh dấu ({bookmarkedCount})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm thuật ngữ hoặc nghĩa..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Add / Edit Term Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              {editingId ? 'Chỉnh sửa thuật ngữ' : 'Thêm thuật ngữ mới'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100"
              aria-label="Đóng biểu mẫu"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Thuật ngữ tiếng Anh
              </label>
              <input
                type="text"
                value={termText}
                onChange={(e) => setTermText(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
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
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Phiên âm
              </label>
              <input
                type="text"
                value={phonetic}
                onChange={(e) => setPhonetic(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Gắn với bài đọc
              </label>
              <select
                value={passageId}
                onChange={(e) => setPassageId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              >
                <option value="">Tự do (Mọi bài)</option>
                {passages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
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
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Giải thích tiếng Anh
              </label>
              <input
                type="text"
                value={explanationEn}
                onChange={(e) => setExplanationEn(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-sky-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-sky-700"
            >
              {editingId ? 'Cập nhật' : 'Lưu thuật ngữ'}
            </button>
          </div>
        </form>
      )}

      {/* Terms Grid / Table */}
      {filteredTerms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Không tìm thấy thuật ngữ phù hợp.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {filteredTerms.map((term) => {
              const linkedPassage = term.passageId
                ? passageMap.get(term.passageId)
                : undefined;
              return (
                <div
                  key={term.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono text-base font-semibold text-slate-900">
                        {term.term}
                      </span>
                      {term.phonetic && (
                        <span className="font-mono text-xs text-slate-500">
                          {term.phonetic}
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {term.partOfSpeech}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-sky-800">
                      {term.meaningVi}
                    </p>
                    <p className="text-sm text-slate-600">{term.explanationEn}</p>

                    {linkedPassage && (
                      <button
                        type="button"
                        onClick={() => onJumpToPassage(linkedPassage.id)}
                        className="mt-1 inline-block cursor-pointer text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-sky-700"
                      >
                        Trong bài: {linkedPassage.title}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(term.id)}
                      aria-label={
                        term.bookmarked ? 'Bỏ đánh dấu từ vựng' : 'Đánh dấu từ vựng'
                      }
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        term.bookmarked
                          ? 'border-sky-200 bg-sky-50 text-sky-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      {term.bookmarked ? 'Đã lưu' : 'Lưu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(term)}
                      aria-label={`Sửa ${term.term}`}
                      className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTerm(term.id)}
                      aria-label={`Xóa ${term.term}`}
                      className="cursor-pointer rounded-md p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
