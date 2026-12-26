
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useRecurrences } from "@/features/recurrences/context/recurrencesProvider";

import {
    EVENT_CATEGORIES,
    type EventCategory,
} from "@/features/countdowns/types/category";

import type {
    RecurrenceSeries,
    RecurrenceType,
    RecurrenceIntervalUnit,
    RecurrenceEndType,
} from "@/features/countdowns/types/recurrence";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface CreateRecurrenceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function CreateRecurrenceDialog({
    open,
    onOpenChange,
}: CreateRecurrenceDialogProps) {
    const { createSeries } = useRecurrences();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<EventCategory>("other");

    const [type, setType] = useState<RecurrenceType>("range");
    const [startDate, setStartDate] = useState(formatDate(new Date()));
    const [startTime, setStartTime] = useState("");

    const [endDate, setEndDate] = useState("");
    const [selectedDates, setSelectedDates] = useState<string[]>([]);

    const [intervalValue, setIntervalValue] = useState("1");
    const [intervalUnit, setIntervalUnit] =
        useState<RecurrenceIntervalUnit>("days");

    const [endType, setEndType] =
        useState<RecurrenceEndType>("date");
    const [occurrenceCount, setOccurrenceCount] = useState("10");

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        setTitle("");
        setDescription("");
        setCategory("other");
        setType("range");
        setStartDate(formatDate(new Date()));
        setStartTime("");
        setEndDate("");
        setSelectedDates([]);
        setIntervalValue("1");
        setIntervalUnit("days");
        setEndType("date");
        setOccurrenceCount("10");
        setError(null);
    }, [open]);


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!title.trim() || !startDate || !startTime) {
            setError("Completa todos los campos obligatorios.");
            return;
        }

        if (type === "range" && (!endDate || endDate < startDate)) {
            setError("La fecha final debe ser igual o posterior a la inicial.");
            return;
        }

        if (type === "selected-dates") {
            if (selectedDates.length === 0) {
                setError("Selecciona al menos una fecha.");
                return;
            }

            if (selectedDates.some((date) => date < startDate)) {
                setError("Las fechas seleccionadas no pueden ser anteriores al inicio.");
                return;
            }
        }

        if (type === "interval") {
            const value = Number(intervalValue);

            if (!Number.isInteger(value) || value <= 0) {
                setError("El intervalo debe ser un número entero mayor que cero.");
                return;
            }

            if (
                endType === "date" &&
                (!endDate || endDate < startDate)
            ) {
                setError("La fecha final debe ser igual o posterior a la inicial.");
                return;
            }

            if (
                endType === "count" &&
                (!Number.isInteger(Number(occurrenceCount)) ||
                    Number(occurrenceCount) <= 0)
            ) {
                setError("La cantidad de ocurrencias debe ser mayor que cero.");
                return;
            }
        }

        const newSeries: RecurrenceSeries = {
            id: crypto.randomUUID(),
            title: title.trim(),
            description: description.trim() || undefined,
            category,
            type,
            startDate,
            startTime,
            status: "active",
            createdAt: Date.now(),

            ...(type === "range" && {
                endDate,
            }),

            ...(type === "selected-dates" && {
                selectedDates: [...selectedDates],
            }),

            ...(type === "interval" && {
                interval: {
                    value: Number(intervalValue),
                    unit: intervalUnit,
                },
                endType,
                ...(endType === "date" && { endDate }),
                ...(endType === "count" && {
                    occurrenceCount: Number(occurrenceCount),
                }),
            }),
        };

        setSaving(true);
        setError(null);

        try {
            await createSeries(newSeries);
            onOpenChange(false);
        } catch (err) {
            console.error("Error al crear la recurrencia:", err);
            setError("No se pudo crear la recurrencia. Inténtalo nuevamente.");
        } finally {
            setSaving(false);
        }
    }


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Nueva recurrencia</DialogTitle>
                    <DialogDescription>
                        Configura un evento que se repetirá automáticamente.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="space-y-2">
                        <label htmlFor="recurrence-category" className="text-sm font-medium">
                            Categoría *
                        </label>

                        <select
                            id="recurrence-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value as EventCategory)}
                            required
                            className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {EVENT_CATEGORIES.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="recurrence-title" className="text-sm font-medium">
                            Nombre del evento *
                        </label>

                        <Input
                            id="recurrence-title"
                            placeholder="Ej. Tomar medicamento"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            maxLength={100}
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="recurrence-description" className="text-sm font-medium">
                            Descripción
                        </label>

                        <Textarea
                            id="recurrence-description"
                            placeholder="Añade detalles sobre el evento..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            maxLength={500}
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="recurrence-type" className="text-sm font-medium">
                            Tipo de recurrencia *
                        </label>

                        <select
                            id="recurrence-type"
                            value={type}
                            onChange={(e) => setType(e.target.value as RecurrenceType)}
                            className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="range">Rango de fechas</option>
                            <option value="selected-dates">Fechas seleccionadas</option>
                            <option value="interval">Intervalo de tiempo</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <label htmlFor="recurrence-start-date" className="text-sm font-medium">
                                Fecha inicial *
                            </label>

                            <Input
                                id="recurrence-start-date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="recurrence-start-time" className="text-sm font-medium">
                                Hora *
                            </label>

                            <Input
                                id="recurrence-start-time"
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {type === "range" && (
                        <div className="space-y-2">
                            <label htmlFor="recurrence-end-date" className="text-sm font-medium">
                                Fecha final *
                            </label>

                            <Input
                                id="recurrence-end-date"
                                type="date"
                                min={startDate}
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                required
                            />

                            <p className="text-xs text-muted-foreground">
                                Se generará una ocurrencia diaria desde la fecha inicial
                                hasta la fecha final.
                            </p>
                        </div>
                    )}

                    {type === "selected-dates" && (
                        <div className="space-y-2">
                            <label htmlFor="recurrence-selected-date" className="text-sm font-medium">
                                Seleccionar fechas *
                            </label>

                            <Input
                                id="recurrence-selected-date"
                                type="date"
                                min={startDate}
                                onChange={(e) => {
                                    const date = e.target.value;

                                    if (date && !selectedDates.includes(date)) {
                                        setSelectedDates((current) =>
                                            [...current, date].sort()
                                        );
                                    }
                                }}
                            />

                            {selectedDates.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {selectedDates.map((date) => (
                                        <button
                                            key={date}
                                            type="button"
                                            onClick={() =>
                                                setSelectedDates((current) =>
                                                    current.filter((item) => item !== date)
                                                )
                                            }
                                            className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                                        >
                                            {date} ×
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    Todavía no has seleccionado fechas.
                                </p>
                            )}
                        </div>
                    )}

                    {type === "interval" && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label htmlFor="recurrence-interval-value" className="text-sm font-medium">
                                        Repetir cada *
                                    </label>

                                    <Input
                                        id="recurrence-interval-value"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={intervalValue}
                                        onChange={(e) => setIntervalValue(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="recurrence-interval-unit" className="text-sm font-medium">
                                        Unidad *
                                    </label>

                                    <select
                                        id="recurrence-interval-unit"
                                        value={intervalUnit}
                                        onChange={(e) =>
                                            setIntervalUnit(e.target.value as RecurrenceIntervalUnit)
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
                                <label htmlFor="recurrence-end-type" className="text-sm font-medium">
                                    Finalizar recurrencia *
                                </label>

                                <select
                                    id="recurrence-end-type"
                                    value={endType}
                                    onChange={(e) =>
                                        setEndType(e.target.value as RecurrenceEndType)
                                    }
                                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
                                >
                                    <option value="date">En una fecha</option>
                                    <option value="count">Después de cierta cantidad de ocurrencias</option>
                                    <option value="never">Nunca</option>
                                </select>
                            </div>

                            {endType === "date" && (
                                <div className="space-y-2">
                                    <label htmlFor="recurrence-interval-end-date" className="text-sm font-medium">
                                        Fecha final *
                                    </label>

                                    <Input
                                        id="recurrence-interval-end-date"
                                        type="date"
                                        min={startDate}
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                            {endType === "count" && (
                                <div className="space-y-2">
                                    <label htmlFor="recurrence-count" className="text-sm font-medium">
                                        Cantidad de ocurrencias *
                                    </label>

                                    <Input
                                        id="recurrence-count"
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={occurrenceCount}
                                        onChange={(e) => setOccurrenceCount(e.target.value)}
                                        required
                                    />
                                </div>
                            )}
                        </div>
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

                        <Button type="submit" disabled={saving}>
                            {saving ? "Guardando..." : "Crear recurrencia"}
                        </Button>
                    </DialogFooter>

                </form>
            </DialogContent>
        </Dialog>
    );
}
