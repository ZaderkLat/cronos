
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useRecurrences } from "@/features/recurrences/context/recurrencesProvider";

import type {
    RecurrenceSeries,
} from "@/features/countdowns/types/recurrence";

export default function RecurrenceDetailPage() {
    const searchParams = useSearchParams();
    const recurrenceId = searchParams.get("id");

    const {
        series,
        isLoading,
        refreshOccurrences,
        getOccurrenceWithSchedule,
        updateOccurrenceStatus,
        reactivateOccurrence,
        completeOccurrence,
        cancelOccurrence,
        modifyOccurrence,
    } = useRecurrences();

    const [isLoadingOccurrences, setIsLoadingOccurrences] = useState(true);

    const [effectiveOccurrences, setEffectiveOccurrences] = useState<
        Awaited<ReturnType<typeof getOccurrenceWithSchedule>>[]
    >([]);

    const [processingOccurrenceId, setProcessingOccurrenceId] = useState<
        string | null
    >(null);

    const [editingOccurrenceId, setEditingOccurrenceId] = useState<string | null>(null);
    const [editingDate, setEditingDate] = useState("");
    const [editingTime, setEditingTime] = useState("");

    const recurrence: RecurrenceSeries | undefined = series.find(
        (item) => item.id === recurrenceId
    );

    const activeOccurrences = effectiveOccurrences.filter(
        (occurrence) =>
            occurrence.status === "pending" &&
            !occurrence.isCancelled
    );

    const inactiveOccurrences = effectiveOccurrences.filter(
        (occurrence) =>
            occurrence.status !== "pending" ||
            occurrence.isCancelled
    );

    function formatDate(dateString: string): string {
        const date = new Date(`${dateString}T00:00:00Z`);

        return new Intl.DateTimeFormat("es-CR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
        }).format(date);
    }

    function formatTime(timeString: string): string {
        const [hours, minutes] = timeString.slice(0, 5).split(":").map(Number);
        const date = new Date(Date.UTC(2000, 0, 1, hours, minutes));

        return new Intl.DateTimeFormat("es-CR", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "UTC",
        }).format(date);
    }

    const handleStartEditing = (
        occurrence: (typeof effectiveOccurrences)[number]
    ) => {
        setEditingOccurrenceId(occurrence.id);
        setEditingDate(occurrence.effectiveDate);
        setEditingTime(occurrence.effectiveTime.slice(0, 5));
    };

    async function handleOccurrenceAction(
        occurrenceId: string,
        action: "complete" | "skip" | "cancel"
    ) {
        const occurrence = effectiveOccurrences.find(
            (item) => item.id === occurrenceId
        );

        if (!occurrence || occurrence.status !== "pending") {
            return;
        }

        try {
            setProcessingOccurrenceId(occurrenceId);

            if (action === "complete") {
                await completeOccurrence(occurrence);
            } else if (action === "skip") {
                await updateOccurrenceStatus(occurrence.id, "skipped");
            } else {
                await cancelOccurrence(occurrence);
            }

            if (recurrenceId) {
                const result = await refreshOccurrences(recurrenceId);

                const effectiveResult = await Promise.all(
                    result.map((item) =>
                        getOccurrenceWithSchedule(item)
                    )
                );

                setEffectiveOccurrences(effectiveResult);
            }
        } catch (error) {
            console.error("Error al actualizar la ocurrencia:", error);
        } finally {
            setProcessingOccurrenceId(null);
        }
    }

    async function handleReactivateOccurrence(
        occurrenceId: string
    ) {
        const occurrence = effectiveOccurrences.find(
            (item) => item.id === occurrenceId
        );

        if (!occurrence || !recurrenceId) return;

        try {
            setProcessingOccurrenceId(occurrenceId);

            await reactivateOccurrence(occurrence);

            const result = await refreshOccurrences(recurrenceId);

            const effectiveResult = await Promise.all(
                result.map((item) =>
                    getOccurrenceWithSchedule(item)
                )
            );

            setEffectiveOccurrences(effectiveResult);
        } catch (error) {
            console.error("Error al reactivar la ocurrencia:", error);
        } finally {
            setProcessingOccurrenceId(null);
        }
    }

    const handleSaveModification = async (occurrenceId: string) => {
        const occurrence = effectiveOccurrences.find(
            (item) => item.id === occurrenceId
        );

        if (!occurrence || !editingDate || !editingTime || !recurrenceId) return;

        try {
            setProcessingOccurrenceId(occurrenceId);

            await modifyOccurrence(occurrence, editingDate, editingTime);

            const updatedOccurrences = await refreshOccurrences(recurrenceId);

            const effective = await Promise.all(
                updatedOccurrences.map((item) =>
                    getOccurrenceWithSchedule(item)
                )
            );

            setEffectiveOccurrences(effective);
            setEditingOccurrenceId(null);
        } catch (error) {
            console.error("Error al modificar la ocurrencia:", error);
        } finally {
            setProcessingOccurrenceId(null);
        }
    };

    useEffect(() => {
        let isMounted = true;

        async function loadOccurrences() {
            if (!recurrenceId) {
                setIsLoadingOccurrences(false);
                return;
            }

            try {
                const result = await refreshOccurrences(recurrenceId);

                const effectiveResult = await Promise.all(
                    result.map((occurrence) =>
                        getOccurrenceWithSchedule(occurrence)
                    )
                );

                if (isMounted) {
                    setEffectiveOccurrences(effectiveResult);
                }
            } catch (error) {
                console.error("Error al cargar las ocurrencias:", error);
            } finally {
                if (isMounted) {
                    setIsLoadingOccurrences(false);
                }
            }
        }

        loadOccurrences();

        return () => {
            isMounted = false;
        };
    }, [
        recurrenceId,
        refreshOccurrences,
        getOccurrenceWithSchedule,
    ]);

    if (!recurrenceId) {
        return (
            <main className="space-y-4 p-4">
                <p className="text-muted-foreground">
                    No se proporcionó un identificador de recurrencia.
                </p>

                <Link
                    href="/recurrences"
                    className="text-primary hover:underline"
                >
                    Volver a recurrencias
                </Link>
            </main>
        );
    }

    if (isLoading) {
        return <p className="p-4">Cargando recurrencia...</p>;
    }

    if (!recurrence) {
        return (
            <main className="space-y-4 p-4">
                <p>Recurrencia no encontrada.</p>

                <Link
                    href="/recurrences"
                    className="text-primary hover:underline"
                >
                    Volver a recurrencias
                </Link>
            </main>
        );
    }

    function renderOccurrence(
        occurrence: (typeof effectiveOccurrences)[number],
        showActions: boolean
    ) {
        return (
            <div
                key={occurrence.id}
                className="rounded-lg border border-border p-3 space-y-2"
            >
                <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">
                        {formatDate(occurrence.effectiveDate)}
                    </p>

                    <span className="text-xs rounded-full bg-muted px-2 py-1">
                        {occurrence.status === "pending"
                            ? "Pendiente"
                            : occurrence.status === "completed"
                                ? "Completada"
                                : occurrence.status === "skipped"
                                    ? "Omitida"
                                    : "Cancelada"}
                    </span>
                </div>

                {showActions && occurrence.status === "pending" && (
                    <div className="flex flex-wrap gap-2 pt-2">
                        <button
                            type="button"
                            disabled={processingOccurrenceId === occurrence.id}
                            onClick={() =>
                                handleOccurrenceAction(occurrence.id, "complete")
                            }
                            className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
                        >
                            {processingOccurrenceId === occurrence.id
                                ? "Procesando..."
                                : "Completar"}
                        </button>

                        <button
                            type="button"
                            disabled={processingOccurrenceId === occurrence.id}
                            onClick={() =>
                                handleOccurrenceAction(occurrence.id, "skip")
                            }
                            className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
                        >
                            Omitir
                        </button>

                        <button
                            type="button"
                            disabled={processingOccurrenceId === occurrence.id}
                            onClick={() =>
                                handleOccurrenceAction(occurrence.id, "cancel")
                            }
                            className="rounded-md border border-destructive px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            onClick={() => handleStartEditing(occurrence)}
                            disabled={processingOccurrenceId === occurrence.id}
                            className="rounded-md border border-primary px-3 py-1.5 text-sm text-primary hover:bg-primary/10 disabled:opacity-50"
                        >
                            Modificar
                        </button>
                    </div>
                )}

                {!showActions && (
                    <div className="flex flex-wrap gap-2 pt-2">
                        <button
                            type="button"
                            disabled={processingOccurrenceId === occurrence.id}
                            onClick={() =>
                                handleReactivateOccurrence(occurrence.id)
                            }
                            className="rounded-md border border-primary px-3 py-1.5 text-sm text-primary hover:bg-primary/10 disabled:opacity-50"
                        >
                            {processingOccurrenceId === occurrence.id
                                ? "Procesando..."
                                : "Volver a poner como pendiente"}
                        </button>
                    </div>
                )}

                {editingOccurrenceId === occurrence.id && (
                    <div className="space-y-3 rounded-md border border-primary/30 bg-muted/30 p-3">
                        <div className="space-y-1">
                            <label
                                htmlFor={`edit-date-${occurrence.id}`}
                                className="text-sm font-medium"
                            >
                                Nueva fecha
                            </label>

                            <input
                                id={`edit-date-${occurrence.id}`}
                                type="date"
                                value={editingDate}
                                onChange={(event) => setEditingDate(event.target.value)}
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="space-y-1">
                            <label
                                htmlFor={`edit-time-${occurrence.id}`}
                                className="text-sm font-medium"
                            >
                                Nueva hora
                            </label>

                            <input
                                id={`edit-time-${occurrence.id}`}
                                type="time"
                                value={editingTime}
                                onChange={(event) => setEditingTime(event.target.value)}
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => handleSaveModification(occurrence.id)}
                                disabled={
                                    processingOccurrenceId === occurrence.id ||
                                    !editingDate ||
                                    !editingTime
                                }
                                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground disabled:opacity-50"
                            >
                                {processingOccurrenceId === occurrence.id
                                    ? "Guardando..."
                                    : "Guardar cambios"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setEditingOccurrenceId(null)}
                                disabled={processingOccurrenceId === occurrence.id}
                                className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                )}

                <p className="text-sm text-muted-foreground">
                    {formatTime(occurrence.effectiveTime)}
                </p>

                {occurrence.isModified && (
                    <p className="text-xs text-amber-600">
                        Fecha u hora modificada
                    </p>
                )}

                {occurrence.isCancelled && (
                    <p className="text-xs text-destructive">
                        Ocurrencia cancelada
                    </p>
                )}
            </div>
        );
    }

    return (
        <main className="space-y-6 p-4 overflow-y-auto">
            <div className="w-full flex flex-row items-center justify-between">
                <h1 className="text-2xl font-bold">
                    {recurrence.title}
                </h1>

                <Link
                    href="/recurrences"
                    className="text-sm text-primary hover:underline font-semibold"
                >
                    ← Volver a recurrencias
                </Link>
            </div>

            <p className="text-muted-foreground">
                {recurrence.description || "Sin descripción"}
            </p>

            {isLoadingOccurrences ? (
                <p className="text-sm text-muted-foreground">
                    Cargando ocurrencias...
                </p>
            ) : (
                <>
                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">
                            Activas ({activeOccurrences.length})
                        </h2>

                        {activeOccurrences.length > 0 ? (
                            <div className="space-y-3">
                                {activeOccurrences.map((occurrence) =>
                                    renderOccurrence(occurrence, true)
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No hay ocurrencias activas.
                            </p>
                        )}
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">
                            No activas ({inactiveOccurrences.length})
                        </h2>

                        {inactiveOccurrences.length > 0 ? (
                            <div className="space-y-3">
                                {inactiveOccurrences.map((occurrence) =>
                                    renderOccurrence(occurrence, false)
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No hay ocurrencias completadas, omitidas o canceladas.
                            </p>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}
