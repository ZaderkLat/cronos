import Dexie, { type EntityTable } from "dexie";
import type {
    IndividualEvent,
    RecurrenceEvent,
} from "@/features/countdowns/types/event";

type StoredEvent = IndividualEvent | RecurrenceEvent;

class CronosDatabase extends Dexie {
    events!: EntityTable<StoredEvent, "id">;

    constructor() {
        super("CronosDatabase");

        this.version(1).stores({
            events: "id, title, eventDate",
        });

        this.version(2)
            .stores({
                events: "id, title, eventDate, category",
            })
            .upgrade(async (transaction) => {
                await transaction.table("events").toCollection().modify((event) => {
                    if (!event.category) {
                        event.category = "other";
                    }
                });
            });

        this.version(3)
            .stores({
                events: "id, title, eventDate, category, type",
            })
            .upgrade(async (transaction) => {
                await transaction.table("events").toCollection().modify((event) => {
                    if (!event.type) {
                        event.type = "individual";
                    }
                });
            });

        this.version(4)
            .stores({
                events: "id, title, eventDate, category, type",
            })
            .upgrade(async (transaction) => {
                await transaction.table("events").toCollection().modify((event) => {
                    if (!event.type) {
                        event.type = "individual";
                    }
                });
            });
    }
}

export const db = new CronosDatabase();