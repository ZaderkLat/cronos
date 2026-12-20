
"use client";

import { DateCardList } from "@/features/countdowns/components/dateCardList";
import { useEvents } from "@/features/countdowns/context/eventsProvider";

export default function DashboardPage() {
    const {
        events,
        eventsLoading,
        eventsError,
    } = useEvents();

    return (
        <main className="space-y-4 p-4 overflow-y-auto">
            <h1 className="text-2xl font-bold">
                Mis eventos
            </h1>

            <DateCardList
                events={events}
                eventsLoading={eventsLoading}
                eventsError={eventsError}
            />
        </main>
    );
}
