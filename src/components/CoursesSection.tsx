import React, { useState } from 'react';
import { BookOpen, MapPin, User, Plus, Edit2, Calendar, CheckSquare, Sparkles } from 'lucide-react';
import { Course, TaskExam, Project } from '../types';

interface CoursesSectionProps {
  courses: Course[];
  tasksExams: TaskExam[];
  projects: Project[];
  onAddCourse: () => void;
  onEditCourse: (course: Course) => void;
  onAddTaskExam: () => void;
  onToggleTaskExam: (id: string) => void;
}

export default function CoursesSection({
  courses,
  tasksExams,
  projects,
  onAddCourse,
  onEditCourse,
  onAddTaskExam,
  onToggleTaskExam,
}: CoursesSectionProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(
    courses[0]?.id || null
  );

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0] || null;

  const courseTasksExams = selectedCourse
    ? tasksExams.filter((t) => t.courseId === selectedCourse.id)
    : [];

  const courseTasks = courseTasksExams.filter((t) => t.type === 'task');
  const courseExams = courseTasksExams.filter((t) => t.type === 'exam');
  const courseProjects = selectedCourse
    ? projects.filter((p) => p.courseId === selectedCourse.id)
    : [];

  // Helper to determine status style of importance
  const getImportanceBadge = (importance: string) => {
    switch (importance) {
      case 'high':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'low':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      default:
        return 'text-slate-400 bg-slate-800/20 border-slate-800';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Mis Materias y Cursos</h2>
          <p className="text-slate-400 text-sm mt-1">Registra, planea y administra la carga académica de cada curso.</p>
        </div>
        <button
          onClick={onAddCourse}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Añadir Curso
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 bg-[#16191D] rounded-2xl border border-slate-800">
          <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No tienes materias creadas</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Registra una materia (ej. Física, Biología Celular) para poder organizar sus respectivas tareas y parciales.
          </p>
          <button
            onClick={onAddCourse}
            className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            Añadir mi primer curso
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Scrollable list of courses */}
          <div className="space-y-3 lg:col-span-1">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Seleccionar Materia</h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {courses.map((course) => {
                const isSelected = selectedCourse?.id === course.id;
                const pending = tasksExams.filter((t) => t.courseId === course.id && t.status === 'pending');
                return (
                  <button
                    key={course.id}
                    onClick={() => setSelectedCourseId(course.id)}
                    className={`w-full text-left p-4 rounded-xl border relative transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#16191D] border-slate-700 shadow-lg'
                        : 'bg-[#0E1114] border-slate-850 hover:border-slate-800'
                    }`}
                  >
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-md"
                      style={{ backgroundColor: course.color }}
                    />
                    <div className="pl-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          {course.code || 'S/C'}
                        </span>
                        {pending.length > 0 && (
                          <span className="bg-red-500/10 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-bold">
                            {pending.length} por hacer
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1 group-hover:text-indigo-400 transition-colors">
                        {course.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <User className="h-3 w-3 text-slate-500" />
                        {course.professor || 'Sin Profesor'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details column of selected course */}
          <div className="lg:col-span-2 space-y-6 bg-[#16191D] p-6 rounded-2xl border border-slate-800">
            {selectedCourse ? (
              <div className="space-y-6">
                {/* Course Header */}
                <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-sm"
                      style={{ backgroundColor: selectedCourse.color }}
                    >
                      {selectedCourse.code ? selectedCourse.code.substring(0, 3) : '📚'}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white font-display">
                        {selectedCourse.name}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-slate-500">{selectedCourse.code || 'Sin código'}</span>
                        <span className="text-slate-700">•</span>
                        <span>Profesor: {selectedCourse.professor || 'No especificado'}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onEditCourse(selectedCourse)}
                    className="flex items-center gap-1 bg-slate-800 hover:bg-slate-750 text-xs text-slate-300 px-3 py-1.5 rounded-lg border border-slate-800 transition-all font-semibold cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" />
                    Editar Curso
                  </button>
                </div>

                {/* Separador de Exámenes y Tareas / Trabajos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Tareas / Trabajos */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-800/10 p-2 rounded-xl border border-slate-800/40">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <CheckSquare className="h-3.5 w-3.5 text-indigo-400" />
                        Trabajos y Tareas ({courseTasks.length})
                      </h4>
                      <button
                        onClick={onAddTaskExam}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                      >
                        + Añadir
                      </button>
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {courseTasks.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-2 pl-2">No hay tareas programadas para esta materia.</p>
                      ) : (
                        courseTasks.map((task) => (
                          <div
                            key={task.id}
                            className="bg-[#0A0B0D] p-3 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex items-start gap-2.5"
                          >
                            <input
                              type="checkbox"
                              checked={task.status === 'completed'}
                              onChange={() => onToggleTaskExam(task.id)}
                              className="mt-0.5 h-4 w-4 bg-[#0A0B0D] border-slate-800 focus:ring-0 text-indigo-600 rounded cursor-pointer shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-bold text-slate-200 line-clamp-1 ${
                                task.status === 'completed' ? 'line-through text-slate-650' : ''
                              }`}>
                                {task.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded border ${getImportanceBadge(task.importance)}`}>
                                  {task.importance === 'high' ? 'Alta' : task.importance === 'medium' ? 'Media' : 'Baja'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {new Date(task.deadline).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Exámenes */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-red-950/10 p-2 rounded-xl border border-red-950/20">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-red-500" />
                        Exámenes y Quizzes ({courseExams.length})
                      </h4>
                      <button
                        onClick={onAddTaskExam}
                        className="text-[10px] text-red-400 hover:text-red-300 font-bold"
                      >
                        + Agendar
                      </button>
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {courseExams.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-2 pl-2">No hay exámenes programados para esta materia.</p>
                      ) : (
                        courseExams.map((exam) => (
                          <div
                            key={exam.id}
                            className="bg-[#0A0B0D] p-3 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex items-start gap-2.5"
                          >
                            <input
                              type="checkbox"
                              checked={exam.status === 'completed'}
                              onChange={() => onToggleTaskExam(exam.id)}
                              className="mt-0.5 h-4 w-4 bg-[#0A0B0D] border-slate-800 focus:ring-0 text-red-600 rounded cursor-pointer shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-bold text-slate-200 line-clamp-1 ${
                                exam.status === 'completed' ? 'line-through text-slate-650' : ''
                              }`}>
                                {exam.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded border ${getImportanceBadge(exam.importance)}`}>
                                  {exam.importance === 'high' ? 'Alta' : exam.importance === 'medium' ? 'Media' : 'Baja'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {new Date(exam.deadline).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Proyectos Vinculados */}
                {courseProjects.length > 0 && (
                  <div className="border-t border-slate-800 pt-5 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                      Proyectos de la Materia ({courseProjects.length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {courseProjects.map((p) => {
                        const totalSubs = p.tasks.length;
                        const doneSubs = p.tasks.filter((s) => s.completed).length;
                        const percentage = totalSubs === 0 ? 0 : Math.round((doneSubs / totalSubs) * 100);

                        return (
                          <div
                            key={p.id}
                            className="bg-[#0A0B0D] p-4 rounded-xl border border-slate-850"
                          >
                            <h5 className="text-xs font-bold text-white truncate">{p.title}</h5>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                              <span>Progreso: {percentage}%</span>
                              <span>{doneSubs}/{totalSubs} subtareas</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                              <div
                                className="bg-cyan-500 h-full transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm">
                Selecciona un curso de la lista para ver su desglose de actividades académicas.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
