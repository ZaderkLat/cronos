
import type { EventCategory } from "./category";

export interface CountdownEvent {
    id: string;
    title: string;
    description?: string;
    eventDate: string; // YYYY-MM-DD
    eventTime: string; // HH:mm
    category: EventCategory;
}
