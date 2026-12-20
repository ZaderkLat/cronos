"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
    getCountdown,
    getUserTimezone,
    type CountdownTime,
} from "../utils/countdown";

interface CountdownTimerProps {
    eventDate: string;
    eventTime: string;
}

const timeUnits = [
    { key: "days", label: "Días" },
    { key: "hours", label: "Horas" },
    { key: "minutes", label: "Minutos" },
    { key: "seconds", label: "Segundos" },
] as const;

export function CountdownTimer({
    eventDate,
    eventTime,
}: CountdownTimerProps) {
    const [countdown, setCountdown] = useState<
        CountdownTime | null | undefined
    >(undefined);

    useEffect(() => {
        const updateCountdown = () => {
            const timezone = getUserTimezone();

            const remaining = getCountdown(
                eventDate,
                eventTime.slice(0, 5),
                timezone
            );

            setCountdown(remaining);
        };

        // Primera ejecución inmediata
        updateCountdown();

        // Actualización cada segundo
        const interval = setInterval(updateCountdown, 1000);

        // Limpiar el intervalo al desmontar o cambiar las dependencias
        return () => clearInterval(interval);
    }, [eventDate, eventTime]);

    if (countdown === undefined) {
        return (
            <div className="grid grid-cols-4 gap-2" aria-label="Calculando cuenta regresiva">
                {timeUnits.map(({ key, label }) => (
                    <div
                        key={key}
                        className="flex flex-col items-center gap-2 rounded-lg bg-muted p-3"
                    >
                        <Skeleton className="h-8 w-10" />
                        <Skeleton className="h-3 w-12" />
                    </div>
                ))}
            </div>
        );
    }

    if (countdown === null) {
        return (
            <p className="text-sm font-medium text-muted-foreground">
                El evento ya comenzó o finalizó.
            </p>
        );
    }

    return (
        <div className="grid grid-cols-4 gap-2">
            {timeUnits.map(({ key, label }) => (
                <div
                    key={key}
                    className="flex flex-col items-center rounded-lg bg-muted p-3"
                >
                    <span className="text-2xl font-bold tabular-nums text-foreground">
                        {String(countdown[key]).padStart(2, "0")}
                    </span>

                    <span className="text-xs text-muted-foreground">
                        {label}
                    </span>
                </div>
            ))}
        </div>
    );
}
