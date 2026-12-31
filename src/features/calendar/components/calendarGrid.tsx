
import type { IndividualEvent } from "@/features/countdowns/types/event";
import { getDateKey } from "../utils/calendar";
import { EVENT_CATEGORIES } from "@/features/countdowns/types/category";
type CalendarSelectionMode = "range" | "selected-dates";

interface CalendarGridProps {
    // Props actuales
    days: Date[];
    currentMonth: number;
    selectedDate: Date;
    today: Date;
    events: IndividualEvent[];
    onSelectDate: (date: Date) => void;

    // Nuevas props opcionales
    selectionMode?: CalendarSelectionMode;
    selectedDates?: string[];
    onToggleDate?: (date: Date) => void;
}

const weekdays = ["L", "M", "X", "J", "V", "S", "D"];

function getCategoryColor(categoryId: string): string {
    const category = EVENT_CATEGORIES.find(
        (item) => item.id === categoryId
    );

    return category?.color ?? "#94A3B8";
}
export function CalendarGrid({
    days,
    currentMonth,
    selectedDate,
    today,
    events,
    onSelectDate,
    selectionMode,
    selectedDates,
    onToggleDate,
}: CalendarGridProps) {
    const eventDates = new Set(
        events.map((event) => event.eventDate)
    );

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-7">
                {weekdays.map((day) => (
                    <div
                        key={day}
                        className="text-center text-sm font-medium text-muted-foreground"
                    >
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2">
                {days.map((day) => {
                    const dateKey = getDateKey(day);


                    const isSelected =
                        selectionMode === "selected-dates" || selectionMode === "range"
                            ? selectedDates?.includes(dateKey) ?? false
                            : dateKey === getDateKey(selectedDate);

                    const isToday =
                        dateKey === getDateKey(today);

                    const isCurrentMonth =
                        day.getMonth() === currentMonth;

                    const hasEvents = eventDates.has(dateKey);

                    const dayEvents = events.filter(
                        (event) => event.eventDate === dateKey
                    );

                    return (
                        <button
                            key={dateKey}
                            onClick={() => {
                                if (selectionMode === "selected-dates") {
                                    onToggleDate?.(day);
                                    return;
                                }

                                if (selectionMode === "range") {
                                    onToggleDate?.(day);
                                    return;
                                }

                                onSelectDate(day);
                            }}
                            aria-label={`${day.getDate()} de ${day.toLocaleString("es-CR", { month: "long" })}`}
                            aria-pressed={isSelected}
                            className="flex flex-col items-center gap-1 py-1"
                        >
                            <span
                                className={`
                                    size-9 flex items-center justify-center
                                    rounded-full text-sm transition-colors
                                    ${!isCurrentMonth ? "text-muted-foreground/40" : ""}
                                    ${isSelected ? "bg-cronos text-white font-semibold" : ""}
                                    ${isToday && !isSelected ? "border border-cronos text-cronos font-semibold" : ""}
                                    ${!isSelected && !isToday ? "hover:bg-accent" : ""}
                                `}
                            >
                                {day.getDate()}
                            </span>

                            <span className="flex gap-1 h-1">
                                {hasEvents &&
                                    dayEvents.slice(0, 3).map((event) => (
                                        <span
                                            key={event.id}
                                            className="size-1 rounded-full"
                                            style={{
                                                backgroundColor: getCategoryColor(event.category),
                                            }}
                                        />
                                    ))}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
