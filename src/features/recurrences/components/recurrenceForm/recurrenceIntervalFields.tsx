
import type {
    RecurrenceIntervalUnit,
    RecurrenceEndType,
} from "@/features/countdowns/types/recurrence";

import { Input } from "@/components/ui/input";

interface RecurrenceIntervalFieldsProps {
    startDate: string;
    intervalValue: string;
    setIntervalValue: (value: string) => void;
    intervalUnit: RecurrenceIntervalUnit;
    setIntervalUnit: (value: RecurrenceIntervalUnit) => void;
    endType: RecurrenceEndType;
    setEndType: (value: RecurrenceEndType) => void;
    endDate: string;
    setEndDate: (value: string) => void;
    occurrenceCount: string;
    setOccurrenceCount: (value: string) => void;
}

export function RecurrenceIntervalFields({
    startDate,
    intervalValue,
    setIntervalValue,
    intervalUnit,
    setIntervalUnit,
    endType,
    setEndType,
    endDate,
    setEndDate,
    occurrenceCount,
    setOccurrenceCount,
}: RecurrenceIntervalFieldsProps) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-interval-value"
                        className="text-sm font-medium"
                    >
                        Repetir cada *
                    </label>

                    <Input
                        id="recurrence-interval-value"
                        type="number"
                        min="1"
                        step="1"
                        value={intervalValue}
                        onChange={(event) =>
                            setIntervalValue(event.target.value)
                        }
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-interval-unit"
                        className="text-sm font-medium"
                    >
                        Unidad *
                    </label>

                    <select
                        id="recurrence-interval-unit"
                        value={intervalUnit}
                        onChange={(event) =>
                            setIntervalUnit(
                                event.target.value as RecurrenceIntervalUnit
                            )
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
                    >
                        <option value="minutes">Minutos</option>
                        <option value="hours">Horas</option>
                        <option value="days">Días</option>
                        <option value="weeks">Semanas</option>
                    </select>
                </div>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="recurrence-end-type"
                    className="text-sm font-medium"
                >
                    Finalizar recurrencia *
                </label>

                <select
                    id="recurrence-end-type"
                    value={endType}
                    onChange={(event) =>
                        setEndType(event.target.value as RecurrenceEndType)
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
                >
                    <option value="date">En una fecha</option>
                    <option value="count">
                        Después de cierta cantidad de ocurrencias
                    </option>
                    <option value="never">Nunca</option>
                </select>
            </div>

            {endType === "date" && (
                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-interval-end-date"
                        className="text-sm font-medium"
                    >
                        Fecha final *
                    </label>

                    <Input
                        id="recurrence-interval-end-date"
                        type="date"
                        min={startDate}
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
                        required
                    />
                </div>
            )}

            {endType === "count" && (
                <div className="space-y-2">
                    <label
                        htmlFor="recurrence-count"
                        className="text-sm font-medium"
                    >
                        Cantidad de ocurrencias *
                    </label>

                    <Input
                        id="recurrence-count"
                        type="number"
                        min="1"
                        step="1"
                        value={occurrenceCount}
                        onChange={(event) =>
                            setOccurrenceCount(event.target.value)
                        }
                        required
                    />
                </div>
            )}
        </div>
    );
}
