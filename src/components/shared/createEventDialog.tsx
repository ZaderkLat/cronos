
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { CountdownEvent } from "@/features/countdowns/types/event";
import { useEvents } from "@/features/countdowns/context/eventsProvider";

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

interface CreateEventDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialDate: Date;
    event?: CountdownEvent | null;
}

function formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function CreateEventDialog({
    open,
    onOpenChange,
    initialDate,
    event,
}: CreateEventDialogProps) {
    const { createEvent, updateEvent } = useEvents();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [eventDate, setEventDate] = useState(formatDate(initialDate));
    const [eventTime, setEventTime] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;

        setTitle(event?.title ?? "");
        setDescription(event?.description ?? "");
        setEventDate(event?.eventDate ?? formatDate(initialDate));
        setEventTime(event?.eventTime ?? "");
        setError(null);
    }, [open, event, initialDate]);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!title.trim() || !eventDate || !eventTime) {
            setError("Completa todos los campos obligatorios.");
            return;
        }

        setSaving(true);
        setError(null);

        const savedEvent: CountdownEvent = {
            id: event?.id ?? crypto.randomUUID(),
            title: title.trim(),
            description: description.trim() || undefined,
            eventDate,
            eventTime,
        };

        try {
            if (event) {
                await updateEvent(savedEvent);
            } else {
                await createEvent(savedEvent);
            }

            onOpenChange(false);
        } catch (err) {
            console.error("Error al guardar el evento:", err);
            setError("No se pudo guardar el evento. Inténtalo de nuevo.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {event ? "Editar evento" : "Crear evento"}
                    </DialogTitle>

                    <DialogDescription>
                        {event
                            ? "Modifica los detalles de tu evento."
                            : "Introduce los detalles del evento que deseas recordar."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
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
                            {saving
                                ? "Guardando..."
                                : event
                                    ? "Guardar cambios"
                                    : "Guardar evento"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
