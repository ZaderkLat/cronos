
import Dexie, { type EntityTable } from "dexie";
import type { CountdownEvent } from "@/features/countdowns/types/event";

class CronosDatabase extends Dexie {
    events!: EntityTable<CountdownEvent, "id">;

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
                await transaction
                    .table("events")
                    .toCollection()
                    .modify((event) => {
                        if (!event.category) {
                            event.category = "other";
                        }
                    });
            });
    }
}

export const db = new CronosDatabase();
