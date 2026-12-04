import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeRegex, tokenizeTextWithKeywords } from '../src/core/highlighter.ts';
import {
  exportStateJson,
  importStateJson,
  loadState,
  resetState,
  saveState,
  STORAGE_KEY,
  StorageAdapter,
} from '../src/core/storage.ts';
import { StudioStore } from '../src/core/store.ts';
import { createSeedState } from '../src/data/seedData.ts';
import { GlossaryTerm } from '../src/types/studio.ts';

function createMemoryStorage(initial: Record<string, string> = {}): StorageAdapter {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

function makeTerm(id: string, term: string, meaningVi = 'Nghĩa test'): GlossaryTerm {
  return {
    id,
    term,
    partOfSpeech: 'noun',
    meaningVi,
    explanationEn: 'Test explanation',
    bookmarked: false,
    createdAt: '2026-03-01T00:00:00.000Z',
  };
}

// ---------------------------------------------------------------------------
// 1. Storage Tests (TC-ST-01 – TC-ST-05)
// ---------------------------------------------------------------------------
test('TC-ST-01: localStorage trống lần đầu khởi tạo dữ liệu mẫu an toàn (>= 4 bài đọc)', () => {
  const storage = createMemoryStorage();
  const res = loadState(storage);
  assert.equal(res.error, undefined);
  assert.ok(res.state.passages.length >= 4);
  assert.ok(storage.getItem(STORAGE_KEY) !== null);
});

test('TC-ST-02: localStorage chứa chuỗi JSON hỏng không làm vỡ app và trả thông báo lỗi', () => {
  const storage = createMemoryStorage({
    [STORAGE_KEY]: '{invalid-json',
  });
  const res = loadState(storage);
  assert.ok(res.error && res.error.length > 0);
  assert.ok(res.state.passages.length >= 4);
});

test('TC-ST-03: localStorage sai schema bị phát hiện và fallback về seed an toàn', () => {
  const storage = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify({ foo: 'bar', passages: 'not-an-array' }),
  });
  const res = loadState(storage);
  assert.ok(res.error && res.error.length > 0);
  assert.ok(Array.isArray(res.state.passages));
  assert.ok(res.state.passages.length >= 4);
});

test('TC-ST-04: Bắt lỗi QuotaExceededError khi lưu localStorage đầy và trả thông báo rõ ràng', () => {
  const quotaStorage: StorageAdapter = {
    getItem: () => null,
    setItem: () => {
      const err = new Error('Quota exceeded');
      err.name = 'QuotaExceededError';
      throw err;
    },
  };
  const seed = createSeedState();
  const res = saveState(seed, quotaStorage);
  assert.equal(res.ok, false);
  assert.ok(res.error?.includes('QuotaExceededError'));
});

test('TC-ST-05: Export JSON và Import JSON hợp lệ / không hợp lệ', () => {
  const store = new StudioStore(createSeedState());
  store.addNote({
    passageId: 'p-bigo',
    title: 'Backup Note',
    content: 'Kiểm tra sao lưu JSON',
  });
  const exported = exportStateJson(store.getState());

  const importedOk = importStateJson(exported);
  assert.equal(importedOk.ok, true);
  assert.ok(
    importedOk.state?.notes.some((n) => n.content === 'Kiểm tra sao lưu JSON')
  );

  const importedInvalidJson = importStateJson('{broken');
  assert.equal(importedInvalidJson.ok, false);
  assert.ok(importedInvalidJson.error);

  const importedWrongSchema = importStateJson(JSON.stringify({ hello: 123 }));
  assert.equal(importedWrongSchema.ok, false);
  assert.ok(importedWrongSchema.error);
});

// ---------------------------------------------------------------------------
// 2. Highlighter Tests (TC-HL-01 – TC-HL-04)
// ---------------------------------------------------------------------------
test('TC-HL-01: Khớp từ khóa không phân biệt hoa/thường và giữ nguyên chữ gốc', () => {
  const tokens = tokenizeTextWithKeywords(
    'BINARY SEARCH and binary search run fast.',
    [makeTerm('t1', 'Binary Search', 'Tìm kiếm nhị phân')]
  );
  const matched = tokens.filter((t) => t.keyword !== null);
  assert.equal(matched.length, 2);
  assert.equal(matched[0].text, 'BINARY SEARCH');
  assert.equal(matched[1].text, 'binary search');
});

test('TC-HL-02: Escape ký tự regex đặc biệt (C++, O(n log n), TCP/IP)', () => {
  assert.equal(escapeRegex('C++'), 'C\\+\\+');
  const text = 'Systems use C++ and TCP/IP with O(n log n) sorting.';
  const tokens = tokenizeTextWithKeywords(text, [
    makeTerm('t1', 'C++'),
    makeTerm('t2', 'TCP/IP'),
    makeTerm('t3', 'O(n log n)'),
  ]);
  const matchedTexts = tokens.filter((t) => t.keyword).map((t) => t.text);
  assert.deepEqual(matchedTexts, ['C++', 'TCP/IP', 'O(n log n)']);
});

test('TC-HL-03: Xử lý từ khóa chồng lấn bằng ưu tiên cụm dài nhất, không cắt hỏng chữ', () => {
  const text = 'Three-way handshake uses handshake packets.';
  const tokens = tokenizeTextWithKeywords(text, [
    makeTerm('t1', 'handshake'),
    makeTerm('t2', 'three-way handshake'),
  ]);
  const matchedTexts = tokens.filter((t) => t.keyword).map((t) => t.text);
  assert.deepEqual(matchedTexts, ['Three-way handshake', 'handshake']);
  assert.equal(tokens.map((t) => t.text).join(''), text);
});

test('TC-HL-04: Chuỗi chứa thẻ <script> vẫn giữ nguyên dạng plain text an toàn', () => {
  const malicious = '<script>alert("xss")</script> uses TCP/IP safely.';
  const tokens = tokenizeTextWithKeywords(malicious, [
    makeTerm('t1', 'TCP/IP'),
  ]);
  assert.equal(tokens[0].keyword, null);
  assert.ok(tokens[0].text.includes('<script>alert("xss")</script>'));
  assert.equal(tokens.map((t) => t.text).join(''), malicious);
});

// ---------------------------------------------------------------------------
// 3. Notes Tests (TC-NT-01 – TC-NT-04)
// ---------------------------------------------------------------------------
test('TC-NT-01: Tạo nhiều ghi chú rời rạc cho cùng một bài đọc', () => {
  const store = new StudioStore(createSeedState());
  const before = store
    .getState()
    .notes.filter((n) => n.passageId === 'p-bigo').length;

  const r1 = store.addNote({
    passageId: 'p-bigo',
    title: 'Ý 1',
    content: 'Ghi chú thứ nhất',
  });
  const r2 = store.addNote({
    passageId: 'p-bigo',
    title: 'Ý 2',
    content: 'Ghi chú thứ hai',
  });

  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  const after = store
    .getState()
    .notes.filter((n) => n.passageId === 'p-bigo').length;
  assert.equal(after, before + 2);
});

test('TC-NT-02: Sửa ghi chú và giữ nguyên dữ liệu sau khi lưu & tải lại từ localStorage', () => {
  const storage = createMemoryStorage();
  const store = new StudioStore(createSeedState());
  const added = store.addNote({
    passageId: 'p-tcp',
    title: 'Nháp',
    content: 'Nội dung cũ',
  });
  assert.equal(added.ok, true);

  const updated = store.updateNote(added.data!.id, {
    content: 'Nội dung đã chỉnh sửa',
  });
  assert.equal(updated.ok, true);

  saveState(store.getState(), storage);
  const reloaded = loadState(storage);
  const found = reloaded.state.notes.find((n) => n.id === added.data!.id);
  assert.equal(found?.content, 'Nội dung đã chỉnh sửa');
});

test('TC-NT-03: Chặn tạo hoặc sửa ghi chú có nội dung rỗng / chỉ chứa khoảng trắng', () => {
  const store = new StudioStore(createSeedState());
  const emptyAdd = store.addNote({
    passageId: 'p-bigo',
    title: 'Tiêu đề',
    content: '   \n  ',
  });
  assert.equal(emptyAdd.ok, false);
  assert.ok(emptyAdd.error);

  const validAdd = store.addNote({
    passageId: 'p-bigo',
    title: 'Hợp lệ',
    content: 'Nội dung hợp lệ',
  });
  const emptyUpdate = store.updateNote(validAdd.data!.id, { content: '   ' });
  assert.equal(emptyUpdate.ok, false);
});

test('TC-NT-04: Xóa mềm ghi chú -> khôi phục từ thùng rác -> xóa vĩnh viễn', () => {
  const store = new StudioStore(createSeedState());
  const added = store.addNote({
    passageId: 'p-bigo',
    title: 'Ghi chú tạm',
    content: 'Cần test xóa và khôi phục',
  });
  const noteId = added.data!.id;

  const deleted = store.softDeleteNote(noteId);
  assert.equal(deleted.ok, true);
  assert.equal(
    store.getState().notes.some((n) => n.id === noteId),
    false
  );
  assert.equal(
    store.getState().trash.some((t) => t.id === deleted.data!.id),
    true
  );

  // Restore
  assert.equal(store.restoreTrashItem(deleted.data!.id), true);
  assert.equal(
    store.getState().notes.some((n) => n.id === noteId),
    true
  );

  // Soft delete again then permanently delete
  const deleted2 = store.softDeleteNote(noteId);
  store.permanentlyDeleteTrashItem(deleted2.data!.id);
  assert.equal(
    store.getState().notes.some((n) => n.id === noteId),
    false
  );
  assert.equal(
    store.getState().trash.some((t) => t.id === deleted2.data!.id),
    false
  );
});

// ---------------------------------------------------------------------------
// 4. Questions Tests (TC-QA-01 – TC-QA-04)
// ---------------------------------------------------------------------------
test('TC-QA-01: Tạo, sửa, xóa mềm và khôi phục câu hỏi Q&A và Trắc nghiệm (2-4 lựa chọn)', () => {
  const store = new StudioStore(createSeedState());

  const qaRes = store.addQuestion({
    passageId: 'p-vmem',
    type: 'qa',
    prompt: 'MMU làm nhiệm vụ gì?',
    answer: 'Dịch địa chỉ ảo sang địa chỉ vật lý.',
  });
  assert.equal(qaRes.ok, true);

  const mcqRes = store.addQuestion({
    passageId: 'p-vmem',
    type: 'mcq',
    prompt: 'Khi trang không có trong RAM, hệ thống phát sinh lỗi gì?',
    options: ['Page hit', 'Page fault'],
    correctOptionIndex: 1,
  });
  assert.equal(mcqRes.ok, true);
  assert.equal(mcqRes.data?.options?.length, 2);

  // Update MCQ to 3 options
  const updMcq = store.updateQuestion(mcqRes.data!.id, {
    options: ['Page hit', 'Page fault', 'Cache miss'],
    correctOptionIndex: 1,
  });
  assert.equal(updMcq.ok, true);
  assert.equal(updMcq.data?.options?.length, 3);

  // Soft delete & restore
  const delQa = store.softDeleteQuestion(qaRes.data!.id);
  assert.equal(delQa.ok, true);
  assert.equal(
    store.getState().questions.some((q) => q.id === qaRes.data!.id),
    false
  );
  assert.equal(store.restoreTrashItem(delQa.data!.id), true);
  assert.equal(
    store.getState().questions.some((q) => q.id === qaRes.data!.id),
    true
  );
});

test('TC-QA-02: Chặn câu hỏi Q&A/MCQ thiếu trường hoặc trắc nghiệm < 2 lựa chọn / sai index', () => {
  const store = new StudioStore(createSeedState());

  assert.equal(
    store.addQuestion({
      passageId: 'p-bigo',
      type: 'qa',
      prompt: 'Thiếu đáp án?',
      answer: '  ',
    }).ok,
    false
  );

  assert.equal(
    store.addQuestion({
      passageId: 'p-bigo',
      type: 'mcq',
      prompt: 'Chỉ có 1 lựa chọn?',
      options: ['Duy nhất 1', '  '],
      correctOptionIndex: 0,
    }).ok,
    false
  );

  assert.equal(
    store.addQuestion({
      passageId: 'p-bigo',
      type: 'mcq',
      prompt: 'Chỉ số đáp án vượt quá số lựa chọn',
      options: ['A', 'B'],
      correctOptionIndex: 3,
    }).ok,
    false
  );
});

test('TC-QA-03: Chuyển đổi bộ lọc phạm vi Bài hiện tại / Tất cả bài', () => {
  const store = new StudioStore(createSeedState());
  assert.equal(store.getState().filterScope, 'current');
  store.setFilterScope('all');
  assert.equal(store.getState().filterScope, 'all');
  store.setFilterScope('current');
  assert.equal(store.getState().filterScope, 'current');
});

test('TC-QA-04: Bật/tắt chế độ ẩn đáp án Q&A và Trắc nghiệm', () => {
  const store = new StudioStore(createSeedState());
  assert.equal(store.getState().reviewMode.hideQaAnswers, true);
  assert.equal(store.getState().reviewMode.hideQuizAnswers, true);

  store.toggleHideQaAnswers();
  store.toggleHideQuizAnswers();

  assert.equal(store.getState().reviewMode.hideQaAnswers, false);
  assert.equal(store.getState().reviewMode.hideQuizAnswers, false);
});

// ---------------------------------------------------------------------------
// 5. Keywords & Reset Tests (TC-KW-01 – TC-KW-02, TC-RS-01)
// ---------------------------------------------------------------------------
test('TC-KW-01: Thêm, sửa, xóa mềm và khôi phục từ khóa tự thêm', () => {
  const store = new StudioStore(createSeedState());
  const added = store.addTerm({
    term: 'C++',
    meaningVi: 'Ngôn ngữ lập trình C++',
    passageId: 'p-bigo',
  });
  assert.equal(added.ok, true);
  const termId = added.data!.id;

  const updated = store.updateTerm(termId, {
    meaningVi: 'Ngôn ngữ lập trình hệ thống C++',
  });
  assert.equal(updated.ok, true);
  assert.equal(updated.data?.meaningVi, 'Ngôn ngữ lập trình hệ thống C++');

  const del = store.softDeleteTerm(termId);
  assert.equal(del.ok, true);
  assert.equal(
    store.getState().terms.some((t) => t.id === termId),
    false
  );

  assert.equal(store.restoreTrashItem(del.data!.id), true);
  assert.equal(
    store.getState().terms.some((t) => t.id === termId),
    true
  );
});

test('TC-KW-02: Chặn lưu từ khóa thiếu từ tiếng Anh hoặc thiếu nghĩa tiếng Việt', () => {
  const store = new StudioStore(createSeedState());
  assert.equal(
    store.addTerm({ term: '   ', meaningVi: 'Có nghĩa' }).ok,
    false
  );
  assert.equal(
    store.addTerm({ term: 'Kernel', meaningVi: '   ' }).ok,
    false
  );
});

test('TC-RS-01: Reset về dữ liệu mẫu khôi phục trạng thái ban đầu trên store & localStorage', () => {
  const storage = createMemoryStorage();
  const store = new StudioStore(createSeedState());
  store.addNote({
    passageId: 'p-bigo',
    title: 'Note tạm',
    content: 'Sẽ bị xóa khi reset',
  });
  saveState(store.getState(), storage);

  const resetRes = resetState(storage);
  assert.equal(resetRes.saveResult.ok, true);
  assert.equal(
    resetRes.state.notes.some((n) => n.title === 'Note tạm'),
    false
  );

  const reloaded = loadState(storage);
  assert.equal(
    reloaded.state.notes.some((n) => n.title === 'Note tạm'),
    false
  );
  assert.ok(reloaded.state.passages.length >= 4);
});
