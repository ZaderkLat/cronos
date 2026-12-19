
import { CalendarView } from "@/features/calendar/components/calendarView";
import type { CountdownEvent } from "@/features/countdowns/types/event";
import { Button } from "@/components/ui/button";
const events: CountdownEvent[] = [
    {
        id: "1",
        title: "Reunión de trabajo",
        description: "Revisión del proyecto.",
        eventDate: "2026-12-15",
        eventTime: "18:00",
    },
    {
        id: "2",
        title: "Entrega de proyecto",
        description: "Entrega final.",
        eventDate: "2026-12-15",
        eventTime: "20:00",
    },
    {
        id: "4",
        title: "Entrega de proyecto",
        description: "Entrega final.",
        eventDate: "2026-12-15",
        eventTime: "20:00",
    },
    {
        id: "5",
        title: "Entrega de proyecto",
        description: "Entrega final.",
        eventDate: "2026-12-15",
        eventTime: "20:00",
    },
    {
        id: "3",
        title: "Cumpleaños",
        eventDate: "2026-12-20",
        eventTime: "16:00",
    },
];

export default function CalendarPage() {
    return (
        <main className="flex-1 min-h-0 flex flex-col gap-4 overflow-hidden p-4">


            <CalendarView events={events} />
        </main>
    );
}