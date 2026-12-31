"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useEvents } from "@/features/countdowns/context/eventsProvider";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    EVENT_CATEGORIES,
    type EventCategory,
} from "@/features/countdowns/types/category";

import {
    RECURRENCE_TYPE,
    type RecurrenceType,
} from "@/features/countdowns/types/recurrenceTypes";

import type { IndividualEvent, RecurrenceEvent } from "@/features/countdowns/types/event";
import type { RecurrencesSettings } from "@/features/countdowns/types/recurrenceSettings"
import { RecurrenceCalendar } from "./recurrenceCalendar";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CATEGORY_ICONS } from "@/types/categoryIcons";

type CreateEventStep = "details" | "dates" | "review";

interface CreateEventDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialDate: Date;
}

function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: string): string {
    const [year, month, day] = date.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("es-CR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export function CreateEventDialog({
    open,
    onOpenChange,
    initialDate,
}: CreateEventDialogProps) {
    const {
        createEvent,
        notificationPermissionStatus,
        retryNotificationPermissions,
    } = useEvents();

    const [step, setStep] = useState<CreateEventStep>("details");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [eventDate, setEventDate] = useState(formatDate(initialDate));
    const [eventTime, setEventTime] = useState("");
    const [category, setCategory] = useState<EventCategory>("other");
    const [recurrenceType, setRecurrenceType] =
        useState<RecurrenceType>("unique");

    const [selectedDates, setSelectedDates] = useState<string[]>([]);
    const [rangeStart, setRangeStart] = useState<string | null>(null);
    const [rangeEnd, setRangeEnd] = useState<string | null>(null);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const categoryStyle =
        EVENT_CATEGORIES.find((item) => item.id === category) ??
        EVENT_CATEGORIES.find((item) => item.id === "other")!;

    const CategoryIcon =
        CATEGORY_ICONS[categoryStyle.id] ?? CATEGORY_ICONS["Shapes"];

    const recurrenceDates =
        recurrenceType === "range"
            ? rangeStart && rangeEnd
                ? (() => {
                    const dates: string[] = [];
                    const current = new Date(`${rangeStart}T00:00:00`);
                    const end = new Date(`${rangeEnd}T00:00:00`);

                    while (current <= end) {
                        dates.push(formatDate(current));
                        current.setDate(current.getDate() + 1);
                    }

                    return dates;
                })()
                : rangeStart
                    ? [rangeStart]
                    : []
            : recurrenceType === "selected-dates"
                ? [...selectedDates].sort()
                : [];

    const completeForm =
        title.trim().length > 0 &&
        eventDate.length > 0 &&
        eventTime.length > 0;

    useEffect(() => {
        if (!open) return;

        setStep("details");
        setTitle("");
        setDescription("");
        setEventDate(formatDate(initialDate));
        setEventTime("");
        setCategory("other");
        setRecurrenceType("unique");
        setSelectedDates([]);
        setRangeStart(null);
        setRangeEnd(null);
        setError(null);
    }, [open, initialDate]);

    useEffect(() => {
        if (notificationPermissionStatus === null) {
            setError((current) =>
                current?.startsWith("Necesitas conceder los permisos")
                    ? null
                    : current
            );
        }
    }, [notificationPermissionStatus]);

    function handleRecurrenceTypeChange(type: RecurrenceType) {
        setRecurrenceType(type);
        setSelectedDates([]);
        setRangeStart(null);
        setRangeEnd(null);
        setError(null);
    }

    function handleContinue() {
        if (!completeForm) {
            setError("Completa todos los campos obligatorios.");
            return;
        }

        setError(null);

        if (recurrenceType === "unique") return;

        setStep("dates");
    }

    function handleConfirmDates(dates: string[]) {
        if (dates.length === 0) {
            setError("Selecciona al menos una fecha para el evento.");
            return;
        }

        setError(null);
        setStep("review");
    }

    async function handleSubmitUnique(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!completeForm) {
            setError("Completa todos los campos obligatorios.");
            return;
        }

        if (recurrenceType !== "unique") {
            if (recurrenceDates.length === 0) {
                setError("Selecciona al menos una fecha para el evento.");
                setStep("dates");
                return;
            }

            return;
        }

        setSaving(true);
        setError(null);

        const newEvent: IndividualEvent = {
            id: crypto.randomUUID(),
            title: title.trim(),
            description: description.trim() || undefined,
            eventDate,
            eventTime,
            category,
            type: "individual",
        };

        try {
            const success = await createEvent(newEvent);

            if (success) {
                onOpenChange(false);
            } else {
                setError(
                    "Necesitas conceder los permisos de notificaciones y alarmas para guardar eventos."
                );
            }
        } catch (err) {
            console.error("Error al guardar el evento:", err);
            setError("No se pudo guardar el evento. Inténtalo de nuevo.");
        } finally {
            setSaving(false);
        }
    }

    async function handleSubmitRecurrence() {
        // Evitar envíos duplicados.
        if (saving) return;

        setError(null);

        try {
            // 1. Validar el tipo de evento.
            if (recurrenceType === "unique") {
                setError("El tipo de recurrencia no es válido.");
                return;
            }

            // 2. Validar los datos generales.
            const cleanTitle = title.trim();
            const cleanDescription = description.trim();

            if (!cleanTitle) {
                setError("El nombre del evento es obligatorio.");
                setStep("details");
                return;
            }

            if (cleanTitle.length > 100) {
                setError("El nombre del evento no puede superar los 100 caracteres.");
                setStep("details");
                return;
            }

            if (cleanDescription.length > 500) {
                setError("La descripción no puede superar los 500 caracteres.");
                setStep("details");
                return;
            }

            if (
                !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) ||
                formatDate(new Date(`${eventDate}T00:00:00`)) !== eventDate
            ) {
                setError("La fecha del evento no es válida.");
                setStep("details");
                return;
            }

            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(eventTime)) {
                setError("La hora del evento no es válida.");
                setStep("details");
                return;
            }

            // 3. Validar las fechas de recurrencia.
            if (recurrenceType === "range") {
                if (!rangeStart || !rangeEnd) {
                    setError("Selecciona la fecha inicial y final del rango.");
                    setStep("dates");
                    return;
                }

                if (
                    !/^\d{4}-\d{2}-\d{2}$/.test(rangeStart) ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(rangeEnd) ||
                    formatDate(new Date(`${rangeStart}T00:00:00`)) !== rangeStart ||
                    formatDate(new Date(`${rangeEnd}T00:00:00`)) !== rangeEnd
                ) {
                    setError("El rango contiene fechas no válidas.");
                    setStep("dates");
                    return;
                }

                if (rangeStart > rangeEnd) {
                    setError("La fecha inicial no puede ser posterior a la fecha final.");
                    setStep("dates");
                    return;
                }
            }

            if (recurrenceType === "selected-dates") {
                if (selectedDates.length === 0) {
                    setError("Selecciona al menos una fecha.");
                    setStep("dates");
                    return;
                }

                const invalidDate = selectedDates.some((date) => {
                    return (
                        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
                        formatDate(new Date(`${date}T00:00:00`)) !== date
                    );
                });

                if (invalidDate) {
                    setError("La selección contiene fechas no válidas.");
                    setStep("dates");
                    return;
                }
            }

            // 4. Preparar las fechas seleccionadas.
            const cleanSelectedDates = [...new Set(selectedDates)].sort();

            if (
                recurrenceType === "range" &&
                recurrenceDates.length === 0
            ) {
                setError("No se pudieron generar las fechas de recurrencia.");
                setStep("dates");
                return;
            }

            if (
                recurrenceType === "selected-dates" &&
                cleanSelectedDates.length === 0
            ) {
                setError("Selecciona al menos una fecha.");
                setStep("dates");
                return;
            }

            // 5. Evitar generar objetos mientras se está guardando.
            setSaving(true);

            const eventId = crypto.randomUUID();

            // 6. Crear el evento principal.
            const newRecurrence: RecurrenceEvent = {
                id: eventId,
                title: cleanTitle,
                description: cleanDescription || undefined,
                category,
                type: "recurrence",
            };

            // 7. Crear la configuración de recurrencia.
            const newRecurrencesSettings: RecurrencesSettings = {
                recurrenceId: crypto.randomUUID(),
                eventId,
                recurrenceType,

                ...(recurrenceType === "range" && {
                    startDate: rangeStart!,
                    endDate: rangeEnd!,
                }),

                ...(recurrenceType === "selected-dates" && {
                    selectedDates: cleanSelectedDates,
                }),

                ...(recurrenceType === "interval" && {
                    interval: {
                        value: 1,
                        unit: "days",
                    },
                }),
            };

            // 8. Comprobar los objetos generados.
            console.log("Nuevo evento recurrente:", newRecurrence);
            console.log("Configuración de recurrencia:", newRecurrencesSettings);

            // Aquí conectaremos posteriormente el guardado en Dexie.

        } catch (err) {
            console.error("Error al crear el evento recurrente:", err);
            setError("Ocurrió un error al preparar el evento. Inténtalo de nuevo.");
        } finally {
            setSaving(false);
        }
    }

    function handleClose(open: boolean) {
        if (saving) return;
        onOpenChange(open);
    }

    const stepTitle = {
        details: "Crear evento",
        dates: "Seleccionar fechas",
        review: "Revisar evento",
    };

    const stepDescription = {
        details: "Introduce los detalles del evento que deseas recordar.",
        dates: "Selecciona las fechas en las que se repetirá el evento.",
        review: "Revisa los datos y las fechas antes de confirmar.",
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{stepTitle[step]}</DialogTitle>
                    <DialogDescription>
                        {stepDescription[step]}
                    </DialogDescription>
                </DialogHeader>

                {step === "details" && (
                    <form onSubmit={handleSubmitUnique} className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="event-category" className="text-sm font-medium">
                                Categoría *
                            </label>

                            <select
                                id="event-category"
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value as EventCategory)
                                }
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
                            <label htmlFor="event-title" className="text-sm font-medium">
                                Nombre del evento *
                            </label>

                            <Input
                                id="event-title"
                                placeholder="Ej. Reunión de trabajo"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                maxLength={100}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="event-description" className="text-sm font-medium">
                                Descripción
                            </label>

                            <Textarea
                                id="event-description"
                                placeholder="Añade detalles sobre tu evento..."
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
                                value={recurrenceType}
                                onChange={(e) =>
                                    handleRecurrenceTypeChange(
                                        e.target.value as RecurrenceType
                                    )
                                }
                                required
                                className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {RECURRENCE_TYPE.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.label_es}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <label htmlFor="event-date" className="text-sm font-medium">
                                    Fecha *
                                </label>

                                <Input
                                    id="event-date"
                                    type="date"
                                    value={eventDate}
                                    onChange={(e) => setEventDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="event-time" className="text-sm font-medium">
                                    Hora *
                                </label>

                                <Input
                                    id="event-time"
                                    type="time"
                                    value={eventTime}
                                    onChange={(e) => setEventTime(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="space-y-2">
                                <p className="text-sm text-destructive" role="alert">
                                    {error}
                                </p>

                                {notificationPermissionStatus && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full"
                                        onClick={retryNotificationPermissions}
                                        disabled={saving}
                                    >
                                        {notificationPermissionStatus === "exact-alarm-denied"
                                            ? "Activar alarmas y recordatorios"
                                            : "Activar notificaciones"}
                                    </Button>
                                )}
                            </div>
                        )}

                        <DialogFooter>
                            <div className="grid w-full grid-cols-2 gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => handleClose(false)}
                                    disabled={saving}
                                >
                                    Cancelar
                                </Button>

                                {recurrenceType === "unique" ? (
                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={saving || !completeForm}
                                    >
                                        {saving ? "Guardando..." : "Guardar evento"}
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        className="w-full"
                                        onClick={handleContinue}
                                        disabled={!completeForm}
                                    >
                                        Continuar
                                    </Button>
                                )}
                            </div>
                        </DialogFooter>
                    </form>
                )}

                {step === "dates" && (
                    <RecurrenceCalendar
                        recurrenceType={recurrenceType}
                        selectedDates={selectedDates}
                        onSelectedDatesChange={setSelectedDates}
                        rangeStart={rangeStart}
                        rangeEnd={rangeEnd}
                        onRangeChange={(start, end) => {
                            setRangeStart(start);
                            setRangeEnd(end);
                        }}
                        onBack={() => setStep("details")}
                        onConfirm={handleConfirmDates}
                    />
                )}

                {step === "review" && (
                    <div className="space-y-5">
                        <div className="space-y-3">
                            <div className=" flex items-center justify-between gap-2">
                                <h3 className="text-sm font-semibold">
                                    Datos del evento
                                </h3>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setStep("details")}
                                >
                                    Editar datos
                                </Button>
                            </div>

                            <div className="flex items-start justify-between gap-3 border-t border-border pt-4">
                                <div className="min-w-0 flex-1 space-y-3">
                                    <div className="space-y-1">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Nombre del evento
                                        </p>

                                        <h3 className="text-lg font-semibold wrap-break-words">
                                            {title}
                                        </h3>
                                    </div>

                                    {description && (
                                        <div className="space-y-1">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Descripción
                                            </p>

                                            <p className="text-sm whitespace-pre-wrap wrap-break-words">
                                                {description}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div
                                    className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                                    style={{
                                        backgroundColor: `${categoryStyle.color}20`,
                                        color: categoryStyle.color,
                                    }}
                                >
                                    <CategoryIcon className="size-3.5" />
                                    <span>{categoryStyle.name}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 border-b border-border pb-3">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Tipo de recurrencia
                                    </p>
                                    <p className="text-sm font-medium">
                                        {RECURRENCE_TYPE.find(
                                            (item) => item.id === recurrenceType
                                        )?.label_es ?? recurrenceType}
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Hora
                                    </p>
                                    <p className="text-sm font-medium">
                                        {eventTime}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Fechas seleccionadas
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        {recurrenceDates.length}{" "}
                                        {recurrenceDates.length === 1
                                            ? "fecha"
                                            : "fechas"}
                                    </p>
                                </div>
                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setStep("dates")}
                                    >
                                        Editar fechas
                                    </Button>
                                </div>
                            </div>

                            <div className="max-h-56 overflow-y-auto rounded-md border border-border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted">
                                        <tr className="border-b border-border">
                                            <th className="w-12 px-3 py-2 text-left font-medium text-muted-foreground">
                                                #
                                            </th>
                                            <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                                                Fecha
                                            </th>
                                            <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                                                Hora
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {recurrenceDates.map((date, index) => (
                                            <tr
                                                key={date}
                                                className="border-b border-border last:border-0"
                                            >
                                                <td className="px-3 py-2.5 text-muted-foreground tabular-nums">
                                                    {index + 1}
                                                </td>
                                                <td className="px-3 py-2.5 capitalize">
                                                    {formatDisplayDate(date)}
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums">
                                                    {eventTime}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>


                        </div>

                        {error && (
                            <p className="text-sm text-destructive" role="alert">
                                {error}
                            </p>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                className="w-full"
                                disabled={saving}
                                onClick={handleSubmitRecurrence}
                            >
                                Confirmar
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}