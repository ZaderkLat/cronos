
import type {
    RecurrenceType,
} from "@/features/countdowns/types/recurrence";
import { Input } from "@/components/ui/input";

interface RecurrenceScheduleFieldsProps {
    type: RecurrenceType;
    setType: (value: RecurrenceType) => void;
    startDate: string;
    setStartDate: (value: string) => void;
    startTime: string;
    setStartTime: (value: string) => void;
}

export function RecurrenceScheduleFields({
    type,
    setType,
    startDate,
    setStartDate,
    startTime,
    setStartTime,
}: RecurrenceScheduleFieldsProps) {
    return (
        <>
            <div className="space-y-2">
                <label className="text-sm font-medium">
                    Tipo de recurrencia *
                </label>

                <select
                    value={type}
                    onChange={(event) =>
                        setType(event.target.value as RecurrenceType)
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <option value="range">Rango de fechas</option>
                    <option value="selected-dates">Fechas seleccionadas</option>
                    <option value="interval">Intervalo de tiempo</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-start-date"
                        className="text-sm font-medium"
                    >
                        Fecha inicial *
                    </label>

                    <Input
                        id="recurrence-start-date"
                        type="date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-start-time"
                        className="text-sm font-medium"
                    >
                        Hora *
                    </label>

                    <Input
                        id="recurrence-start-time"
                        type="time"
                        value={startTime}
                        onChange={(event) => setStartTime(event.target.value)}
                        required
                    />
                </div>
            </div>
        </>
    );
}
