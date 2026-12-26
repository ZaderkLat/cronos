
import Dexie, { type EntityTable } from "dexie";

import type { CountdownEvent } from "@/features/countdowns/types/event";
import type {
    RecurrenceSeries,
    RecurrenceOccurrence,
    RecurrenceException,
} from "@/features/countdowns/types/recurrence";

class CronosDatabase extends Dexie {
    events!: EntityTable<CountdownEvent, "id">;

    recurrenceSeries!: EntityTable<RecurrenceSeries, "id">;

    recurrenceOccurrences!: EntityTable<
        RecurrenceOccurrence,
        "id"
    >;

    recurrenceExceptions!: EntityTable<
        RecurrenceException,
        "id"
    >;

    constructor() {
        super("CronosDatabase");

        // Versión 1: estructura inicial
        this.version(1).stores({
            events: "id, title, eventDate",
        });

        // Versión 2: incorporación de categorías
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

        // Versión 3: sistema de recurrencias

        this.version(3).stores({
            events: "id, title, eventDate, category",
            recurrenceSeries: "id, status, type, startDate",
            recurrenceOccurrences:
                "id, recurrenceId, eventDate, status, &[recurrenceId+eventDate+eventTime], [recurrenceId+status]",
            recurrenceExceptions:
                "id, recurrenceId, type, &[recurrenceId+originalDate+originalTime], [recurrenceId+type]",
        });

    }
}

export const db = new CronosDatabase();
