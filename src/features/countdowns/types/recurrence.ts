
import type { EventCategory } from "./category";

// Modalidades de recurrencia
export type RecurrenceType =
    | "range"
    | "selected-dates"
    | "interval";

// Unidades de tiempo para intervalos
export type RecurrenceIntervalUnit =
    | "minutes"
    | "hours"
    | "days"
    | "weeks";

// Forma de finalizar una recurrencia
export type RecurrenceEndType =
    | "date"
    | "count"
    | "never";

// Estado de una serie
export type RecurrenceSeriesStatus =
    | "active"
    | "paused";

// Estado de una ocurrencia
export type RecurrenceOccurrenceStatus =
    | "pending"
    | "completed"
    | "skipped"
    | "cancelled";

// Tipo de excepción
export type RecurrenceExceptionType =
    | "cancelled"
    | "modified";

// Información de la recurrencia
export interface RecurrenceSeries {
    id: string;

    title: string;
    description?: string;
    category: EventCategory;

    type: RecurrenceType;

    startDate: string;
    startTime: string;

    // Configuración para intervalos
    interval?: {
        value: number;
        unit: RecurrenceIntervalUnit;
    };

    // Configuración para rango de fechas
    endDate?: string;

    // Configuración para fechas individuales
    selectedDates?: string[];

    // Finalización de la recurrencia
    endType?: RecurrenceEndType;
    occurrenceCount?: number;

    status: RecurrenceSeriesStatus;

    createdAt: number;
}

// Ocurrencias generadas
export interface RecurrenceOccurrence {
    id: string;
    recurrenceId: string;

    eventDate: string;
    eventTime: string;

    status: RecurrenceOccurrenceStatus;

    createdAt: number;
}

// Excepciones de ocurrencias
export interface RecurrenceException {
    id: string;
    recurrenceId: string;

    // Identidad original e inmutable
    originalDate: string;
    originalTime: string;

    // Nueva programación, si fue modificada
    newDate?: string;
    newTime?: string;

    type: RecurrenceExceptionType;

    createdAt: number;
}

// Límite de generación futura
export const MAX_FUTURE_OCCURRENCES = 45;
