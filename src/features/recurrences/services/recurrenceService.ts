
import { recurrenceRepository } from "@/lib/database/recurrenceRepository";
import { occurrenceRepository } from "@/lib/database/occurrenceRepository";

import { recurrenceGenerator } from "./recurrenceGenerator";
import { recurrenceExceptionService } from "./recurrenceExceptionService";

import { notificationManager } from "@/features/notifications/services/notificationManager";

import type {
    RecurrenceSeries,
    RecurrenceOccurrence,
    RecurrenceOccurrenceStatus,
} from "@/features/countdowns/types/recurrence";

/**
 * Programa las notificaciones de una ocurrencia pendiente.
 * Siempre utiliza su programación efectiva, incluyendo excepciones.
 */
async function scheduleOccurrenceNotification(
    series: RecurrenceSeries,
    occurrence: RecurrenceOccurrence
): Promise<void> {
    if (occurrence.status !== "pending") {
        await notificationManager.cancelOccurrence(occurrence.id);
        return;
    }

    const schedule =
        await recurrenceExceptionService.getEffectiveSchedule(
            occurrence
        );

    if (schedule.isCancelled) {
        await notificationManager.cancelOccurrence(occurrence.id);
        return;
    }

    await notificationManager.scheduleOccurrence({
        id: occurrence.id,
        title: series.title,
        description: series.description,
        eventDate: schedule.eventDate,
        eventTime: schedule.eventTime,
    });
}

/**
 * Sincroniza las notificaciones de todas las ocurrencias de una serie.
 */
async function syncSeriesNotifications(
    series: RecurrenceSeries
): Promise<void> {
    const occurrences =
        await occurrenceRepository.getOccurrencesBySeries(series.id);

    for (const occurrence of occurrences) {
        await scheduleOccurrenceNotification(series, occurrence);
    }
}

/**
 * Cancela todas las notificaciones asociadas a las ocurrencias de una serie.
 */
async function cancelSeriesNotifications(
    recurrenceId: string
): Promise<void> {
    const occurrences =
        await occurrenceRepository.getOccurrencesBySeries(recurrenceId);

    for (const occurrence of occurrences) {
        await notificationManager.cancelOccurrence(occurrence.id);
    }
}

export const recurrenceService = {
    async createSeries(
        series: RecurrenceSeries
    ): Promise<void> {
        await recurrenceRepository.createSeries(series);

        try {
            await recurrenceGenerator.generateFutureOccurrences(series);
            await syncSeriesNotifications(series);
        } catch (error) {
            await cancelSeriesNotifications(series.id);
            await recurrenceRepository.deleteSeries(series.id);
            throw error;
        }
    },

    getAllSeries(): Promise<RecurrenceSeries[]> {
        return recurrenceRepository.getAllSeries();
    },

    getActiveSeries(): Promise<RecurrenceSeries[]> {
        return recurrenceRepository.getActiveSeries();
    },

    getSeriesById(
        id: string
    ): Promise<RecurrenceSeries | undefined> {
        return recurrenceRepository.getSeriesById(id);
    },

    getOccurrences(
        recurrenceId: string
    ): Promise<RecurrenceOccurrence[]> {
        return occurrenceRepository.getOccurrencesBySeries(
            recurrenceId
        );
    },

    async getOccurrenceWithSchedule(
        occurrence: RecurrenceOccurrence
    ) {
        const schedule =
            await recurrenceExceptionService.getEffectiveSchedule(
                occurrence
            );

        return {
            ...occurrence,
            effectiveDate: schedule.eventDate,
            effectiveTime: schedule.eventTime,
            isModified: schedule.isModified,
            isCancelled: schedule.isCancelled,
        };
    },

    async getNextOccurrence(recurrenceId: string) {
        const occurrences =
            await occurrenceRepository.getOccurrencesBySeries(recurrenceId);

        const now = new Date();

        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0"),
        ].join("-");

        const currentTime = [
            String(now.getHours()).padStart(2, "0"),
            String(now.getMinutes()).padStart(2, "0"),
        ].join(":");

        const upcoming = [];

        for (const occurrence of occurrences) {
            if (occurrence.status !== "pending") continue;

            const schedule =
                await recurrenceExceptionService.getEffectiveSchedule(
                    occurrence
                );

            if (schedule.isCancelled) continue;

            const isFuture =
                schedule.eventDate > today ||
                (
                    schedule.eventDate === today &&
                    schedule.eventTime.slice(0, 5) >= currentTime
                );

            if (!isFuture) continue;

            upcoming.push({
                ...occurrence,
                effectiveDate: schedule.eventDate,
                effectiveTime: schedule.eventTime,
                isModified: schedule.isModified,
            });
        }

        upcoming.sort((a, b) => {
            const dateA = `${a.effectiveDate}T${a.effectiveTime}`;
            const dateB = `${b.effectiveDate}T${b.effectiveTime}`;

            return dateA.localeCompare(dateB);
        });

        return upcoming[0];
    },

    async refreshSeries(
        recurrenceId: string
    ): Promise<RecurrenceOccurrence[]> {
        const series =
            await recurrenceRepository.getSeriesById(recurrenceId);

        if (!series || series.status !== "active") {
            return [];
        }

        const newOccurrences =
            await recurrenceGenerator.generateFutureOccurrences(series);

        await syncSeriesNotifications(series);

        return newOccurrences;
    },

    async refreshAllSeries(): Promise<void> {
        const series = await recurrenceRepository.getActiveSeries();

        for (const item of series) {
            await recurrenceGenerator.generateFutureOccurrences(item);
            await syncSeriesNotifications(item);
        }
    },

    async updateSeries(
        series: RecurrenceSeries,
        reactivatedDates: string[] = []
    ): Promise<void> {
        const occurrences =
            await occurrenceRepository.getOccurrencesBySeries(series.id);

        const now = new Date();

        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0"),
        ].join("-");

        const currentTime = [
            String(now.getHours()).padStart(2, "0"),
            String(now.getMinutes()).padStart(2, "0"),
        ].join(":");

        const occurrencesToDelete: string[] = [];

        for (const occurrence of occurrences) {
            // Nunca eliminar ocurrencias que ya no estén pendientes.
            if (occurrence.status !== "pending") continue;

            const schedule =
                await recurrenceExceptionService.getEffectiveSchedule(
                    occurrence
                );

            // Conservar cancelaciones y modificaciones individuales.
            if (schedule.isCancelled || schedule.isModified) continue;

            // Conservar ocurrencias que ya pasaron.
            const isFuture =
                schedule.eventDate > today ||
                (
                    schedule.eventDate === today &&
                    schedule.eventTime.slice(0, 5) >= currentTime
                );

            if (isFuture) {
                occurrencesToDelete.push(occurrence.id);
            }
        }

        // Cancelar notificaciones antes de eliminar los registros.
        for (const id of occurrencesToDelete) {
            await notificationManager.cancelOccurrence(id);
        }

        // Guardar la nueva configuración.
        await recurrenceRepository.updateSeries(series);

        // Eliminar exclusivamente las ocurrencias pendientes intactas.
        await occurrenceRepository.hardDeleteOccurrences(
            occurrencesToDelete
        );

        // Generar la nueva programación.
        // El generador protege los horarios originales y efectivos existentes.
        await recurrenceGenerator.generateFutureOccurrences(series);

        // Sincronizar las notificaciones.
        if (series.status === "active") {
            await syncSeriesNotifications(series);
        } else {
            await cancelSeriesNotifications(series.id);
        }
    },

    async pauseSeries(id: string): Promise<void> {
        const series = await recurrenceRepository.getSeriesById(id);

        if (!series) return;

        await recurrenceRepository.updateSeries({
            ...series,
            status: "paused",
        });

        await cancelSeriesNotifications(id);
    },

    async resumeSeries(id: string): Promise<void> {
        const series = await recurrenceRepository.getSeriesById(id);

        if (!series) return;

        const updatedSeries = {
            ...series,
            status: "active" as const,
        };

        await recurrenceRepository.updateSeries(updatedSeries);

        await recurrenceGenerator.generateFutureOccurrences(
            updatedSeries
        );

        await syncSeriesNotifications(updatedSeries);
    },

    async deleteSeries(id: string): Promise<void> {
        await cancelSeriesNotifications(id);
        await recurrenceRepository.deleteSeries(id);
    },

    async updateOccurrenceStatus(
        id: string,
        status: RecurrenceOccurrenceStatus
    ): Promise<void> {
        await occurrenceRepository.updateOccurrenceStatus(id, status);

        if (status !== "pending") {
            await notificationManager.cancelOccurrence(id);
            return;
        }

        const occurrence =
            await occurrenceRepository.getOccurrenceById(id);

        if (!occurrence) return;

        const series = await recurrenceRepository.getSeriesById(
            occurrence.recurrenceId
        );

        if (!series || series.status !== "active") return;

        await scheduleOccurrenceNotification(series, occurrence);
    },

    /**
     * Vuelve a poner una ocurrencia como pendiente.
     * Si estaba cancelada, elimina su excepción de cancelación.
     * Si estaba modificada, conserva su nueva fecha y hora.
     */
    async reactivateOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<void> {
        const currentOccurrence =
            await occurrenceRepository.getOccurrenceById(occurrence.id);

        if (!currentOccurrence) return;

        const schedule =
            await recurrenceExceptionService.getEffectiveSchedule(
                currentOccurrence
            );

        if (schedule.isCancelled) {
            await recurrenceExceptionService.restoreCancelledOccurrence(
                currentOccurrence
            );
        }

        await occurrenceRepository.updateOccurrenceStatus(
            currentOccurrence.id,
            "pending"
        );

        const series = await recurrenceRepository.getSeriesById(
            currentOccurrence.recurrenceId
        );

        if (!series || series.status !== "active") {
            await notificationManager.cancelOccurrence(
                currentOccurrence.id
            );
            return;
        }

        const updatedOccurrence =
            await occurrenceRepository.getOccurrenceById(
                currentOccurrence.id
            );

        if (!updatedOccurrence) return;

        await scheduleOccurrenceNotification(
            series,
            updatedOccurrence
        );
    },

    async cancelOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<void> {
        await recurrenceExceptionService.cancelOccurrence(occurrence);
        await notificationManager.cancelOccurrence(occurrence.id);
    },

    async modifyOccurrence(
        occurrence: RecurrenceOccurrence,
        newDate: string,
        newTime: string
    ): Promise<void> {
        await recurrenceExceptionService.modifyOccurrence(
            occurrence,
            newDate,
            newTime
        );

        const series = await recurrenceRepository.getSeriesById(
            occurrence.recurrenceId
        );

        if (!series || series.status !== "active") {
            await notificationManager.cancelOccurrence(occurrence.id);
            return;
        }

        await scheduleOccurrenceNotification(series, occurrence);
    },

    async completeOccurrence(
        occurrence: RecurrenceOccurrence
    ): Promise<void> {
        await occurrenceRepository.updateOccurrenceStatus(
            occurrence.id,
            "completed"
        );

        await notificationManager.cancelOccurrence(occurrence.id);
    },
};
