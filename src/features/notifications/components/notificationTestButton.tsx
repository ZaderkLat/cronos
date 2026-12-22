
"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notificationService } from "@/features/notifications/services/notificationService";

export function NotificationTestButton() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleTest() {
        try {
            setLoading(true);
            setMessage("");

            await notificationService.scheduleTestNotification();

            setMessage("Notificación programada. Llegará en 5 segundos.");
        } catch (error) {
            console.error("Error al probar las notificaciones:", error);
            setMessage(
                error instanceof Error
                    ? error.message
                    : "No se pudo programar la notificación."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="rounded-xl border p-4 space-y-3">
            <div>
                <h2 className="font-semibold">Notificaciones</h2>
                <p className="text-sm text-muted-foreground">
                    Comprueba que las notificaciones de Cronos funcionan.
                </p>
            </div>

            <Button
                onClick={handleTest}
                disabled={loading}
                variant="outline"
            >
                <Bell className="mr-2 h-4 w-4" />
                {loading ? "Programando..." : "Probar notificación"}
            </Button>

            {message && (
                <p className="text-sm text-muted-foreground">
                    {message}
                </p>
            )}
        </section>
    );
}
