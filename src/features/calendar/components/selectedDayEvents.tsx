
"use client";

import {
    CalendarDays,
    Clock,
    SquarePen,
    Trash2,
} from "lucide-react";

import type { IndividualEvent } from "@/features/countdowns/types/event";
import { EVENT_CATEGORIES } from "@/features/countdowns/types/category";
import { formatEventTime, formatSelectedDate } from "../utils/calendar";
import { Button } from "@/components/ui/button";

interface SelectedDayEventsProps {
    date: Date;
    events: IndividualEvent[];
    onEdit: (event: IndividualEvent) => void;
    onDelete: (event: IndividualEvent) => void;
}

export function SelectedDayEvents({
    date,
    events,
    onEdit,
    onDelete,
}: SelectedDayEventsProps) {
    const dayEvents = events
        .filter((event) =>
            event.eventDate ===
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
        )
        .sort((a, b) => a.eventTime.localeCompare(b.eventTime));

    return (
        <section className="flex flex-col min-h-0 space-y-4 pb-4">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold capitalize">
                    {formatSelectedDate(date)}
                </h3>

                <span className="text-sm text-muted-foreground">
                    {dayEvents.length} {dayEvents.length === 1 ? "evento" : "eventos"}
                </span>
            </div>

            {dayEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                    <CalendarDays className="size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                        No tienes eventos para este día.
                    </p>
                </div>
            ) : (
                <div className="space-y-3 max-h-50 md:max-h-76 overflow-y-auto pr-1">
                    {dayEvents.map((event) => {
                        const category = EVENT_CATEGORIES.find(
                            (item) => item.id === event.category
                        ) ?? EVENT_CATEGORIES.find(
                            (item) => item.id === "other"
                        )!;

                        return (
                            <div
                                key={event.id}
                                className="flex items-center gap-3 rounded-lg border border-border p-3 bg-card"
                            >
                                <div
                                    className="rounded-lg p-2"
                                    style={{
                                        backgroundColor: `${category.color}20`,
                                        color: category.color,
                                    }}
                                >
                                    <CalendarDays className="size-5" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="font-medium truncate">
                                        {event.title}
                                    </p>

                                    <p
                                        className="text-xs font-medium"
                                        style={{ color: category.color }}
                                    >
                                        {category.name}
                                    </p>

                                    {event.description && (
                                        <p className="text-sm text-muted-foreground truncate">
                                            {event.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Clock className="size-4" />
                                    {formatEventTime(event.eventTime)}
                                </div>

                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Editar ${event.title}`}
                                        onClick={() => onEdit(event)}
                                    >
                                        <SquarePen className="size-5 text-cronos" />
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive hover:text-destructive"
                                        aria-label={`Eliminar ${event.title}`}
                                        onClick={() => onDelete(event)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
