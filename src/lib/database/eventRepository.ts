
import { db } from "./db";
import type { IndividualEvent } from "@/features/countdowns/types/event";

export const eventRepository = {

    async getAllEvents(): Promise<IndividualEvent[]> {
        const events = await db.events
            .where("type")
            .equals("individual")
            .toArray();

        return events.filter(
            (event): event is IndividualEvent => event.type === "individual",
        );
    },

    async getEventById(id: string): Promise<IndividualEvent | undefined> {
        const event = await db.events.get(id);

        if (!event || event.type !== "individual") {
            return undefined;
        }

        return event;
    },

    createEvent(event: IndividualEvent): Promise<string> {
        return db.events.add(event);
    },

    async updateEvent(event: IndividualEvent): Promise<number> {
        return db.events.update(event.id, (existingEvent) => {
            if (existingEvent.type !== "individual") {
                return false;
            }

            existingEvent.title = event.title;
            existingEvent.description = event.description;
            existingEvent.eventDate = event.eventDate;
            existingEvent.eventTime = event.eventTime;
            existingEvent.category = event.category;
        });
    },


    async deleteEvent(id: string): Promise<void> {
        const event = await db.events.get(id);

        if (!event || event.type !== "individual") {
            return;
        }

        await db.events.delete(id);
    },

    getEventsByMonth(year: number, month: number): Promise<IndividualEvent[]> {
        const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
        const lastDay = new Date(year, month, 0).getDate();
        const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

        return db.events
            .where("eventDate")
            .between(startDate, endDate, true, true)
            .filter((event) => event.type === "individual")
            .toArray() as Promise<IndividualEvent[]>;
    },
};
