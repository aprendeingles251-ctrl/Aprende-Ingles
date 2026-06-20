import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Calendar,
  AlertTriangle,
  FileCheck,
  CircleDot,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Project, Course, ImportanceLevel, ProjectStatus, SubTask } from '../types';

interface ProjectSectionProps {
  projects: Project[];
  courses: Course[];
  onSaveProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenAddModal: () => void;
}

export default function ProjectSection({
  projects,
  courses,
  onSaveProject,
  onDeleteProject,
  onOpenAddModal
}: ProjectSectionProps) {
  const [newSubTaskTitles, setNewSubTaskTitles] = useState<Record<string, string>>({});

  const getCourseDetails = (courseId?: string) => {
    if (!courseId) return null;
    const course = courses.find(c => c.id === courseId);
    return course ? { name: course.name, color: course.color } : null;
  };

  const handleToggleSubTask = (project: Project, subTaskId: string) => {
    const updatedTasks = project.tasks.map((task) => {
      if (task.id === subTaskId) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    const isAllCompleted = updatedTasks.length > 0 && updatedTasks.every(t => t.completed);
    const updatedStatus: ProjectStatus = isAllCompleted ? 'completed' : 'in_progress';

    const updatedProject: Project = {
      ...project,
      tasks: updatedTasks,
      status: updatedStatus,
      updatedAt: new Date().toISOString()
    };

    onSaveProject(updatedProject);
  };

  const handleAddSubTask = (project: Project, e: React.FormEvent) => {
    e.preventDefault();
    const title = newSubTaskTitles[project.id]?.trim();
    if (!title) return;

    const newSub: SubTask = {
      id: 'sub-' + Math.random().toString(36).substr(2, 9),
      title,
      completed: false
    };

    const updatedProject: Project = {
      ...project,
      tasks: [...project.tasks, newSub],
      status: project.status === 'completed' ? 'in_progress' : project.status,
      updatedAt: new Date().toISOString()
    };

    onSaveProject(updatedProject);
    setNewSubTaskTitles({
      ...newSubTaskTitles,
      [project.id]: ''
    });
  };

  const handleDeleteSubTask = (project: Project, subTaskId: string) => {
    const updatedProject: Project = {
      ...project,
      tasks: project.tasks.filter(t => t.id !== subTaskId),
      updatedAt: new Date().toISOString()
    };
    onSaveProject(updatedProject);
  };

  const handleChangeStatus = (project: Project, newStatus: ProjectStatus) => {
    const updatedProject: Project = {
      ...project,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    onSaveProject(updatedProject);
  };

  const formatDeadline = (dateStr?: string) => {
    if (!dateStr) return 'Sin fecha límite';
    try {
      return new Date(dateStr).toLocaleDateString('es-ES', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Render priority label
  const getPriorityLabel = (importance: ImportanceLevel) => {
    switch (importance) {
      case 'high': return 'Alta';
      case 'medium': return 'Media';
      case 'low': return 'Baja';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Selector Headers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#16191D] border border-slate-800/80 rounded-2xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <FolderKanban className="text-indigo-400 w-5 h-5" />
            <span>Proyectos y Checklists</span>
          </h2>
          <p className="text-xs text-slate-400">
            Organiza tus objetivos a gran escala integrando subtareas interactivas y su porcentaje de avance.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proyecto</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="py-16 text-center text-slate-500 bg-[#16191D] rounded-2xl border border-slate-800/80">
          <div className="flex justify-center mb-3">
            <FolderKanban className="w-12 h-12 text-slate-700" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">¿Tienes algún proyecto integrador?</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            Crea proyectos complejos, desglósalos en subtareas más pequeñas y visualiza tus objetivos académicos completados.
          </p>
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear mi primer proyecto académico</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => {
            const courseDetails = getCourseDetails(project.courseId);
            const totalSubTasks = project.tasks.length;
            const completedSubTasks = project.tasks.filter((t) => t.completed).length;
            const progressPct = totalSubTasks > 0 ? Math.round((completedSubTasks / totalSubTasks) * 100) : 0;

            return (
              <div
                key={project.id}
                className="bg-[#16191D] p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between space-y-4 hover:border-slate-700/80 transition-all duration-300 shadow-md group"
              >
                <div className="space-y-3">
                  
                  {/* Top: Badges and Title */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      
                      {/* Course indicator if connected */}
                      {courseDetails && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                          style={{
                            borderColor: `${courseDetails.color}30`,
                            backgroundColor: `${courseDetails.color}10`,
                            color: courseDetails.color,
                          }}
                        >
                          {courseDetails.name}
                        </span>
                      )}

                      {/* Status select trigger */}
                      <select
                        value={project.status}
                        onChange={(e) => handleChangeStatus(project, e.target.value as ProjectStatus)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border bg-[#0a0b0d] cursor-pointer focus:outline-none ${
                          project.status === 'completed'
                            ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5'
                            : project.status === 'in_progress'
                              ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5'
                              : 'text-amber-400 border-amber-500/20 bg-amber-500/5'
                        }`}
                      >
                        <option value="pending">⏳ Pendiente</option>
                        <option value="in_progress">⚙️ En Proceso</option>
                        <option value="completed">✓ Finalizado</option>
                      </select>

                      {/* Priority */}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        project.importance === 'high'
                          ? 'border-rose-500/30 text-rose-400 bg-rose-500/5'
                          : project.importance === 'medium'
                            ? 'border-amber-500/30 text-amber-400 bg-amber-500/5'
                            : 'border-slate-700 text-slate-400 bg-slate-800/20'
                      }`}>
                        Prioridad: {getPriorityLabel(project.importance)}
                      </span>

                    </div>

                    <button
                      onClick={() => onDeleteProject(project.id)}
                      title="Eliminar proyecto"
                      className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight leading-tight group-hover:text-indigo-300 transition-colors">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="text-xs text-slate-400 mt-1">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {/* Progress panel */}
                  <div className="space-y-1 bg-[#0A0B0D]/50 border border-slate-800/50 rounded-xl p-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span className="flex items-center gap-1">
                        <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Progreso General</span>
                      </span>
                      <span>{completedSubTasks}/{totalSubTasks} sub-objetivos ({progressPct}%)</span>
                    </div>
                    <div className="h-2 bg-[#0A0B0D] rounded-full overflow-hidden border border-slate-800/80">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Checklist Subtasks */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Checklist Subtareas</span>
                    
                    {totalSubTasks === 0 ? (
                      <p className="text-xs text-slate-500 py-1 italic">
                        No hay tareas en el checklist. ¡Añade una debajo para comenzar!
                      </p>
                    ) : (
                      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                        {project.tasks.map((task) => (
                          <div
                            key={task.id}
                            className={`flex items-center justify-between p-2 rounded-lg bg-[#0A0B0D]/30 border border-slate-800/40 hover:border-slate-800 transition-colors ${
                              task.completed ? 'opacity-60' : ''
                            }`}
                          >
                            <button
                              onClick={() => handleToggleSubTask(project, task.id)}
                              className="flex items-center gap-2 text-left text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                            >
                              {task.completed ? (
                                <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-500 flex-shrink-0" />
                              )}
                              <span className={task.completed ? 'line-through text-slate-500' : ''}>
                                {task.title}
                              </span>
                            </button>

                            <button
                              onClick={() => handleDeleteSubTask(project, task.id)}
                              title="Eliminar del checklist"
                              className="text-slate-600 hover:text-rose-400 p-0.5 rounded transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 rotate-45" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add checklist input */}
                    <form onSubmit={(e) => handleAddSubTask(project, e)} className="flex items-center gap-2 mt-2">
                      <input
                        type="text"
                        placeholder="Agregar tarea al checklist..."
                        value={newSubTaskTitles[project.id] || ''}
                        onChange={(e) => setNewSubTaskTitles({
                          ...newSubTaskTitles,
                          [project.id]: e.target.value
                        })}
                        className="bg-[#0A0B0D] hover:bg-[#0F1115] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 flex-1 transition-colors"
                      />
                      <button
                        type="submit"
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer text-xs font-bold"
                        title="Agregar"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>

                  </div>

                </div>

                {/* Bottom dates */}
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-4 border-t border-slate-800/40 pt-3">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span className="font-bold">Fecha Límite:</span>
                  <span className="text-slate-300">{formatDeadline(project.deadline)}</span>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
