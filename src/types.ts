export type ExamUser = 'Jitul' | 'Violina';

export interface SyllabusPoint {
  name: string;
  category: 'prelims' | 'mains';
  section: string; // e.g., 'Reasoning', 'Quantitative Aptitude', 'English Language', 'General Awareness', 'Computer Awareness'
}

export interface StudyTarget {
  id: string;
  creator: ExamUser;
  category: ('prelims' | 'mains')[]; // Can be prelims, mains, or both
  topics: {
    section: string;
    points: string[];
    category: 'prelims' | 'mains';
  }[];
  startDate: string;
  endDate: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface DailyProgress {
  id: string;
  user: ExamUser;
  date: string;
  hours: number;
  notes: string;
}

export interface SharedFile {
  id: string;
  user: ExamUser;
  name: string;
  url: string;
  createdAt: string;
}
