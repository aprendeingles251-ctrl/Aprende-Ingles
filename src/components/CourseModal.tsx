import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { Course } from '../types';

interface CourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (course: Course) => void;
  onDelete?: (courseId: string) => void;
  courseToEdit?: Course | null;
  userId: string;
}

const PRESET_COLORS = [
  '#6366F1', // Indigo
  '#3B82F6', // Blue
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#EAB308', // Yellow
  '#F97316', // Orange
  '#EF4444', // Red
  '#EC4899', // Pink
  '#8B5CF6', // Purple
];

export default function CourseModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  courseToEdit,
  userId,
}: CourseModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [professor, setProfessor] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  useEffect(() => {
    if (courseToEdit) {
      setName(courseToEdit.name);
      setCode(courseToEdit.code || '');
      setProfessor(courseToEdit.professor || '');
      setColor(courseToEdit.color);
    } else {
      setName('');
      setCode('');
      setProfessor('');
      setColor(PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)]);
    }
  }, [courseToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const courseData: Course = {
      id: courseToEdit?.id || 'course_' + Math.random().toString(36).substr(2, 9),
      userId,
      name: name.trim(),
      code: code.trim() || undefined,
      professor: professor.trim() || undefined,
      color,
      createdAt: courseToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(courseData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-sm">
      <div className="bg-[#16191D] w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-lg font-bold text-white">
            {courseToEdit ? 'Editar Curso' : 'Añadir Nuevo Curso'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Nombre del Curso *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Cálculo Avanzado"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Código / Sigla
              </label>
              <input
                type="text"
                placeholder="Ej. MATH-402"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Profesor
              </label>
              <input
                type="text"
                placeholder="Ej. Dr. Martínez"
                value={professor}
                onChange={(e) => setProfessor(e.target.value)}
                className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Color Distintivo
            </label>
            <div className="grid grid-cols-9 gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full border-2 transition-all cursor-pointer ${
                    color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between gap-3">
            {courseToEdit && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Estás seguro de eliminar este curso? Se desvincularán sus tareas.')) {
                    onDelete(courseToEdit.id);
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
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors shadow-lg cursor-pointer"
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
