import type { RecurrenceType, RecurrenceIntervalUnit } from "./recurrenceTypes";

export interface RecurrenceSettings {
    RecurrenceId: string;
    eventId: string;
    recurrenceType: RecurrenceType;

    interval?: {
        value: number;
        unit: RecurrenceIntervalUnit;
    };

    endDate?: string;
    selectedDates?: string[];
}