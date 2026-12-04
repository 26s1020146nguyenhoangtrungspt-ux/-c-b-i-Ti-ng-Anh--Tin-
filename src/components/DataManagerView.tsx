import React, { useState } from 'react';
import {
  Check,
  Download,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { STORAGE_KEY } from '../hooks/useStudioStorage';
import { StudioState, TrashItem } from '../types/studio';

interface DataManagerViewProps {
  state: StudioState;
  onRestoreItem: (trashId: string) => void;
  onRestoreAll: () => void;
  onPermanentDelete: (trashId: string) => void;
  onEmptyTrash: () => void;
  onResetSeedData: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
}

const ITEM_TYPE_LABEL: Record<TrashItem['itemType'], string> = {
  passage: 'Bài đọc',
  note: 'Ghi chú',
  question: 'Câu hỏi ôn tập',
  term: 'Từ khóa chuyên ngành',
};

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function DataManagerView({
  state,
  onRestoreItem,
  onRestoreAll,
  onPermanentDelete,
  onEmptyTrash,
  onResetSeedData,
  onExportJson,
  onImportJson,
}: DataManagerViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cs-reading-studio-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(onExportJson());
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = onImportJson(reader.result);
        setImportStatus(
          res.ok
            ? {
                type: 'success',
                message: 'Đã khôi phục toàn bộ dữ liệu từ tệp JSON.',
              }
            : {
                type: 'error',
                message: res.error ?? 'Tệp không hợp lệ.',
              }
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) return;
    const res = onImportJson(importText);
    if (res.ok) {
      setImportText('');
      setImportStatus({
        type: 'success',
        message: 'Đã khôi phục dữ liệu từ chuỗi JSON.',
      });
    } else {
      setImportStatus({
        type: 'error',
        message: res.error ?? 'Chuỗi JSON không hợp lệ.',
      });
    }
  };

  return (
    <section className="space-y-8">
      {/* Header & LocalStorage Summary */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Quản lý lưu trữ &amp; Khôi phục dữ liệu
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mọi thao tác thêm, sửa, xóa được lưu tự động trong{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
            {STORAGE_KEY}
          </code>{' '}
          trên trình duyệt. Mục đã xóa sẽ vào thùng rác để bạn dễ kiểm tra và khôi phục.
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-5">
          <div>
            <dt className="text-xs text-slate-500">Bài đọc</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {state.passages.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Từ khóa</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {state.terms.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Ghi chú</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {state.notes.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Câu hỏi ôn tập</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {state.questions.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Trong thùng rác</dt>
            <dd className="mt-1 text-xl font-bold text-amber-700 tabular-nums">
              {state.trash.length}
            </dd>
          </div>
        </dl>
      </div>

      {/* Trash & Restore Bin */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Thùng rác &amp; Khôi phục mục đã xóa ({state.trash.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Khi xóa bài đọc, ghi chú, câu hỏi hoặc từ khóa, dữ liệu tạm nằm tại đây để khôi phục lại nguyên trạng.
            </p>
          </div>

          {state.trash.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRestoreAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Khôi phục tất cả
              </button>
              <button
                type="button"
                onClick={onEmptyTrash}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Dọn sạch thùng rác
              </button>
            </div>
          )}
        </div>

        {state.trash.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Thùng rác đang trống. Hãy thử xóa một ghi chú, câu hỏi hoặc bài đọc để kiểm tra chức năng khôi phục.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {state.trash.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {ITEM_TYPE_LABEL[item.itemType]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Xóa lúc {formatShortDate(item.deletedAt)}
                    </span>
                    {item.itemType === 'passage' &&
                      (item.relatedNotes.length > 0 ||
                        item.relatedQuestions.length > 0) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Kèm {item.relatedNotes.length} ghi chú &amp;{' '}
                            {item.relatedQuestions.length} câu hỏi
                          </span>
                        </>
                      )}
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {item.label}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRestoreItem(item.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-100 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Khôi phục
                  </button>
                  <button
                    type="button"
                    onClick={() => onPermanentDelete(item.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 whitespace-nowrap"
                  >
                    Xóa vĩnh viễn
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Backup / Restore JSON & Reset Default */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Sao lưu &amp; Phục hồi bằng tệp JSON
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Xuất toàn bộ bài đọc, từ khóa, ghi chú và câu hỏi hiện có ra tệp JSON hoặc nạp lại từ bản sao lưu trước đó.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Tải bản sao lưu (.json)
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {copiedBackup ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Đã sao chép JSON
                </>
              ) : (
                'Sao chép JSON'
              )}
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Nạp từ tệp .json
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <form onSubmit={handlePasteImport} className="space-y-2 pt-2">
            <label className="block text-xs font-medium text-slate-700">
              Hoặc dán nội dung JSON để khôi phục
            </label>
            <textarea
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"version": 1, "passages": [...]}'
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              {importStatus ? (
                <p
                  className={`text-xs font-medium ${
                    importStatus.type === 'success'
                      ? 'text-emerald-700'
                      : 'text-rose-600'
                  }`}
                >
                  {importStatus.message}
                </p>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={!importText.trim()}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Khôi phục từ JSON
              </button>
            </div>
          </form>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Khôi phục dữ liệu mẫu mặc định
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Đưa toàn bộ ứng dụng về bộ 6 bài đọc Tin học tiếng Anh mẫu ban đầu cùng các từ khóa, ghi chú và câu hỏi khởi tạo. Hữu ích khi bạn muốn làm mới lại sau khi thử nghiệm thêm, sửa, xóa.
            </p>
          </div>

          {!confirmReset ? (
            <div>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Đặt lại dữ liệu mặc định
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-3">
              <p className="text-xs font-medium text-amber-900">
                Xác nhận đặt lại toàn bộ dữ liệu trong localStorage về trạng thái mẫu ban đầu?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSeedData();
                    setConfirmReset(false);
                    setImportStatus({
                      type: 'success',
                      message: 'Đã khôi phục dữ liệu mẫu mặc định.',
                    });
                  }}
                  className="cursor-pointer rounded-md bg-amber-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-amber-800"
                >
                  Xác nhận đặt lại
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
