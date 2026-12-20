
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

interface EventsContextType {
    events: CountdownEvent[];
    eventsLoading: boolean;
    eventsError: string | null;

    createEvent: (event: CountdownEvent) => Promise<void>;
    updateEvent: (event: CountdownEvent) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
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

    useEffect(() => {
        let active = true;

        async function loadEvents() {
            try {
                const storedEvents = await eventRepository.getAllEvents();

                if (active) {
                    setEvents(storedEvents);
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
    }

    async function updateEvent(event: CountdownEvent) {
        await eventRepository.updateEvent(event);

        setEvents((current) =>
            current.map((item) =>
                item.id === event.id ? event : item
            )
        );
    }

    async function deleteEvent(id: string) {
        await eventRepository.deleteEvent(id);

        setEvents((current) =>
            current.filter((event) => event.id !== id)
        );
    }

    return (
        <EventsContext.Provider
            value={{
                events,
                eventsLoading,
                eventsError,
                createEvent,
                updateEvent,
                deleteEvent,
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
