
import { Input } from "@/components/ui/input";

interface RecurrenceRangeFieldsProps {
    startDate: string;
    endDate: string;
    setEndDate: (value: string) => void;
}

export function RecurrenceRangeFields({
    startDate,
    endDate,
    setEndDate,
}: RecurrenceRangeFieldsProps) {
    return (
        <div className="space-y-2">
            <label
                htmlFor="recurrence-end-date"
                className="text-sm font-medium"
            >
                Fecha final *
            </label>

            <Input
                id="recurrence-end-date"
                type="date"
                min={startDate}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                required
            />

            <p className="text-xs text-muted-foreground">
                Se generará una ocurrencia diaria desde la fecha inicial hasta
                la fecha final.
            </p>
        </div>
    );
}
