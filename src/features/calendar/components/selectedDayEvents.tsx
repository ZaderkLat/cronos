
import { CalendarDays, Clock } from "lucide-react";
import type { CountdownEvent } from "@/features/countdowns/types/event";
import { formatEventTime, formatSelectedDate } from "../utils/calendar";

interface SelectedDayEventsProps {
    date: Date;
    events: CountdownEvent[];
}

export function SelectedDayEvents({
    date,
    events,
}: SelectedDayEventsProps) {
    const dayEvents = events
        .filter((event) => event.eventDate ===
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
        )
        .sort((a, b) => a.eventTime.localeCompare(b.eventTime));

    return (
        <section className="space-y-4  ">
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
                <div className="space-y-3 ">
                    {dayEvents.map((event) => (
                        <div
                            key={event.id}
                            className="flex items-center gap-3 rounded-lg border border-border p-3 bg-card"
                        >
                            <div className="rounded-lg bg-cronos/10 p-2">
                                <CalendarDays className="size-5 text-cronos" />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="font-medium truncate">
                                    {event.title}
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
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
