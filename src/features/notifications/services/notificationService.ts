
import { LocalNotifications } from "@capacitor/local-notifications";

export const notificationService = {
    async checkPermissions() {
        let permission = await LocalNotifications.checkPermissions();

        if (permission.display === "prompt") {
            permission = await LocalNotifications.requestPermissions();
        }

        return permission.display === "granted";
    },

    async scheduleTestNotification() {
        const permitted = await this.checkPermissions();

        if (!permitted) {
            throw new Error("No se concedieron permisos para las notificaciones.");
        }

        await LocalNotifications.schedule({
            notifications: [
                {
                    id: 1,
                    title: "¡Cronos está funcionando!",
                    body: "Las notificaciones están configuradas correctamente.",
                    schedule: {
                        at: new Date(Date.now() + 5000),
                    },
                },
            ],
        });
    },
};
