import React from 'react';
import { BookOpen, Calendar, CircleCheck, Flame, ListTodo, GraduationCap, Timer } from 'lucide-react';
import { Course, TaskExam, Project, Habit } from '../types';

interface DashboardProps {
  courses: Course[];
  tasksExams: TaskExam[];
  projects: Project[];
  habits: Habit[];
  onAddCourse: () => void;
  onAddTaskExam: () => void;
  onCheckHabit: (habitId: string) => void;
  onToggleTaskExam: (taskExamId: string) => void;
  onPageChange: (page: string) => void;
  userEmail: string;
  onSyncCalendar: () => void;
  isSyncingCalendar: boolean;
}

export default function Dashboard({
  courses,
  tasksExams,
  projects,
  habits,
  onAddCourse,
  onAddTaskExam,
  onCheckHabit,
  onToggleTaskExam,
  onPageChange,
  userEmail,
  onSyncCalendar,
  isSyncingCalendar,
}: DashboardProps) {
  // Compute next deadline
  const unfinishedTasks = tasksExams.filter((t) => t.status === 'pending');
  const sortedDeadlines = [...unfinishedTasks].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  );
  const nextDeadline = sortedDeadlines[0];

  // Helper to calculate time left
  let timeLeftMsg = 'No hay pendientes programados.';
  if (nextDeadline) {
    const diffMs = new Date(nextDeadline.deadline).getTime() - Date.now();
    if (diffMs < 0) {
      timeLeftMsg = 'Pasado de fecha límite ⚠️';
    } else {
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      if (hours > 24) {
        const days = Math.floor(hours / 24);
        timeLeftMsg = `${days} d, ${hours % 24} h`;
      } else {
        timeLeftMsg = `${hours} h y ${mins} min`;
      }
    }
  }

  // Habits of the day checked status
  const todayStr = new Date().toISOString().split('T')[0];

  const criticalTasks = unfinishedTasks
    .filter((t) => t.importance === 'high')
    .slice(0, 3);

  const stats = {
    pendingTasks: unfinishedTasks.filter(t => t.type === 'task').length,
    pendingExams: unfinishedTasks.filter(t => t.type === 'exam').length,
    totalProjects: projects.filter((p) => p.status !== 'completed').length,
    completedHabits: habits.filter((h) => h.completedDates.includes(todayStr)).length,
  };

  // Get course assigned to a task for labeling
  const getCourseInfo = (courseId: string) => {
    return courses.find((c) => c.id === courseId);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-white">Consola Académica</h2>
          <p className="text-slate-400 text-sm mt-1">
            Bienvenido, <span className="text-indigo-400 font-medium">{userEmail}</span>. Tienes {unfinishedTasks.length} actividades académicas pendientes.
          </p>
        </div>
        <div className="flex gap-4 items-center shrink-0">
          {nextDeadline && (
            <div className="text-right bg-rose-500/5 px-4 py-2 rounded-xl border border-rose-500/20">
              <p className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Próximo Límite Imminent</p>
              <p className="text-sm font-semibold text-white truncate max-w-[200px]" title={nextDeadline.title}>
                {nextDeadline.title}
              </p>
              <p className="text-xs text-rose-300 font-medium font-mono flex items-center justify-end gap-1 mt-0.5">
                <Timer className="h-3 w-3 shrink-0 inline" />
                {timeLeftMsg}
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Grid of stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onPageChange('tasks')}
          className="bg-[#16191D] p-4 rounded-xl border border-slate-800 text-left hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest group-hover:text-indigo-400 transition-colors">Tareas</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <ListTodo className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white font-display mt-1">{stats.pendingTasks}</p>
          <p className="text-xs text-slate-500 mt-1">Trabajos pendientes por entregar</p>
        </button>

        <button
          onClick={() => onPageChange('tasks')}
          className="bg-[#16191D] p-4 rounded-xl border border-slate-800 text-left hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest group-hover:text-red-400 transition-colors">Exámenes</span>
            <div className="p-2 bg-red-500/10 text-red-400 rounded-lg">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white font-display mt-1">{stats.pendingExams}</p>
          <p className="text-xs text-slate-500 mt-1">Evaluaciones agendadas</p>
        </button>

        <button
          onClick={() => onPageChange('projects')}
          className="bg-[#16191D] p-4 rounded-xl border border-slate-800 text-left hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">Proyectos</span>
            <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white font-display mt-1">{stats.totalProjects}</p>
          <p className="text-xs text-slate-500 mt-1">Proyectos activos de largo plazo</p>
        </button>

        <button
          onClick={() => onPageChange('habits')}
          className="bg-[#16191D] p-4 rounded-xl border border-slate-800 text-left hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">Hábitos Hoy</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Flame className="h-4 w-4 animate-pulse" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white font-display mt-1">
            {stats.completedHabits} <span className="text-xs text-slate-500 font-normal">/ {habits.length}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Registrados el día de hoy</p>
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Courses List */}
          <div className="bg-[#16191D] p-5 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-400" />
                Mis Cursos ({courses.length})
              </h3>
              <button
                onClick={onAddCourse}
                className="text-xs bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-700/30 text-indigo-300 hover:text-white px-3 py-1.5 rounded-lg transition-all cursor-pointer font-bold"
              >
                + Curso
              </button>
            </div>

            {courses.length === 0 ? (
              <div className="text-center py-8 bg-[#0A0B0D] rounded-xl border border-slate-850">
                <p className="text-sm text-slate-500">Aún no has registrado materias o cursos.</p>
                <button
                  onClick={onAddCourse}
                  className="mt-3 inline-flex bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  Registrar mi primer curso
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.slice(0, 4).map((course) => {
                  const academicWorks = tasksExams.filter((t) => t.courseId === course.id && t.status === 'pending');
                  return (
                    <div
                      key={course.id}
                      onClick={() => onPageChange('courses')}
                      className="bg-[#0A0B0D] p-4 rounded-xl border border-slate-850 hover:border-slate-700 transition-all cursor-pointer relative group overflow-hidden"
                    >
                      <div
                        className="absolute left-0 top-0 bottom-0 w-1.5"
                        style={{ backgroundColor: course.color }}
                      />
                      <div className="pl-2">
                        <div className="flex justify-between items-start">
                          <span
                            className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-opacity-10"
                            style={{ color: course.color, backgroundColor: `${course.color}15` }}
                          >
                            {course.code || 'CURSO'}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {academicWorks.length} pendientes
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-2 group-hover:text-indigo-400 transition-colors">
                          {course.name}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 truncate">
                          Prof: {course.professor || 'Sin asignar'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Daily Habits Quick Action */}
          <div className="bg-[#16191D] p-5 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Flame className="h-4 w-4 text-emerald-400" />
                Hábitos del Día
              </h3>
              <button
                onClick={() => onPageChange('habits')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-bold"
              >
                Ver todos
              </button>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-6 bg-[#0A0B0D] rounded-xl border border-slate-850">
                <p className="text-xs text-slate-500">Registra hábitos para construir rachas y rutinas.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {habits.slice(0, 6).map((habit) => {
                  const isDoneToday = habit.completedDates.includes(todayStr);
                  return (
                    <button
                      key={habit.id}
                      onClick={() => onCheckHabit(habit.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center cursor-pointer ${
                        isDoneToday
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#0A0B0D] border-slate-850 text-slate-400 hover:border-slate-800'
                      }`}
                    >
                      <span className="text-xl mb-1">{isDoneToday ? '🔥' : '⏳'}</span>
                      <span className="text-xs font-bold line-clamp-1">{habit.name}</span>
                      <span className="text-[10px] text-slate-500 mt-1 font-mono">
                        Racha: {habit.streak}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right side: Hierarchy of Tasks */}
        <div className="space-y-6">
          <div className="bg-[#16191D] p-5 rounded-2xl border border-slate-800 flex flex-col h-full min-h-[380px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Jerarquía de Urgencia</h3>
              <button
                onClick={onAddTaskExam}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-bold"
              >
                + Crear
              </button>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-1">
              {criticalTasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <p className="text-xs text-slate-500">No hay tareas o exámenes de Alta Importancia pendientes.</p>
                  <p className="text-[11px] text-slate-600 mt-1">¡Buen trabajo!</p>
                </div>
              ) : (
                criticalTasks.map((task) => {
                  const course = getCourseInfo(task.courseId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-3 rounded-xl bg-red-500/5 border-l-4 border-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={task.status === 'completed'}
                        onChange={() => onToggleTaskExam(task.id)}
                        className="mt-1 h-4 w-4 bg-[#0A0B0D] border-red-800 focus:ring-0 checked:bg-red-600 rounded cursor-pointer shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] font-bold text-red-400 tracking-wider uppercase">CRÍTICA</span>
                          {course && (
                            <span
                              className="text-[9px] font-bold px-1.5 py-0.2 rounded"
                              style={{ color: course.color, backgroundColor: `${course.color}15` }}
                            >
                              {course.code || course.name}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-white mt-1 truncate" title={task.title}>
                          {task.title}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">
                          Vence: {new Date(task.deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              onClick={() => onPageChange('tasks')}
              className="mt-4 w-full py-2.5 bg-[#0A0B0D] hover:bg-slate-800/50 text-indigo-400 hover:text-indigo-300 border border-slate-850 hover:border-slate-800 rounded-xl text-xs font-bold transition-all transition-colors cursor-pointer text-center"
            >
              Organizar Todas Mis Tareas y Exámenes →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
