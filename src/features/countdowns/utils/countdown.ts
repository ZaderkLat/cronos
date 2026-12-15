
import { fromZonedTime } from "date-fns-tz";

export interface CountdownTime {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

export function getUserTimezone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function getEventTimestamp(
    eventDate: string,
    eventTime: string,
    timeZone: string
): number {
    const localDateTime = `${eventDate}T${eventTime}:00`;

    return fromZonedTime(localDateTime, timeZone).getTime();
}

export function getCountdown(
    eventDate: string,
    eventTime: string,
    timeZone: string
): CountdownTime | null {
    const eventTimestamp = getEventTimestamp(
        eventDate,
        eventTime,
        timeZone
    );

    const difference = eventTimestamp - Date.now();

    if (difference <= 0) {
        return null;
    }

    const totalSeconds = Math.floor(difference / 1000);

    return {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
    };
}
