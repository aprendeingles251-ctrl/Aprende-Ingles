import React, { useState, useEffect } from 'react';
import { Bell, Flame, AlertCircle, X, ShieldAlert, CheckCircle, Smartphone } from 'lucide-react';
import { TaskExam, Course } from '../types';

interface NotificationToastProps {
  tasksExams: TaskExam[];
  courses: Course[];
}

interface AlertItem {
  id: string;
  title: string;
  type: 'task' | 'exam';
  courseName: string;
  timeRemainingStr: string;
  importance: 'high' | 'medium' | 'low';
}

export default function NotificationToast({ tasksExams, courses }: NotificationToastProps) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  useEffect(() => {
    // Look for pending tasks/exams that are due soon (next 48 hours)
    const now = new Date();
    const limit = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours hours limit

    const upcomingAlerts: AlertItem[] = [];

    tasksExams.forEach((item) => {
      if (item.status === 'completed') return;

      const deadlineDate = new Date(item.deadline);
      const diffMs = deadlineDate.getTime() - now.getTime();

      // Is it in the future and within the upcoming limit (or already overdue but pending)
      if (diffMs > -12 * 60 * 60 * 1000 && diffMs <= 48 * 60 * 60 * 1000) {
        const course = courses.find((c) => c.id === item.courseId);
        const courseName = course ? course.name : 'Asignatura';

        let timeRemainingStr = '';
        if (diffMs < 0) {
          timeRemainingStr = '¡ATRASADO! Debió entregarse hace poco';
        } else {
          const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
          const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          if (diffHrs === 0) {
            timeRemainingStr = `vence en ${diffMins} minutos`;
          } else {
            timeRemainingStr = `vence en ${diffHrs} h ${diffMins} min`;
          }
        }

        upcomingAlerts.push({
          id: item.id,
          title: item.title,
          type: item.type,
          courseName,
          timeRemainingStr,
          importance: item.importance,
        });
      }
    });

    setAlerts(upcomingAlerts);
  }, [tasksExams, courses]);

  const handleDismiss = (id: string) => {
    setDismissedAlertIds((prev) => [...prev, id]);
  };

  const activeAlerts = alerts.filter((a) => !dismissedAlertIds.includes(a.id));

  if (activeAlerts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 space-y-3 max-w-sm w-full z-40 animate-bounce-short font-sans">
      {activeAlerts.slice(0, 3).map((alert) => (
        <div
          key={alert.id}
          className={`relative p-4 rounded-2xl border shadow-xl flex items-start gap-3.5 transition-all duration-300 transform translate-y-0 text-white ${
            alert.importance === 'high'
              ? 'bg-rose-950/95 border-rose-800/80'
              : 'bg-slate-900/95 border-slate-800'
          }`}
        >
          {/* Notification highlight strip */}
          <div className={`absolute top-0 bottom-0 left-0 w-1.5 rounded-l-2xl ${
            alert.importance === 'high' ? 'bg-rose-500' : 'bg-indigo-500'
          }`}></div>

          <div className="flex-shrink-0 mt-0.5">
            {alert.importance === 'high' ? (
              <div className="p-1.5 bg-rose-500/20 text-rose-400 rounded-lg border border-rose-500/30">
                <ShieldAlert className="w-4 h-4 animate-pulse" />
              </div>
            ) : (
              <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-lg border border-indigo-500/30">
                <Bell className="w-4 h-4" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 pr-4 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[9px] font-bold tracking-wider text-slate-400 uppercase">
              <span>{alert.type === 'exam' ? '📝 Próximo Examen' : '📚 Tarea por Entregar'}</span>
              <span>•</span>
              <span className="text-slate-300">{alert.courseName}</span>
            </div>
            
            <h4 className="text-xs font-extrabold truncate text-white leading-tight">
              {alert.title}
            </h4>
            
            <p className={`text-[10px] font-bold ${
              alert.importance === 'high' ? 'text-rose-400' : 'text-indigo-400'
            }`}>
              {alert.timeRemainingStr}
            </p>
          </div>

          <button
            onClick={() => handleDismiss(alert.id)}
            className="flex-shrink-0 text-slate-500 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
