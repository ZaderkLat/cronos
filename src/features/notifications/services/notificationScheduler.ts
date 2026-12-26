
export interface NotificationScheduleTarget {
    eventDate: string;
    eventTime: string;
}

/**
 * Convierte la fecha y hora de un evento u ocurrencia
 * en una fecha válida del dispositivo.
 */
export function getEventDate(
    event: NotificationScheduleTarget
): Date | null {
    const [year, month, day] = event.eventDate.split("-").map(Number);
    const [hours, minutes] = event.eventTime.split(":").map(Number);

    if (
        !year || !month || !day ||
        hours === undefined || minutes === undefined
    ) {
        return null;
    }

    const eventDate = new Date(
        year,
        month - 1,
        day,
        hours,
        minutes,
        0,
        0
    );

    if (
        eventDate.getFullYear() !== year ||
        eventDate.getMonth() !== month - 1 ||
        eventDate.getDate() !== day ||
        eventDate.getHours() !== hours ||
        eventDate.getMinutes() !== minutes
    ) {
        return null;
    }

    return eventDate;
}

/**
 * Calcula cuándo debe mostrarse la notificación de anticipación.
 *
 * Si falta más tiempo que la anticipación, avisa con esa anticipación.
 * Si falta menos tiempo, avisa a mitad del tiempo restante.
 * Si el evento ya ocurrió, no programa ninguna notificación.
 */
export function calculateNotificationDate(
    event: NotificationScheduleTarget,
    reminderMinutes: number,
    now: Date = new Date()
): Date | null {
    const eventDate = getEventDate(event);

    if (!eventDate) return null;

    const remainingMs = eventDate.getTime() - now.getTime();

    if (remainingMs <= 0) return null;

    const reminderMs = reminderMinutes * 60 * 1000;

    const notificationDelay =
        remainingMs < reminderMs
            ? remainingMs / 2
            : remainingMs - reminderMs;

    return new Date(now.getTime() + notificationDelay);
}
