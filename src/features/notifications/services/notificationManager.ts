
import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

import type { CountdownEvent } from "@/features/countdowns/types/event";

import {
    calculateNotificationDate,
    getEventDate,
    type NotificationScheduleTarget,
} from "./notificationScheduler";

import { notificationPreferences } from "./notificationsPreferences";

import {
    AndroidSettings,
    IOSSettings,
    NativeSettings,
} from "@capgo/capacitor-native-settings";

export type NotificationPermissionStatus =
    | "granted"
    | "notifications-denied"
    | "exact-alarm-denied";

interface OccurrenceNotificationTarget
    extends NotificationScheduleTarget {
    id: string;
    title: string;
    description?: string;
}

function hashNotificationId(value: string): number {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0) % 2147483647 + 1;
}

function getReminderNotificationId(eventId: string): number {
    return hashNotificationId(eventId);
}

function getStartNotificationId(eventId: string): number {
    return hashNotificationId(`${eventId}:start`);
}

function getOccurrenceReminderNotificationId(
    occurrenceId: string
): number {
    return hashNotificationId(`recurrence:${occurrenceId}`);
}

function getOccurrenceStartNotificationId(
    occurrenceId: string
): number {
    return hashNotificationId(`recurrence:${occurrenceId}:start`);
}

export const notificationManager = {
    async checkPermissions(): Promise<NotificationPermissionStatus> {
        if (!Capacitor.isNativePlatform()) {
            return "granted";
        }

        const notificationPermission =
            await LocalNotifications.checkPermissions();

        if (notificationPermission.display !== "granted") {
            return "notifications-denied";
        }

        if (Capacitor.getPlatform() !== "android") {
            return "granted";
        }

        const exactPermission =
            await LocalNotifications.checkExactNotificationSetting();

        if (exactPermission.exact_alarm !== "granted") {
            return "exact-alarm-denied";
        }

        return "granted";
    },

    async requestPermissions(): Promise<NotificationPermissionStatus> {
        let notificationPermission =
            await LocalNotifications.checkPermissions();

        if (notificationPermission.display !== "granted") {
            notificationPermission =
                await LocalNotifications.requestPermissions();
        }

        if (notificationPermission.display !== "granted") {
            return "notifications-denied";
        }

        if (Capacitor.getPlatform() !== "android") {
            return "granted";
        }

        let exactPermission =
            await LocalNotifications.checkExactNotificationSetting();

        if (exactPermission.exact_alarm !== "granted") {
            exactPermission =
                await LocalNotifications.changeExactNotificationSetting();
        }

        if (exactPermission.exact_alarm !== "granted") {
            return "exact-alarm-denied";
        }

        return "granted";
    },

    async retryPermissions(): Promise<NotificationPermissionStatus> {
        if (!Capacitor.isNativePlatform()) {
            return "granted";
        }

        const permission = await LocalNotifications.checkPermissions();

        if (permission.display === "denied") {
            await NativeSettings.open({
                optionAndroid: AndroidSettings.AppNotification,
                optionIOS: IOSSettings.AppNotification,
            });

            return "notifications-denied";
        }

        return this.requestPermissions();
    },

    async scheduleEvent(
        event: CountdownEvent,
        reminderMinutes: number
    ): Promise<NotificationPermissionStatus> {
        if (!Capacitor.isNativePlatform()) {
            return "granted";
        }

        await this.cancelEvent(event.id);

        return this.scheduleNotifications(
            {
                id: event.id,
                title: event.title,
                description: event.description,
                eventDate: event.eventDate,
                eventTime: event.eventTime,
            },
            reminderMinutes,
            getReminderNotificationId(event.id),
            getStartNotificationId(event.id)
        );
    },

    async scheduleOccurrence(
        occurrence: OccurrenceNotificationTarget
    ): Promise<NotificationPermissionStatus> {
        if (!Capacitor.isNativePlatform()) {
            return "granted";
        }

        await this.cancelOccurrence(occurrence.id);

        return this.scheduleNotifications(
            occurrence,
            notificationPreferences.getReminderMinutes(),
            getOccurrenceReminderNotificationId(occurrence.id),
            getOccurrenceStartNotificationId(occurrence.id)
        );
    },

    async scheduleNotifications(
        target: NotificationScheduleTarget & {
            id: string;
            title: string;
            description?: string;
        },
        reminderMinutes: number,
        reminderId: number,
        startId: number
    ): Promise<NotificationPermissionStatus> {
        const eventDate = getEventDate(target);

        if (!eventDate || eventDate.getTime() <= Date.now()) {
            return "granted";
        }

        const reminderDate = calculateNotificationDate(
            target,
            reminderMinutes
        );

        if (!reminderDate) {
            return "granted";
        }

        const permissionStatus = await this.checkPermissions();

        if (permissionStatus !== "granted") {
            return permissionStatus;
        }

        await LocalNotifications.schedule({
            notifications: [
                {
                    id: reminderId,
                    title: `Próximo evento: ${target.title}`,
                    body:
                        target.description ||
                        "Tu evento está por comenzar.",
                    schedule: {
                        at: reminderDate,
                        allowWhileIdle: true,
                    },
                },
                {
                    id: startId,
                    title: `¡Es hora! ${target.title}`,
                    body: "Tu evento comienza ahora.",
                    schedule: {
                        at: eventDate,
                        allowWhileIdle: true,
                    },
                },
            ],
        });

        return "granted";
    },

    async cancelEvent(eventId: string): Promise<void> {
        if (!Capacitor.isNativePlatform()) return;

        await LocalNotifications.cancel({
            notifications: [
                { id: getReminderNotificationId(eventId) },
                { id: getStartNotificationId(eventId) },
            ],
        });
    },

    async cancelOccurrence(occurrenceId: string): Promise<void> {
        if (!Capacitor.isNativePlatform()) return;

        await LocalNotifications.cancel({
            notifications: [
                {
                    id: getOccurrenceReminderNotificationId(occurrenceId),
                },
                {
                    id: getOccurrenceStartNotificationId(occurrenceId),
                },
            ],
        });
    },
};
