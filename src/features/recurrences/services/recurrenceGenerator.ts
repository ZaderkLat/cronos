
import type {
    RecurrenceSeries,
    RecurrenceOccurrence,
    RecurrenceException,
} from "@/features/countdowns/types/recurrence";

import { occurrenceRepository } from "@/lib/database/occurrenceRepository";
import { recurrenceExceptionRepository } from "@/lib/database/recurrenceExceptionRepository";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function toTimestamp(date: string, time: string): number | null {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(time);

    if (!dateMatch || !timeMatch) return null;

    const [, year, month, day] = dateMatch;
    const [, hour, minute] = timeMatch;

    const timestamp = Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute)
    );

    const parsed = new Date(timestamp);

    if (
        parsed.getUTCFullYear() !== Number(year) ||
        parsed.getUTCMonth() !== Number(month) - 1 ||
        parsed.getUTCDate() !== Number(day) ||
        parsed.getUTCHours() !== Number(hour) ||
        parsed.getUTCMinutes() !== Number(minute)
    ) {
        return null;
    }

    return timestamp;
}

function formatDate(timestamp: number): string {
    return new Date(timestamp).toISOString().slice(0, 10);
}

function formatTime(timestamp: number): string {
    return new Date(timestamp).toISOString().slice(11, 16);
}

function getLocalTimestamp(date: Date): number {
    return Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
        date.getMilliseconds()
    );
}

function getScheduleKey(date: string, time: string): string {
    return `${date}T${time}`;
}

function getEffectiveSchedule(
    occurrence: RecurrenceOccurrence,
    exception?: RecurrenceException
) {
    return {
        date: exception?.newDate ?? occurrence.eventDate,
        time: exception?.newTime ?? occurrence.eventTime,
    };
}

function getIntervalMilliseconds(
    value: number,
    unit: NonNullable<RecurrenceSeries["interval"]>["unit"]
): number {
    const multipliers = {
        minutes: 60 * 1000,
        hours: 60 * 60 * 1000,
        days: DAY_IN_MS,
        weeks: 7 * DAY_IN_MS,
    };

    return value * multipliers[unit];
}

export const recurrenceGenerator = {
    async generateFutureOccurrences(
        series: RecurrenceSeries,
        now: Date = new Date()
    ): Promise<RecurrenceOccurrence[]> {
        if (series.status !== "active") return [];

        const nowTimestamp = getLocalTimestamp(now);

        const occurrences =
            await occurrenceRepository.getOccurrencesBySeries(series.id);

        const exceptions =
            await recurrenceExceptionRepository.getExceptionsBySeries(
                series.id
            );

        const occurrencesBySchedule = new Map(
            occurrences.map((occurrence) => [
                getScheduleKey(
                    occurrence.eventDate,
                    occurrence.eventTime
                ),
                occurrence,
            ])
        );

        const exceptionsBySchedule = new Map(
            exceptions.map((exception) => [
                getScheduleKey(
                    exception.originalDate,
                    exception.originalTime
                ),
                exception,
            ])
        );

        // Contar las ocurrencias futuras que ya existen.
        let futurePendingCount = 0;

        for (const occurrence of occurrences) {
            const exception = exceptionsBySchedule.get(
                getScheduleKey(
                    occurrence.eventDate,
                    occurrence.eventTime
                )
            );

            if (
                occurrence.status !== "pending" ||
                exception?.type === "cancelled"
            ) {
                continue;
            }

            const effective = getEffectiveSchedule(
                occurrence,
                exception
            );

            const effectiveTimestamp = toTimestamp(
                effective.date,
                effective.time
            );

            if (
                effectiveTimestamp !== null &&
                effectiveTimestamp > nowTimestamp
            ) {
                futurePendingCount++;
            }
        }

        if (futurePendingCount >= 45) return [];

        const newOccurrences: RecurrenceOccurrence[] = [];

        const addCandidate = (
            eventDate: string,
            eventTime: string
        ) => {
            const key = getScheduleKey(eventDate, eventTime);

            // No generar registros que ya existen.
            if (occurrencesBySchedule.has(key)) return;

            const exception = exceptionsBySchedule.get(key);

            // No regenerar ocurrencias canceladas.
            if (exception?.type === "cancelled") return;

            const effectiveDate = exception?.newDate ?? eventDate;
            const effectiveTime = exception?.newTime ?? eventTime;

            const effectiveTimestamp = toTimestamp(
                effectiveDate,
                effectiveTime
            );

            if (
                effectiveTimestamp === null ||
                effectiveTimestamp <= nowTimestamp
            ) {
                return;
            }

            newOccurrences.push({
                id: crypto.randomUUID(),
                recurrenceId: series.id,
                eventDate,
                eventTime,
                status: "pending",
                createdAt: Date.now(),
            });
        };

        const remainingSlots = () =>
            45 - futurePendingCount - newOccurrences.length;

        const startTimestamp = toTimestamp(
            series.startDate,
            series.startTime
        );

        if (startTimestamp === null) return [];

        // Modalidad: rango de fechas.
        if (series.type === "range") {
            if (!series.endDate) return [];

            const endTimestamp = toTimestamp(
                series.endDate,
                "23:59"
            );

            if (endTimestamp === null || endTimestamp < startTimestamp) {
                return [];
            }

            let index = Math.max(
                0,
                Math.floor((nowTimestamp - startTimestamp) / DAY_IN_MS) + 1
            );

            while (remainingSlots() > 0) {
                const timestamp =
                    startTimestamp + index * DAY_IN_MS;

                if (timestamp > endTimestamp) break;

                addCandidate(
                    formatDate(timestamp),
                    series.startTime
                );

                index++;
            }
        }

        // Modalidad: fechas seleccionadas individualmente.
        if (series.type === "selected-dates") {
            const selectedDates = [
                ...new Set(series.selectedDates ?? []),
            ].sort();

            for (const date of selectedDates) {
                if (remainingSlots() <= 0) break;

                addCandidate(date, series.startTime);
            }
        }

        // Modalidad: intervalo.
        if (series.type === "interval") {
            const interval = series.interval;

            if (
                !interval ||
                !Number.isInteger(interval.value) ||
                interval.value <= 0
            ) {
                return [];
            }

            const step = getIntervalMilliseconds(
                interval.value,
                interval.unit
            );

            let index = Math.max(
                0,
                Math.floor((nowTimestamp - startTimestamp) / step) + 1
            );

            const endType = series.endType;

            if (!endType) return [];

            if (
                endType === "count" &&
                (!series.occurrenceCount ||
                    series.occurrenceCount <= 0)
            ) {
                return [];
            }

            if (endType === "date" && !series.endDate) {
                return [];
            }

            const endTimestamp =
                endType === "date"
                    ? toTimestamp(series.endDate!, "23:59")
                    : null;

            if (endType === "date" && endTimestamp === null) {
                return [];
            }

            while (remainingSlots() > 0) {
                if (
                    endType === "count" &&
                    index >= series.occurrenceCount!
                ) {
                    break;
                }

                const timestamp =
                    startTimestamp + index * step;

                if (
                    endTimestamp !== null &&
                    timestamp > endTimestamp
                ) {
                    break;
                }

                addCandidate(
                    formatDate(timestamp),
                    formatTime(timestamp)
                );

                index++;
            }
        }

        // Guardar las nuevas ocurrencias en una sola operación.
        newOccurrences.sort((a, b) => {
            const first = toTimestamp(a.eventDate, a.eventTime)!;
            const second = toTimestamp(b.eventDate, b.eventTime)!;

            return first - second;
        });

        if (newOccurrences.length > 0) {
            await occurrenceRepository.createOccurrences(
                newOccurrences
            );
        }

        return newOccurrences;
    },
};
