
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

import {
    EVENT_CATEGORIES,
    type EventCategory,
} from "@/features/countdowns/types/category";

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
    const {
        createEvent,
        updateEvent,
        notificationPermissionStatus,
        retryNotificationPermissions,
    } = useEvents();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [eventDate, setEventDate] = useState(formatDate(initialDate));
    const [eventTime, setEventTime] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [category, setCategory] = useState<EventCategory>("other");

    useEffect(() => {
        if (!open) return;

        setTitle(event?.title ?? "");
        setDescription(event?.description ?? "");
        setEventDate(event?.eventDate ?? formatDate(initialDate));
        setEventTime(event?.eventTime ?? "");
        setCategory(event?.category ?? "other");
        setError(null);
    }, [open, event, initialDate]);

    useEffect(() => {
        if (notificationPermissionStatus === null) {
            setError((current) =>
                current?.startsWith("Necesitas conceder los permisos")
                    ? null
                    : current
            );
        }
    }, [notificationPermissionStatus]);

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
            category,
        };

        try {
            const success = event
                ? await updateEvent(savedEvent)
                : await createEvent(savedEvent);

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
                    <div className="space-y-2 ">
                        <label htmlFor="event-category" className="text-sm font-medium">
                            Categoría *
                        </label>

                        <select
                            id="event-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value as EventCategory)}
                            required
                            className="flex h-10 w-full rounded-md border border-input bg-card 
                            px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {EVENT_CATEGORIES.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2 ">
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
