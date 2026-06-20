import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Flame,
  Sparkles,
  Compass,
  LogOut,
  CalendarCheck,
  CheckSquare,
  ChevronsRight,
  Info
} from 'lucide-react';
import { User } from 'firebase/auth';

// Core Firebase and services
import { initAuth, googleSignIn, logout as firebaseLogout } from './firebase';
import {
  getCourses,
  saveCourse,
  removeCourse,
  getTasksExams,
  saveTaskExam,
  removeTaskExam,
  getProjects,
  saveProject,
  removeProject,
  getHabits,
  saveHabit,
  removeHabit,
} from './dbService';
import { createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } from './calendarService';

// Types
import { Course, TaskExam, Project, Habit } from './types';

// UI Screens and Sections
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import CoursesSection from './components/CoursesSection';
import TasksExamsSection from './components/TasksExamsSection';
import ProjectsSection from './components/ProjectsSection';
import HabitsSection from './components/HabitsSection';

// Modals
import CourseModal from './components/CourseModal';
import TaskExamModal from './components/TaskExamModal';
import ProjectModal from './components/ProjectModal';
import HabitModal from './components/HabitModal';

// Mock/Template items to populate UI before login (so user can inspect features directly in sandboxed environment immediately)
const TEMPLATE_COURSES: Course[] = [
  { id: 'math_temp', userId: 'temp', name: 'Cálculo Avanzado', code: 'MATH-402', professor: 'Dr. Martínez', color: '#6366F1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'bio_temp', userId: 'temp', name: 'Biología Molecular', code: 'BIO-101', professor: 'Dra. Vega', color: '#10B981', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const TEMPLATE_TASKS_EXAMS: TaskExam[] = [
  { id: 't1_temp', userId: 'temp', courseId: 'math_temp', title: 'Hoja de Trabajo 4: Integrales Complejas', type: 'task', description: 'Realizar ejercicios del 1 al 15 del libro guía.', deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), importance: 'high', status: 'pending', notificationLeadTime: '1d', isSynced: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'e1_temp', userId: 'temp', courseId: 'bio_temp', title: 'Quiz Semanal: Genética y Herencia', type: 'exam', description: 'Entran los temas vistos en la semana 3.', deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), importance: 'medium', status: 'pending', notificationLeadTime: '1d', isSynced: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const TEMPLATE_PROJECTS: Project[] = [
  { id: 'p1_temp', userId: 'temp', title: 'Bio-Reporte del Ciclo Calvin', description: 'Proyecto detallado grupal sobre metabolismo fotosintético.', courseId: 'bio_temp', deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'in_progress', importance: 'high', tasks: [{ id: 'sub1', title: 'Revisión bibliográfica', completed: true }, { id: 'sub2', title: 'Redacción de metodología', completed: false }, { id: 'sub3', title: 'Generar diagramas químicos', completed: false }], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const TEMPLATE_HABITS: Habit[] = [
  { id: 'h1_temp', userId: 'temp', name: 'Repaso Diario de Notas', description: 'Estudiar 15 o 30 minutos los apuntes de clase.', frequency: 'daily', completedDates: [], streak: 3, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'h2_temp', userId: 'temp', name: 'Inglés Práctico', description: 'Repasar vocabulario o escuchar conversación.', frequency: 'daily', completedDates: [new Date().toISOString().split('T')[0]], streak: 5, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // States of Active modules
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Core Data Lists
  const [courses, setCourses] = useState<Course[]>([]);
  const [tasksExams, setTasksExams] = useState<TaskExam[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);

  // Modals management
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState<Course | null>(null);

  const [isTaskExamModalOpen, setIsTaskExamModalOpen] = useState(false);
  const [taskExamToEdit, setTaskExamToEdit] = useState<TaskExam | null>(null);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);

  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);

  // Sync state log
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Initial Auth Listener setup
  useEffect(() => {
    // Unsubscribe from active state change
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        loadUserData(currentUser.uid);
      },
      () => {
        // No user authenticated or token expired - load template items
        setUser(null);
        setAccessToken(null);
        loadTemplateData();
      }
    );
    return () => unsubscribe();
  }, []);

  const loadTemplateData = () => {
    // Look into local storage first to keep interactive changes persistent for playtesting
    const localCourses = localStorage.getItem('guest_courses');
    const localTasksExams = localStorage.getItem('guest_tasks_exams');
    const localProjects = localStorage.getItem('guest_projects');
    const localHabits = localStorage.getItem('guest_habits');

    if (localCourses && localTasksExams && localProjects && localHabits) {
      setCourses(JSON.parse(localCourses));
      setTasksExams(JSON.parse(localTasksExams));
      setProjects(JSON.parse(localProjects));
      setHabits(JSON.parse(localHabits));
    } else {
      setCourses(TEMPLATE_COURSES);
      setTasksExams(TEMPLATE_TASKS_EXAMS);
      setProjects(TEMPLATE_PROJECTS);
      setHabits(TEMPLATE_HABITS);
      saveGuestDataToLocalStorage(TEMPLATE_COURSES, TEMPLATE_TASKS_EXAMS, TEMPLATE_PROJECTS, TEMPLATE_HABITS);
    }
  };

  const saveGuestDataToLocalStorage = (c: Course[], te: TaskExam[], p: Project[], h: Habit[]) => {
    localStorage.setItem('guest_courses', JSON.stringify(c));
    localStorage.setItem('guest_tasks_exams', JSON.stringify(te));
    localStorage.setItem('guest_projects', JSON.stringify(p));
    localStorage.setItem('guest_habits', JSON.stringify(h));
  };

  const triggerFeedback = (text: string, type: 'success' | 'info' | 'error' = 'info') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 4500);
  };

  const loadUserData = async (uid: string) => {
    try {
      const [dbCourses, dbTasksExams, dbProjects, dbHabits] = await Promise.all([
        getCourses(uid),
        getTasksExams(uid),
        getProjects(uid),
        getHabits(uid),
      ]);

      setCourses(dbCourses);
      setTasksExams(dbTasksExams);
      setProjects(dbProjects);
      setHabits(dbHabits);
    } catch (error) {
      console.error('Error fetching Firestore user data, falling back:', error);
      loadTemplateData();
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        await loadUserData(result.user.uid);
        triggerFeedback('Sesión iniciada con éxito. Google Calendar listo.', 'success');
      }
    } catch (e: any) {
      setLoginError(e.message || 'Error al autenticar con Google. Inténtalo de nuevo.');
      triggerFeedback('Inicia sesión para sincronizar fechas automáticas.', 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await firebaseLogout();
    setUser(null);
    setAccessToken(null);
    loadTemplateData();
    triggerFeedback('Sesión cerrada. Regresando a modo invitado.', 'info');
  };

  // Generic Handlers for Course CRUD
  const handleSaveCourse = async (course: Course) => {
    const updated = [...courses.filter((c) => c.id !== course.id), course];
    setCourses(updated);

    if (user) {
      await saveCourse(course);
    } else {
      saveGuestDataToLocalStorage(updated, tasksExams, projects, habits);
    }
    triggerFeedback('Curso guardado con éxito', 'success');
  };

  const handleDeleteCourse = async (courseId: string) => {
    const updated = courses.filter((c) => c.id !== courseId);
    // Cascade remove links inside evaluations
    const cascadeTasks = tasksExams.filter((t) => t.courseId !== courseId);

    setCourses(updated);
    setTasksExams(cascadeTasks);

    if (user) {
      await removeCourse(courseId);
      // Clean up records in Firestore too
      const tasksToRemove = tasksExams.filter((t) => t.courseId === courseId);
      for (const t of tasksToRemove) {
        await removeTaskExam(t.id);
      }
    } else {
      saveGuestDataToLocalStorage(updated, cascadeTasks, projects, habits);
    }
    triggerFeedback('Curso eliminado', 'info');
  };

  // Helper to sync single item to Google Calendar
  const syncTaskExamToGoogleCalendar = async (item: TaskExam, courseName: string): Promise<string | null> => {
    if (!accessToken) return null;
    try {
      if (item.calendarEventId) {
        const success = await updateCalendarEvent(item, courseName, accessToken);
        return success ? item.calendarEventId : null;
      } else {
        const id = await createCalendarEvent(item, courseName, accessToken);
        return id;
      }
    } catch (err) {
      console.error('Calendar integration error:', err);
      return null;
    }
  };

  // Generic Handlers for TaskExam CRUD
  const handleSaveTaskExam = async (item: TaskExam) => {
    const course = courses.find((c) => c.id === item.courseId);
    const courseName = course ? course.name : 'Materia';

    let calendarEventId = item.calendarEventId;
    let isSynced = item.isSynced;

    // Check if we can sync to Google Calendar instantly
    if (accessToken) {
      setIsSyncingCalendar(true);
      const syncedId = await syncTaskExamToGoogleCalendar(item, courseName);
      if (syncedId) {
        calendarEventId = syncedId;
        isSynced = true;
        triggerFeedback(`Sincronizado con Google Calendar: ${item.title}`, 'success');
      } else {
        triggerFeedback('Sincronización fallida de calendario. Guardado localmente.', 'info');
      }
      setIsSyncingCalendar(false);
    }

    const updatedItem = { ...item, calendarEventId, isSynced };
    const updatedList = [...tasksExams.filter((t) => t.id !== item.id), updatedItem];
    setTasksExams(updatedList);

    if (user) {
      await saveTaskExam(updatedItem);
    } else {
      saveGuestDataToLocalStorage(courses, updatedList, projects, habits);
    }
  };

  const handleToggleTaskExam = async (itemId: string) => {
    const found = tasksExams.find((t) => t.id === itemId);
    if (!found) return;

    const updated: TaskExam = {
      ...found,
      status: found.status === 'completed' ? 'pending' : 'completed',
      updatedAt: new Date().toISOString(),
    };

    // Update Calendar event details to reflect completion status
    const course = courses.find((c) => c.id === found.courseId);
    const courseName = course ? course.name : 'Materia';

    if (accessToken && updated.calendarEventId) {
      await updateCalendarEvent(updated, courseName, accessToken);
    }

    const updatedList = tasksExams.map((t) => (t.id === itemId ? updated : t));
    setTasksExams(updatedList);

    if (user) {
      await saveTaskExam(updated);
    } else {
      saveGuestDataToLocalStorage(courses, updatedList, projects, habits);
    }
    triggerFeedback(`Marcado como ${updated.status === 'completed' ? 'Completado' : 'Pendiente'}`, 'info');
  };

  const handleDeleteTaskExam = async (itemId: string) => {
    const found = tasksExams.find((t) => t.id === itemId);
    if (accessToken && found?.calendarEventId) {
      await deleteCalendarEvent(found.calendarEventId, accessToken);
    }

    const updated = tasksExams.filter((t) => t.id !== itemId);
    setTasksExams(updated);

    if (user) {
      await removeTaskExam(itemId);
    } else {
      saveGuestDataToLocalStorage(courses, updated, projects, habits);
    }
    triggerFeedback('Actividad eliminada del calendario y lista', 'info');
  };

  // Manual Trigger to Sync to google calendar
  const handleManualSyncEvent = async (item: TaskExam) => {
    if (!accessToken) {
      triggerFeedback('Inicia sesión en la barra lateral para enlazar a Google Calendar.', 'info');
      return;
    }

    const course = courses.find((c) => c.id === item.courseId);
    const courseName = course ? course.name : 'Materia';

    setIsSyncingCalendar(true);
    const syncedId = await syncTaskExamToGoogleCalendar(item, courseName);
    if (syncedId) {
      const updatedItem = { ...item, calendarEventId: syncedId, isSynced: true };
      const updatedList = tasksExams.map((t) => (t.id === item.id ? updatedItem : t));
      setTasksExams(updatedList);

      if (user) {
        await saveTaskExam(updatedItem);
      } else {
        saveGuestDataToLocalStorage(courses, updatedList, projects, habits);
      }
      triggerFeedback('Sincronizado correctamente con tu Google Calendar ✨', 'success');
    } else {
      triggerFeedback('Error de enlace directo al calendario.', 'error');
    }
    setIsSyncingCalendar(false);
  };

  // Generic Handlers for Project CRUD
  const handleSaveProject = async (project: Project) => {
    const updated = [...projects.filter((p) => p.id !== project.id), project];
    setProjects(updated);

    if (user) {
      await saveProject(project);
    } else {
      saveGuestDataToLocalStorage(courses, tasksExams, updated, habits);
    }
    triggerFeedback('Proyecto guardado correctamente.', 'success');
  };

  const handleDeleteProject = async (projectId: string) => {
    const updated = projects.filter((p) => p.id !== projectId);
    setProjects(updated);

    if (user) {
      await removeProject(projectId);
    } else {
      saveGuestDataToLocalStorage(courses, tasksExams, updated, habits);
    }
    triggerFeedback('Proyecto eliminado', 'info');
  };

  // Generic Handlers for Habit CRUD
  const handleSaveHabit = async (habit: Habit) => {
    const updated = [...habits.filter((h) => h.id !== habit.id), habit];
    setHabits(updated);

    if (user) {
      await saveHabit(habit);
    } else {
      saveGuestDataToLocalStorage(courses, tasksExams, projects, updated);
    }
    triggerFeedback('Hábito creado con éxito', 'success');
  };

  const handleToggleHabitToday = async (habitId: string) => {
    const found = habits.find((h) => h.id === habitId);
    if (!found) return;

    const todayStr = new Date().toISOString().split('T')[0];
    let updatedDates = [...found.completedDates];

    if (updatedDates.includes(todayStr)) {
      updatedDates = updatedDates.filter((d) => d !== todayStr);
    } else {
      updatedDates.push(todayStr);
    }

    const updated: Habit = {
      ...found,
      completedDates: updatedDates,
      // Recalculate streak simple fallback
      streak: updatedDates.includes(todayStr) ? found.streak + 1 : Math.max(0, found.streak - 1),
      updatedAt: new Date().toISOString(),
    };

    const updatedList = habits.map((h) => (h.id === habitId ? updated : h));
    setHabits(updatedList);

    if (user) {
      await saveHabit(updated);
    } else {
      saveGuestDataToLocalStorage(courses, tasksExams, projects, updatedList);
    }
    triggerFeedback('Registro de hábito guardado hoy', 'success');
  };

  const handleDeleteHabit = async (habitId: string) => {
    const updated = habits.filter((h) => h.id !== habitId);
    setHabits(updated);

    if (user) {
      await removeHabit(habitId);
    } else {
      saveGuestDataToLocalStorage(courses, tasksExams, projects, updated);
    }
    triggerFeedback('Hábito eliminado', 'info');
  };

  return (
    <div className="flex h-screen bg-[#0A0B0D] text-slate-300 font-sans overflow-hidden">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="fixed top-5 right-5 z-[100] p-4 rounded-xl border flex items-center gap-3 animate-fade-in shadow-2xl backdrop-blur-lg bg-slate-900/90 border-slate-800">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
          <span className="text-xs font-bold text-slate-200">{feedbackMsg.text}</span>
        </div>
      )}

      {/* Main Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-16'
        } border-r border-slate-850 bg-[#0F1115] flex flex-col transition-all duration-300 z-40`}
      >
        <div className="p-5 flex justify-between items-center border-b border-slate-850">
          {isSidebarOpen ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold font-display">A</span>
              </div>
              <h1 className="text-base font-bold tracking-tight text-white font-display">Academia Pro</h1>
            </div>
          ) : (
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg mx-auto">
              <span className="text-white font-bold font-display">A</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="p-4 space-y-1.5 flex-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Compass className="h-4.5 w-4.5 shrink-0" />
            {isSidebarOpen && <span>Consola Principal</span>}
          </button>

          <button
            onClick={() => setActiveTab('courses')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <BookOpen className="h-4.5 w-4.5 shrink-0" />
            {isSidebarOpen && <span>Materias / Cursos</span>}
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <CheckSquare className="h-4.5 w-4.5 shrink-0" />
            {isSidebarOpen && <span>Tareas y Exámenes</span>}
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Sparkles className="h-4.5 w-4.5 shrink-0" />
            {isSidebarOpen && <span>Proyectos</span>}
          </button>

          <button
            onClick={() => setActiveTab('habits')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'habits'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Flame className="h-4.5 w-4.5 shrink-0" />
            {isSidebarOpen && <span>Hábitos</span>}
          </button>
        </nav>

        {/* User Account/Settings Sync Section */}
        <div className="p-4 border-t border-slate-850 space-y-3">
          {user ? (
            <div className="space-y-3">
              {isSidebarOpen && (
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-850">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">CALENDARIO ACTIVO</span>
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-bold text-rose-400 hover:text-white hover:bg-red-950/20 rounded-xl cursor-pointer transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut className="h-4.5 w-4.5 shrink-0" />
                {isSidebarOpen && <span>Cerrar Sesión</span>}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {isSidebarOpen && (
                <div className="p-3 bg-indigo-950/10 rounded-xl border border-indigo-950/30 text-center">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Google Synced</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed">Conecta tu cuenta para autoguardar de forma segura y sincronizar al calendario académico.</p>
                </div>
              )}

              <button
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-2 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 rounded-xl border border-indigo-500/20 shadow-md transition-colors cursor-pointer"
                disabled={isLoggingIn}
              >
                {isSidebarOpen ? isLoggingIn ? 'Iniciando...' : 'Enlazar Google Account' : 'G'}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Section Stage */}
      <main className="flex-1 flex flex-col p-6 overflow-y-auto bg-[#0A0B0D]">
        {/* Toggle sidebar button */}
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1 px-2.5 text-slate-500 hover:text-white rounded-lg bg-slate-900 border border-slate-850 hover:border-slate-800 transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <ChevronsRight className={`h-4 w-4 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
            {isSidebarOpen ? 'Esconder Menú' : 'Menu'}
          </button>

          {!user && (
            <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl font-medium animate-fade-in">
              <Info className="h-4 w-4 shrink-0" />
              <span>Modo Invitado (Sincronización de calendario desactivada. Presiona "Enlazar Google Account" para activar).</span>
            </div>
          )}
        </div>

        {/* Content Render Switch */}
        <div className="flex-1 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              courses={courses}
              tasksExams={tasksExams}
              projects={projects}
              habits={habits}
              onAddCourse={() => {
                setCourseToEdit(null);
                setIsCourseModalOpen(true);
              }}
              onAddTaskExam={() => {
                setTaskExamToEdit(null);
                setIsTaskExamModalOpen(true);
              }}
              onCheckHabit={handleToggleHabitToday}
              onToggleTaskExam={handleToggleTaskExam}
              onPageChange={setActiveTab}
              userEmail={user ? user.email || 'Usuario' : 'Invitado'}
              onSyncCalendar={() => triggerFeedback('Inicia sesión para sincronizar al calendario.', 'info')}
              isSyncingCalendar={isSyncingCalendar}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesSection
              courses={courses}
              tasksExams={tasksExams}
              projects={projects}
              onAddCourse={() => {
                setCourseToEdit(null);
                setIsCourseModalOpen(true);
              }}
              onEditCourse={(course) => {
                setCourseToEdit(course);
                setIsCourseModalOpen(true);
              }}
              onAddTaskExam={() => {
                setTaskExamToEdit(null);
                setIsTaskExamModalOpen(true);
              }}
              onToggleTaskExam={handleToggleTaskExam}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksExamsSection
              courses={courses}
              tasksExams={tasksExams}
              onAddTaskExam={() => {
                setTaskExamToEdit(null);
                setIsTaskExamModalOpen(true);
              }}
              onEditTaskExam={(item) => {
                setTaskExamToEdit(item);
                setIsTaskExamModalOpen(true);
              }}
              onToggleTaskExam={handleToggleTaskExam}
              onManualSyncEvent={handleManualSyncEvent}
              isSyncingCalendar={isSyncingCalendar}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsSection
              courses={courses}
              projects={projects}
              onAddProject={() => {
                setProjectToEdit(null);
                setIsProjectModalOpen(true);
              }}
              onEditProject={(project) => {
                setProjectToEdit(project);
                setIsProjectModalOpen(true);
              }}
              onUpdateProject={handleSaveProject}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsSection
              habits={habits}
              onAddHabit={() => {
                setHabitToEdit(null);
                setIsHabitModalOpen(true);
              }}
              onEditHabit={(habit) => {
                setHabitToEdit(habit);
                setIsHabitModalOpen(true);
              }}
              onUpdateHabit={handleSaveProject as any} // Projects/habits updates share same structure
            />
          )}
        </div>
      </main>

      {/* Course CRUD Modal modal */}
      <CourseModal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSave={handleSaveCourse}
        onDelete={handleDeleteCourse}
        courseToEdit={courseToEdit}
        userId={user ? user.uid : 'temp'}
      />

      {/* TaskExam CRUD modal */}
      <TaskExamModal
        isOpen={isTaskExamModalOpen}
        onClose={() => setIsTaskExamModalOpen(false)}
        onSave={handleSaveTaskExam}
        onDelete={handleDeleteTaskExam}
        taskExamToEdit={taskExamToEdit}
        courses={courses}
        userId={user ? user.uid : 'temp'}
        isCalendarConnected={!!accessToken}
      />

      {/* Project CRUD modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProject}
        onDelete={handleDeleteProject}
        projectToEdit={projectToEdit}
        courses={courses}
        userId={user ? user.uid : 'temp'}
      />

      {/* Habit CRUD modal */}
      <HabitModal
        isOpen={isHabitModalOpen}
        onClose={() => setIsHabitModalOpen(false)}
        onSave={handleSaveHabit}
        onDelete={handleDeleteHabit}
        habitToEdit={habitToEdit}
        userId={user ? user.uid : 'temp'}
      />
    </div>
  );
}
