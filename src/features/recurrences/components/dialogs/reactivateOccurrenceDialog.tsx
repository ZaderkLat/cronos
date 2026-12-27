
"use client";

import type { RecurrenceOccurrence } from "@/features/countdowns/types/recurrence";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

export type OccurrenceWithSchedule = RecurrenceOccurrence & {
    effectiveDate: string;
    effectiveTime: string;
    isModified: boolean;
    isCancelled: boolean;
};

interface ReactivateOccurrenceDialogProps {
    open: boolean;
    occurrences: OccurrenceWithSchedule[];
    selectedOccurrenceIds: string[];
    saving?: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectedOccurrenceIdsChange: (ids: string[]) => void;
    onConfirm: () => void;
    onKeepCurrent: () => void;
}

function formatDate(date: string): string {
    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("es-CR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number);

    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
        "es-CR",
        {
            hour: "numeric",
            minute: "2-digit",
        }
    );
}

function getStatusLabel(
    occurrence: OccurrenceWithSchedule
): string {
    if (occurrence.isCancelled || occurrence.status === "cancelled") {
        return "Cancelada";
    }

    switch (occurrence.status) {
        case "completed":
            return "Completada";
        case "skipped":
            return "Omitida";
        case "pending":
            return "Pendiente";
        default:
            return "Sin estado";
    }
}

export function ReactivateOccurrenceDialog({
    open,
    occurrences,
    selectedOccurrenceIds,
    saving = false,
    onOpenChange,
    onSelectedOccurrenceIdsChange,
    onConfirm,
    onKeepCurrent,
}: ReactivateOccurrenceDialogProps) {
    function toggleOccurrence(id: string) {
        const isSelected = selectedOccurrenceIds.includes(id);

        onSelectedOccurrenceIdsChange(
            isSelected
                ? selectedOccurrenceIds.filter(
                    (selectedId) => selectedId !== id
                )
                : [...selectedOccurrenceIds, id]
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        Ocurrencias existentes
                    </DialogTitle>

                    <DialogDescription>
                        Algunas fechas de la nueva configuración ya tienen
                        ocurrencias registradas. Puedes seleccionar cuáles
                        deseas volver a poner como pendientes.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3">
                    {occurrences.map((occurrence) => {
                        const isSelected =
                            selectedOccurrenceIds.includes(occurrence.id);

                        return (
                            <label
                                key={occurrence.id}
                                className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    disabled={saving}
                                    onChange={() =>
                                        toggleOccurrence(occurrence.id)
                                    }
                                    className="mt-1 size-4 shrink-0 accent-primary"
                                />

                                <span className="min-w-0 flex-1 space-y-1">
                                    <span className="block font-medium">
                                        {formatDate(occurrence.effectiveDate)}
                                    </span>

                                    <span className="block text-sm text-muted-foreground">
                                        {formatTime(occurrence.effectiveTime)}
                                    </span>

                                    <span className="block text-xs text-muted-foreground">
                                        Estado actual:{" "}
                                        {getStatusLabel(occurrence)}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>

                <DialogFooter className="flex-col gap-2 sm:flex-row">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onKeepCurrent}
                        disabled={saving}
                    >
                        Conservar estados actuales
                    </Button>

                    <Button
                        type="button"
                        onClick={onConfirm}
                        disabled={
                            saving || selectedOccurrenceIds.length === 0
                        }
                    >
                        {saving
                            ? "Guardando..."
                            : `Reactivar seleccionadas (${selectedOccurrenceIds.length})`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
