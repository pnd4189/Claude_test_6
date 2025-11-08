export interface AIProvider {
  id: string;
  name: string;
  models: AIModel[];
}

export interface AIModel {
  id: string;
  name: string;
  providerId: string;
}

export interface Question {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface QuizResult {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  score: number;
}

export interface GenerationRequest {
  text: string;
  modelId: string;
  providerId: string;
  questionTypes: string[];
  numQuestions: number;
  additionalContext?: string;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
}
