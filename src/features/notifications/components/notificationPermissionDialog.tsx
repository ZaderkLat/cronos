/*
"use client";

import { useState } from "react";
import { BellRing, Clock3, Settings2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { useEvents } from "@/features/countdowns/context/eventsProvider";

export function NotificationPermissionDialog() {
    const {
        notificationPermissionStatus,
        retryNotificationPermissions,
        dismissNotificationPermissionDialog,
    } = useEvents();

    const [loading, setLoading] = useState(false);

    const open = notificationPermissionStatus !== null;

    const isExactAlarm =
        notificationPermissionStatus === "exact-alarm-denied";

    async function handleRetry() {
        setLoading(true);

        try {
            await retryNotificationPermissions();
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    dismissNotificationPermissionDialog();
                }
            }}
        >
            <DialogContent showCloseButton>
                <DialogHeader>
                    <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {isExactAlarm ? (
                            <Clock3 className="size-6" />
                        ) : (
                            <BellRing className="size-6" />
                        )}
                    </div>

                    <DialogTitle>
                        {isExactAlarm
                            ? "Alarmas y recordatorios desactivados"
                            : "Notificaciones desactivadas"}
                    </DialogTitle>

                    <DialogDescription>
                        {isExactAlarm
                            ? "Cronos necesita permiso para programar alarmas exactas y avisarte a la hora prevista de tus eventos."
                            : "Cronos necesita permiso para mostrarte avisos antes de tus eventos y cuando comiencen."}
                    </DialogDescription>
                </DialogHeader>

                <div className="rounded-lg bg-muted/60 p-3">
                    <div className="flex items-start gap-2">
                        <Settings2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                        <p className="text-sm text-muted-foreground">
                            {isExactAlarm
                                ? "Al continuar, Android abrirá los ajustes de alarmas y recordatorios de Cronos."
                                : "Puedes volver a solicitar el permiso. Si Android ya no muestra la solicitud, habilita las notificaciones desde Ajustes → Aplicaciones → Cronos → Notificaciones."}
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={loading}
                        onClick={dismissNotificationPermissionDialog}
                    >
                        Más tarde
                    </Button>

                    <Button
                        type="button"
                        onClick={handleRetry}
                        disabled={loading}
                    >
                        {loading
                            ? "Comprobando..."
                            : isExactAlarm
                                ? "Abrir ajustes"
                                : "Volver a solicitar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
*/