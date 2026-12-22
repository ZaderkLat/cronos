
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import type { ReactNode } from "react";
import type { CountdownEvent } from "../types/event";

import { eventRepository } from "@/lib/database/eventRepository";
import { notificationManager } from "@/features/notifications/services/notificationManager";
import type {
    NotificationPermissionStatus,
} from "@/features/notifications/services/notificationManager";
import { notificationPreferences } from "@/features/notifications/services/notificationsPreferences";

interface EventsContextType {
    events: CountdownEvent[];
    eventsLoading: boolean;
    eventsError: string | null;

    notificationPermissionStatus: NotificationPermissionStatus | null;

    createEvent: (event: CountdownEvent) => Promise<void>;
    updateEvent: (event: CountdownEvent) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
    rescheduleNotifications: () => Promise<void>;

    retryNotificationPermissions: () => Promise<void>;
    dismissNotificationPermissionDialog: () => void;
}

const EventsContext = createContext<EventsContextType | undefined>(
    undefined
);

interface EventsProviderProps {
    children: ReactNode;
}

export function EventsProvider({ children }: EventsProviderProps) {
    const [events, setEvents] = useState<CountdownEvent[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState<string | null>(null);

    const [notificationPermissionStatus, setNotificationPermissionStatus] =
        useState<NotificationPermissionStatus | null>(null);

    async function scheduleNotification(
        event: CountdownEvent
    ): Promise<NotificationPermissionStatus | null> {
        try {
            const reminderMinutes =
                notificationPreferences.getReminderMinutes();

            const status = await notificationManager.scheduleEvent(
                event,
                reminderMinutes
            );

            if (status !== "granted") {
                setNotificationPermissionStatus(status);
            }

            return status;
        } catch (error) {
            console.error(
                `No se pudo programar la notificación del evento ${event.id}:`,
                error
            );

            return null;
        }
    }

    async function cancelNotification(eventId: string) {
        try {
            await notificationManager.cancelEvent(eventId);
        } catch (error) {
            console.error(
                `No se pudo cancelar la notificación del evento ${eventId}:`,
                error
            );
        }
    }

    useEffect(() => {
        let active = true;

        async function loadEvents() {
            try {
                const storedEvents = await eventRepository.getAllEvents();

                if (!active) return;

                setEvents(storedEvents);

                // Programar secuencialmente para evitar solicitudes
                // simultáneas de permisos.
                for (const event of storedEvents) {
                    if (!active) break;

                    const status = await scheduleNotification(event);

                    if (status && status !== "granted") {
                        break;
                    }
                }
            } catch (error) {
                console.error("Error al cargar los eventos:", error);

                if (active) {
                    setEventsError("No se pudieron cargar los eventos.");
                }
            } finally {
                if (active) {
                    setEventsLoading(false);
                }
            }
        }

        loadEvents();

        return () => {
            active = false;
        };
    }, []);

    async function createEvent(event: CountdownEvent) {
        await eventRepository.createEvent(event);

        setEvents((current) => [...current, event]);

        await scheduleNotification(event);
    }

    async function updateEvent(event: CountdownEvent) {
        await eventRepository.updateEvent(event);

        setEvents((current) =>
            current.map((item) =>
                item.id === event.id ? event : item
            )
        );

        await scheduleNotification(event);
    }

    async function deleteEvent(id: string) {
        await eventRepository.deleteEvent(id);

        setEvents((current) =>
            current.filter((event) => event.id !== id)
        );

        await cancelNotification(id);
    }

    async function rescheduleNotifications() {
        for (const event of events) {
            const status = await scheduleNotification(event);

            if (status && status !== "granted") {
                break;
            }
        }
    }

    async function retryNotificationPermissions() {
        try {
            const status = await notificationManager.requestPermissions();

            if (status !== "granted") {
                setNotificationPermissionStatus(status);
                return;
            }

            setNotificationPermissionStatus(null);

            await rescheduleNotifications();
        } catch (error) {
            console.error(
                "No se pudieron comprobar los permisos de notificaciones:",
                error
            );
        }
    }

    function dismissNotificationPermissionDialog() {
        setNotificationPermissionStatus(null);
    }

    return (
        <EventsContext.Provider
            value={{
                events,
                eventsLoading,
                eventsError,
                notificationPermissionStatus,
                createEvent,
                updateEvent,
                deleteEvent,
                rescheduleNotifications,
                retryNotificationPermissions,
                dismissNotificationPermissionDialog,
            }}
        >
            {children}
        </EventsContext.Provider>
    );
}

export function useEvents() {
    const context = useContext(EventsContext);

    if (!context) {
        throw new Error(
            "useEvents debe utilizarse dentro de EventsProvider"
        );
    }

    return context;
}
