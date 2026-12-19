
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonth } from "../utils/calendar";

interface CalendarHeaderProps {
    currentMonth: Date;
    onPreviousMonth: () => void;
    onNextMonth: () => void;
    onToday: () => void;
}

export function CalendarHeader({
    currentMonth,
    onPreviousMonth,
    onNextMonth,
    onToday,
}: CalendarHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold capitalize">
                {formatMonth(currentMonth)}
            </h2>

            <div className="flex items-center gap-1">
                <button
                    onClick={onToday}
                    className="text-sm text-cronos hover:underline px-2"
                >
                    Hoy
                </button>

                <button
                    onClick={onPreviousMonth}
                    aria-label="Mes anterior"
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                >
                    <ChevronLeft className="size-5" />
                </button>

                <button
                    onClick={onNextMonth}
                    aria-label="Mes siguiente"
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                >
                    <ChevronRight className="size-5" />
                </button>
            </div>
        </div>
    );
}
