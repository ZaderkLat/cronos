import { DateCardList } from "@/features/countdowns/components/dateCardList";
import type { CountdownEvent } from "@/features/countdowns/types/event";
import { ThemeSwitch } from "@/components/layout/themeSwitch";
const events: CountdownEvent[] = [
    {
        id: "1",
        title: "Reunión",
        description: "Reunión de trabajo.",
        eventDate: "2026-12-15",
        eventTime: "18:00",
    },
    {
        id: "2",
        title: "Cumpleaños",
        description: "Celebración de cumpleaños.",
        eventDate: "2027-05-20",
        eventTime: "18:00",
    },
    {
        id: "3",
        title: "Vacaciones",
        description: "Inicio de vacaciones.",
        eventDate: "2027-12-01",
        eventTime: "08:00",
    },

];

export default function DashboardPage() {
    return (
        <main className="space-y-6 p-6">
            <h1 className="text-2xl font-bold text-cronos">
                Mis eventos
            </h1>
            <DateCardList events={events} />
        </main>
    );
}