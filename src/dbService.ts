import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Course, TaskExam, Project, Habit } from './types';

// Courses CRUD
export const getCourses = async (userId: string): Promise<Course[]> => {
  const path = 'courses';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const courses: Course[] = [];
    snapshot.forEach((docSnap) => {
      courses.push(docSnap.data() as Course);
    });
    return courses;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const saveCourse = async (course: Course): Promise<void> => {
  const path = `courses/${course.id}`;
  try {
    await setDoc(doc(db, 'courses', course.id), course);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const removeCourse = async (courseId: string): Promise<void> => {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// TaskExams CRUD
export const getTasksExams = async (userId: string): Promise<TaskExam[]> => {
  const path = 'tasksExams';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const tasksExams: TaskExam[] = [];
    snapshot.forEach((docSnap) => {
      tasksExams.push(docSnap.data() as TaskExam);
    });
    return tasksExams;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const saveTaskExam = async (taskExam: TaskExam): Promise<void> => {
  const path = `tasksExams/${taskExam.id}`;
  try {
    await setDoc(doc(db, 'tasksExams', taskExam.id), taskExam);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const removeTaskExam = async (taskExamId: string): Promise<void> => {
  const path = `tasksExams/${taskExamId}`;
  try {
    await deleteDoc(doc(db, 'tasksExams', taskExamId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Projects CRUD
export const getProjects = async (userId: string): Promise<Project[]> => {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const projects: Project[] = [];
    snapshot.forEach((docSnap) => {
      projects.push(docSnap.data() as Project);
    });
    return projects;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const saveProject = async (project: Project): Promise<void> => {
  const path = `projects/${project.id}`;
  try {
    await setDoc(doc(db, 'projects', project.id), project);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const removeProject = async (projectId: string): Promise<void> => {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Habits CRUD
export const getHabits = async (userId: string): Promise<Habit[]> => {
  const path = 'habits';
  try {
    const q = query(collection(db, path), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const habits: Habit[] = [];
    snapshot.forEach((docSnap) => {
      habits.push(docSnap.data() as Habit);
    });
    return habits;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const saveHabit = async (habit: Habit): Promise<void> => {
  const path = `habits/${habit.id}`;
  try {
    await setDoc(doc(db, 'habits', habit.id), habit);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const removeHabit = async (habitId: string): Promise<void> => {
  const path = `habits/${habitId}`;
  try {
    await deleteDoc(doc(db, 'habits', habitId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
