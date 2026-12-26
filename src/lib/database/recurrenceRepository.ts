
import { db } from "./db";
import type { RecurrenceSeries } from "@/features/countdowns/types/recurrence";

export const recurrenceRepository = {
    getAllSeries(): Promise<RecurrenceSeries[]> {
        return db.recurrenceSeries.toArray();
    },

    getActiveSeries(): Promise<RecurrenceSeries[]> {
        return db.recurrenceSeries
            .where("status")
            .equals("active")
            .toArray();
    },

    getSeriesById(
        id: string
    ): Promise<RecurrenceSeries | undefined> {
        return db.recurrenceSeries.get(id);
    },

    createSeries(series: RecurrenceSeries): Promise<string> {
        return db.recurrenceSeries.add(series);
    },

    updateSeries(series: RecurrenceSeries): Promise<number> {
        const { id, ...changes } = series;

        return db.recurrenceSeries.update(id, changes);
    },

    async deleteSeries(id: string): Promise<void> {
        await db.transaction(
            "rw",
            db.recurrenceSeries,
            db.recurrenceOccurrences,
            db.recurrenceExceptions,
            async () => {
                await db.recurrenceOccurrences
                    .where("recurrenceId")
                    .equals(id)
                    .delete();

                await db.recurrenceExceptions
                    .where("recurrenceId")
                    .equals(id)
                    .delete();

                await db.recurrenceSeries.delete(id);
            }
        );
    },
};
