import React, { useState } from 'react';
import { X, Plus, Sparkles, AlertTriangle, Calendar, Info } from 'lucide-react';
import { Course, TaskExamType, ImportanceLevel, Project, Habit, HabitFrequency, TaskExam } from '../types';

interface ModalsProps {
  modalType: 'course' | 'task_exam' | 'project' | 'habit' | null;
  onClose: () => void;
  courses: Course[];
  initialTaskExamType?: TaskExamType;
  initialCourseId?: string;
  onSaveCourse?: (course: Course) => void;
  onSaveTaskExam?: (taskExam: TaskExam) => void;
  onSaveProject?: (project: Project) => void;
  onSaveHabit?: (habit: Habit) => void;
  userId: string;
}

export default function Modals({
  modalType,
  onClose,
  courses,
  initialTaskExamType = 'task',
  initialCourseId = 'all',
  onSaveCourse,
  onSaveTaskExam,
  onSaveProject,
  onSaveHabit,
  userId
}: ModalsProps) {
  if (!modalType) return null;

  // Presets colors for course tags
  const PRESET_COLORS = [
    '#6366f1', // Indigo
    '#f43f5e', // Rose
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#3b82f6', // Blue
    '#a855f7', // Purple
    '#06b6d4', // Cyan
    '#ec4899', // Pink
  ];

  // Form States
  // Course State:
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseProfessor, setCourseProfessor] = useState('');
  const [courseColor, setCourseColor] = useState(PRESET_COLORS[0]);

  // TaskExam State:
  const [taskTitle, setTaskTitle] = useState('');
  const [taskType, setTaskType] = useState<TaskExamType>(initialTaskExamType);
  const [taskCourseId, setTaskCourseId] = useState(initialCourseId === 'all' ? (courses[0]?.id || '') : initialCourseId);
  const [taskDeadline, setTaskDeadline] = useState(() => {
    // Current local date + 1 day formatted as YYYY-MM-DDTHH:MM
    const today = new Date();
    today.setDate(today.getDate() + 1);
    today.setHours(12, 0, 0, 0);
    return today.toISOString().slice(0, 16);
  });
  const [taskImportance, setTaskImportance] = useState<ImportanceLevel>('medium');
  const [taskDesc, setTaskDesc] = useState('');
  const [notificationLead, setNotificationLead] = useState<'none' | '15m' | '30m' | '1h' | '2h' | '1d' | '2d' | '3d'>('1h');

  // Project State:
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectCourseId, setProjectCourseId] = useState('');
  const [projectDeadline, setProjectDeadline] = useState(() => {
    const today = new Date();
    today.setDate(today.getDate() + 7); // Project defaults to 1 week
    return today.toISOString().slice(0, 10);
  });
  const [projectImportance, setProjectImportance] = useState<ImportanceLevel>('medium');

  // Habit State:
  const [habitName, setHabitName] = useState('');
  const [habitDesc, setHabitDesc] = useState('');
  const [habitFreq, setHabitFreq] = useState<HabitFrequency>('daily');

  // Action Triggers
  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim() || !onSaveCourse) return;

    const newCourse: Course = {
      id: 'course-' + Math.random().toString(36).substr(2, 9),
      userId,
      name: courseName.trim(),
      code: courseCode.trim() || undefined,
      professor: courseProfessor.trim() || undefined,
      color: courseColor,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveCourse(newCourse);
    onClose();
  };

  const handleTaskExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskCourseId || !onSaveTaskExam) return;

    const newEvaluation: TaskExam = {
      id: 'eval-' + Math.random().toString(36).substr(2, 9),
      userId,
      courseId: taskCourseId,
      title: taskTitle.trim(),
      type: taskType,
      description: taskDesc.trim() || undefined,
      deadline: new Date(taskDeadline).toISOString(),
      importance: taskImportance,
      status: 'pending',
      notificationLeadTime: notificationLead,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveTaskExam(newEvaluation);
    onClose();
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim() || !onSaveProject) return;

    const newProject: Project = {
      id: 'project-' + Math.random().toString(36).substr(2, 9),
      userId,
      title: projectTitle.trim(),
      description: projectDesc.trim() || undefined,
      courseId: projectCourseId || undefined,
      deadline: projectDeadline ? new Date(projectDeadline).toISOString() : undefined,
      status: 'pending',
      importance: projectImportance,
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveProject(newProject);
    onClose();
  };

  const handleHabitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim() || !onSaveHabit) return;

    const newHabit: Habit = {
      id: 'habit-' + Math.random().toString(36).substr(2, 9),
      userId,
      name: habitName.trim(),
      description: habitDesc.trim() || undefined,
      frequency: habitFreq,
      completedDates: [],
      streak: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveHabit(newHabit);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-sans transition-all duration-200">
      <div className="bg-[#16191D] border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
        
        {/* Banner highlight */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800/80">
          <h3 className="text-base font-bold text-white font-display">
            {modalType === 'course' && '🎨 Añadir Nueva Asignatura'}
            {modalType === 'task_exam' && `📝 Registrar ${taskType === 'exam' ? 'Examen / Parcial' : 'Trabajo / Tarea'}`}
            {modalType === 'project' && '📁 Configurar Nuevo Proyecto'}
            {modalType === 'habit' && '⚡ Crear Nuevo Hábito'}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/80 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Course Form */}
        {modalType === 'course' && (
          <form onSubmit={handleCourseSubmit} className="p-5 space-y-4">
            <div className="space-y-1">
              <label htmlFor="course-name" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nombre de Asignatura *</label>
              <input
                id="course-name"
                type="text"
                placeholder="Ej. Álgebra Avanzada, Bioquímica II"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="course-code" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Código del Curso</label>
                <input
                  id="course-code"
                  type="text"
                  placeholder="Ej. MAT-402, BIO-101"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="course-prof" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Catedrático o Profesor</label>
                <input
                  id="course-prof"
                  type="text"
                  placeholder="Ej. Dr. Martínez"
                  value={courseProfessor}
                  onChange={(e) => setCourseProfessor(e.target.value)}
                  className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Accent Color picker */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Acento de Color Visual</label>
              <div className="flex flex-wrap items-center gap-2.5">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setCourseColor(color)}
                    className={`w-7 h-7 rounded-full transition-all border-2 cursor-pointer ${
                      courseColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  ></button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-800/40">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                Añadir Asignatura
              </button>
            </div>
          </form>
        )}

        {/* Task and Exam Evaluation Form */}
        {modalType === 'task_exam' && (
          <form onSubmit={handleTaskExamSubmit} className="p-5 space-y-4">
            
            {courses.length === 0 ? (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2.5 text-center">
                <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto" />
                <p className="text-xs text-amber-300 font-medium leading-normal">
                  Necesitas configurar al menos una <strong>Asignatura</strong> antes de registrar tareas o exámenes.
                </p>
                <div className="text-xs py-1">Registra asignaturas en el menú de la izquierda o pestaña Asignaturas.</div>
              </div>
            ) : (
              <>
                {/* Type Selection Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#0A0B0D] rounded-xl border border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setTaskType('task')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      taskType === 'task'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    📚 Trabajo / Deber
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskType('exam')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      taskType === 'exam'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    📝 Examen / Control
                  </button>
                </div>

                {/* Title */}
                <div className="space-y-1">
                  <label htmlFor="task-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Título de la Actividad *</label>
                  <input
                    id="task-title"
                    type="text"
                    placeholder={taskType === 'exam' ? 'Ej. Examen Parcial de Límites' : 'Ej. Entrega Caso de Biología'}
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Connected Course selection */}
                  <div className="space-y-1">
                    <label htmlFor="task-course" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Asignatura del Curso *</label>
                    <select
                      id="task-course"
                      required
                      value={taskCourseId}
                      onChange={(e) => setTaskCourseId(e.target.value)}
                      className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          🎨 {course.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Importance level (JERARQUÍA DE IMPORTANCIA CLARA) */}
                  <div className="space-y-1">
                    <label htmlFor="task-importance" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Prioridad Jerárquica *</label>
                    <select
                      id="task-importance"
                      required
                      value={taskImportance}
                      onChange={(e) => setTaskImportance(e.target.value as ImportanceLevel)}
                      className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="high">🔴 Crítica / Máxima importancia</option>
                      <option value="medium">🟡 Importante / Mediana</option>
                      <option value="low">🟢 Rutina / Baja</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Deadline - Date inputs */}
                  <div className="space-y-1">
                    <label htmlFor="task-deadline" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fecha Límite *</label>
                    <input
                      id="task-deadline"
                      type="datetime-local"
                      required
                      value={taskDeadline}
                      onChange={(e) => setTaskDeadline(e.target.value)}
                      className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer text-slate-300"
                    />
                  </div>

                  {/* Personalized Notifications (Lead Time Reminders) */}
                  <div className="space-y-1">
                    <label htmlFor="task-notifications" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Notificación de alerta *</label>
                    <select
                      id="task-notifications"
                      required
                      value={notificationLead}
                      onChange={(e) => setNotificationLead(e.target.value as any)}
                      className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="none">Sin alerta</option>
                      <option value="15m">15 minutos antes</option>
                      <option value="30m">30 minutos antes</option>
                      <option value="1h">1 hora antes</option>
                      <option value="2h">2 horas antes</option>
                      <option value="1d">1 día antes</option>
                      <option value="2d">2 días antes</option>
                      <option value="3d">3 días antes</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label htmlFor="task-desc" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Descripción y Notas</label>
                  <textarea
                    id="task-desc"
                    placeholder="Temarios del examen, especificaciones de entrega o apuntes a recordar."
                    rows={2}
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  ></textarea>
                </div>

                {/* Google Calendar indication details */}
                <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 flex items-start gap-2 text-[10.5px] text-slate-400 leading-snug">
                  <Info className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <p>
                    Puedes sincronizar este evento instantáneamente con tu <strong>Google Calendar personal</strong> tras guardarlo, presionando la campana de la actividad.
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-800/40">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
                  >
                    Guardar Actividad
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {/* Project Form */}
        {modalType === 'project' && (
          <form onSubmit={handleProjectSubmit} className="p-5 space-y-4">
            <div className="space-y-1">
              <label htmlFor="project-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Título del Proyecto *</label>
              <input
                id="project-title"
                type="text"
                placeholder="Ej. Tesis de Grado, Proyecto de Investigación"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Optional course association */}
              <div className="space-y-1">
                <label htmlFor="project-course" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Asignatura (Opcional)</label>
                <select
                  id="project-course"
                  value={projectCourseId}
                  onChange={(e) => setProjectCourseId(e.target.value)}
                  className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="">Ninguna - Personal</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      🎨 {course.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div className="space-y-1">
                <label htmlFor="project-importance" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Prioridad *</label>
                <select
                  id="project-importance"
                  required
                  value={projectImportance}
                  onChange={(e) => setProjectImportance(e.target.value as ImportanceLevel)}
                  className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="high">🔴 Alta prioridad</option>
                  <option value="medium">🟡 Media prioridad</option>
                  <option value="low">🟢 Baja prioridad</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="project-deadline" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fecha Límite</label>
              <input
                id="project-deadline"
                type="date"
                value={projectDeadline}
                onChange={(e) => setProjectDeadline(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer text-slate-300"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label htmlFor="project-desc" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Descripción del Proyecto</label>
              <textarea
                id="project-desc"
                placeholder="Objetivo del proyecto interdisciplinario o apuntes."
                rows={2}
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              ></textarea>
            </div>

            <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-800/40">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                Crear Proyecto
              </button>
            </div>
          </form>
        )}

        {/* Habit Form */}
        {modalType === 'habit' && (
          <form onSubmit={handleHabitSubmit} className="p-5 space-y-4">
            <div className="space-y-1">
              <label htmlFor="habit-name" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nombre del Hábito *</label>
              <input
                id="habit-name"
                type="text"
                placeholder="Ej. Leer 30 min, Estudiar con Pomodoro"
                required
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Frequency selection */}
            <div className="space-y-1">
              <label htmlFor="habit-freq" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Frecuencia del Hábito *</label>
              <select
                id="habit-freq"
                required
                value={habitFreq}
                onChange={(e) => setHabitFreq(e.target.value as HabitFrequency)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="daily">🔥 Diario (Todos los días)</option>
                <option value="weekly">📅 Semanal (Frecuencia semanal)</option>
              </select>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label htmlFor="habit-desc" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Breve Descripción o Apunte</label>
              <textarea
                id="habit-desc"
                placeholder="Descripción para mantenerte enfocado en la rutina."
                rows={2}
                value={habitDesc}
                onChange={(e) => setHabitDesc(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
              ></textarea>
            </div>

            <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-slate-800/40">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all transform active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                Crear Hábito
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
