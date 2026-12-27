
import { db } from "./db";
import type {
    RecurrenceOccurrence,
    RecurrenceOccurrenceStatus,
} from "@/features/countdowns/types/recurrence";

export const occurrenceRepository = {
    getAllOccurrences(): Promise<RecurrenceOccurrence[]> {
        return db.recurrenceOccurrences.toArray();
    },

    async getOccurrencesBySeries(
        recurrenceId: string
    ): Promise<RecurrenceOccurrence[]> {
        const occurrences = await db.recurrenceOccurrences
            .where("recurrenceId")
            .equals(recurrenceId)
            .toArray();

        return occurrences.sort((a, b) => {
            const dateComparison = a.eventDate.localeCompare(b.eventDate);

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return a.eventTime.localeCompare(b.eventTime);
        });
    },

    getOccurrenceById(
        id: string
    ): Promise<RecurrenceOccurrence | undefined> {
        return db.recurrenceOccurrences.get(id);
    },

    getOccurrenceBySchedule(
        recurrenceId: string,
        eventDate: string,
        eventTime: string
    ): Promise<RecurrenceOccurrence | undefined> {
        return db.recurrenceOccurrences
            .where("[recurrenceId+eventDate+eventTime]")
            .equals([recurrenceId, eventDate, eventTime])
            .first();
    },

    getOccurrencesByStatus(
        recurrenceId: string,
        status: RecurrenceOccurrenceStatus
    ): Promise<RecurrenceOccurrence[]> {
        return db.recurrenceOccurrences
            .where("[recurrenceId+status]")
            .equals([recurrenceId, status])
            .toArray();
    },

    createOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<string> {
        return db.recurrenceOccurrences.add(occurrence);
    },

    async createOccurrences(
        occurrences: RecurrenceOccurrence[]
    ): Promise<void> {
        await db.recurrenceOccurrences.bulkAdd(occurrences);
    },

    updateOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<number> {
        const { id, ...changes } = occurrence;
        return db.recurrenceOccurrences.update(id, changes);
    },

    updateOccurrenceStatus(
        id: string,
        status: RecurrenceOccurrenceStatus
    ): Promise<number> {
        return db.recurrenceOccurrences.update(id, { status });
    },

    hardDeleteOccurrence(id: string): Promise<void> {
        return db.recurrenceOccurrences.delete(id);
    },
    hardDeleteOccurrences(ids: string[]): Promise<void> {
        return db.recurrenceOccurrences.bulkDelete(ids);
    },
};
