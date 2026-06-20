import { TaskExam } from './types';

// Helper to convert lead time to minutes
function getReminderMinutes(leadTime?: string): number {
  if (!leadTime || leadTime === 'none') return 0;
  switch (leadTime) {
    case '15m': return 15;
    case '30m': return 30;
    case '1h': return 60;
    case '2h': return 120;
    case '1d': return 1440;
    case '2d': return 2880;
    case '3d': return 4320;
    default: return 0;
  }
}

// Map importance to a clean indicator
function getImportanceLabel(importance: string): string {
  switch (importance) {
    case 'high': return '🔴 Alta Importancia';
    case 'medium': return '🟡 Mediana Importancia';
    case 'low': return '🟢 Baja Importancia';
    default: return 'Importancia No Definida';
  }
}

export const createCalendarEvent = async (
  taskExam: TaskExam,
  courseName: string,
  accessToken: string
): Promise<string | null> => {
  try {
    const startDateTime = new Date(taskExam.deadline);
    const endDateTime = new Date(startDateTime.getTime() + 30 * 60 * 1000); // 30 minutes duration

    const reminderMinutes = getReminderMinutes(taskExam.notificationLeadTime);

    const eventPayload: any = {
      summary: `${taskExam.type === 'exam' ? '📝 Examen' : '📚 Tarea'}: ${taskExam.title} - ${courseName}`,
      description: `Curso: ${courseName}\nPrioridad: ${getImportanceLabel(taskExam.importance)}\nEstado: ${taskExam.status === 'completed' ? 'Completado' : 'Pendiente'}\n\n${taskExam.description || 'Sin descripción.'}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'UTC',
      },
    };

    if (reminderMinutes > 0) {
      eventPayload.reminders = {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: reminderMinutes },
          { method: 'email', minutes: reminderMinutes }
        ]
      };
    } else {
      eventPayload.reminders = {
        useDefault: true
      };
    }

    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to create Calendar Event:', errorData);
      return null;
    }

    const data = await response.json();
    return data.id || null;
  } catch (error) {
    console.error('Error in createCalendarEvent:', error);
    return null;
  }
};

export const updateCalendarEvent = async (
  taskExam: TaskExam,
  courseName: string,
  accessToken: string
): Promise<boolean> => {
  if (!taskExam.calendarEventId) return false;
  try {
    const startDateTime = new Date(taskExam.deadline);
    const endDateTime = new Date(startDateTime.getTime() + 30 * 60 * 1000);

    const reminderMinutes = getReminderMinutes(taskExam.notificationLeadTime);

    const eventPayload: any = {
      summary: `${taskExam.type === 'exam' ? '📝 Examen' : '📚 Tarea'}: ${taskExam.title} - ${courseName}`,
      description: `Curso: ${courseName}\nPrioridad: ${getImportanceLabel(taskExam.importance)}\nEstado: ${taskExam.status === 'completed' ? 'Completado' : 'Pendiente'}\n\n${taskExam.description || 'Sin descripción.'}`,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'UTC',
      },
    };

    if (reminderMinutes > 0) {
      eventPayload.reminders = {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: reminderMinutes },
          { method: 'email', minutes: reminderMinutes }
        ]
      };
    } else {
      eventPayload.reminders = {
        useDefault: true
      };
    }

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${taskExam.calendarEventId}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to update Calendar Event:', errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateCalendarEvent:', error);
    return false;
  }
};

export const deleteCalendarEvent = async (
  calendarEventId: string,
  accessToken: string
): Promise<boolean> => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${calendarEventId}`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Failed to delete Calendar Event:', errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteCalendarEvent:', error);
    return false;
  }
};
