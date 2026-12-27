
"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import type { RecurrenceOccurrenceStatus } from "@/features/countdowns/types/recurrence";

interface SelectedDateOccurrence {
    status: RecurrenceOccurrenceStatus;
    isCancelled: boolean;
}

interface RecurrenceSelectedDatesProps {
    startDate: string;
    selectedDates: string[];
    setSelectedDates: (
        updater: (current: string[]) => string[]
    ) => void;
    activeSelectedDates: string[];
    inactiveSelectedDates: string[];
    loadingOccurrences: boolean;
    getOccurrenceForDate: (
        date: string
    ) => SelectedDateOccurrence | undefined;
    removeSelectedDate: (date: string) => void;
    reactivateDate: (date: string) => void;
}

function getTodayDate(): string {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");
}

export function RecurrenceSelectedDates({
    startDate,
    selectedDates,
    setSelectedDates,
    activeSelectedDates,
    inactiveSelectedDates,
    loadingOccurrences,
    getOccurrenceForDate,
    removeSelectedDate,
    reactivateDate,
}: RecurrenceSelectedDatesProps) {
    const today = getTodayDate();

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <label
                    htmlFor="recurrence-selected-date"
                    className="text-sm font-medium"
                >
                    Seleccionar fechas *
                </label>

                <Input
                    id="recurrence-selected-date"
                    type="date"
                    min={startDate}
                    onChange={(event) => {
                        const date = event.target.value;

                        if (date && !selectedDates.includes(date)) {
                            setSelectedDates((current) =>
                                [...current, date].sort()
                            );

                            const occurrence = getOccurrenceForDate(date);

                            if (
                                date >= today &&
                                occurrence &&
                                (
                                    occurrence.status !== "pending" ||
                                    occurrence.isCancelled
                                )
                            ) {
                                reactivateDate(date);
                            }
                        }

                        event.target.value = "";
                    }}
                />
            </div>

            {loadingOccurrences ? (
                <p className="text-xs text-muted-foreground">
                    Cargando fechas...
                </p>
            ) : (
                <>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium">
                                Activas
                            </h4>

                            <span className="text-xs text-muted-foreground">
                                {activeSelectedDates.length}
                            </span>
                        </div>

                        {activeSelectedDates.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {activeSelectedDates.map((date) => (
                                    <button
                                        key={date}
                                        type="button"
                                        onClick={() => removeSelectedDate(date)}
                                        className="rounded-md border border-green-500/30 bg-green-500/10 px-3 py-1.5 text-sm text-green-700 hover:bg-green-500/20 dark:text-green-400"
                                    >
                                        {date} ×
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                No hay fechas activas.
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium">
                                No activas
                            </h4>

                            <span className="text-xs text-muted-foreground">
                                {inactiveSelectedDates.length}
                            </span>
                        </div>

                        {inactiveSelectedDates.length > 0 ? (
                            <div className="space-y-2">
                                {inactiveSelectedDates.map((date) => {
                                    const occurrence =
                                        getOccurrenceForDate(date);

                                    const status =
                                        occurrence?.isCancelled ||
                                            occurrence?.status === "cancelled"
                                            ? "Cancelada"
                                            : occurrence?.status === "completed"
                                                ? "Completada"
                                                : occurrence?.status === "skipped"
                                                    ? "Omitida"
                                                    : "No activa";

                                    const canReactivate =
                                        date >= today &&
                                        occurrence !== undefined &&
                                        (
                                            occurrence.status !== "pending" ||
                                            occurrence.isCancelled
                                        );

                                    return (
                                        <div
                                            key={date}
                                            className="flex items-center justify-between gap-3 rounded-md border bg-muted/30 p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium">
                                                    {date}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    {status}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                {canReactivate && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            reactivateDate(date)
                                                        }
                                                    >
                                                        Reactivar
                                                    </Button>
                                                )}

                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() =>
                                                        removeSelectedDate(date)
                                                    }
                                                >
                                                    Quitar
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                No hay fechas no activas.
                            </p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
