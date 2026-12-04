export type TopicCategory =
  | 'Algorithms'
  | 'Networking'
  | 'Operating Systems'
  | 'Databases'
  | 'Architecture'
  | 'Security'
  | 'Custom';

export type DifficultyLevel = 'Cơ bản' | 'Trung bình' | 'Nâng cao';

export type ActiveView = 'studio' | 'glossary' | 'review' | 'data';

export type DeckTab = 'notes' | 'questions';

export type FilterScope = 'current' | 'all';

export type QuestionType = 'qa' | 'mcq';

export interface ReviewModeConfig {
  hideQaAnswers: boolean;
  hideQuizAnswers: boolean;
}

export interface Passage {
  id: string;
  title: string;
  category: TopicCategory;
  difficulty: DifficultyLevel;
  readingMinutes: number;
  content: string;
  learningGoalVi: string;
  isCustom?: boolean;
  updatedAt: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  phonetic?: string;
  partOfSpeech: string;
  meaningVi: string;
  explanationEn: string;
  example?: string;
  passageId?: string;
  bookmarked: boolean;
  isCustom?: boolean;
  createdAt: string;
}

export interface StudyNote {
  id: string;
  passageId: string;
  title: string;
  content: string;
  keyPoints: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewQuestion {
  id: string;
  passageId: string;
  type: QuestionType;
  prompt: string;
  answer: string;
  options?: string[];
  correctOptionIndex?: number;
  mastered: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TrashItem =
  | {
      id: string;
      itemType: 'passage';
      label: string;
      deletedAt: string;
      payload: Passage;
      relatedNotes: StudyNote[];
      relatedQuestions: ReviewQuestion[];
    }
  | {
      id: string;
      itemType: 'note';
      label: string;
      deletedAt: string;
      payload: StudyNote;
    }
  | {
      id: string;
      itemType: 'question';
      label: string;
      deletedAt: string;
      payload: ReviewQuestion;
    }
  | {
      id: string;
      itemType: 'term';
      label: string;
      deletedAt: string;
      payload: GlossaryTerm;
    };

export interface StudioState {
  version: number;
  passages: Passage[];
  terms: GlossaryTerm[];
  notes: StudyNote[];
  questions: ReviewQuestion[];
  trash: TrashItem[];
  glossaryMode: boolean;
  activePassageId: string;
  filterScope: FilterScope;
  reviewMode: ReviewModeConfig;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}
