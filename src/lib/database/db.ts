import Dexie, { type EntityTable } from "dexie";
import type { CountdownEvent } from "@/features/countdowns/types/event";

class CronosDatabase extends Dexie {
    events!: EntityTable<CountdownEvent, "id">;

    constructor() {
        super("CronosDatabase");

        this.version(1).stores({
            events: "id, title, eventDate",
        });
    }
}

export const db = new CronosDatabase();
