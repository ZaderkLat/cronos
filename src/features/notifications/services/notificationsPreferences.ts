
const STORAGE_KEY = "cronos_notification_reminder";

export const REMINDER_OPTIONS = [
    { value: 1, label: "1 minuto antes" },
    { value: 5, label: "5 minutos antes" },
    { value: 10, label: "10 minutos antes" },
    { value: 15, label: "15 minutos antes" },
    { value: 30, label: "30 minutos antes" },
    { value: 60, label: "1 hora antes" },
    { value: 180, label: "3 horas antes" },
    { value: 720, label: "12 horas antes" },
    { value: 1440, label: "1 día antes" },
] as const;

export const DEFAULT_REMINDER_MINUTES = 10;

export const notificationPreferences = {
    getReminderMinutes(): number {
        if (typeof window === "undefined") {
            return DEFAULT_REMINDER_MINUTES;
        }

        const storedValue = localStorage.getItem(STORAGE_KEY);
        const minutes = Number(storedValue);

        const isValid = REMINDER_OPTIONS.some(
            (option) => option.value === minutes
        );

        return isValid ? minutes : DEFAULT_REMINDER_MINUTES;
    },

    setReminderMinutes(minutes: number): void {
        const isValid = REMINDER_OPTIONS.some(
            (option) => option.value === minutes
        );

        if (!isValid) {
            throw new Error("El tiempo de anticipación no es válido.");
        }

        localStorage.setItem(STORAGE_KEY, String(minutes));
    },
};
