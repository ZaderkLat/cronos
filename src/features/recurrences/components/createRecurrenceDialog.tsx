
"use client";

import type { RecurrenceSeries } from "@/features/countdowns/types/recurrence";

import { useRecurrenceForm } from "@/features/recurrences/hooks/useRecurrenceForm";

import { RecurrenceBasicFields } from "@/features/recurrences/components/recurrenceForm/recurrenceBasicFields";
import { RecurrenceScheduleFields } from "@/features/recurrences/components/recurrenceForm/recurrenceScheduleFields";
import { RecurrenceRangeFields } from "@/features/recurrences/components/recurrenceForm/recurrenceRangeFields";
import { RecurrenceSelectedDates } from "@/features/recurrences/components/recurrenceForm/recurrenceSelectedDates";
import { RecurrenceIntervalFields } from "@/features/recurrences/components/recurrenceForm/recurrenceIntervalFields";
import { ReactivateOccurrenceDialog } from "@/features/recurrences/components/dialogs/reactivateOccurrenceDialog";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

interface CreateRecurrenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialSeries?: RecurrenceSeries | null;
}

export function CreateRecurrenceDialog({
    open,
    onOpenChange,
    initialSeries = null,
}: CreateRecurrenceDialogProps) {
    const {
        title,
        setTitle,
        description,
        setDescription,
        category,
        setCategory,
        type,
        setType,
        startDate,
        setStartDate,
        startTime,
        setStartTime,
        endDate,
        setEndDate,
        selectedDates,
        setSelectedDates,
        intervalValue,
        setIntervalValue,
        intervalUnit,
        setIntervalUnit,
        endType,
        setEndType,
        occurrenceCount,
        setOccurrenceCount,
        loadingOccurrences,
        saving,
        error,
        activeSelectedDates,
        inactiveSelectedDates,
        getOccurrenceForDate,
        removeSelectedDate,
        reactivateDate,
        handleSubmit,
        reactivationDialogOpen,
        setReactivationDialogOpen,
        matchingOccurrences,
        selectedOccurrenceIds,
        setSelectedOccurrenceIds,
        confirmReactivation,
        keepCurrentStatuses,
    } = useRecurrenceForm({
        open,
        initialSeries,
        onOpenChange,
    });

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {initialSeries
                                ? "Editar recurrencia"
                                : "Nueva recurrencia"}
                        </DialogTitle>

                        <DialogDescription>
                            {initialSeries
                                ? "Modifica la configuración de esta recurrencia."
                                : "Configura un evento que se repetirá automáticamente."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <RecurrenceBasicFields
                            category={category}
                            setCategory={setCategory}
                            title={title}
                            setTitle={setTitle}
                            description={description}
                            setDescription={setDescription}
                        />

                        <RecurrenceScheduleFields
                            type={type}
                            setType={setType}
                            startDate={startDate}
                            setStartDate={setStartDate}
                            startTime={startTime}
                            setStartTime={setStartTime}
                        />

                        {type === "range" && (
                            <RecurrenceRangeFields
                                startDate={startDate}
                                endDate={endDate}
                                setEndDate={setEndDate}
                            />
                        )}

                        {type === "selected-dates" && (
                            <RecurrenceSelectedDates
                                startDate={startDate}
                                selectedDates={selectedDates}
                                setSelectedDates={setSelectedDates}
                                activeSelectedDates={activeSelectedDates}
                                inactiveSelectedDates={inactiveSelectedDates}
                                loadingOccurrences={loadingOccurrences}
                                getOccurrenceForDate={getOccurrenceForDate}
                                removeSelectedDate={removeSelectedDate}
                                reactivateDate={reactivateDate}
                            />
                        )}

                        {type === "interval" && (
                            <RecurrenceIntervalFields
                                startDate={startDate}
                                intervalValue={intervalValue}
                                setIntervalValue={setIntervalValue}
                                intervalUnit={intervalUnit}
                                setIntervalUnit={setIntervalUnit}
                                endType={endType}
                                setEndType={setEndType}
                                endDate={endDate}
                                setEndDate={setEndDate}
                                occurrenceCount={occurrenceCount}
                                setOccurrenceCount={setOccurrenceCount}
                            />
                        )}

                        {error && (
                            <p className="text-sm text-destructive" role="alert">
                                {error}
                            </p>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={saving}
                            >
                                Cancelar
                            </Button>

                            <Button
                                type="submit"
                                disabled={saving || loadingOccurrences}
                            >
                                {saving
                                    ? "Guardando..."
                                    : initialSeries
                                        ? "Guardar cambios"
                                        : "Crear recurrencia"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ReactivateOccurrenceDialog
                open={reactivationDialogOpen}
                occurrences={matchingOccurrences}
                selectedOccurrenceIds={selectedOccurrenceIds}
                saving={saving}
                onOpenChange={setReactivationDialogOpen}
                onSelectedOccurrenceIdsChange={setSelectedOccurrenceIds}
                onConfirm={confirmReactivation}
                onKeepCurrent={keepCurrentStatuses}
            />
        </>
    );
}
