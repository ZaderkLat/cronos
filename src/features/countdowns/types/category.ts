
export const EVENT_CATEGORIES = [
    {
        id: "personal",
        name: "Personal",
        color: "#3977E8",
        icon: "user",
    },
    {
        id: "work",
        name: "Trabajo",
        color: "#20A995",
        icon: "briefcase-business",
    },
    {
        id: "studies",
        name: "Estudios",
        color: "#8B5CF6",
        icon: "graduation-cap",
    },
    {
        id: "birthday",
        name: "Cumpleaños",
        color: "#F2B84B",
        icon: "cake",
    },
    {
        id: "medicine",
        name: "Medicina",
        color: "#EF647A",
        icon: "stethoscope",
    },
    {
        id: "health",
        name: "Salud",
        color: "#E879A5",
        icon: "heart-pulse",
    },
    {
        id: "family",
        name: "Familia",
        color: "#F59E0B",
        icon: "users",
    },
    {
        id: "friends",
        name: "Amigos",
        color: "#06B6D4",
        icon: "handshake",
    },
    {
        id: "travel",
        name: "Viajes",
        color: "#0EA5E9",
        icon: "plane",
    },
    {
        id: "sports",
        name: "Deportes",
        color: "#22A06B",
        icon: "dumbbell",
    },
    {
        id: "finance",
        name: "Finanzas",
        color: "#A78BFA",
        icon: "wallet",
    },
    {
        id: "home",
        name: "Hogar",
        color: "#B7794B",
        icon: "house",
    },
    {
        id: "pets",
        name: "Mascotas",
        color: "#D97706",
        icon: "paw-print",
    },
    {
        id: "entertainment",
        name: "Entretenimiento",
        color: "#EC4899",
        icon: "clapperboard",
    },
    {
        id: "celebrations",
        name: "Celebraciones",
        color: "#EAB308",
        icon: "party-popper",
    },
    {
        id: "other",
        name: "Otros",
        color: "#94A3B8",
        icon: "shapes",
    },
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number]["id"];
