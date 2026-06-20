import React, { useState } from 'react';
import {
  Plus,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  CalendarCheck,
  CalendarOff,
  Sparkles,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Course, TaskExam, ImportanceLevel, TaskExamType } from '../types';

interface TaskExamSectionProps {
  courses: Course[];
  tasksExams: TaskExam[];
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAddModal: (type: TaskExamType, courseId?: string) => void;
  onSyncToCalendar: (taskExam: TaskExam) => void;
  selectedCourseId: string;
  onSelectedCourseIdChange: (id: string) => void;
}

export default function TaskExamSection({
  courses,
  tasksExams,
  onToggleStatus,
  onDelete,
  onOpenAddModal,
  onSyncToCalendar,
  selectedCourseId,
  onSelectedCourseIdChange
}: TaskExamSectionProps) {
  
  // Separator Tab inside the list: "todos", "tasks" (trabajos/tareas) or "exams" (exámenes")
  const [activeSeparator, setActiveSeparator] = useState<'all' | 'tasks' | 'exams'>('all');
  const [importanceFilter, setImportanceFilter] = useState<'all' | ImportanceLevel>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  // Filter tasks based on course selection, active separator, priority, status
  const filteredItems = tasksExams.filter((item) => {
    const matchesCourse = selectedCourseId === 'all' || item.courseId === selectedCourseId;
    const matchesType = 
      activeSeparator === 'all' || 
      (activeSeparator === 'tasks' && item.type === 'task') || 
      (activeSeparator === 'exams' && item.type === 'exam');
    const matchesImportance = importanceFilter === 'all' || item.importance === importanceFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchesCourse && matchesType && matchesImportance && matchesStatus;
  });

  // Sort by deadline ascending
  const sortedFilteredItems = [...filteredItems].sort((a, b) => {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  // Split calculations for statistics
  const currentCourse = courses.find(c => c.id === selectedCourseId);
  const assignmentsCount = tasksExams.filter(t => (selectedCourseId === 'all' || t.courseId === selectedCourseId) && t.type === 'task').length;
  const examsCount = tasksExams.filter(t => (selectedCourseId === 'all' || t.courseId === selectedCourseId) && t.type === 'exam').length;
  const completedCount = tasksExams.filter(t => (selectedCourseId === 'all' || t.courseId === selectedCourseId) && t.status === 'completed').length;
  const pendingCount = tasksExams.filter(t => (selectedCourseId === 'all' || t.courseId === selectedCourseId) && t.status === 'pending').length;

  const totalEvaluations = assignmentsCount + examsCount;
  const progressPercent = totalEvaluations > 0 ? Math.round((completedCount / totalEvaluations) * 100) : 0;

  // Render priority label & color
  const getPriorityBadge = (importance: ImportanceLevel) => {
    switch (importance) {
      case 'high':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            🚨 CRÍTICA
          </span>
        );
      case 'medium':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            ⚡ IMPORTANTE
          </span>
        );
      case 'low':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            💤 RUTINA
          </span>
        );
    }
  };

  const formatDeadline = (dateStr: string) => {
    try {
      const parts = new Date(dateStr);
      // Friendly date in Spanish
      return parts.toLocaleDateString('es-ES', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch (e) {
      return dateStr;
    }
  };

  const getCourseDetails = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    return course ? { name: course.name, color: course.color } : { name: 'Sin Asignatura', color: '#64748b' };
  };

  const getLeadTimeDescription = (leadTime?: string) => {
    if (!leadTime || leadTime === 'none') return null;
    switch (leadTime) {
      case '15m': return 'Recibir alerta 15 min antes';
      case '30m': return 'Recibir alerta 30 min antes';
      case '1h': return 'Recibir alerta 1 h antes';
      case '2h': return 'Recibir alerta 2 h antes';
      case '1d': return 'Recibir alerta 1 día antes';
      case '2d': return 'Recibir alerta 2 días antes';
      case '3d': return 'Recibir alerta 3 días antes';
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Course Filter Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-[#16191D] border border-slate-800/80 rounded-2xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <GraduationCap className="text-indigo-400 w-5 h-5" />
            <span>Gestionar Académico</span>
          </h2>
          <p className="text-xs text-slate-400">
            Filtra por asignatura y visualiza tus exámenes y trabajos con orden jerárquico.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="course-select" className="text-xs text-slate-400 font-bold uppercase whitespace-nowrap">Asignatura:</label>
          <select
            id="course-select"
            value={selectedCourseId}
            onChange={(e) => onSelectedCourseIdChange(e.target.value)}
            className="bg-[#0A0B0D] hover:bg-[#0F1115] border border-slate-700/80 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500 cursor-pointer transition-colors"
          >
            <option value="all">📚 Todas las Asignaturas</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                🎨 {course.name} ({course.code || 'Filtro'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Progress & Stats Cards (Refreshes based on selected course) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-4 bg-[#16191D]/60 rounded-xl border border-slate-800/80 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/5 rounded-xl text-indigo-400 border border-indigo-500/10">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Actividades Totales</p>
            <p className="text-lg font-extrabold text-white">{totalEvaluations}</p>
            <span className="text-[10px] text-slate-400">
              {assignmentsCount} Trabajos • {examsCount} Exámenes
            </span>
          </div>
        </div>

        <div className="p-4 bg-[#16191D]/60 rounded-xl border border-slate-800/80 flex items-center gap-4">
          <div className="p-3 bg-rose-500/5 rounded-xl text-rose-400 border border-rose-500/10">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Pendientes</p>
            <p className="text-lg font-extrabold text-white">{pendingCount}</p>
            <span className="text-[10px] text-rose-400 font-semibold">¡A trabajar se ha dicho!</span>
          </div>
        </div>

        <div className="p-4 bg-[#16191D]/60 rounded-xl border border-slate-800/80 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/5 rounded-xl text-emerald-400 border border-emerald-500/10">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Completados</p>
            <p className="text-lg font-extrabold text-white">{completedCount}</p>
            <span className="text-[10px] text-emerald-400 font-semibold">Consistencia total</span>
          </div>
        </div>

        <div className="p-4 bg-[#16191D]/60 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <span>Progreso de Cursado</span>
            <span className="text-indigo-400">{progressPercent}%</span>
          </div>
          <div className="h-2 bg-[#0A0B0D] rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <p className="text-[9px] text-slate-400 italic">Tareas entregadas y quices aprobados</p>
        </div>

      </div>

      {/* Separator Tabs - CRITICAL SEPARADOR DE TRABAJOS Y EXAMENES */}
      <div className="bg-[#16191D] rounded-2xl border border-slate-800/80 overflow-hidden">
        
        {/* Navigation & Separator Tabs Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border-b border-slate-800/60 bg-[#0F1115]/80">
          
          {/* Separator Filter */}
          <div className="flex items-center gap-1.5 p-1 bg-[#0A0B0D] border border-slate-800/80 rounded-xl">
            <button
              onClick={() => setActiveSeparator('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeSeparator === 'all'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🔍 Todo
            </button>
            <button
              onClick={() => setActiveSeparator('tasks')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeSeparator === 'tasks'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Trabajos / Tareas ({selectedCourseId === 'all' ? 'total' : 'curso'})</span>
            </button>
            <button
              onClick={() => setActiveSeparator('exams')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeSeparator === 'exams'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Exámenes / Pruebas</span>
            </button>
          </div>

          {/* Quick Creator Triggers */}
          <div className="flex items-center gap-2">
            <button
              id="add-task-btn"
              onClick={() => onOpenAddModal('task', selectedCourseId)}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Nuevo Trabajo</span>
            </button>
            <button
              id="add-exam-btn"
              onClick={() => onOpenAddModal('exam', selectedCourseId)}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/30 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-300 text-xs font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Nuevo Examen</span>
            </button>
          </div>

        </div>

        {/* Display Secondary Quick Filters (Priority / Status) */}
        <div className="flex flex-wrap items-center gap-4 px-5 py-3 border-b border-slate-800/30 bg-[#16191D] text-xs">
          
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-bold">Importancia:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setImportanceFilter('all')}
                className={`px-2 py-0.5 rounded-md ${importanceFilter === 'all' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Todas
              </button>
              <button
                onClick={() => setImportanceFilter('high')}
                className={`px-2 py-0.5 rounded-md text-coral-400 ${importanceFilter === 'high' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Crítica
              </button>
              <button
                onClick={() => setImportanceFilter('medium')}
                className={`px-2 py-0.5 rounded-md ${importanceFilter === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Importante
              </button>
              <button
                onClick={() => setImportanceFilter('low')}
                className={`px-2 py-0.5 rounded-md ${importanceFilter === 'low' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Rutina
              </button>
            </div>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-bold">Estado:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-2 py-0.5 rounded-md ${statusFilter === 'all' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-2 py-0.5 rounded-md ${statusFilter === 'pending' ? 'bg-slate-800 text-amber-500 font-semibold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Pendientes
              </button>
              <button
                onClick={() => setStatusFilter('completed')}
                className={`px-2 py-0.5 rounded-md ${statusFilter === 'completed' ? 'bg-slate-800 text-emerald-400 font-semibold' : 'text-slate-400 hover:text-slate-300'}`}
              >
                Entregados
              </button>
            </div>
          </div>

        </div>

        {/* Dynamic List Render with Separators */}
        <div className="p-5">
          {sortedFilteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <div className="flex justify-center mb-3">
                <ClipboardList className="w-10 h-10 text-slate-700" />
              </div>
              <h3 className="text-sm font-bold text-white mb-1">¡No hay actividades registradas!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No hay actividades {activeSeparator !== 'all' ? `del tipo ${activeSeparator === 'tasks' ? 'Trabajos' : 'Exámenes'}` : ''} registradas con los filtros seleccionados.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* Optional Group Visualizer Banner */}
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-widest pb-1 border-b border-slate-800/40">
                <span>Evaluación / Título</span>
                <span>Prioridad / Fecha / Acciones</span>
              </div>

              {sortedFilteredItems.map((evaluation) => {
                const cDetails = getCourseDetails(evaluation.courseId);
                const isCompleted = evaluation.status === 'completed';
                const hasLeadTime = getLeadTimeDescription(evaluation.notificationLeadTime);

                return (
                  <div
                    key={evaluation.id}
                    id={`task-exam-${evaluation.id}`}
                    className={`group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border transition-all duration-200 bg-[#0F1115]/50 ${
                      isCompleted
                        ? 'border-slate-800/50 opacity-65 grayscale-[30%]'
                        : evaluation.importance === 'high'
                          ? 'border-l-4 border-l-rose-500 border-slate-800 hover:bg-[#16191D]'
                          : evaluation.importance === 'medium'
                            ? 'border-l-4 border-l-amber-500 border-slate-800 hover:bg-[#16191D]'
                            : 'border-l-4 border-l-indigo-500 border-slate-800 hover:bg-[#16191D]'
                    }`}
                  >
                    
                    {/* Left details: Checkbox, icons, title, status */}
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      
                      <button
                        onClick={() => onToggleStatus(evaluation.id)}
                        className="mt-1 transition-colors text-slate-500 hover:text-indigo-400 focus:outline-none cursor-pointer"
                        title={isCompleted ? 'Marcar como pendiente' : 'Marcar como completado'}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500 fill-emerald-500/10" />
                        ) : (
                          <Circle className="w-5.5 h-5.5 text-slate-600 hover:text-slate-400" />
                        )}
                      </button>

                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          
                          {/* Course indicator Tag with custom Color Dot inside */}
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border"
                            style={{
                              borderColor: `${cDetails.color}30`,
                              backgroundColor: `${cDetails.color}10`,
                              color: cDetails.color,
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cDetails.color }}></span>
                            {cDetails.name}
                          </span>

                          {/* Separtor Type Indicator badge */}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            evaluation.type === 'exam'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          }`}>
                            {evaluation.type === 'exam' ? '📝 EXAMEN' : '📚 TRABAJO'}
                          </span>

                        </div>

                        <h4 className={`text-sm font-bold text-white transition-all truncate leading-tight ${isCompleted ? 'line-through text-slate-500 font-medium' : ''}`}>
                          {evaluation.title}
                        </h4>

                        {evaluation.description && (
                          <p className="text-xs text-slate-400 line-clamp-1">
                            {evaluation.description}
                          </p>
                        )}

                        {/* Reminder bell indicator */}
                        {hasLeadTime && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Remanente: {hasLeadTime}</span>
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Right details: priority, date, calendar sync, delete actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-0 border-slate-800/40 pt-3.5 sm:pt-0">
                      
                      <div className="flex flex-col items-start sm:items-end gap-1">
                        {getPriorityBadge(evaluation.importance)}
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{formatDeadline(evaluation.deadline)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        
                        {/* Calendario Google Sync Status Button */}
                        {evaluation.calendarEventId ? (
                          <button
                            onClick={() => onSyncToCalendar(evaluation)}
                            title="Sincronizado con Google Calendar. Haz clic para re-personalizar/actualizar."
                            className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition-all text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <CalendarCheck className="w-4 h-4" />
                            <span className="text-[10px] font-bold hidden md:inline">Sincronizado</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onSyncToCalendar(evaluation)}
                            title="No sincronizado con Google Calendar. Haz clic para sincronizar."
                            className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/80 text-slate-400 hover:text-white hover:border-slate-500 transition-all text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <CalendarOff className="w-4 h-4" />
                            <span className="text-[10px] font-bold hidden md:inline">Sincronizar</span>
                          </button>
                        )}

                        {/* Delete trigger */}
                        <button
                          onClick={() => onDelete(evaluation.id)}
                          title="Eliminar actividad"
                          className="p-2 bg-slate-800/80 border border-slate-700/80 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 rounded-lg text-slate-400 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
