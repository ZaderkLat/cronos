
"use client";

import { useEffect, useState } from "react";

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

        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [eventDate, eventTime]);

    if (countdown === undefined) {
        return (
            <p className="text-sm text-muted-foreground">
                Calculando cuenta regresiva...
            </p>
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
