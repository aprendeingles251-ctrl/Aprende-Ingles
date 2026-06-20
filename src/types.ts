export interface Course {
  id: string;
  userId: string;
  name: string;
  code?: string;
  professor?: string;
  color: string; // Hex color code
  createdAt: string;
  updatedAt: string;
}

export type TaskExamType = 'task' | 'exam';
export type ImportanceLevel = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';

export interface TaskExam {
  id: string;
  userId: string;
  courseId: string; // References a Course
  title: string;
  type: TaskExamType;
  description?: string;
  deadline: string; // ISO String (Date/Time)
  importance: ImportanceLevel;
  status: TaskStatus;
  calendarEventId?: string; // Google Calendar Event ID
  notificationLeadTime?: 'none' | '15m' | '30m' | '1h' | '2h' | '1d' | '2d' | '3d';
  isSynced?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'pending' | 'in_progress' | 'completed';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string;
  courseId?: string; // Optional connection to a Course
  deadline?: string; // ISO Date string (optional)
  status: ProjectStatus;
  importance: ImportanceLevel;
  tasks: SubTask[]; // Checklist elements
  createdAt: string;
  updatedAt: string;
}

export type HabitFrequency = 'daily' | 'weekly';

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  frequency: HabitFrequency;
  completedDates: string[]; // List of date strings "YYYY-MM-DD"
  streak: number; // Current streak counters
  createdAt: string;
  updatedAt: string;
}
