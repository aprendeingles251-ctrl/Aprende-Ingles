import React from 'react';
import {
  Zap,
  Plus,
  Trash2,
  Flame,
  CheckCircle2,
  Calendar,
  Sparkles,
  Info
} from 'lucide-react';
import { Habit } from '../types';

interface HabitSectionProps {
  habits: Habit[];
  onSaveHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenAddModal: () => void;
}

// Utility to generate formatted dates for the past 7 days
function getPast7Days() {
  const days = [];
  const weekdayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const formattedStr = `${yyyy}-${mm}-${dd}`;
    
    days.push({
      dateStr: formattedStr,
      label: weekdayNames[d.getDay()],
      rawDate: d,
      dayOfMonth: d.getDate()
    });
  }
  return days;
}

// Complete current streak calculator backwards from today / yesterday
export function calculateStreak(completedDates: string[]): number {
  if (!completedDates || completedDates.length === 0) return 0;
  
  // Sort dates unique ascending to avoid double counts
  const uniqueDates = Array.from(new Set(completedDates)).sort();
  
  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = formatDate(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);

  // If neither today nor yesterday is completed, the streak is currently 0
  if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
    return 0;
  }

  // Determine starting point
  let currentStreak = 0;
  const runner = uniqueDates.includes(todayStr) ? new Date() : yesterday;

  while (true) {
    const checkStr = formatDate(runner);
    if (uniqueDates.includes(checkStr)) {
      currentStreak++;
      // Go back 1 day
      runner.setDate(runner.getDate() - 1);
    } else {
      break;
    }
  }

  return currentStreak;
}

export default function HabitSection({
  habits,
  onSaveHabit,
  onDeleteHabit,
  onOpenAddModal
}: HabitSectionProps) {
  const past7Days = getPast7Days();

  const handleToggleDate = (habit: Habit, dateStr: string) => {
    let updatedDates = [...habit.completedDates];
    
    if (updatedDates.includes(dateStr)) {
      // Remove
      updatedDates = updatedDates.filter((d) => d !== dateStr);
    } else {
      // Add
      updatedDates.push(dateStr);
    }

    // Recalculate streak
    const newStreak = calculateStreak(updatedDates);

    const updatedHabit: Habit = {
      ...habit,
      completedDates: updatedDates,
      streak: newStreak,
      updatedAt: new Date().toISOString()
    };

    onSaveHabit(updatedHabit);
  };

  return (
    <div className="space-y-6">
      
      {/* Selector Headers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#16191D] border border-slate-800/80 rounded-2xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <Zap className="text-indigo-400 w-5 h-5" />
            <span>Hábitos y Rutinas</span>
          </h2>
          <p className="text-xs text-slate-400">
            Define disciplinas diarias o semanales, registra tu consistencia y mantén tus rachas de actividad encendidas.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Configurar Hábito</span>
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="py-16 text-center text-slate-500 bg-[#16191D] rounded-2xl border border-slate-800/80">
          <div className="flex justify-center mb-3">
            <Zap className="w-12 h-12 text-slate-700 hover:animate-bounce duration-500" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Crea hábitos para mejorar tu rendimiento</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            Mejora tu consistencia de estudio registrando disciplinas recurrentes como lectura diaria, resolver quices, repasar apuntes o tomar descansos.
          </p>
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Añadir mi primera racha</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits.map((habit) => {
            const currentComputedStreak = calculateStreak(habit.completedDates);
            const isCompletedToday = habit.completedDates.includes(past7Days[past7Days.length - 1].dateStr);

            return (
              <div
                key={habit.id}
                className="bg-[#16191D] p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between space-y-4 hover:border-slate-700/80 transition-all duration-300 shadow-md group"
              >
                
                <div className="space-y-3.5">
                  
                  {/* Top: Header, delete */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                          habit.frequency === 'weekly'
                            ? 'border-indigo-500/30 text-indigo-400 bg-indigo-500/5'
                            : 'border-emerald-500/30 text-emerald-400 bg-[#0c2a1e]'
                        }`}>
                          {habit.frequency === 'weekly' ? 'Semanal' : 'Diario'}
                        </span>

                        {currentComputedStreak > 0 && (
                          <div className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500/10 border border-amber-500/30 text-amber-400 animate-pulse">
                            <Flame className="w-3.5 h-3.5 fill-amber-500" />
                            <span>{currentComputedStreak} DÍAS</span>
                          </div>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-white tracking-tight leading-tight pt-1">
                        {habit.name}
                      </h3>
                      {habit.description && (
                        <p className="text-xs text-slate-400">
                          {habit.description}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      title="Eliminar racha"
                      className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 7-Day interactive list */}
                  <div className="space-y-2 pt-2 border-t border-slate-800/30">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Registro Semanal</span>
                    
                    <div className="grid grid-cols-7 gap-1.5">
                      {past7Days.map((day) => {
                        const isChecked = habit.completedDates.includes(day.dateStr);
                        const isToday = day.rawDate.toDateString() === new Date().toDateString();

                        return (
                          <button
                            key={day.dateStr}
                            onClick={() => handleToggleDate(habit, day.dateStr)}
                            className={`flex flex-col items-center py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-inner font-bold'
                                : isToday
                                  ? 'bg-[#0f1115] border-indigo-500/40 text-indigo-400 font-bold hover:bg-[#16191D]'
                                  : 'bg-[#0A0B0D]/80 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-white'
                            }`}
                            title={`Marcar o desmarcar para el ${day.dayOfMonth} (${day.dateStr})`}
                          >
                            <span className="text-[9px] text-slate-500 uppercase">{day.label}</span>
                            <span className="text-xs">{day.dayOfMonth}</span>
                            <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isChecked ? 'bg-indigo-400 scale-110' : 'bg-transparent'}`}></div>
                          </button>
                        );
                      })}
                    </div>

                  </div>

                </div>

                {/* Info footer */}
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-3 border-t border-slate-800/30">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Total de check-ins:</span>
                  </span>
                  <span className="font-bold text-slate-300">{habit.completedDates.length} veces</span>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
