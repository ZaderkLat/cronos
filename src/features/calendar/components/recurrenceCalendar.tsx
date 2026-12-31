"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

import { CalendarHeader } from "./calendarHeader";
import { CalendarGrid } from "./calendarGrid";

import {
    getCalendarDays,
    getDateKey,
} from "../utils/calendar";

import type { RecurrenceType } from "@/features/countdowns/types/recurrenceTypes";

interface RecurrenceCalendarProps {
    recurrenceType: RecurrenceType;

    selectedDates: string[];
    onSelectedDatesChange: (dates: string[]) => void;

    rangeStart: string | null;
    rangeEnd: string | null;
    onRangeChange: (
        start: string | null,
        end: string | null
    ) => void;

    onBack: () => void;
    onConfirm: (dates: string[]) => void;
}

export function RecurrenceCalendar({
    recurrenceType,
    selectedDates,
    onSelectedDatesChange,
    rangeStart,
    rangeEnd,
    onRangeChange,
    onBack,
    onConfirm,
}: RecurrenceCalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(() => new Date());

    const today = new Date();

    const days = getCalendarDays(
        currentMonth.getFullYear(),
        currentMonth.getMonth()
    );

    function handleToggleDate(date: Date) {
        const dateKey = getDateKey(date);

        onSelectedDatesChange(
            selectedDates.includes(dateKey)
                ? selectedDates.filter((item) => item !== dateKey)
                : [...selectedDates, dateKey]
        );
    }

    function handleSelectRange(date: Date) {
        const dateKey = getDateKey(date);

        if (!rangeStart || rangeEnd) {
            onRangeChange(dateKey, null);
            return;
        }

        if (dateKey < rangeStart) {
            onRangeChange(dateKey, rangeStart);
        } else {
            onRangeChange(rangeStart, dateKey);
        }
    }

    function handlePreviousMonth() {
        setCurrentMonth((current) =>
            new Date(
                current.getFullYear(),
                current.getMonth() - 1,
                1
            )
        );
    }

    function handleNextMonth() {
        setCurrentMonth((current) =>
            new Date(
                current.getFullYear(),
                current.getMonth() + 1,
                1
            )
        );
    }

    function handleToday() {
        setCurrentMonth(new Date());
    }

    const rangeDates =
        rangeStart && rangeEnd
            ? (() => {
                const dates: string[] = [];

                const current = new Date(`${rangeStart}T00:00:00`);
                const end = new Date(`${rangeEnd}T00:00:00`);

                while (current <= end) {
                    dates.push(getDateKey(current));
                    current.setDate(current.getDate() + 1);
                }

                return dates;
            })()
            : rangeStart
                ? [rangeStart]
                : [];

    const datesToConfirm =
        recurrenceType === "range"
            ? rangeDates
            : [...selectedDates].sort();

    return (
        <div className="flex flex-1 min-h-0 flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold">
                    Seleccionar fechas
                </h2>
            </div>

            <div className="flex-1 rounded-xl border border-border bg-card p-4">
                <div className="mb-4 w-full">
                    <CalendarHeader
                        currentMonth={currentMonth}
                        onPreviousMonth={handlePreviousMonth}
                        onNextMonth={handleNextMonth}
                        onToday={handleToday}
                    />
                </div>

                <CalendarGrid
                    days={days}
                    currentMonth={currentMonth.getMonth()}
                    selectedDate={today}
                    today={today}
                    events={[]}
                    selectionMode={
                        recurrenceType === "range"
                            ? "range"
                            : "selected-dates"
                    }
                    selectedDates={datesToConfirm}
                    onSelectDate={() => { }}
                    onToggleDate={
                        recurrenceType === "range"
                            ? handleSelectRange
                            : handleToggleDate
                    }
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    className="w-full"
                >
                    Volver
                </Button>

                <Button
                    type="button"
                    onClick={() => onConfirm(datesToConfirm)}
                    disabled={datesToConfirm.length === 0}
                    className="w-full"
                >
                    Confirmar
                </Button>
            </div>
        </div>
    );
}