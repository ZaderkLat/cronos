
import { db } from "./db";
import type {
    RecurrenceException,
    RecurrenceExceptionType,
} from "@/features/countdowns/types/recurrence";

export const recurrenceExceptionRepository = {
    getAllExceptions(): Promise<RecurrenceException[]> {
        return db.recurrenceExceptions.toArray();
    },

    getExceptionsBySeries(
        recurrenceId: string
    ): Promise<RecurrenceException[]> {
        return db.recurrenceExceptions
            .where("recurrenceId")
            .equals(recurrenceId)
            .toArray();
    },

    getExceptionByOriginalSchedule(
        recurrenceId: string,
        originalDate: string,
        originalTime: string
    ): Promise<RecurrenceException | undefined> {
        return db.recurrenceExceptions
            .where("[recurrenceId+originalDate+originalTime]")
            .equals([recurrenceId, originalDate, originalTime])
            .first();
    },

    getExceptionsByType(
        recurrenceId: string,
        type: RecurrenceExceptionType
    ): Promise<RecurrenceException[]> {
        return db.recurrenceExceptions
            .where("[recurrenceId+type]")
            .equals([recurrenceId, type])
            .toArray();
    },

    createException(
        exception: RecurrenceException
    ): Promise<string> {
        return db.recurrenceExceptions.add(exception);
    },

    updateException(
        exception: RecurrenceException
    ): Promise<number> {
        const { id, ...changes } = exception;

        return db.recurrenceExceptions.update(id, changes);
    },

    deleteException(id: string): Promise<void> {
        return db.recurrenceExceptions.delete(id);
    },
};
