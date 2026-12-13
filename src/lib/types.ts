export type Lang = 'en' | 'bn';

export type PaperType = '1st' | '2nd' | 'both' | 'model-1' | 'model-2';

export type PriorityLevel = 'MUST COMMON' | 'HIGH YIELD' | 'MODEL TEST';

export interface StudyTopic {
  id: string;
  title: string;
  titleBn: string;
  paper: '1st Paper' | '2nd Paper' | 'Both Papers';
  marks: number;
  priority: PriorityLevel;
  source: string;
  boardNote: string;
  resourceBook: string;
  youtubeQuery: string;
  estimatedMins: number;
  whatToRead: string[];
  banglaTip: string;
  templateOrRule?: string;
}

export interface ObjectiveQuestion {
  id: string;
  type: 'mcq' | 'fill';
  prompt: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanation: string;
  marks: number;
}

export interface WritingPrompt {
  id: string;
  title: string;
  prompt: string;
  marks: number;
  rubric: string[];
  modelHint: string;
}

export interface DayPlan {
  day: number;
  dateISO: string;
  dateLabel: string;
  weekday: string;
  paper: PaperType;
  phase: 'Foundation & Passages' | 'Core Grammar & Reading' | 'Writing Mastery' | 'Model Tests';
  title: string;
  titleBn: string;
  marksTarget: number;
  studyMinutes: number;
  examMinutes: number;
  isModelTest?: boolean;
  topics: StudyTopic[];
  objectiveQuestions: ObjectiveQuestion[];
  writingPrompts: WritingPrompt[];
}

export interface ExamResult {
  score: number;
  maxScore: number;
  completedAt: string;
  objectiveScore: number;
  writingScore: number;
}

export interface StudentProgress {
  completedTopics: Record<string, boolean>;
  unlockedDays: Record<number, boolean>;
  examScores: Record<number, ExamResult>;
  studyMinutes: Record<number, number>;
  updatedAt?: string;
}

export interface CustomModelTest {
  testKey: 'model-test-1' | 'model-test-2';
  title: string;
  paper: string;
  examDate: string;
  instructions: string;
  questionsMarkdown: string;
  sectionScores: Record<string, number>;
  totalScore: number;
  completed: boolean;
  updatedAt?: string;
}
