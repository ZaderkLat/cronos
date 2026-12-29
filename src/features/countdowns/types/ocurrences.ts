import type { Status } from "./recurrenceTypes";
export interface ocurrence {
    ocurrenceId: string
    eventId: string;
    eventDate: string; // YYYY-MM-DD
    eventTime: string; // HH:mm
    details: string;
    status: Status;
}