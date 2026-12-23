"use client";

import { useEffect } from "react";
import { BellRing } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateCardList } from "@/features/countdowns/components/dateCardList";
import { useEvents } from "@/features/countdowns/context/eventsProvider";

export default function DashboardPage() {

    const {
        events,
        eventsLoading,
        eventsError,
        notificationPermissionStatus,
        initializeNotificationPermissions,
        retryNotificationPermissions,
    } = useEvents();

    useEffect(() => {
        void initializeNotificationPermissions();
    }, [initializeNotificationPermissions]);

    return (
        <main className="space-y-4 p-4 overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">
                    Mis eventos
                </h1>

                {notificationPermissionStatus && (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={retryNotificationPermissions}
                        className="shrink-0"
                    >
                        <BellRing />
                        {notificationPermissionStatus === "exact-alarm-denied"
                            ? "Activar alarmas y recordatorios"
                            : "Activar notificaciones"}
                    </Button>
                )}
            </div>

            <DateCardList
                events={events}
                eventsLoading={eventsLoading}
                eventsError={eventsError}
            />
        </main>
    );
}