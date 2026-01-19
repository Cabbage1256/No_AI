
export enum TaskStatus {
  Pending = 'PENDING',
  InProgress = 'IN_PROGRESS',
  Completed = 'COMPLETED',
  Skipped = 'SKIPPED'
}

export interface Task {
  id: string;
  title: string;
  category: string;
  dueDate: string; // ISO Date string
  status: TaskStatus;
  progress: number; // 0 to 100
  priority: 'High' | 'Medium' | 'Low';
  goalId?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  startDate: string; // ISO Date string
  deadline: string;
  totalDays: number;
  daysLeft: number;
  progress: number;
  tasks: string[]; // List of Task IDs
  color: string;
}

export interface AIReviewResponse {
  score: number;
  summary: string;
  suggestions: string[];
  tone: 'encouraging' | 'strict' | 'neutral';
}

// New Types for Focus Timer
export type FocusCategory = 'study' | 'hobby' | 'rest';

export interface FocusRecord {
  id: string;
  category: FocusCategory;
  startTime: string; // HH:MM
  duration: number; // minutes
  date: string; // YYYY-MM-DD
}

// Theme Interface
export interface AppTheme {
  id: string;
  name: string;
  colors: {
    default: string;
    light: string;
    hover: string;
    text: string;
    // Gradient definitions
    gradientFrom: string;
    gradientTo: string;
    // Energy Card Gradient
    cardFrom: string;
    cardVia: string;
    cardTo: string;
  };
}
