import React, { useState } from 'react';
import { Plus, Search, Edit3, CalendarCheck, CheckSquare, Sparkles, AlertCircle } from 'lucide-react';
import { Course, TaskExam, ImportanceLevel, TaskExamType } from '../types';

interface TasksExamsSectionProps {
  courses: Course[];
  tasksExams: TaskExam[];
  onAddTaskExam: () => void;
  onEditTaskExam: (taskExam: TaskExam) => void;
  onToggleTaskExam: (taskExamId: string) => void;
  onManualSyncEvent: (taskExam: TaskExam) => Promise<void>;
  isSyncingCalendar: boolean;
}

export default function TasksExamsSection({
  courses,
  tasksExams,
  onAddTaskExam,
  onEditTaskExam,
  onToggleTaskExam,
  onManualSyncEvent,
  isSyncingCalendar,
}: TasksExamsSectionProps) {
  const [filterType, setFilterType] = useState<'all' | 'task' | 'exam'>('all');
  const [filterCourseId, setFilterCourseId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get color or details of a course
  const getCourseInfo = (courseId: string) => {
    return courses.find((c) => c.id === courseId);
  };

  // Filter tasks & exams
  const filteredItems = tasksExams.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesCourse = filterCourseId === 'all' || item.courseId === filterCourseId;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesType && matchesCourse && matchesSearch;
  });

  // Group items by Course first to display "separator/secciones por curso"
  const groupItemsByCourse = () => {
    const grouped: { [key: string]: TaskExam[] } = {};

    // Grouping
    filteredItems.forEach((item) => {
      if (!grouped[item.courseId]) {
        grouped[item.courseId] = [];
      }
      grouped[item.courseId].push(item);
    });

    return grouped;
  };

  const groupedByCourse = groupItemsByCourse();

  // Helper for priorities
  const getImportanceBadge = (importance: ImportanceLevel) => {
    switch (importance) {
      case 'high':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'low':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    }
  };

  const getImportanceBorder = (importance: ImportanceLevel) => {
    switch (importance) {
      case 'high':
        return 'border-l-4 border-l-rose-500';
      case 'medium':
        return 'border-l-4 border-l-amber-500';
      case 'low':
        return 'border-l-4 border-l-indigo-500';
    }
  };

  const formatLeadTimeMsg = (lead?: string) => {
    if (!lead || lead === 'none') return 'Sin recordatorio';
    switch (lead) {
      case '15m': return 'Recibe alerta 15 min antes';
      case '30m': return 'Recibe alerta 30 min antes';
      case '1h': return 'Recibe alerta 1 hora antes';
      case '2h': return 'Recibe alerta 2 horas antes';
      case '1d': return 'Alerta 1 día antes';
      case '2d': return 'Alerta 2 días antes';
      case '3d': return 'Alerta 3 días antes';
      default: return 'Alerta asignada';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Tareas y Exámenes</h2>
          <p className="text-slate-400 text-sm mt-1">Organiza y agenda evaluaciones y entregables bajo orden de importancia.</p>
        </div>
        <button
          onClick={onAddTaskExam}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Programar Actividad
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#16191D] p-4 rounded-xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Tabs for Type Filter */}
          <div className="flex bg-[#0A0B0D] p-1 rounded-xl border border-slate-850">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                filterType === 'all' ? 'bg-[#1e293b] text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilterType('task')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                filterType === 'task' ? 'bg-indigo-600/90 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tareas
            </button>
            <button
              onClick={() => setFilterType('exam')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                filterType === 'exam' ? 'bg-rose-650 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Exámenes
            </button>
          </div>

          {/* Selective Courses dropdown */}
          <select
            value={filterCourseId}
            onChange={(e) => setFilterCourseId(e.target.value)}
            className="bg-[#0A0B0D] text-slate-300 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-850 cursor-pointer focus:outline-none"
          >
            <option value="all">Todas las materias</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Searching bar */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por título..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0A0B0D] border border-slate-850 focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Main Listing View (Grouped by Course with separate sections) */}
      {courses.length === 0 ? (
        <div className="text-center py-16 bg-[#16191D] rounded-2xl border border-slate-800">
          <p className="text-sm text-slate-500">Primero crea un curso en la pestaña "Cursos" para programar tareas.</p>
        </div>
      ) : tasksExams.length === 0 ? (
        <div className="text-center py-16 bg-[#16191D] rounded-2xl border border-slate-800">
          <p className="text-sm text-slate-500">No hay tareas o exámenes registrados.</p>
          <button
            onClick={onAddTaskExam}
            className="mt-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer"
          >
            Crear actividad ahora
          </button>
        </div>
      ) : Object.keys(groupedByCourse).length === 0 ? (
        <div className="text-center py-12 bg-[#16191D] rounded-2xl border border-slate-800">
          <p className="text-sm text-slate-500">Ningún elemento coincide con los filtros establecidos.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedByCourse).map(([courseId, items]) => {
            const course = getCourseInfo(courseId);
            if (!course) return null;

            // Separate items by category: Exámenes vs Tareas
            const examsOfCourse = items.filter((item) => item.type === 'exam');
            const tasksOfCourse = items.filter((item) => item.type === 'task');

            return (
              <div
                key={courseId}
                className="bg-[#16191D] rounded-2xl border border-slate-800 p-5 space-y-4 shadow-xl"
              >
                {/* Course Indicator Bar */}
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: course.color }}
                    />
                    <h3 className="font-display font-bold text-white text-base">
                      {course.name} <span className="text-slate-500 font-mono text-xs font-normal">[{course.code || 'CURSO'}]</span>
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                    {course.professor ? `Prof: ${course.professor}` : ''}
                  </span>
                </div>

                {/* Separador Interno de Exámenes y Tareas */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
                  
                  {/* Tareas / Trabajos Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-indigo-950 pb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                        <CheckSquare className="h-4 w-4" />
                        Sección de Trabajos y Tareas ({tasksOfCourse.length})
                      </h4>
                    </div>

                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {tasksOfCourse.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-4 pl-1">No hay tareas asociadas en esta materia.</p>
                      ) : (
                        tasksOfCourse.map((item) => (
                          <div
                            key={item.id}
                            className={`p-4 bg-[#0A0B0D] rounded-xl border border-slate-850 hover:bg-slate-850/10 transition-all flex items-start gap-3.5 relative overflow-hidden ${getImportanceBorder(
                              item.importance
                            )}`}
                          >
                            <input
                              type="checkbox"
                              checked={item.status === 'completed'}
                              onChange={() => onToggleTaskExam(item.id)}
                              className="mt-1 h-4 .w-4 bg-[#0A0B0D] border-slate-800 focus:ring-x focus:ring-0 text-indigo-600 rounded cursor-pointer shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <h5 className={`text-sm font-bold text-white truncate max-w-[220px] ${
                                  item.status === 'completed' ? 'line-through text-slate-500' : ''
                                }`} title={item.title}>
                                  {item.title}
                                </h5>
                                <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${getImportanceBadge(
                                  item.importance
                                )}`}>
                                  {item.importance === 'high' ? 'Crítica' : item.importance === 'medium' ? 'Media' : 'Baja'}
                                </span>
                              </div>

                              {item.description && (
                                <p className="text-xs text-slate-400 mt-1 line-clamp-2" title={item.description}>
                                  {item.description}
                                </p>
                              )}

                              <div className="flex items-center justify-between mt-3 flex-wrap gap-2 text-[10px] text-slate-500 border-t border-slate-850/50 pt-2">
                                <span className="font-medium text-slate-400">
                                  Límite: {new Date(item.deadline).toLocaleString([], {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </span>

                                <span className="flex items-center gap-1 text-slate-400 font-medium">
                                  <AlertCircle className="h-3 w-3 text-indigo-400" />
                                  {formatLeadTimeMsg(item.notificationLeadTime)}
                                </span>
                              </div>
                            </div>

                            {/* Option Control buttons */}
                            <div className="flex flex-col items-center gap-2 border-l border-slate-850 pl-3">
                              <button
                                onClick={() => onEditTaskExam(item)}
                                className="p-1 text-slate-450 hover:text-indigo-400 hover:bg-slate-800/50 rounded transition-colors cursor-pointer"
                                title="Editar"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => onManualSyncEvent(item)}
                                className={`p-1 rounded transition-colors cursor-pointer ${
                                  item.isSynced || item.calendarEventId
                                    ? 'text-emerald-500 hover:text-emerald-400 bg-emerald-500/5'
                                    : 'text-slate-400 hover:text-indigo-400'
                                }`}
                                disabled={isSyncingCalendar}
                                title={item.isSynced || item.calendarEventId ? 'Sincronizado' : 'Sincronizar a Google Calendar'}
                              >
                                <CalendarCheck className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Exámenes / Quizzes Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-rose-950/40 pb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-rose-450" />
                        Sección de Exámenes y Evaluaciones ({examsOfCourse.length})
                      </h4>
                    </div>

                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {examsOfCourse.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-4 pl-1">No hay exámenes programados en esta materia.</p>
                      ) : (
                        examsOfCourse.map((item) => (
                          <div
                            key={item.id}
                            className={`p-4 bg-[#0A0B0D] rounded-xl border border-slate-850 hover:bg-slate-850/10 transition-all flex items-start gap-3.5 relative overflow-hidden ${getImportanceBorder(
                              item.importance
                            )}`}
                          >
                            <input
                              type="checkbox"
                              checked={item.status === 'completed'}
                              onChange={() => onToggleTaskExam(item.id)}
                              className="mt-1 h-4 w-4 bg-[#0A0B0D] border-slate-800 focus:ring-0 checked:bg-rose-600 rounded cursor-pointer shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <h5 className={`text-sm font-bold text-white truncate max-w-[220px] ${
                                  item.status === 'completed' ? 'line-through text-slate-500' : ''
                                }`} title={item.title}>
                                  {item.title}
                                </h5>
                                <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded border ${getImportanceBadge(
                                  item.importance
                                )}`}>
                                  {item.importance === 'high' ? 'Crítica' : item.importance === 'medium' ? 'Media' : 'Baja'}
                                </span>
                              </div>

                              {item.description && (
                                <p className="text-xs text-slate-400 mt-1 line-clamp-2" title={item.description}>
                                  {item.description}
                                </p>
                              )}

                              <div className="flex items-center justify-between mt-3 flex-wrap gap-2 text-[10px] text-slate-500 border-t border-slate-850/50 pt-2">
                                <span className="font-bold text-rose-400">
                                  Parcial / Test: {new Date(item.deadline).toLocaleString([], {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </span>

                                <span className="flex items-center gap-1 text-slate-400 font-medium">
                                  <AlertCircle className="h-3 w-3 text-rose-400" />
                                  {formatLeadTimeMsg(item.notificationLeadTime)}
                                </span>
                              </div>
                            </div>

                            {/* Option Control buttons */}
                            <div className="flex flex-col items-center gap-2 border-l border-slate-850 pl-3">
                              <button
                                onClick={() => onEditTaskExam(item)}
                                className="p-1 text-slate-450 hover:text-indigo-400 hover:bg-slate-800/50 rounded transition-colors cursor-pointer"
                                title="Editar"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => onManualSyncEvent(item)}
                                className={`p-1 rounded transition-colors cursor-pointer ${
                                  item.isSynced || item.calendarEventId
                                    ? 'text-emerald-500 hover:text-emerald-400 bg-emerald-500/5'
                                    : 'text-slate-400 hover:text-indigo-400'
                                }`}
                                disabled={isSyncingCalendar}
                                title={item.isSynced || item.calendarEventId ? 'Sincronizado' : 'Sincronizar a Google Calendar'}
                              >
                                <CalendarCheck className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
