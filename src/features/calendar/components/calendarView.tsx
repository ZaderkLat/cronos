
"use client";

import { useEffect, useMemo, useState } from "react";
import type { IndividualEvent, RecurrenceEvent } from "@/features/countdowns/types/event";
import { getDateKey } from "../utils/calendar";
import { CalendarHeader } from "./calendarHeader";
import { CalendarGrid } from "./calendarGrid";
import { SelectedDayEvents } from "./selectedDayEvents";
import { getCalendarDays } from "../utils/calendar";
import { Button } from "@/components/ui/button";
import { CreateEventDialog } from "@/features/calendar/components/createEventDialog";
import { useEvents } from "@/features/countdowns/context/eventsProvider";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { EditEventDialog } from "@/components/shared/editEventDialog";



export function CalendarView() {
    const [today, setToday] = useState<Date | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [currentMonth, setCurrentMonth] = useState<Date | null>(null);

    const {
        events,
        eventsLoading,
        eventsError,
        deleteEvent,
        notificationPermissionStatus,
        retryNotificationPermissions,
    } = useEvents();


    const [editingEvent, setEditingEvent] = useState<IndividualEvent | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const [deletingEvent, setDeletingEvent] = useState<IndividualEvent | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Inicializar las fechas en el navegador.
    useEffect(() => {
        const now = new Date();

        setToday(now);
        setSelectedDate(now);
        setCurrentMonth(
            new Date(now.getFullYear(), now.getMonth(), 1)
        );
    }, []);

    // Cargar eventos desde IndexedDB.

    // Generar los días del calendario.
    const days = useMemo(
        () =>
            currentMonth
                ? getCalendarDays(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth()
                )
                : [],
        [currentMonth]
    );

    // Navegar al mes anterior.
    const previousMonth = () => {
        setCurrentMonth((current) =>
            current
                ? new Date(
                    current.getFullYear(),
                    current.getMonth() - 1,
                    1
                )
                : current
        );
    };

    // Navegar al mes siguiente.
    const nextMonth = () => {
        setCurrentMonth((current) =>
            current
                ? new Date(
                    current.getFullYear(),
                    current.getMonth() + 1,
                    1
                )
                : current
        );
    };

    // Regresar al día actual.
    const goToToday = () => {
        const now = new Date();

        setToday(now);
        setSelectedDate(now);
        setCurrentMonth(
            new Date(now.getFullYear(), now.getMonth(), 1)
        );
    };

    // Seleccionar un día del calendario.
    const selectDate = (date: Date) => {
        setSelectedDate(date);
        setCurrentMonth(
            new Date(date.getFullYear(), date.getMonth(), 1)
        );
    };

    // Evitar renderizar antes de inicializar los datos.
    if (!today || !selectedDate || !currentMonth || eventsLoading) {
        return (
            <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground">
                    Cargando calendario...
                </p>
            </div>
        );
    }

    async function handleDeleteEvent() {
        if (!deletingEvent) return;

        setDeleting(true);

        try {
            await deleteEvent(deletingEvent.id);

            setDeletingEvent(null);
        } catch (error) {
            console.error("Error al eliminar el evento:", error);
        } finally {
            setDeleting(false);
        }
    }


    return (
        <>


            <div className="flex flex-1 min-h-0 flex-col gap-4">
                <div className="flex flex-1 min-h-0  flex-col gap-4 ">
                    <div className="flex flex-row w-full justify-between items-center gap-4">
                        <h1 className="shrink-0 text-2xl font-bold">
                            Calendario
                        </h1>

                        {notificationPermissionStatus ? (
                            <Button
                                variant="default"
                                className="w-fit"
                                onClick={retryNotificationPermissions}
                            >
                                {notificationPermissionStatus === "exact-alarm-denied"
                                    ? "Activar alarmas y recordatorios"
                                    : "Activar notificaciones"}
                            </Button>
                        ) : (
                            <Button
                                variant="default"
                                className="w-fit"
                                disabled={getDateKey(today) > getDateKey(selectedDate)}
                                onClick={() => {
                                    setEditingEvent(null);
                                    setDialogOpen(true);
                                }}
                            >
                                Crear evento
                            </Button>
                        )}
                    </div>

                    {eventsError && (
                        <p className="text-sm text-destructive">
                            {eventsError}
                        </p>
                    )}

                    {/* Calendario */}
                    <div className="shrink-0 rounded-xl border border-border bg-card p-4 space-y-4 lg:pt-2 lg:pb-2">
                        <CalendarHeader
                            currentMonth={currentMonth}
                            onPreviousMonth={previousMonth}
                            onNextMonth={nextMonth}
                            onToday={goToToday}
                        />

                        <CalendarGrid
                            days={days}
                            currentMonth={currentMonth.getMonth()}
                            selectedDate={selectedDate}
                            today={today}
                            events={events}
                            onSelectDate={selectDate}
                        />
                    </div>

                    {/* Eventos con scroll */}
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <SelectedDayEvents
                            date={selectedDate}
                            events={events}
                            onEdit={(event) => {
                                setEditingEvent(event);
                                setDialogOpen(true);
                            }}
                            onDelete={(event) => setDeletingEvent(event)}
                        />
                    </div>

                </div>

            </div>


            {editingEvent ? (
                <EditEventDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    event={editingEvent}
                />
            ) : (
                <CreateEventDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    initialDate={selectedDate}
                />
            )}

            {/* Conserva aquí tu AlertDialog actual */}
            <AlertDialog
                open={!!deletingEvent}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setDeletingEvent(null);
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

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>
                            Cancelar
                        </AlertDialogCancel>

                        <Button
                            variant="destructive"
                            onClick={handleDeleteEvent}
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
