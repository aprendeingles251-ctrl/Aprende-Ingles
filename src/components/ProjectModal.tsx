import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Plus, Check, Square, Trash } from 'lucide-react';
import { Course, Project, ProjectStatus, ImportanceLevel, SubTask } from '../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  onDelete?: (projectId: string) => void;
  projectToEdit?: Project | null;
  courses: Course[];
  userId: string;
}

export default function ProjectModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  projectToEdit,
  courses,
  userId,
}: ProjectModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [courseId, setCourseId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('pending');
  const [importance, setImportance] = useState<ImportanceLevel>('medium');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    if (projectToEdit) {
      setTitle(projectToEdit.title);
      setDescription(projectToEdit.description || '');
      setCourseId(projectToEdit.courseId || '');
      setStatus(projectToEdit.status);
      setImportance(projectToEdit.importance);
      setSubtasks(projectToEdit.tasks || []);

      if (projectToEdit.deadline) {
        const d = new Date(projectToEdit.deadline);
        const pad = (num: number) => String(num).padStart(2, '0');
        setDeadline(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
      } else {
        setDeadline('');
      }
    } else {
      setTitle('');
      setDescription('');
      setCourseId('');
      setStatus('pending');
      setImportance('medium');
      setSubtasks([]);
      setDeadline('');
    }
  }, [projectToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub: SubTask = {
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      title: newSubtaskTitle.trim(),
      completed: false,
    };

    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const projectData: Project = {
      id: projectToEdit?.id || 'project_' + Math.random().toString(36).substr(2, 9),
      userId,
      title: title.trim(),
      description: description.trim() || undefined,
      courseId: courseId || undefined,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
      status,
      importance,
      tasks: subtasks,
      createdAt: projectToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(projectData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-sm">
      <div className="bg-[#16191D] w-full max-w-xl rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-lg font-bold text-white">
            {projectToEdit ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Título del Proyecto *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Tesis de Grado o Reporte de Química"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Descripción Corta
            </label>
            <textarea
              placeholder="Ej. Proyecto grupal de Bioquímica sobre la fotosíntesis y el ciclo de Calvin"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-white focus:outline-none transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Vincular Curso (Opcional)
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="">Ninguno / Personal</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code ? `[${c.code}] ` : ''}{c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Fecha Límite (Opcional)
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Estado Actual
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="pending">⏳ Por Hacer / Pendiente</option>
                <option value="in_progress">⚙️ En Curso / Desarrollo</option>
                <option value="completed">✅ Completado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Jerarquía de Importancia
              </label>
              <select
                value={importance}
                onChange={(e) => setImportance(e.target.value as ImportanceLevel)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="high">🔴 Alta Prioridad</option>
                <option value="medium">🟡 Media Prioridad</option>
                <option value="low">🟢 Baja Prioridad</option>
              </select>
            </div>
          </div>

          {/* Subtasks Checklist */}
          <div className="border-t border-slate-800 pt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Lista de Subtareas / Checklist ({subtasks.filter(s => s.completed).length}/{subtasks.length})
            </label>

            {/* List */}
            <div className="space-y-2 max-h-40 overflow-y-auto mb-3">
              {subtasks.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-1">Aún no hay subtareas en este proyecto.</p>
              ) : (
                subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-800/20 border border-slate-800/50"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center gap-2 text-left text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      {st.completed ? (
                        <div className="flex items-center justify-center h-4.5 w-4.5 rounded bg-emerald-600 text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      ) : (
                        <div className="h-4.5 w-4.5 rounded border border-slate-600 flex items-center justify-center bg-slate-900" />
                      )}
                      <span className={st.completed ? 'line-through text-slate-500 font-medium' : 'font-medium'}>
                        {st.title}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add subtask input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Añadir subtarea..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
                className="flex-1 bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 rounded-xl border border-slate-850 flex items-center justify-center cursor-pointer transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between gap-3 border-t border-slate-800">
            {projectToEdit && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Estás seguro de que deseas eliminar este proyecto?')) {
                    onDelete(projectToEdit.id);
                    onClose();
                  }
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-950/20 hover:bg-red-900/30 border border-red-950 text-red-400 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar
              </button>
            )}

            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-800/40 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs rounded-xl transition-colors shadow-lg cursor-pointer"
              >
                <Save className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
