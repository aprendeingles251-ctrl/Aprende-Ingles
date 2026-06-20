import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, CalendarCheck } from 'lucide-react';
import { Course, TaskExam, TaskExamType, ImportanceLevel } from '../types';

interface TaskExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskExam: TaskExam) => void;
  onDelete?: (taskExamId: string) => void;
  taskExamToEdit?: TaskExam | null;
  courses: Course[];
  userId: string;
  isCalendarConnected: boolean;
}

export default function TaskExamModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  taskExamToEdit,
  courses,
  userId,
  isCalendarConnected,
}: TaskExamModalProps) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState<TaskExamType>('task');
  const [description, setDescription] = useState('');
  const [importance, setImportance] = useState<ImportanceLevel>('medium');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('12:00');
  const [notificationLeadTime, setNotificationLeadTime] = useState<TaskExam['notificationLeadTime']>('1d');

  useEffect(() => {
    if (taskExamToEdit) {
      setTitle(taskExamToEdit.title);
      setCourseId(taskExamToEdit.courseId);
      setType(taskExamToEdit.type);
      setDescription(taskExamToEdit.description || '');
      setImportance(taskExamToEdit.importance);
      setNotificationLeadTime(taskExamToEdit.notificationLeadTime || 'none');

      // Convert ISO deadline to local date and time strings
      if (taskExamToEdit.deadline) {
        const d = new Date(taskExamToEdit.deadline);
        // Correct time zones for ISO string
        const pad = (num: number) => String(num).padStart(2, '0');
        const yyyy = d.getFullYear();
        const mm = pad(d.getMonth() + 1);
        const dd = pad(d.getDate());
        setDeadlineDate(`${yyyy}-${mm}-${dd}`);
        setDeadlineTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
      }
    } else {
      setTitle('');
      setCourseId(courses[0]?.id || '');
      setType('task');
      setDescription('');
      setImportance('medium');
      setNotificationLeadTime('1d');

      // Default tomorrow's date at 12:00
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const pad = (num: number) => String(num).padStart(2, '0');
      setDeadlineDate(`${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`);
      setDeadlineTime('12:00');
    }
  }, [taskExamToEdit, isOpen, courses]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;

    // Build deadline ISO string from date and time
    const [year, month, day] = deadlineDate.split('-').map(Number);
    const [hours, minutes] = deadlineTime.split(':').map(Number);
    const deadlineObj = new Date(year, month - 1, day, hours, minutes);

    const taskExamData: TaskExam = {
      id: taskExamToEdit?.id || 'eval_' + Math.random().toString(36).substr(2, 9),
      userId,
      courseId,
      title: title.trim(),
      type,
      description: description.trim() || undefined,
      deadline: deadlineObj.toISOString(),
      importance,
      status: taskExamToEdit?.status || 'pending',
      calendarEventId: taskExamToEdit?.calendarEventId || undefined,
      notificationLeadTime,
      isSynced: taskExamToEdit?.isSynced || false,
      createdAt: taskExamToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(taskExamData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-sm">
      <div className="bg-[#16191D] w-full max-w-lg rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <span>{taskExamToEdit ? 'Editar' : 'Programar'} {type === 'task' ? 'Tarea' : 'Examen'}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {courses.length === 0 ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-xl">
              ¡Primero debes crear al menos un curso para poder programar una tarea o examen!
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Tipo
              </label>
              <div className="flex bg-[#0A0B0D] p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setType('task')}
                  className={`flex-1 text-center py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    type === 'task' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Tarea
                </button>
                <button
                  type="button"
                  onClick={() => setType('exam')}
                  className={`flex-1 text-center py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    type === 'exam' ? 'bg-red-600/90 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Examen
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Materia / Curso
              </label>
              <select
                required
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="" disabled>Selecciona un curso</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code ? `[${c.code}] ` : ''}{c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Título de la evaluación / tarea *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Proyecto de Algoritmos, Examen Parcial II"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Descripción detallada
            </label>
            <textarea
              placeholder="Ej. Temas a evaluar, instrucciones de entrega..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-white focus:outline-none transition-colors resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Fecha Límite
              </label>
              <input
                type="date"
                required
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Hora de Entrega / Inicio
              </label>
              <input
                type="time"
                required
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Importancia / Jerarquía
              </label>
              <select
                value={importance}
                onChange={(e) => setImportance(e.target.value as ImportanceLevel)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="high">🔴 Alta Importancia (Parcial / Final / Pesado)</option>
                <option value="medium">🟡 Mediana Importancia (Quiz / Tarea Regular)</option>
                <option value="low">🟢 Baja Importancia (Lectura / Ejercicio)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Recordatorio / Alerta Personalizada
              </label>
              <select
                value={notificationLeadTime}
                onChange={(e) => setNotificationLeadTime(e.target.value as any)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="none">Sin recordatorio</option>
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

          {isCalendarConnected ? (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl">
              <CalendarCheck className="h-4 w-4 shrink-0" />
              <span>Google Calendar Conectado. Al guardar, se sincronizará automáticamente.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-slate-800/50 border border-slate-700/40 text-slate-400 text-xs rounded-xl">
              <CalendarCheck className="h-4 w-4 shrink-0" />
              <span>Conecta Google Calendar en la barra lateral para sincronizar este evento automáticamente.</span>
            </div>
          )}

          <div className="pt-4 flex items-center justify-between gap-3">
            {taskExamToEdit && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`¿Estás seguro de eliminar este(a) ${type === 'task' ? 'tarea' : 'examen'}?`)) {
                    onDelete(taskExamToEdit.id);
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
                disabled={courses.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs rounded-xl transition-colors shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
