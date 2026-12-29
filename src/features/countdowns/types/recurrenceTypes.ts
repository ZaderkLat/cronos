//storage the necessaty types that conform the tables recurrenceSettings and ocurrence


export type RecurrenceIntervalUnit =
    | "minutes"
    | "hours"
    | "days"
    | "weeks";


export const RECURRENCE_TYPE = [
    {
        id: "unique",
        label_es: "Evento único",
        label_en: "Unique event"
    },
    {
        id: "range",
        label_es: "Rango de fechas",
        label_en: "Date range"
    },
    {
        id: "selected-dates",
        label_es: "Seleccionar fechas",
        label_en: "Select dates"
    },
    {
        id: "interval",
        label_es: "Intervalos",
        label_en: "Intervals"
    }
]

export type RecurrenceType = (typeof RECURRENCE_TYPE)[number]["id"];

export type EventType = "individual" | "recurrence"

export type Status = "pending" | "complete" | "cancel"