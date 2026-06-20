import React, { useState } from 'react';
import { Plus, Check, Edit2, RotateCcw, Flame, Sparkles } from 'lucide-react';
import { Habit } from '../types';

interface HabitsSectionProps {
  habits: Habit[];
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onUpdateHabit: (habit: Habit) => void;
}

export default function HabitsSection({
  habits,
  onAddHabit,
  onEditHabit,
  onUpdateHabit,
}: HabitsSectionProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  // Helper to construct a list of the last 7 dates for logging
  const getLast7Days = () => {
    const list = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString([], { weekday: 'narrow' });
      const dayNum = d.getDate();
      list.push({ dateStr: str, dayName, dayNum });
    }
    return list;
  };

  const last7Days = getLast7Days();

  // Helper to estimate dynamic streak based on consecutive completed days (backwards from today or yesterday)
  const calculateDynamicStreak = (completedDays: string[]) => {
    const sorted = [...completedDays].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    if (sorted.length === 0) return 0;

    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    // Find starting search date
    let searchDate = today;
    const todayFormatted = today.toISOString().split('T')[0];
    const yesterdayFormatted = yesterday.toISOString().split('T')[0];

    if (completedDays.includes(todayFormatted)) {
      searchDate = today;
    } else if (completedDays.includes(yesterdayFormatted)) {
      searchDate = yesterday;
    } else {
      return 0; // Broke streak
    }

    while (true) {
      const formatted = searchDate.toISOString().split('T')[0];
      if (completedDays.includes(formatted)) {
        currentStreak++;
        // Go 1 day back
        searchDate.setDate(searchDate.getDate() - 1);
      } else {
        break;
      }
    }

    return currentStreak;
  };

  const handleToggleHabitDay = (habit: Habit, dateStr: string) => {
    let updatedDates = [...habit.completedDates];

    if (updatedDates.includes(dateStr)) {
      updatedDates = updatedDates.filter((d) => d !== dateStr);
    } else {
      updatedDates.push(dateStr);
    }

    const dynamicStreak = calculateDynamicStreak(updatedDates);

    const updatedHabit: Habit = {
      ...habit,
      completedDates: updatedDates,
      streak: dynamicStreak,
      updatedAt: new Date().toISOString(),
    };

    onUpdateHabit(updatedHabit);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Seguimiento de Hábitos</h2>
          <p className="text-slate-400 text-sm mt-1">
            Forma rutinas saludables de estudio, lectura y bienestar registrando consistencia.
          </p>
        </div>
        <button
          onClick={onAddHabit}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-550 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Añadir Hábito
        </button>
      </div>

      {/* Grid of habits */}
      {habits.length === 0 ? (
        <div className="text-center py-16 bg-[#16191D] rounded-2xl border border-slate-800">
          <Flame className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Comienza a registrar tus hábitos</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Agrega hábitos como "Lectura Académica", "Gimnasio" o "Repaso de Inglés para Exámenes" y registra tu racha.
          </p>
          <button
            onClick={onAddHabit}
            className="mt-4 bg-indigo-600 hover:bg-indigo-555 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            Crear mi primer hábito
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {habits.map((habit) => {
            const isCompletedToday = habit.completedDates.includes(todayStr);

            return (
              <div
                key={habit.id}
                className="bg-[#16191D] border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden"
              >
                {/* Info block */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-base font-bold text-white font-display">{habit.name}</h4>
                    <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border border-indigo-500/25 bg-indigo-500/5 text-indigo-400">
                      {habit.frequency === 'daily' ? 'Diario' : 'Semanal'}
                    </span>
                  </div>
                  {habit.description && (
                    <p className="text-xs text-slate-450 pr-4">{habit.description}</p>
                  )}

                  {/* Streak block */}
                  <div className="flex items-center gap-1.5 pt-2">
                    <Flame className="h-4.5 w-4.5 text-orange-500 fill-orange-500" />
                    <span className="text-xs text-slate-300 font-bold">
                      Racha actual: <span className="text-orange-400 font-mono font-bold text-sm">{habit.streak} días</span>
                    </span>
                  </div>
                </div>

                {/* 7-Day Tracker Buttons Grid */}
                <div className="flex flex-col items-end gap-2 pr-1 shrink-0">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Últimos 7 Días de Registro</p>
                  <div className="flex gap-2">
                    {last7Days.map((day) => {
                      const isComplete = habit.completedDates.includes(day.dateStr);
                      const isToday = day.dateStr === todayStr;

                      return (
                        <button
                          key={day.dateStr}
                          onClick={() => handleToggleHabitDay(habit, day.dateStr)}
                          className={`h-11 w-11 rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer relative ${
                            isComplete
                              ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 shadow-md'
                              : isToday
                              ? 'bg-[#0A0B0D] border-indigo-550 text-indigo-400'
                              : 'bg-[#0A0B0D] border-slate-850 text-slate-500 hover:border-slate-805'
                          }`}
                          title={`${day.dateStr} - ${isComplete ? 'Completado' : 'No completado'}`}
                        >
                          <span className="text-[9px] font-bold uppercase block -mt-0.5">{day.dayName}</span>
                          <span className="text-xs font-mono font-bold">{day.dayNum}</span>
                          {/* Inner status dot */}
                          {isComplete && (
                            <div className="absolute bottom-1 w-1 h-1 rounded-full bg-emerald-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Edit Controls */}
                <div className="flex md:flex-col justify-end gap-2 mt-4 md:mt-0 border-t md:border-t-0 md:border-l border-slate-850 pt-3 md:pt-0 md:pl-4 w-full md:w-auto self-stretch shrink-0">
                  <button
                    onClick={() => onEditHabit(habit)}
                    className="flex-1 md:flex-none p-2 bg-[#0A0B0D] hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-850 hover:border-slate-800 text-xs font-bold transition-all transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Configurar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
