export type Theme = 'light' | 'dark';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Language = 'en' | 'vi';

export interface MultipleChoiceQuestion {
  question: string;
  options: string[];
  answer: string;
}

export interface EssayQuestion {
  question: string;
}

export interface QuizData {
  multipleChoiceQuestions: MultipleChoiceQuestion[];
  essayQuestions: EssayQuestion[];
}

export interface QuizConfig {
  fileName: string;
  difficulty: Difficulty;
  numMultipleChoice: number;
  numEssay: number;
  timeLimit: number; // in minutes
}

export interface QuizAnswers {
  multipleChoice: (string | null)[];
  essay: string[];
}
