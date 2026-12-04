import { useCallback, useEffect, useRef, useState } from 'react';
import {
  exportStateJson,
  importStateJson,
  loadState,
  resetState,
  saveState,
  STORAGE_KEY,
} from '../core/storage';
import {
  AddNoteInput,
  AddQuestionInput,
  AddTermInput,
  StudioStore,
  UpdateNoteInput,
  UpdateQuestionInput,
} from '../core/store';
import {
  ActionResult,
  FilterScope,
  GlossaryTerm,
  Passage,
  ReviewQuestion,
  StudioState,
  StudyNote,
} from '../types/studio';

export { STORAGE_KEY };

export interface UndoBanner {
  trashId: string;
  label: string;
  itemTypeLabel: string;
}

export function useStudioStorage() {
  const initialLoadRef = useRef<ReturnType<typeof loadState> | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadState();
  }

  const storeRef = useRef<StudioStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new StudioStore(initialLoadRef.current.state);
  }

  const [state, setState] = useState<StudioState>(() => storeRef.current!.getState());
  const [storageError, setStorageError] = useState<string | null>(
    () => initialLoadRef.current?.error ?? null
  );
  const [undoBanner, setUndoBanner] = useState<UndoBanner | null>(null);

  const commit = useCallback(() => {
    const nextState = storeRef.current!.getState();
    setState(nextState);
    const saved = saveState(nextState);
    if (!saved.ok && saved.error) {
      setStorageError(saved.error);
    } else {
      setStorageError((prev) =>
        prev && prev.includes('QuotaExceededError') ? null : prev
      );
    }
  }, []);

  useEffect(() => {
    // Ensure initial seed persistence on first visit
    const saved = saveState(storeRef.current!.getState());
    if (!saved.ok && saved.error) {
      setStorageError(saved.error);
    }
  }, []);

  const dismissUndo = useCallback(() => setUndoBanner(null), []);
  const dismissStorageError = useCallback(() => setStorageError(null), []);

  const setActivePassageId = useCallback(
    (id: string) => {
      storeRef.current!.setActivePassageId(id);
      commit();
    },
    [commit]
  );

  const toggleGlossaryMode = useCallback(() => {
    storeRef.current!.toggleGlossaryMode();
    commit();
  }, [commit]);

  const setFilterScope = useCallback(
    (scope: FilterScope) => {
      storeRef.current!.setFilterScope(scope);
      commit();
    },
    [commit]
  );

  const toggleHideQaAnswers = useCallback(() => {
    storeRef.current!.toggleHideQaAnswers();
    commit();
  }, [commit]);

  const toggleHideQuizAnswers = useCallback(() => {
    storeRef.current!.toggleHideQuizAnswers();
    commit();
  }, [commit]);

  const addPassage = useCallback(
    (input: Omit<Passage, 'id' | 'updatedAt' | 'isCustom'>): ActionResult<Passage> => {
      const res = storeRef.current!.addPassage(input);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const updatePassage = useCallback(
    (id: string, updates: Partial<Omit<Passage, 'id'>>): ActionResult<Passage> => {
      const res = storeRef.current!.updatePassage(id, updates);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const softDeletePassage = useCallback(
    (id: string) => {
      const res = storeRef.current!.softDeletePassage(id);
      if (res.ok && res.data) {
        commit();
        setUndoBanner({
          trashId: res.data.id,
          label: res.data.label,
          itemTypeLabel: 'bài đọc',
        });
      }
    },
    [commit]
  );

  const addNote = useCallback(
    (input: AddNoteInput): ActionResult<StudyNote> => {
      const res = storeRef.current!.addNote(input);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const updateNote = useCallback(
    (id: string, updates: UpdateNoteInput): ActionResult<StudyNote> => {
      const res = storeRef.current!.updateNote(id, updates);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const softDeleteNote = useCallback(
    (id: string) => {
      const res = storeRef.current!.softDeleteNote(id);
      if (res.ok && res.data) {
        commit();
        setUndoBanner({
          trashId: res.data.id,
          label: res.data.label,
          itemTypeLabel: 'ghi chú',
        });
      }
    },
    [commit]
  );

  const addQuestion = useCallback(
    (input: AddQuestionInput): ActionResult<ReviewQuestion> => {
      const res = storeRef.current!.addQuestion(input);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const updateQuestion = useCallback(
    (id: string, updates: UpdateQuestionInput): ActionResult<ReviewQuestion> => {
      const res = storeRef.current!.updateQuestion(id, updates);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const toggleQuestionMastered = useCallback(
    (id: string) => {
      storeRef.current!.toggleQuestionMastered(id);
      commit();
    },
    [commit]
  );

  const softDeleteQuestion = useCallback(
    (id: string) => {
      const res = storeRef.current!.softDeleteQuestion(id);
      if (res.ok && res.data) {
        commit();
        setUndoBanner({
          trashId: res.data.id,
          label: res.data.label.slice(0, 48),
          itemTypeLabel: 'câu hỏi',
        });
      }
    },
    [commit]
  );

  const addTerm = useCallback(
    (input: AddTermInput): ActionResult<GlossaryTerm> => {
      const res = storeRef.current!.addTerm(input);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const updateTerm = useCallback(
    (
      id: string,
      updates: Partial<Omit<GlossaryTerm, 'id' | 'createdAt'>>
    ): ActionResult<GlossaryTerm> => {
      const res = storeRef.current!.updateTerm(id, updates);
      if (res.ok) commit();
      return res;
    },
    [commit]
  );

  const toggleBookmarkTerm = useCallback(
    (id: string) => {
      storeRef.current!.toggleBookmarkTerm(id);
      commit();
    },
    [commit]
  );

  const softDeleteTerm = useCallback(
    (id: string) => {
      const res = storeRef.current!.softDeleteTerm(id);
      if (res.ok && res.data) {
        commit();
        setUndoBanner({
          trashId: res.data.id,
          label: res.data.label,
          itemTypeLabel: 'từ khóa',
        });
      }
    },
    [commit]
  );

  const restoreTrashItem = useCallback(
    (trashId: string) => {
      const ok = storeRef.current!.restoreTrashItem(trashId);
      if (ok) {
        commit();
        setUndoBanner((curr) => (curr?.trashId === trashId ? null : curr));
      }
    },
    [commit]
  );

  const restoreAllTrash = useCallback(() => {
    storeRef.current!.restoreAllTrash();
    commit();
    setUndoBanner(null);
  }, [commit]);

  const permanentlyDeleteTrashItem = useCallback(
    (trashId: string) => {
      storeRef.current!.permanentlyDeleteTrashItem(trashId);
      commit();
      setUndoBanner((curr) => (curr?.trashId === trashId ? null : curr));
    },
    [commit]
  );

  const emptyTrash = useCallback(() => {
    storeRef.current!.emptyTrash();
    commit();
    setUndoBanner(null);
  }, [commit]);

  const resetToSeedData = useCallback(() => {
    const res = resetState();
    storeRef.current!.setState(res.state);
    setState(res.state);
    setUndoBanner(null);
    setStorageError(res.saveResult.ok ? null : res.saveResult.error ?? null);
  }, []);

  const exportJson = useCallback(() => {
    return exportStateJson(storeRef.current!.getState());
  }, []);

  const importJson = useCallback((rawText: string): { ok: boolean; error?: string } => {
    const res = importStateJson(rawText);
    if (!res.ok || !res.state) {
      return { ok: false, error: res.error };
    }
    storeRef.current!.setState(res.state);
    setState(res.state);
    const saved = saveState(res.state);
    if (!saved.ok && saved.error) {
      setStorageError(saved.error);
      return { ok: false, error: saved.error };
    }
    setStorageError(null);
    setUndoBanner(null);
    return { ok: true };
  }, []);

  return {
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
  };
}
