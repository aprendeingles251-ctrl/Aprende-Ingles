import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, RotateCcw } from 'lucide-react';
import { Habit, HabitFrequency } from '../types';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
  habitToEdit?: Habit | null;
  userId: string;
}

export default function HabitModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  habitToEdit,
  userId,
}: HabitModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name);
      setDescription(habitToEdit.description || '');
      setFrequency(habitToEdit.frequency);
      setStreak(habitToEdit.streak);
    } else {
      setName('');
      setDescription('');
      setFrequency('daily');
      setStreak(0);
    }
  }, [habitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const habitData: Habit = {
      id: habitToEdit?.id || 'habit_' + Math.random().toString(36).substr(2, 9),
      userId,
      name: name.trim(),
      description: description.trim() || undefined,
      frequency,
      completedDates: habitToEdit?.completedDates || [],
      streak: streak,
      createdAt: habitToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(habitData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-sm">
      <div className="bg-[#16191D] w-full max-w-md rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-lg font-bold text-white">
            {habitToEdit ? 'Editar Hábito' : 'Crear Nuevo Hábito'}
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
              Nombre del Hábito o Rutina *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Leer Biología de Células, Estudiar Inglés"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Descripción / Motivación
            </label>
            <textarea
              placeholder="Ej. Repasar 15 minutos diarios antes del almuerzo"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-[#0A0B0D] border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-white focus:outline-none transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Frecuencia de Repetición
            </label>
            <div className="flex bg-[#0A0B0D] p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setFrequency('daily')}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  frequency === 'daily' ? 'bg-[#1e293b] text-white border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Diario (Todos los días)
              </button>
              <button
                type="button"
                onClick={() => setFrequency('weekly')}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  frequency === 'weekly' ? 'bg-[#1e293b] text-white border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Semanal (Cada 7 días)
              </button>
            </div>
          </div>

          {habitToEdit && (
            <div className="p-3.5 bg-indigo-950/20 rounded-xl border border-indigo-950 flex justify-between items-center">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Streak de Logros</p>
                <p className="text-sm font-bold text-slate-200">Racha actual: <span className="text-indigo-400 font-mono font-bold text-base">{streak}🔥</span></p>
              </div>
              <button
                type="button"
                onClick={() => setStreak(0)}
                className="flex items-center gap-1.5 bg-slate-800/40 hover:bg-slate-850 p-2 border border-slate-800 text-xs text-slate-300 font-medium rounded-lg cursor-pointer transition-colors"
                title="Reiniciar racha"
              >
                <RotateCcw className="h-3 w-3 text-indigo-400" />
                Reiniciar
              </button>
            </div>
          )}

          <div className="pt-4 flex items-center justify-between gap-3">
            {habitToEdit && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Estás seguro de que deseas eliminar este hábito? Se perderán las fechas completadas.')) {
                    onDelete(habitToEdit.id);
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
