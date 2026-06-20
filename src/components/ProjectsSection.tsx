import React, { useState } from 'react';
import { Plus, Check, Edit2, Calendar, Star, BookOpen, AlertCircle } from 'lucide-react';
import { Course, Project, SubTask } from '../types';

interface ProjectsSectionProps {
  courses: Course[];
  projects: Project[];
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onUpdateProject: (project: Project) => void;
}

export default function ProjectsSection({
  courses,
  projects,
  onAddProject,
  onEditProject,
  onUpdateProject,
}: ProjectsSectionProps) {
  const [filterCourseId, setFilterCourseId] = useState<string>('all');
  const [newSubtaskTexts, setNewSubtaskTexts] = useState<{ [projectId: string]: string }>({});

  const getCourseInfo = (courseId?: string) => {
    if (!courseId) return undefined;
    return courses.find((c) => c.id === courseId);
  };

  const filteredProjects = projects.filter((p) => {
    if (filterCourseId === 'all') return true;
    return p.courseId === filterCourseId;
  });

  const handleToggleSubtask = (project: Project, subtaskId: string) => {
    const updatedTasks = project.tasks.map((task) =>
      task.id === subtaskId ? { ...task, completed: !task.completed } : task
    );

    const isAllCompleted = updatedTasks.length > 0 && updatedTasks.every((t) => t.completed);

    const updatedProject: Project = {
      ...project,
      tasks: updatedTasks,
      status: isAllCompleted ? 'completed' : project.status === 'completed' ? 'in_progress' : project.status,
      updatedAt: new Date().toISOString(),
    };

    onUpdateProject(updatedProject);
  };

  const handleAddSubtaskInline = (project: Project) => {
    const text = newSubtaskTexts[project.id]?.trim();
    if (!text) return;

    const newSub: SubTask = {
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      title: text,
      completed: false,
    };

    const updatedProject: Project = {
      ...project,
      tasks: [...project.tasks, newSub],
      status: project.status === 'completed' ? 'in_progress' : project.status,
      updatedAt: new Date().toISOString(),
    };

    onUpdateProject(updatedProject);
    setNewSubtaskTexts({
      ...newSubtaskTexts,
      [project.id]: '',
    });
  };

  const handleUpdateStatus = (project: Project, newStatus: Project['status']) => {
    const updatedProject: Project = {
      ...project,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updatedProject);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Proyectos y Objetivos</h2>
          <p className="text-slate-400 text-sm mt-1">
            Divide tus objetivos grandes en subtareas accionables y monitorea el avance general.
          </p>
        </div>
        <button
          onClick={onAddProject}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-550 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Crear Proyecto
        </button>
      </div>

      {/* Filter and Search Section */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#16191D] p-4 rounded-xl border border-slate-800">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-450 mr-2.5">Filtrar por Materia:</label>
          <select
            value={filterCourseId}
            onChange={(e) => setFilterCourseId(e.target.value)}
            className="bg-[#0A0B0D] text-slate-300 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-850 cursor-pointer focus:outline-none"
          >
            <option value="all">Ver Todos los Proyectos</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Projects */}
      {projects.length === 0 ? (
        <div className="text-center py-16 bg-[#16191D] rounded-2xl border border-slate-800">
          <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No tienes proyectos</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Crea tu primer proyecto para desglosarlo en microentregas, checklists y metas de estudio detalladas.
          </p>
          <button
            onClick={onAddProject}
            className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            Crear mi primer proyecto
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-12 bg-[#16191D] rounded-2xl border border-slate-850">
          <p className="text-sm text-slate-500">Ningún proyecto coincide con la materia filtrada.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => {
            const course = getCourseInfo(project.courseId);
            const totalSubs = project.tasks.length;
            const completedSubs = project.tasks.filter((s) => s.completed).length;
            const percentage = totalSubs === 0 ? 0 : Math.round((completedSubs / totalSubs) * 100);

            return (
              <div
                key={project.id}
                className="bg-[#16191D] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl"
              >
                <div>
                  {/* Top line metadata */}
                  <div className="flex justify-between items-start gap-2 mb-2">
                    {course ? (
                      <span
                        className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border"
                        style={{ color: course.color, backgroundColor: `${course.color}15`, borderColor: `${course.color}25` }}
                      >
                        {course.name}
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-800/40 border border-slate-800 px-2 py-0.5 rounded">
                        Proyecto Personal
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <select
                        value={project.status}
                        onChange={(e) => handleUpdateStatus(project, e.target.value as any)}
                        className="bg-[#0A0B0D] text-slate-400 text-[10px] font-bold px-2 py-1 rounded border border-slate-850 cursor-pointer focus:outline-none"
                      >
                        <option value="pending">⏳ Pendiente</option>
                        <option value="in_progress">⚙️ En Proceso</option>
                        <option value="completed">✅ Completado</option>
                      </select>

                      <button
                        onClick={() => onEditProject(project)}
                        className="p-1 bg-[#0A0B0D] border border-slate-850 hover:bg-slate-800 text-slate-450 hover:text-white rounded transition-colors cursor-pointer"
                        title="Configurar Proyecto"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Title and Description */}
                  <h4 className="text-base font-bold text-white font-display line-clamp-1" title={project.title}>
                    {project.title}
                  </h4>
                  {project.description && (
                    <p className="text-xs text-slate-450 mt-1 line-clamp-2" title={project.description}>
                      {project.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="my-4">
                    <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mb-1.5">
                      <span className="font-semibold text-indigo-400">Progreso: {percentage}%</span>
                      <span>
                        {completedSubs}/{totalSubs} subtareas completadas
                      </span>
                    </div>
                    <div className="w-full bg-[#0A0B0D] h-2 rounded-full overflow-hidden border border-slate-850">
                      <div
                        className="bg-indigo-500 h-full transition-all duration-300 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Checklist Subtasks */}
                  <div className="space-y-1.5 max-h-48 overflow-y-auto mb-4 border-t border-slate-850/60 pt-3">
                    {project.tasks.length === 0 ? (
                      <p className="text-xs text-slate-500 italic pl-1">Aún sin subtareas en el checklist básico.</p>
                    ) : (
                      project.tasks.map((st) => (
                        <button
                          type="button"
                          key={st.id}
                          onClick={() => handleToggleSubtask(project, st.id)}
                          className="w-full flex items-center gap-2 text-left p-1.5 rounded bg-[#0A0B0D]/50 border border-transparent hover:border-slate-850/80 hover:bg-[#0A0B0D] transition-all cursor-pointer"
                        >
                          {st.completed ? (
                            <div className="h-4 w-4 bg-emerald-600 rounded flex items-center justify-center shrink-0">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          ) : (
                            <div className="h-4 w-4 rounded border border-slate-700 bg-[#0A0B0D] shrink-0" />
                          )}
                          <span className={`text-xs ${st.completed ? 'line-through text-slate-500 font-medium' : 'text-slate-300 font-medium'}`}>
                            {st.title}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Adding subtask quick entry + Deadline metadata */}
                <div className="border-t border-slate-850 pt-3.5 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Añadir subtarea..."
                      value={newSubtaskTexts[project.id] || ''}
                      onChange={(e) =>
                        setNewSubtaskTexts({
                          ...newSubtaskTexts,
                          [project.id]: e.target.value,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubtaskInline(project);
                        }
                      }}
                      className="flex-1 bg-[#0A0B0D] border border-slate-850 focus:border-indigo-550 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubtaskInline(project)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-indigo-400 font-bold text-xs rounded-xl border border-slate-800 cursor-pointer transition-colors"
                    >
                      +
                    </button>
                  </div>

                  {project.deadline && (
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold font-mono">
                      <AlertCircle className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                      <span>FECHA LÍMITE: {new Date(project.deadline).toLocaleDateString([], { dateStyle: 'long' })}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
