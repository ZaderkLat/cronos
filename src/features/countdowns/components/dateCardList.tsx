
"use client";

import { useState } from "react";

import type { CountdownEvent } from "../types/event";
import { DateCard } from "./dateCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/features/countdowns/context/eventsProvider";
import { CreateEventDialog } from "@/components/shared/createEventDialog";
import { Button } from "@/components/ui/button";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DateCardListProps {
    events: CountdownEvent[];
    eventsLoading?: boolean;
    eventsError?: string | null;
}

export function DateCardList({
    events,
    eventsLoading,
    eventsError,
}: DateCardListProps) {
    const { deleteEvent } = useEvents();

    const [editingEvent, setEditingEvent] =
        useState<CountdownEvent | null>(null);

    const [deletingEvent, setDeletingEvent] =
        useState<CountdownEvent | null>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    function handleEdit(event: CountdownEvent) {
        setEditingEvent(event);
        setDialogOpen(true);
    }

    function handleDialogChange(open: boolean) {
        setDialogOpen(open);

        if (!open) {
            setEditingEvent(null);
        }
    }

    async function handleDelete() {
        if (!deletingEvent) return;

        setDeleting(true);
        setDeleteError(null);

        try {
            await deleteEvent(deletingEvent.id);
            setDeletingEvent(null);
        } catch (error) {
            console.error("Error al eliminar el evento:", error);
            setDeleteError("No se pudo eliminar el evento. Inténtalo de nuevo.");
        } finally {
            setDeleting(false);
        }
    }

    if (eventsLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-border bg-card p-4 space-y-14">
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-lg" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>

                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />

                    <div className="flex justify-between pt-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-5 w-16" />
                    </div>
                </div>
            </div>
        );
    }

    if (eventsError) {
        return (
            <p className="text-sm text-destructive">
                {eventsError}
            </p>
        );
    }

    return (
        <>
            {events.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No tienes eventos registrados.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((event) => (
                        <DateCard
                            key={event.id}
                            event={event}
                            onEdit={handleEdit}
                            onDelete={(event) => {
                                setDeleteError(null);
                                setDeletingEvent(event);
                            }}
                        />
                    ))}
                </div>
            )}

            <CreateEventDialog
                open={dialogOpen}
                onOpenChange={handleDialogChange}
                initialDate={
                    editingEvent
                        ? new Date(`${editingEvent.eventDate}T00:00:00`)
                        : new Date()
                }
                event={editingEvent}
            />

            <AlertDialog
                open={!!deletingEvent}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setDeletingEvent(null);
                        setDeleteError(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            ¿Eliminar evento?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Estás a punto de eliminar{" "}
                            <span className="font-semibold text-foreground">
                                {deletingEvent?.title}
                            </span>
                            . Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {deleteError && (
                        <p className="text-sm text-destructive">
                            {deleteError}
                        </p>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>
                            Cancelar
                        </AlertDialogCancel>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? "Eliminando..." : "Eliminar evento"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
