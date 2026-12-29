
"use client";

import { useMemo, useState } from "react";
import type { IndividualEvent } from "../types/event";

export type EventStatus = "all" | "upcoming" | "completed";

export type EventSort =
    | "date-asc"
    | "date-desc"
    | "name-asc";

interface UseEventFiltersProps {
    events: IndividualEvent[];
}

function getEventTimestamp(event: IndividualEvent): number {
    return new Date(
        `${event.eventDate}T${event.eventTime}:00`
    ).getTime();
}

export function useEventFilters({ events }: UseEventFiltersProps) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<EventStatus>("all");
    const [selectedCategories, setSelectedCategories] =
        useState<string[]>([]);
    const [sort, setSort] = useState<EventSort>("date-asc");

    const { upcomingEvents, completedEvents } = useMemo(() => {
        const now = Date.now();
        const normalizedSearch = search.trim().toLocaleLowerCase();

        const matchingEvents = events.filter((event) => {
            const matchesSearch =
                !normalizedSearch ||
                event.title.toLocaleLowerCase().includes(normalizedSearch) ||
                event.description?.toLocaleLowerCase().includes(normalizedSearch);

            const matchesCategory =
                selectedCategories.length === 0 ||
                selectedCategories.includes(event.category);

            return matchesSearch && matchesCategory;
        });

        const upcoming = matchingEvents.filter(
            (event) => getEventTimestamp(event) >= now
        );

        const completed = matchingEvents.filter(
            (event) => getEventTimestamp(event) < now
        );

        function sortEvents(
            items: IndividualEvent[],
            reverseDate: boolean
        ) {
            return [...items].sort((a, b) => {
                switch (sort) {
                    case "date-desc":
                        return getEventTimestamp(b) - getEventTimestamp(a);

                    case "name-asc":
                        return a.title.localeCompare(b.title, "es");

                    case "date-asc":
                    default:
                        return reverseDate
                            ? getEventTimestamp(b) - getEventTimestamp(a)
                            : getEventTimestamp(a) - getEventTimestamp(b);
                }
            });
        }

        return {
            upcomingEvents:
                status === "completed"
                    ? []
                    : sortEvents(upcoming, false),

            completedEvents:
                status === "upcoming"
                    ? []
                    : sortEvents(completed, true),
        };
    }, [events, search, status, selectedCategories, sort]);

    function toggleCategory(categoryId: string) {
        setSelectedCategories((current) =>
            current.includes(categoryId)
                ? current.filter((id) => id !== categoryId)
                : [...current, categoryId]
        );
    }

    function clearFilters() {
        setSearch("");
        setStatus("all");
        setSelectedCategories([]);
        setSort("date-asc");
    }

    const hasActiveFilters =
        search.trim() !== "" ||
        status !== "all" ||
        selectedCategories.length > 0;

    return {
        search,
        setSearch,
        status,
        setStatus,
        selectedCategories,
        toggleCategory,
        sort,
        setSort,
        upcomingEvents,
        completedEvents,
        hasActiveFilters,
        clearFilters,
    };
}
