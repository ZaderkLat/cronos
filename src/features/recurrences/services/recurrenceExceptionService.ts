
import { db } from "@/lib/database/db";

import type {
    RecurrenceOccurrence,
    RecurrenceException,
} from "@/features/countdowns/types/recurrence";

export interface EffectiveOccurrenceSchedule {
    eventDate: string;
    eventTime: string;
    isModified: boolean;
    isCancelled: boolean;
}

export const recurrenceExceptionService = {

    async cancelOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<void> {
        await db.transaction(
            "rw",
            db.recurrenceOccurrences,
            db.recurrenceExceptions,
            async () => {
                const existing = await db.recurrenceExceptions
                    .where("[recurrenceId+originalDate+originalTime]")
                    .equals([
                        occurrence.recurrenceId,
                        occurrence.eventDate,
                        occurrence.eventTime,
                    ])
                    .first();

                if (existing) {
                    if (existing.type === "cancelled") return;

                    await db.recurrenceExceptions.update(existing.id, {
                        type: "cancelled",
                        newDate: undefined,
                        newTime: undefined,
                    });
                } else {
                    const exception: RecurrenceException = {
                        id: crypto.randomUUID(),
                        recurrenceId: occurrence.recurrenceId,
                        originalDate: occurrence.eventDate,
                        originalTime: occurrence.eventTime,
                        type: "cancelled",
                        createdAt: Date.now(),
                    };

                    await db.recurrenceExceptions.add(exception);
                }

                await db.recurrenceOccurrences.update(
                    occurrence.id,
                    { status: "cancelled" }
                );
            }
        );
    },

    async modifyOccurrence(
        occurrence: RecurrenceOccurrence,
        newDate: string,
        newTime: string
    ): Promise<void> {
        await db.transaction(
            "rw",
            db.recurrenceOccurrences,
            db.recurrenceExceptions,
            async () => {
                const existing = await db.recurrenceExceptions
                    .where("[recurrenceId+originalDate+originalTime]")
                    .equals([
                        occurrence.recurrenceId,
                        occurrence.eventDate,
                        occurrence.eventTime,
                    ])
                    .first();

                if (existing?.type === "cancelled") {
                    throw new Error(
                        "No se puede modificar una ocurrencia cancelada."
                    );
                }

                if (existing) {
                    await db.recurrenceExceptions.update(existing.id, {
                        type: "modified",
                        newDate,
                        newTime,
                    });
                } else {
                    const exception: RecurrenceException = {
                        id: crypto.randomUUID(),
                        recurrenceId: occurrence.recurrenceId,
                        originalDate: occurrence.eventDate,
                        originalTime: occurrence.eventTime,
                        newDate,
                        newTime,
                        type: "modified",
                        createdAt: Date.now(),
                    };

                    await db.recurrenceExceptions.add(exception);
                }
            }
        );
    },
    async restoreCancelledOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<void> {
        await db.transaction(
            "rw",
            db.recurrenceOccurrences,
            db.recurrenceExceptions,
            async () => {
                const existing = await db.recurrenceExceptions
                    .where("[recurrenceId+originalDate+originalTime]")
                    .equals([
                        occurrence.recurrenceId,
                        occurrence.eventDate,
                        occurrence.eventTime,
                    ])
                    .first();

                if (existing?.type !== "cancelled") return;

                await db.recurrenceExceptions.delete(existing.id);

                await db.recurrenceOccurrences.update(
                    occurrence.id,
                    { status: "pending" }
                );
            }
        );
    },
    async getEffectiveSchedule(
        occurrence: RecurrenceOccurrence
    ): Promise<EffectiveOccurrenceSchedule> {
        const exception = await db.recurrenceExceptions
            .where("[recurrenceId+originalDate+originalTime]")
            .equals([
                occurrence.recurrenceId,
                occurrence.eventDate,
                occurrence.eventTime,
            ])
            .first();

        if (exception?.type === "cancelled") {
            return {
                eventDate: occurrence.eventDate,
                eventTime: occurrence.eventTime,
                isModified: false,
                isCancelled: true,
            };
        }

        return {
            eventDate: exception?.newDate ?? occurrence.eventDate,
            eventTime: exception?.newTime ?? occurrence.eventTime,
            isModified: exception?.type === "modified",
            isCancelled: false,
        };
    },
};
