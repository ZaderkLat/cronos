import type { RecurrenceType, RecurrenceIntervalUnit } from "./recurrenceTypes";

export interface RecurrencesSettings {
    recurrenceId: string;
    eventId: string;
    recurrenceType: RecurrenceType;

    interval?: {
        value: number;
        unit: RecurrenceIntervalUnit;
    };
    startDate?: string;
    endDate?: string;
    selectedDates?: string[];
}