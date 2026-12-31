import type { Status } from "./recurrenceTypes";

export interface Occurrences {
    occurrenceId: string;
    eventId: string;

    originalDate: string;
    originalTime: string;

    eventDate: string;
    eventTime: string;

    details?: string;
    status: Status;
}