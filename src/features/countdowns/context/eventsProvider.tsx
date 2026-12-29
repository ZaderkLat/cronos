"use client";

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { App } from "@capacitor/app";
import type { ReactNode } from "react";
import type { IndividualEvent } from "../types/event";

import { eventRepository } from "@/lib/database/eventRepository";
import { notificationManager } from "@/features/notifications/services/notificationManager";
import type {
    NotificationPermissionStatus,
} from "@/features/notifications/services/notificationManager";
import { notificationPreferences } from "@/features/notifications/services/notificationsPreferences";

interface EventsContextType {
    events: IndividualEvent[];
    eventsLoading: boolean;
    eventsError: string | null;

    notificationPermissionStatus: NotificationPermissionStatus | null;

    createEvent: (event: IndividualEvent) => Promise<boolean>;
    updateEvent: (event: IndividualEvent) => Promise<boolean>;
    deleteEvent: (id: string) => Promise<void>;
    rescheduleNotifications: () => Promise<void>;

    checkNotificationPermissions: () => Promise<void>;
    retryNotificationPermissions: () => Promise<void>;
    initializeNotificationPermissions: () => Promise<void>;
}

const EventsContext = createContext<EventsContextType | undefined>(
    undefined
);

interface EventsProviderProps {
    children: ReactNode;
}

export function EventsProvider({ children }: EventsProviderProps) {
    const [events, setEvents] = useState<IndividualEvent[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState<string | null>(null);
    const hasAttemptedInitialPermissionRequest = useRef(false);
    const [notificationPermissionStatus, setNotificationPermissionStatus] =
        useState<NotificationPermissionStatus | null>(null);

    useEffect(() => {
        let active = true;

        let listener: { remove: () => Promise<void> } | undefined;

        App.addListener("appStateChange", async ({ isActive }) => {
            if (isActive) {
                await checkNotificationPermissions();
            }
        }).then((handle) => {
            if (active) {
                listener = handle;
            } else {
                void handle.remove();
            }
        });

        return () => {
            active = false;
            void listener?.remove();
        };
    }, []);

    async function scheduleNotification(
        event: IndividualEvent
    ): Promise<NotificationPermissionStatus | null> {
        try {
            const reminderMinutes =
                notificationPreferences.getReminderMinutes();

            const status = await notificationManager.scheduleEvent(
                event,
                reminderMinutes
            );

            return status;
        } catch (error) {
            console.error(
                `No se pudo programar la notificación del evento ${event.id}:`,
                error
            );

            return null;
        }
    }
    async function initializeNotificationPermissions() {
        if (hasAttemptedInitialPermissionRequest.current) {
            return;
        }

        hasAttemptedInitialPermissionRequest.current = true;

        try {
            const status = await notificationManager.requestPermissions();

            setNotificationPermissionStatus(
                status === "granted" ? null : status
            );

            if (status === "granted") {
                await rescheduleNotifications();
            }
        } catch (error) {
            console.error(
                "No se pudieron solicitar los permisos de notificaciones:",
                error
            );
        }
    }
    async function checkNotificationPermissions() {
        try {
            const status = await notificationManager.checkPermissions();

            setNotificationPermissionStatus(
                status === "granted" ? null : status
            );

            if (status === "granted") {
                await rescheduleNotifications();
            }
        } catch (error) {
            console.error(
                "No se pudieron comprobar los permisos:",
                error
            );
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

    async function createEvent(event: IndividualEvent): Promise<boolean> {
        const status = await notificationManager.retryPermissions();

        if (status !== "granted") {
            setNotificationPermissionStatus(status);
            return false;
        }

        setNotificationPermissionStatus(null);

        await eventRepository.createEvent(event);

        setEvents((current) => [...current, event]);

        await scheduleNotification(event);

        return true;
    }

    async function updateEvent(event: IndividualEvent): Promise<boolean> {
        const status = await notificationManager.retryPermissions();

        if (status !== "granted") {
            setNotificationPermissionStatus(status);
            return false;
        }

        setNotificationPermissionStatus(null);

        await eventRepository.updateEvent(event);

        setEvents((current) =>
            current.map((item) =>
                item.id === event.id ? event : item
            )
        );

        await scheduleNotification(event);

        return true;
    }

    async function deleteEvent(id: string) {
        await eventRepository.deleteEvent(id);

        setEvents((current) =>
            current.filter((event) => event.id !== id)
        );

        await cancelNotification(id);
    }

    async function rescheduleNotifications() {
        try {
            const storedEvents = await eventRepository.getAllEvents();

            for (const event of storedEvents) {
                const status = await scheduleNotification(event);

                if (status && status !== "granted") {
                    break;
                }
            }
        } catch (error) {
            console.error(
                "No se pudieron reprogramar las notificaciones:",
                error
            );
        }
    }

    async function retryNotificationPermissions() {
        try {
            const status = await notificationManager.retryPermissions();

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
                initializeNotificationPermissions,
                checkNotificationPermissions,
                retryNotificationPermissions,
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
