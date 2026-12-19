
export function getDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function getCalendarDays(year: number, month: number): Date[] {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // La semana comienza el lunes.
    const startOffset = (firstDay.getDay() + 6) % 7;

    const days: Date[] = [];

    for (let i = 0; i < 42; i++) {
        days.push(
            new Date(year, month, 1 - startOffset + i)
        );
    }

    return days;
}

export function formatMonth(date: Date): string {
    return new Intl.DateTimeFormat("es-CR", {
        month: "long",
        year: "numeric",
    }).format(date);
}

export function formatSelectedDate(date: Date): string {
    return new Intl.DateTimeFormat("es-CR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
}

export function formatEventTime(time: string): string {
    const [hours, minutes] = time.slice(0, 5).split(":").map(Number);

    const date = new Date(Date.UTC(2000, 0, 1, hours, minutes));

    return new Intl.DateTimeFormat("es-CR", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
    }).format(date);
}
