
import type { CountdownEvent } from "../types/event";
import { DateCard } from "./dateCard";

interface DateCardListProps {
    events: CountdownEvent[];
}

export function DateCardList({ events }: DateCardListProps) {
    if (events.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No tienes eventos registrados.
            </p>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
                <DateCard key={event.id} event={event} />
            ))}
        </div>
    );
}
