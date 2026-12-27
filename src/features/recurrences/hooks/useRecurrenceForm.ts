
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useRecurrences } from "@/features/recurrences/context/recurrencesProvider";

import type { EventCategory } from "@/features/countdowns/types/category";

import type {
    RecurrenceSeries,
    RecurrenceType,
    RecurrenceIntervalUnit,
    RecurrenceEndType,
    RecurrenceOccurrence,
} from "@/features/countdowns/types/recurrence";

import type { OccurrenceWithSchedule } from "@/features/recurrences/components/dialogs/reactivateOccurrenceDialog";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MAX_FUTURE_OCCURRENCES = 45;

function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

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

function formatTimestampDate(timestamp: number): string {
    return new Date(timestamp).toISOString().slice(0, 10);
}

function formatTimestampTime(timestamp: number): string {
    return new Date(timestamp).toISOString().slice(11, 16);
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

/**
 * Comprueba si una fecha y hora efectiva todavía son futuras.
 */
function isFutureSchedule(
    date: string,
    time: string,
    now: Date = new Date()
): boolean {
    const today = formatDate(now);

    const currentTime = [
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0"),
    ].join(":");

    const normalizedTime = time.slice(0, 5);

    return (
        date > today ||
        (
            date === today &&
            normalizedTime > currentTime
        )
    );
}

/**
 * Calcula las próximas fechas y horas que produciría una serie.
 * Replica los límites y reglas principales del generador.
 */
function getFutureSchedules(
    series: RecurrenceSeries,
    now: Date = new Date()
): Set<string> {
    const schedules = new Set<string>();
    const nowTimestamp = getLocalTimestamp(now);

    const startTimestamp = toTimestamp(
        series.startDate,
        series.startTime
    );

    if (startTimestamp === null) return schedules;

    const addSchedule = (date: string, time: string) => {
        if (schedules.size >= MAX_FUTURE_OCCURRENCES) return;

        const timestamp = toTimestamp(date, time);

        if (timestamp === null || timestamp <= nowTimestamp) return;

        schedules.add(`${date}T${time}`);
    };

    if (series.type === "range") {
        if (!series.endDate) return schedules;

        const endTimestamp = toTimestamp(series.endDate, "23:59");

        if (
            endTimestamp === null ||
            endTimestamp < startTimestamp
        ) {
            return schedules;
        }

        let index = Math.max(
            0,
            Math.floor((nowTimestamp - startTimestamp) / DAY_IN_MS) + 1
        );

        while (schedules.size < MAX_FUTURE_OCCURRENCES) {
            const timestamp = startTimestamp + index * DAY_IN_MS;

            if (timestamp > endTimestamp) break;

            addSchedule(
                formatTimestampDate(timestamp),
                series.startTime
            );

            index++;
        }
    }

    if (series.type === "selected-dates") {
        const selectedDates = [
            ...new Set(series.selectedDates ?? []),
        ].sort();

        for (const date of selectedDates) {
            if (schedules.size >= MAX_FUTURE_OCCURRENCES) break;

            addSchedule(date, series.startTime);
        }
    }

    if (series.type === "interval") {
        const interval = series.interval;

        if (
            !interval ||
            !Number.isInteger(interval.value) ||
            interval.value <= 0
        ) {
            return schedules;
        }

        const step = getIntervalMilliseconds(
            interval.value,
            interval.unit
        );

        let index = Math.max(
            0,
            Math.floor((nowTimestamp - startTimestamp) / step) + 1
        );

        if (!series.endType) return schedules;

        if (
            series.endType === "count" &&
            (!series.occurrenceCount ||
                series.occurrenceCount <= 0)
        ) {
            return schedules;
        }

        if (series.endType === "date" && !series.endDate) {
            return schedules;
        }

        const endTimestamp =
            series.endType === "date"
                ? toTimestamp(series.endDate!, "23:59")
                : null;

        if (
            series.endType === "date" &&
            endTimestamp === null
        ) {
            return schedules;
        }

        while (schedules.size < MAX_FUTURE_OCCURRENCES) {
            if (
                series.endType === "count" &&
                index >= series.occurrenceCount!
            ) {
                break;
            }

            const timestamp = startTimestamp + index * step;

            if (
                endTimestamp !== null &&
                timestamp > endTimestamp
            ) {
                break;
            }

            addSchedule(
                formatTimestampDate(timestamp),
                formatTimestampTime(timestamp)
            );

            index++;
        }
    }

    return schedules;
}

interface UseRecurrenceFormProps {
    open: boolean;
    initialSeries?: RecurrenceSeries | null;
    onOpenChange: (open: boolean) => void;
}

export function useRecurrenceForm({
    open,
    initialSeries = null,
    onOpenChange,
}: UseRecurrenceFormProps) {
    const {
        createSeries,
        updateSeries,
        getOccurrences,
        getOccurrenceWithSchedule,
        reactivateOccurrence,
    } = useRecurrences();

    const [occurrences, setOccurrences] = useState<
        OccurrenceWithSchedule[]
    >([]);

    const [reactivatedDates, setReactivatedDates] = useState<string[]>([]);

    const [reactivationDialogOpen, setReactivationDialogOpen] =
        useState(false);

    const [matchingOccurrences, setMatchingOccurrences] = useState<
        OccurrenceWithSchedule[]
    >([]);

    const [selectedOccurrenceIds, setSelectedOccurrenceIds] = useState<
        string[]
    >([]);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<EventCategory>("other");

    const [type, setType] = useState<RecurrenceType>("range");
    const [startDate, setStartDate] = useState(formatDate(new Date()));
    const [startTime, setStartTime] = useState("");

    const [endDate, setEndDate] = useState("");
    const [selectedDates, setSelectedDates] = useState<string[]>([]);

    const [intervalValue, setIntervalValue] = useState("1");
    const [intervalUnit, setIntervalUnit] =
        useState<RecurrenceIntervalUnit>("days");

    const [endType, setEndType] =
        useState<RecurrenceEndType>("date");
    const [occurrenceCount, setOccurrenceCount] = useState("10");

    const [saving, setSaving] = useState(false);
    const [loadingOccurrences, setLoadingOccurrences] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        let cancelled = false;

        async function loadForm() {
            setLoadingOccurrences(true);

            try {
                if (initialSeries) {
                    setTitle(initialSeries.title);
                    setDescription(initialSeries.description ?? "");
                    setCategory(initialSeries.category);
                    setType(initialSeries.type);
                    setStartDate(initialSeries.startDate);
                    setStartTime(initialSeries.startTime);

                    setEndDate(initialSeries.endDate ?? "");
                    setSelectedDates(initialSeries.selectedDates ?? []);

                    setIntervalValue(
                        String(initialSeries.interval?.value ?? 1)
                    );

                    setIntervalUnit(
                        initialSeries.interval?.unit ?? "days"
                    );

                    setEndType(initialSeries.endType ?? "date");

                    setOccurrenceCount(
                        String(initialSeries.occurrenceCount ?? 10)
                    );

                    const loadedOccurrences =
                        await getOccurrences(initialSeries.id);

                    const scheduledOccurrences = await Promise.all(
                        loadedOccurrences.map((occurrence) =>
                            getOccurrenceWithSchedule(occurrence)
                        )
                    );

                    if (cancelled) return;

                    setOccurrences(scheduledOccurrences);
                } else {
                    setTitle("");
                    setDescription("");
                    setCategory("other");
                    setType("range");
                    setStartDate(formatDate(new Date()));
                    setStartTime("");
                    setEndDate("");
                    setSelectedDates([]);
                    setIntervalValue("1");
                    setIntervalUnit("days");
                    setEndType("date");
                    setOccurrenceCount("10");
                    setOccurrences([]);
                }

                if (!cancelled) {
                    setReactivatedDates([]);
                    setMatchingOccurrences([]);
                    setSelectedOccurrenceIds([]);
                    setReactivationDialogOpen(false);
                    setError(null);
                }
            } catch (err) {
                console.error("Error al cargar las ocurrencias:", err);

                if (!cancelled) {
                    setError(
                        "No se pudieron cargar las fechas de la recurrencia."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingOccurrences(false);
                }
            }
        }

        loadForm();

        return () => {
            cancelled = true;
        };
    }, [
        open,
        initialSeries,
        getOccurrences,
        getOccurrenceWithSchedule,
    ]);

    function getOccurrenceForDate(
        date: string
    ): OccurrenceWithSchedule | undefined {
        return occurrences.find(
            (occurrence) =>
                occurrence.eventDate === date ||
                occurrence.effectiveDate === date
        );
    }

    const activeSelectedDates = selectedDates.filter((date) => {
        const occurrence = getOccurrenceForDate(date);

        if (reactivatedDates.includes(date)) return true;

        if (!occurrence) return true;

        return (
            occurrence.status === "pending" &&
            !occurrence.isCancelled
        );
    });

    const inactiveSelectedDates = selectedDates.filter((date) => {
        const occurrence = getOccurrenceForDate(date);

        if (!occurrence || reactivatedDates.includes(date)) {
            return false;
        }

        return (
            occurrence.status !== "pending" ||
            occurrence.isCancelled
        );
    });

    function removeSelectedDate(date: string) {
        setSelectedDates((current) =>
            current.filter((item) => item !== date)
        );

        setReactivatedDates((current) =>
            current.filter((item) => item !== date)
        );
    }

    function reactivateDate(date: string) {
        setReactivatedDates((current) =>
            current.includes(date)
                ? current
                : [...current, date]
        );
    }

    function validateForm(): boolean {
        if (!title.trim() || !startDate || !startTime) {
            setError("Completa todos los campos obligatorios.");
            return false;
        }

        if (type === "range" && (!endDate || endDate < startDate)) {
            setError(
                "La fecha final debe ser igual o posterior a la inicial."
            );
            return false;
        }

        if (type === "selected-dates") {
            if (selectedDates.length === 0) {
                setError("Selecciona al menos una fecha.");
                return false;
            }

            if (selectedDates.some((date) => date < startDate)) {
                setError(
                    "Las fechas seleccionadas no pueden ser anteriores al inicio."
                );
                return false;
            }
        }

        if (type === "interval") {
            const value = Number(intervalValue);

            if (!Number.isInteger(value) || value <= 0) {
                setError(
                    "El intervalo debe ser un número entero mayor que cero."
                );
                return false;
            }

            if (
                endType === "date" &&
                (!endDate || endDate < startDate)
            ) {
                setError(
                    "La fecha final debe ser igual o posterior a la inicial."
                );
                return false;
            }

            if (
                endType === "count" &&
                (!Number.isInteger(Number(occurrenceCount)) ||
                    Number(occurrenceCount) <= 0)
            ) {
                setError(
                    "La cantidad de ocurrencias debe ser mayor que cero."
                );
                return false;
            }
        }

        setError(null);
        return true;
    }

    function buildSeries(): RecurrenceSeries {
        return {
            id: initialSeries?.id ?? crypto.randomUUID(),
            title: title.trim(),
            description: description.trim() || undefined,
            category,
            type,
            startDate,
            startTime,
            status: initialSeries?.status ?? "active",
            createdAt: initialSeries?.createdAt ?? Date.now(),

            ...(type === "range" && {
                endDate,
            }),

            ...(type === "selected-dates" && {
                selectedDates: [...selectedDates].sort(),
            }),

            ...(type === "interval" && {
                interval: {
                    value: Number(intervalValue),
                    unit: intervalUnit,
                },
                endType,
                ...(endType === "date" && { endDate }),
                ...(endType === "count" && {
                    occurrenceCount: Number(occurrenceCount),
                }),
            }),
        };
    }

    async function saveSeries(
        occurrencesToReactivate: OccurrenceWithSchedule[] = []
    ) {
        setSaving(true);

        try {
            const newSeries = buildSeries();

            if (initialSeries) {
                await updateSeries(
                    newSeries,
                    type === "selected-dates"
                        ? reactivatedDates
                        : []
                );

                const futureSchedules = getFutureSchedules(newSeries);

                // Ocurrencias reactivadas manualmente desde fechas individuales.
                const manuallyReactivatedOccurrences =
                    type === "selected-dates"
                        ? occurrences.filter((occurrence) => {
                            const scheduleKey =
                                `${occurrence.effectiveDate}T${occurrence.effectiveTime}`;

                            const isInactive =
                                occurrence.status !== "pending" ||
                                occurrence.isCancelled ||
                                occurrence.isModified;

                            const isScheduledInFuture =
                                futureSchedules.has(scheduleKey) ||
                                (
                                    occurrence.isModified &&
                                    isFutureSchedule(
                                        occurrence.effectiveDate,
                                        occurrence.effectiveTime
                                    )
                                );

                            return (
                                reactivatedDates.includes(
                                    occurrence.eventDate
                                ) &&
                                (newSeries.selectedDates ?? []).includes(
                                    occurrence.eventDate
                                ) &&
                                isInactive &&
                                isScheduledInFuture
                            );
                        })
                        : [];

                // Unir las reactivaciones manuales con las del diálogo.
                // Evitar procesar dos veces la misma ocurrencia.
                const occurrencesToProcess = [
                    ...manuallyReactivatedOccurrences,
                    ...occurrencesToReactivate,
                ];

                const uniqueOccurrences = Array.from(
                    new Map(
                        occurrencesToProcess.map((occurrence) => [
                            occurrence.id,
                            occurrence,
                        ])
                    ).values()
                );

                for (const occurrence of uniqueOccurrences) {
                    await reactivateOccurrence(occurrence);
                }
            } else {
                await createSeries(newSeries);
            }

            setReactivationDialogOpen(false);
            onOpenChange(false);
        } catch (err) {
            console.error("Error al guardar la recurrencia:", err);

            setError(
                `No se pudo ${initialSeries ? "actualizar" : "crear"
                } la recurrencia. Inténtalo nuevamente.`
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!validateForm()) return;

        if (initialSeries) {
            const newSeries = buildSeries();
            const futureSchedules = getFutureSchedules(newSeries);

            // Identificar las ocurrencias reactivadas manualmente.
            const manuallyReactivatedIds = new Set(
                reactivatedDates
                    .map((date) => getOccurrenceForDate(date)?.id)
                    .filter((id): id is string => Boolean(id))
            );

            const matches = occurrences.filter((occurrence) => {
                const scheduleKey =
                    `${occurrence.effectiveDate}T${occurrence.effectiveTime}`;

                // Una ocurrencia modificada también puede aparecer
                // aunque su estado sea pending.
                const isInactive =
                    occurrence.status !== "pending" ||
                    occurrence.isCancelled ||
                    occurrence.isModified;

                const alreadyMarkedForReactivation =
                    manuallyReactivatedIds.has(occurrence.id);

                // Las ocurrencias modificadas utilizan su horario efectivo,
                // que puede ser diferente al horario generado por la serie.
                const isScheduledInFuture =
                    futureSchedules.has(scheduleKey) ||
                    (
                        occurrence.isModified &&
                        isFutureSchedule(
                            occurrence.effectiveDate,
                            occurrence.effectiveTime
                        )
                    );

                return (
                    isInactive &&
                    !alreadyMarkedForReactivation &&
                    isScheduledInFuture
                );
            });

            if (matches.length > 0) {
                setMatchingOccurrences(matches);
                setSelectedOccurrenceIds([]);
                setReactivationDialogOpen(true);
                return;
            }
        }

        await saveSeries();
    }

    async function confirmReactivation() {
        const selectedOccurrences = matchingOccurrences.filter(
            (occurrence) =>
                selectedOccurrenceIds.includes(occurrence.id)
        );

        await saveSeries(selectedOccurrences);
    }

    async function keepCurrentStatuses() {
        await saveSeries();
    }

    return {
        title,
        setTitle,
        description,
        setDescription,
        category,
        setCategory,
        type,
        setType,
        startDate,
        setStartDate,
        startTime,
        setStartTime,
        endDate,
        setEndDate,
        selectedDates,
        setSelectedDates,
        intervalValue,
        setIntervalValue,
        intervalUnit,
        setIntervalUnit,
        endType,
        setEndType,
        occurrenceCount,
        setOccurrenceCount,

        occurrences,
        loadingOccurrences,
        saving,
        error,

        activeSelectedDates,
        inactiveSelectedDates,

        reactivationDialogOpen,
        setReactivationDialogOpen,
        matchingOccurrences,
        selectedOccurrenceIds,
        setSelectedOccurrenceIds,
        confirmReactivation,
        keepCurrentStatuses,

        getOccurrenceForDate,
        removeSelectedDate,
        reactivateDate,
        handleSubmit,
    };
}
