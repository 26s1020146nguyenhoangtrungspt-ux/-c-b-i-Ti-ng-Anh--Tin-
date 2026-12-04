import { useMemo, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { DataManagerView } from './components/DataManagerView';
import { GlossaryView } from './components/GlossaryView';
import { Header } from './components/Header';
import { PassageModal } from './components/PassageModal';
import { PassageReader } from './components/PassageReader';
import { ReviewView } from './components/ReviewView';
import { StudyDeck } from './components/StudyDeck';
import { useStudioStorage } from './hooks/useStudioStorage';
import {
  ActiveView,
  DeckTab,
  GlossaryTerm,
  Passage,
  TopicCategory,
} from './types/studio';

const TOPIC_FILTERS: ('Tất cả' | TopicCategory)[] = [
  'Tất cả',
  'Algorithms',
  'Networking',
  'Operating Systems',
  'Databases',
  'Architecture',
  'Security',
  'Custom',
];

export default function App() {
  const {
    state,
    storageError,
    dismissStorageError,
    undoBanner,
    dismissUndo,
    setActivePassageId,
    toggleGlossaryMode,
    setFilterScope,
    toggleHideQaAnswers,
    toggleHideQuizAnswers,
    addPassage,
    updatePassage,
    softDeletePassage,
    addNote,
    updateNote,
    softDeleteNote,
    addQuestion,
    updateQuestion,
    toggleQuestionMastered,
    softDeleteQuestion,
    addTerm,
    updateTerm,
    toggleBookmarkTerm,
    softDeleteTerm,
    restoreTrashItem,
    restoreAllTrash,
    permanentlyDeleteTrashItem,
    emptyTrash,
    resetToSeedData,
    exportJson,
    importJson,
  } = useStudioStorage();

  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [deckTab, setDeckTab] = useState<DeckTab>('notes');
  const [topicFilter, setTopicFilter] = useState<'Tất cả' | TopicCategory>('Tất cả');
  const [passageModalOpen, setPassageModalOpen] = useState(false);
  const [editingPassage, setEditingPassage] = useState<Passage | null>(null);
  const [pendingNoteSnippet, setPendingNoteSnippet] = useState<string | null>(null);

  const filteredPassages = useMemo(() => {
    if (topicFilter === 'Tất cả') return state.passages;
    return state.passages.filter((p) => p.category === topicFilter);
  }, [state.passages, topicFilter]);

  const activePassage = useMemo(() => {
    return (
      state.passages.find((p) => p.id === state.activePassageId) ??
      filteredPassages[0] ??
      state.passages[0] ??
      null
    );
  }, [state.passages, state.activePassageId, filteredPassages]);

  const handleOpenNewPassage = () => {
    setEditingPassage(null);
    setPassageModalOpen(true);
  };

  const handleOpenEditPassage = (passage: Passage) => {
    setEditingPassage(passage);
    setPassageModalOpen(true);
  };

  const handleSavePassage = (
    data: Omit<Passage, 'id' | 'updatedAt' | 'isCustom'>,
    editingId?: string
  ) => {
    if (editingId) {
      updatePassage(editingId, data);
    } else {
      const res = addPassage(data);
      if (res.ok) {
        setTopicFilter('Tất cả');
        setActiveView('studio');
      }
    }
  };

  const handleCopyTermToNote = (term: GlossaryTerm) => {
    setPendingNoteSnippet(`${term.term}: ${term.meaningVi}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenNewPassage={handleOpenNewPassage}
        trashCount={state.trash.length}
        questionCount={state.questions.length}
      />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        {storageError && (
          <div
            role="alert"
            className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            <span>{storageError}</span>
            <button
              type="button"
              onClick={dismissStorageError}
              aria-label="Đóng cảnh báo lưu trữ"
              className="cursor-pointer rounded p-0.5 text-rose-600 hover:bg-rose-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeView === 'studio' && (
          <div className="space-y-6">
            {/* Workspace Topic Filter & Passage Switcher Bar */}
            <section
              aria-label="Chọn bài đọc Tin học"
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {TOPIC_FILTERS.map((cat) => {
                    const count =
                      cat === 'Tất cả'
                        ? state.passages.length
                        : state.passages.filter((p) => p.category === cat).length;
                    if (cat !== 'Tất cả' && count === 0) return null;
                    const isActive = topicFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setTopicFilter(cat);
                          if (cat !== 'Tất cả') {
                            const firstInCat = state.passages.find(
                              (p) => p.category === cat
                            );
                            if (firstInCat) setActivePassageId(firstInCat.id);
                          }
                        }}
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs text-slate-500 tabular-nums">
                  {state.notes.length} ghi chú · {state.questions.length} câu hỏi đã tạo
                </div>
              </div>

              {filteredPassages.length === 0 ? (
                <div className="py-5 text-center text-sm text-slate-500">
                  Chưa có bài đọc nào. Hãy bấm “Bài đọc mới” hoặc khôi phục trong mục Khôi phục &amp; Lưu trữ.
                </div>
              ) : (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {filteredPassages.map((p) => {
                    const isSelected = activePassage?.id === p.id;
                    const pNotesCount = state.notes.filter(
                      (n) => n.passageId === p.id
                    ).length;
                    const pQuestionsCount = state.questions.filter(
                      (q) => q.passageId === p.id
                    ).length;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePassageId(p.id)}
                        className={`min-w-[220px] max-w-[260px] shrink-0 cursor-pointer rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-sky-600 bg-sky-50/70'
                            : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 tabular-nums">
                          <span className={isSelected ? 'text-sky-700' : ''}>
                            {p.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{p.difficulty}</span>
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                          {p.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                          {pNotesCount} ghi chú · {pQuestionsCount} câu hỏi
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Two-Zone Studio Split (60% Reading Stage / 40% Notes & Questions Deck) */}
            {activePassage ? (
              <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
                <PassageReader
                  key={activePassage.id}
                  passage={activePassage}
                  terms={state.terms}
                  glossaryMode={state.glossaryMode}
                  onToggleGlossaryMode={toggleGlossaryMode}
                  onEditPassage={handleOpenEditPassage}
                  onDeletePassage={softDeletePassage}
                  onToggleBookmarkTerm={toggleBookmarkTerm}
                  onAddTerm={addTerm}
                  onUpdateTerm={updateTerm}
                  onDeleteTerm={softDeleteTerm}
                  onCopyTermToNote={handleCopyTermToNote}
                />

                <StudyDeck
                  passageId={activePassage.id}
                  passageTitle={activePassage.title}
                  allPassages={state.passages}
                  notes={state.notes}
                  questions={state.questions}
                  filterScope={state.filterScope}
                  onChangeFilterScope={setFilterScope}
                  reviewMode={state.reviewMode}
                  onToggleHideQaAnswers={toggleHideQaAnswers}
                  onToggleHideQuizAnswers={toggleHideQuizAnswers}
                  activeTab={deckTab}
                  onChangeTab={setDeckTab}
                  pendingSnippet={pendingNoteSnippet}
                  onConsumePendingSnippet={() => setPendingNoteSnippet(null)}
                  onAddNote={addNote}
                  onUpdateNote={updateNote}
                  onDeleteNote={softDeleteNote}
                  onAddQuestion={addQuestion}
                  onUpdateQuestion={updateQuestion}
                  onToggleQuestionMastered={toggleQuestionMastered}
                  onDeleteQuestion={softDeleteQuestion}
                />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <h2 className="text-base font-semibold text-slate-900">
                  Hiện chưa có bài đọc nào đang mở
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Bạn có thể thêm bài đọc tiếng Anh mới hoặc vào mục “Khôi phục &amp; Lưu trữ” để phục hồi dữ liệu đã xóa.
                </p>
                <div className="mt-4 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenNewPassage}
                    className="cursor-pointer rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
                  >
                    Thêm bài đọc mới
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('data')}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mở thùng rác khôi phục
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === 'glossary' && (
          <GlossaryView
            terms={state.terms}
            passages={state.passages}
            onToggleBookmark={toggleBookmarkTerm}
            onAddTerm={addTerm}
            onUpdateTerm={updateTerm}
            onDeleteTerm={softDeleteTerm}
            onJumpToPassage={(id) => {
              setActivePassageId(id);
              setActiveView('studio');
            }}
          />
        )}

        {activeView === 'review' && (
          <ReviewView
            questions={state.questions}
            passages={state.passages}
            onToggleMastered={toggleQuestionMastered}
            onJumpToPassageQuestions={(id) => {
              setActivePassageId(id);
              setDeckTab('questions');
              setActiveView('studio');
            }}
          />
        )}

        {activeView === 'data' && (
          <DataManagerView
            state={state}
            onRestoreItem={restoreTrashItem}
            onRestoreAll={restoreAllTrash}
            onPermanentDelete={permanentlyDeleteTrashItem}
            onEmptyTrash={emptyTrash}
            onResetSeedData={resetToSeedData}
            onExportJson={exportJson}
            onImportJson={importJson}
          />
        )}
      </main>

      <PassageModal
        isOpen={passageModalOpen}
        editingPassage={editingPassage}
        onClose={() => setPassageModalOpen(false)}
        onSave={handleSavePassage}
      />

      {/* Non-intrusive Undo Toast on Soft Delete */}
      {undoBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="truncate">
            Đã xóa {undoBanner.itemTypeLabel}:{' '}
            <strong className="font-semibold">{undoBanner.label}</strong>
          </span>
          <button
            type="button"
            onClick={() => restoreTrashItem(undoBanner.trashId)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-sky-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-400 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Khôi phục
          </button>
          <button
            type="button"
            onClick={dismissUndo}
            aria-label="Đóng thông báo"
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
