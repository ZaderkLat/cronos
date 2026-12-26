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
    } = useRecurrences();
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
    const [isLoadingOccurrences, setIsLoadingOccurrences] = useState(true);
    const [effectiveOccurrences, setEffectiveOccurrences] = useState<
        Awaited<ReturnType<typeof getOccurrenceWithSchedule>>[]
    >([]);
    const recurrence: RecurrenceSeries | undefined = series.find(
        (item) => item.id === recurrenceId
    );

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
                console.error(
                    "Error al cargar las ocurrencias:",
                    error
                );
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
    }, [recurrenceId,
        refreshOccurrences,
        getOccurrenceWithSchedule,]);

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

    return (
        <main className="space-y-4 p-4 overflow-y-auto">
            <Link
                href="/recurrences"
                className="text-sm text-primary hover:underline"
            >
                ← Volver a recurrencias
            </Link>

            <h1 className="text-2xl font-bold">
                {recurrence.title}
            </h1>

            <p className="text-muted-foreground">
                {recurrence.description || "Sin descripción"}
            </p>

            <div className="space-y-3">
                <h2 className="text-lg font-semibold">
                    Ocurrencias programadas
                </h2>

                {isLoadingOccurrences ? (
                    <p className="text-sm text-muted-foreground">
                        Cargando ocurrencias...
                    </p>
                ) : effectiveOccurrences.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No hay ocurrencias programadas.
                    </p>
                ) : (
                    effectiveOccurrences.map((occurrence) => (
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
                    ))
                )}
            </div>
        </main>
    );
}