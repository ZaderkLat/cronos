
import { db } from "./db";
import type { CountdownEvent } from "@/features/countdowns/types/event";

export const eventRepository = {
    getAllEvents(): Promise<CountdownEvent[]> {
        return db.events.toArray();
    },

    getEventById(id: string): Promise<CountdownEvent | undefined> {
        return db.events.get(id);
    },

    createEvent(event: CountdownEvent): Promise<string> {
        return db.events.add(event);
    },

    updateEvent(event: CountdownEvent): Promise<number> {
        return db.events.update(event.id, {
            title: event.title,
            description: event.description,
            eventDate: event.eventDate,
            eventTime: event.eventTime,
            category: event.category,
        });
    },


    deleteEvent(id: string): Promise<void> {
        return db.events.delete(id);
    },

    getEventsByMonth(year: number, month: number): Promise<CountdownEvent[]> {
        const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
        const lastDay = new Date(year, month, 0).getDate();
        const endDate = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;

        return db.events
            .where("eventDate")
            .between(startDate, endDate, true, true)
            .toArray();
    },
};
