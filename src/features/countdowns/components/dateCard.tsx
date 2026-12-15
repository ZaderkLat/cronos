import { CalendarDays, Clock, Trash, SquarePen } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import type { CountdownEvent } from "../types/event";
import { CountdownTimer } from "./countdownTimer";
import { Button } from "@/components/ui/button";

interface DateCardProps {
    event: CountdownEvent;
}

export function DateCard({ event }: DateCardProps) {
    const date = new Date(`${event.eventDate}T00:00:00Z`);

    const formattedDate = new Intl.DateTimeFormat("es-CR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(date);

    const [hours, minutes] = event.eventTime
        .slice(0, 5)
        .split(":")
        .map(Number);

    const time = new Date(Date.UTC(2000, 0, 1, hours, minutes));

    const formattedTime = new Intl.DateTimeFormat("es-CR", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
    }).format(time);

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="font-bold">
                            {event.title}
                        </CardTitle>

                        {event.description && (
                            <CardDescription>
                                {event.description}
                            </CardDescription>
                        )}
                    </div>

                    <div className="flex flex-row rounded-lg p-1 gap-1.5">
                        <Button
                            className="h-6 w-6 transition-transform hover:-translate-y-0.5 hover:bg-transparent active:bg-transparent"
                            variant="ghost"
                            size="icon"
                        >
                            <CalendarDays className="size-6 text-foreground" />
                        </Button>

                        <Button
                            className="h-6 w-6 transition-transform hover:-translate-y-0.5 hover:bg-transparent active:bg-transparent"
                            variant="ghost"
                            size="icon"
                        >
                            <Trash className="size-6 text-destructive" />
                        </Button>

                        <Button
                            className="h-6 w-6 transition-transform hover:-translate-y-0.5 hover:bg-transparent active:bg-transparent"
                            variant="ghost"
                            size="icon"
                        >
                            <SquarePen className="size-6 text-cronos" />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-x-5 gap-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="size-4" />
                        <span>{formattedDate}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="size-4" />
                        <span>{formattedTime}</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-medium">
                        Tiempo restante
                    </p>

                    <CountdownTimer
                        eventDate={event.eventDate}
                        eventTime={event.eventTime}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
