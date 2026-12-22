
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
    Bell,
    CalendarClock,
    Palette,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    DEFAULT_REMINDER_MINUTES,
    notificationPreferences,
    REMINDER_OPTIONS,
} from "@/features/notifications/services/notificationsPreferences";

import { useEvents } from "@/features/countdowns/context/eventsProvider";
export function ProfilePreferences() {
    const { rescheduleNotifications } = useEvents();
    const { theme, setTheme } = useTheme();

    const [reminderMinutes, setReminderMinutes] = useState(
        DEFAULT_REMINDER_MINUTES
    );

    useEffect(() => {
        setReminderMinutes(
            notificationPreferences.getReminderMinutes()
        );
    }, []);

    async function handleReminderChange(value: string | null) {
        if (value === null) return;

        const minutes = Number(value);

        notificationPreferences.setReminderMinutes(minutes);
        setReminderMinutes(minutes);

        await rescheduleNotifications();
    }

    const reminderLabel =
        REMINDER_OPTIONS.find(
            (option) => option.value === reminderMinutes
        )?.label ?? "10 minutos antes";

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">
                    Preferencias
                </CardTitle>
                <CardDescription>
                    Personaliza tu experiencia en Cronos.
                </CardDescription>
            </CardHeader>

            <CardContent className="pt-0">
                {/* Apariencia */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Palette className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Apariencia</p>
                        <p className="text-xs text-muted-foreground">
                            Selecciona el tema de la aplicación.
                        </p>
                    </div>

                    <Select
                        value={theme ?? "system"}
                        onValueChange={(value) => {
                            if (value !== null) setTheme(value);
                        }}
                    >
                        <SelectTrigger className="w-30">
                            <SelectValue placeholder="Tema">
                                {theme === "light"
                                    ? "Claro"
                                    : theme === "dark"
                                        ? "Oscuro"
                                        : "Sistema"}
                            </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="light">Claro</SelectItem>
                            <SelectItem value="dark">Oscuro</SelectItem>
                            <SelectItem value="system">Sistema</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Separator />

                {/* Zona horaria */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <CalendarClock className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Zona horaria</p>
                        <p className="text-xs text-muted-foreground">
                            Se adapta automáticamente a tu dispositivo.
                        </p>
                    </div>

                    <Badge variant="outline">Automática</Badge>
                </div>

                <Separator />

                {/* Notificaciones */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Bell className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Notificaciones</p>
                        <p className="text-xs text-muted-foreground">
                            Recibir avisos antes de tus eventos.
                        </p>
                    </div>

                    <Select
                        value={String(reminderMinutes)}
                        onValueChange={handleReminderChange}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Anticipación">
                                {reminderLabel}
                            </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                            {REMINDER_OPTIONS.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={String(option.value)}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}
