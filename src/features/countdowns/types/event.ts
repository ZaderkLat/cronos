import type { EventCategory } from "./category";
import type { EventType } from "./recurrenceTypes";

interface BaseEvent {
    id: string;
    title: string;
    description?: string;
    category: EventCategory;
}

export interface IndividualEvent extends BaseEvent {
    type: "individual";
    eventDate: string;
    eventTime: string;
}

export interface RecurrenceEvent extends BaseEvent {
    type: "recurrence";
}