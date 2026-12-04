import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { Passage, ReviewQuestion } from '../types/studio';

interface ReviewViewProps {
  questions: ReviewQuestion[];
  passages: Passage[];
  onToggleMastered: (id: string) => void;
  onJumpToPassageQuestions: (passageId: string) => void;
}

export function ReviewView({
  questions,
  passages,
  onToggleMastered,
  onJumpToPassageQuestions,
}: ReviewViewProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'mastered'>('all');
  const [filterPassageId, setFilterPassageId] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);

  const passageMap = useMemo(() => {
    const map = new Map<string, Passage>();
    for (const p of passages) map.set(p.id, p);
    return map;
  }, [passages]);

  const deck = useMemo(() => {
    return questions.filter((q) => {
      if (filterStatus === 'pending' && q.mastered) return false;
      if (filterStatus === 'mastered' && !q.mastered) return false;
      if (filterPassageId !== 'all' && q.passageId !== filterPassageId) return false;
      return true;
    });
  }, [questions, filterStatus, filterPassageId]);

  const safeIndex = deck.length === 0 ? 0 : Math.min(currentIndex, deck.length - 1);
  const activeQuestion = deck[safeIndex] ?? null;

  const masteredCount = questions.filter((q) => q.mastered).length;
  const pendingCount = questions.length - masteredCount;

  const goToIndex = (nextIdx: number) => {
    setCurrentIndex(nextIdx);
    setShowAnswer(false);
    setMcqChoice(null);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ôn tập câu hỏi tự tạo
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Tổng {questions.length} câu hỏi · {masteredCount} đã thuộc · {pendingCount} cần ôn lại
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Lọc theo bài đọc"
            value={filterPassageId}
            onChange={(e) => {
              setFilterPassageId(e.target.value);
              goToIndex(0);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
          >
            <option value="all">Tất cả bài đọc</option>
            {passages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setFilterStatus('all');
                goToIndex(0);
              }}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterStatus('pending');
                goToIndex(0);
              }}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'pending'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Cần ôn
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterStatus('mastered');
                goToIndex(0);
              }}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterStatus === 'mastered'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Đã thuộc
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Card Runner */}
      {!activeQuestion ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            Không có câu hỏi nào khớp bộ lọc hiện tại.
          </p>
          {questions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilterStatus('all');
                setFilterPassageId('all');
                goToIndex(0);
              }}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Xem toàn bộ câu hỏi
            </button>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sky-700">
                Thẻ {safeIndex + 1} / {deck.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {activeQuestion.type === 'mcq' ? 'Trắc nghiệm' : 'Hỏi đáp'}
              </span>
              {passageMap.get(activeQuestion.passageId) && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToPassageQuestions(activeQuestion.passageId)
                    }
                    className="cursor-pointer underline decoration-slate-300 underline-offset-2 hover:text-sky-700"
                  >
                    {passageMap.get(activeQuestion.passageId)?.title}
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleMastered(activeQuestion.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                activeQuestion.mastered
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {activeQuestion.mastered ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {activeQuestion.mastered ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
            </button>
          </div>

          <h2 className="mt-5 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
            {activeQuestion.prompt}
          </h2>

          {activeQuestion.type === 'mcq' && activeQuestion.options && (
            <div className="mt-5 space-y-2.5">
              {activeQuestion.options.map((opt, idx) => {
                const answered = mcqChoice !== null;
                const isPicked = mcqChoice === idx;
                const isCorrect = activeQuestion.correctOptionIndex === idx;
                let cls =
                  'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300';
                if (answered) {
                  if (isCorrect) {
                    cls =
                      'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                  } else if (isPicked) {
                    cls = 'border-rose-300 bg-rose-50 text-rose-800';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMcqChoice(idx);
                      setShowAnswer(true);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </span>
                    {answered && isCorrect && (
                      <span className="text-xs font-semibold text-emerald-700">
                        Chính xác
                      </span>
                    )}
                    {answered && isPicked && !isCorrect && (
                      <span className="text-xs font-semibold text-rose-700">
                        Chưa đúng
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowAnswer((s) => !s)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {showAnswer ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Ẩn đáp án
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Kiểm tra đáp án
                </>
              )}
            </button>

            {showAnswer && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
                {activeQuestion.answer}
              </div>
            )}
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => goToIndex(Math.max(0, safeIndex - 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Câu trước
            </button>

            <button
              type="button"
              disabled={safeIndex >= deck.length - 1}
              onClick={() =>
                goToIndex(Math.min(deck.length - 1, safeIndex + 1))
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Câu tiếp theo
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
