import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DifficultyLevel, Passage, TopicCategory } from '../types/studio';

interface PassageModalProps {
  isOpen: boolean;
  editingPassage: Passage | null;
  onClose: () => void;
  onSave: (
    data: Omit<Passage, 'id' | 'updatedAt' | 'isCustom'>,
    editingId?: string
  ) => void;
}

const CATEGORIES: TopicCategory[] = [
  'Algorithms',
  'Networking',
  'Operating Systems',
  'Databases',
  'Architecture',
  'Security',
  'Custom',
];

const DIFFICULTIES: DifficultyLevel[] = ['Cơ bản', 'Trung bình', 'Nâng cao'];

export function PassageModal({
  isOpen,
  editingPassage,
  onClose,
  onSave,
}: PassageModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TopicCategory>('Algorithms');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Cơ bản');
  const [readingMinutes, setReadingMinutes] = useState(3);
  const [learningGoalVi, setLearningGoalVi] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingPassage) {
      setTitle(editingPassage.title);
      setCategory(editingPassage.category);
      setDifficulty(editingPassage.difficulty);
      setReadingMinutes(editingPassage.readingMinutes);
      setLearningGoalVi(editingPassage.learningGoalVi);
      setContent(editingPassage.content);
    } else {
      setTitle('');
      setCategory('Custom');
      setDifficulty('Cơ bản');
      setReadingMinutes(3);
      setLearningGoalVi('');
      setContent('');
    }
    setError('');
  }, [isOpen, editingPassage]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Vui lòng nhập tiêu đề và nội dung đoạn văn tiếng Anh.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        category,
        difficulty,
        readingMinutes: Math.max(1, Number(readingMinutes) || 3),
        learningGoalVi: learningGoalVi.trim(),
        content: content.trim(),
      },
      editingPassage?.id
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passage-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2
            id="passage-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            {editingPassage ? 'Chỉnh sửa bài đọc Tin học' : 'Thêm bài đọc tiếng Anh mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Tiêu đề bài đọc (tiếng Anh)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: How Hash Tables Achieve Fast Lookups"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Chủ đề
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TopicCategory)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Mức độ
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              >
                {DIFFICULTIES.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Thời gian đọc (phút)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={readingMinutes}
                onChange={(e) => setReadingMinutes(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Mục tiêu đọc hiểu (tiếng Việt, tùy chọn)
            </label>
            <input
              type="text"
              value={learningGoalVi}
              onChange={(e) => setLearningGoalVi(e.target.value)}
              placeholder="VD: Nắm cách hàm băm ánh xạ khóa và xử lý xung đột (collision)."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nội dung đoạn văn tiếng Anh (tách đoạn bằng một dòng trống)
            </label>
            <textarea
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write English computer science paragraphs here..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-serif text-sm leading-relaxed text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-sky-600 px-5 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              {editingPassage ? 'Lưu cập nhật' : 'Tạo bài đọc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
