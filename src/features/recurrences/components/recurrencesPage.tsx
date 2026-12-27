
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { CreateRecurrenceDialog } from "@/features/recurrences/components/createRecurrenceDialog";
import type { RecurrenceSeries } from "@/features/countdowns/types/recurrence";
import {
    CalendarDays,
    Clock,
    Repeat,
    Shapes,
} from "lucide-react";

import { EVENT_CATEGORIES } from "@/features/countdowns/types/category";
import { useRecurrences } from "@/features/recurrences/context/recurrencesProvider";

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

function getRecurrenceTypeLabel(type: string): string {
    switch (type) {
        case "range":
            return "Rango de fechas";
        case "selected-dates":
            return "Fechas seleccionadas";
        case "interval":
            return "Intervalo";
        default:
            return "Recurrencia";
    }
}

function getIntervalLabel(value: number, unit: string): string {
    const units: Record<string, [string, string]> = {
        minutes: ["minuto", "minutos"],
        hours: ["hora", "horas"],
        days: ["día", "días"],
        weeks: ["semana", "semanas"],
    };

    const labels = units[unit];

    if (!labels) return "";

    return `Cada ${value} ${value === 1 ? labels[0] : labels[1]}`;
}

export default function RecurrencesPage() {
    const { series, isLoading, nextOccurrences } = useRecurrences();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingSeries, setEditingSeries] =
        useState<RecurrenceSeries | null>(null);

    const activeSeries = series.filter(
        (item) => item.status === "active"
    );

    const inactiveSeries = series.filter(
        (item) => item.status === "paused"
    );

    function renderRecurrenceCard(item: RecurrenceSeries) {
        const category =
            EVENT_CATEGORIES.find(
                (category) => category.id === item.category
            ) ?? EVENT_CATEGORIES.find(
                (category) => category.id === "other"
            )!;

        const nextOccurrence = nextOccurrences[item.id];

        return (
            <div key={item.id} className="space-y-2">
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingSeries(item)}
                    >
                        Editar
                    </Button>
                </div>

                <Link
                    href={`/recurrences/detail?id=${encodeURIComponent(item.id)}`}
                    className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    <Card className="w-full transition-colors hover:bg-muted/30">
                        <CardHeader>
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 space-y-2">
                                    <CardTitle className="font-bold">
                                        {item.title}
                                    </CardTitle>

                                    {item.description && (
                                        <CardDescription>
                                            {item.description}
                                        </CardDescription>
                                    )}

                                    <div
                                        className="flex items-center gap-1.5 w-fit rounded-full px-2.5 py-1 text-xs font-medium"
                                        style={{
                                            backgroundColor: `${category.color}20`,
                                            color: category.color,
                                        }}
                                    >
                                        <Shapes className="size-3.5" />
                                        <span>{category.name}</span>
                                    </div>
                                </div>

                                <span
                                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${item.status === "active"
                                        ? "bg-green-500/10 text-green-600"
                                        : "bg-muted text-muted-foreground"
                                        }`}
                                >
                                    {item.status === "active"
                                        ? "Activa"
                                        : "Pausada"}
                                </span>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-3">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Repeat className="size-4" />
                                <span>
                                    {getRecurrenceTypeLabel(item.type)}
                                </span>
                            </div>

                            {item.type === "interval" && item.interval && (
                                <p className="text-sm text-muted-foreground">
                                    {getIntervalLabel(
                                        item.interval.value,
                                        item.interval.unit
                                    )}
                                </p>
                            )}

                            <div className="border-t border-border pt-3 space-y-2">
                                <p className="text-sm font-medium">
                                    Próxima ocurrencia
                                </p>

                                {nextOccurrence ? (
                                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <CalendarDays className="size-4" />
                                            <span>
                                                {formatDate(nextOccurrence.effectiveDate)}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="size-4" />
                                            <span>
                                                {formatTime(nextOccurrence.effectiveTime)}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No hay próximas ocurrencias programadas.
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>
        );
    }

    return (
        <main className="space-y-6 p-4 overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">
                    Mis recurrencias
                </h1>

                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="size-4" />
                    Nueva
                </Button>
            </div>

            {isLoading ? (
                <p className="text-sm text-muted-foreground">
                    Cargando recurrencias...
                </p>
            ) : series.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Repeat className="size-10 text-muted-foreground mb-3" />

                    <p className="text-lg font-semibold">
                        Todavía no tienes recurrencias
                    </p>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Aquí aparecerán los eventos que programes para repetirse.
                    </p>
                </div>
            ) : (
                <>
                    {/* Recurrencias activas */}
                    <section className="">
                        <h2 className="text-lg font-semibold">
                            Activas ({activeSeries.length})
                        </h2>

                        {activeSeries.length > 0 ? (
                            <div className="space-y-3">
                                {activeSeries.map(renderRecurrenceCard)}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No tienes recurrencias activas.
                            </p>
                        )}
                    </section>

                    {/* Recurrencias no activas */}
                    <section >
                        <h2 className="text-lg font-semibold">
                            No activas ({inactiveSeries.length})
                        </h2>

                        {inactiveSeries.length > 0 ? (
                            <div className="space-y-3">
                                {inactiveSeries.map(renderRecurrenceCard)}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No tienes recurrencias pausadas.
                            </p>
                        )}
                    </section>
                </>
            )}

            <CreateRecurrenceDialog
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
            />

            <CreateRecurrenceDialog
                open={editingSeries !== null}
                onOpenChange={(open) => {
                    if (!open) setEditingSeries(null);
                }}
                initialSeries={editingSeries}
            />
        </main>
    );
}
