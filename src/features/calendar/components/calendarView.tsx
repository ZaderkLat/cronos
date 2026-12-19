
"use client";

import { useEffect, useMemo, useState } from "react";
import type { CountdownEvent } from "@/features/countdowns/types/event";

import { CalendarHeader } from "./calendarHeader";
import { CalendarGrid } from "./calendarGrid";
import { SelectedDayEvents } from "./selectedDayEvents";
import { getCalendarDays } from "../utils/calendar";
import { Button } from "@/components/ui/button";

interface CalendarViewProps {
    events: CountdownEvent[];
}

export function CalendarView({ events }: CalendarViewProps) {
    const [today, setToday] = useState<Date | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [currentMonth, setCurrentMonth] = useState<Date | null>(null);

    // Inicializar las fechas en el navegador.
    useEffect(() => {
        const now = new Date();

        setToday(now);
        setSelectedDate(now);
        setCurrentMonth(
            new Date(now.getFullYear(), now.getMonth(), 1)
        );
    }, []);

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

    // Evitar renderizar el calendario antes de inicializar las fechas.
    if (!today || !selectedDate || !currentMonth) {
        return (
            <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground">
                    Cargando calendario...
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-1 min-h-0 flex-col gap-4 overflow-hidden">
            <div className="flex flex-row w-full justify-between items-center gap-4">
                <h1 className="shrink-0 text-2xl font-bold">
                    Calendario
                </h1>
                <Button variant="default" className="w-fit" onClick={() => { }}>
                    Crear evento
                </Button>
            </div>
            {/* Calendario */}
            <div className="shrink-0 rounded-xl border border-border bg-card p-4 space-y-5">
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
                />
            </div>
        </div>
    );
}
