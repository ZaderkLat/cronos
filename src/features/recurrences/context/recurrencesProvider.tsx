
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import { recurrenceService } from "../services/recurrenceService";

import type {
    RecurrenceSeries,
    RecurrenceOccurrence,
    RecurrenceOccurrenceStatus,
} from "@/features/countdowns/types/recurrence";

interface RecurrencesContextValue {
    series: RecurrenceSeries[];
    isLoading: boolean;
    nextOccurrences: Record<
        string,
        NonNullable<
            Awaited<
                ReturnType<typeof recurrenceService.getNextOccurrence>
            >
        >
    >;

    refreshNextOccurrences: () => Promise<void>;
    refreshSeries: () => Promise<void>;

    createSeries: (series: RecurrenceSeries) => Promise<void>;
    updateSeries: (
        series: RecurrenceSeries,
        reactivatedDates?: string[]
    ) => Promise<void>;
    pauseSeries: (id: string) => Promise<void>;
    resumeSeries: (id: string) => Promise<void>;
    deleteSeries: (id: string) => Promise<void>;

    refreshOccurrences: (
        recurrenceId: string
    ) => Promise<RecurrenceOccurrence[]>;

    getOccurrenceWithSchedule: (
        occurrence: RecurrenceOccurrence
    ) => ReturnType<typeof recurrenceService.getOccurrenceWithSchedule>;

    updateOccurrenceStatus: (
        id: string,
        status: RecurrenceOccurrenceStatus
    ) => Promise<void>;

    reactivateOccurrence: (
        occurrence: RecurrenceOccurrence
    ) => Promise<void>;

    cancelOccurrence: (
        occurrence: RecurrenceOccurrence
    ) => Promise<void>;

    modifyOccurrence: (
        occurrence: RecurrenceOccurrence,
        newDate: string,
        newTime: string
    ) => Promise<void>;

    completeOccurrence: (
        occurrence: RecurrenceOccurrence
    ) => Promise<void>;

    getOccurrences: (
        recurrenceId: string
    ) => Promise<RecurrenceOccurrence[]>;
}

const RecurrencesContext =
    createContext<RecurrencesContextValue | undefined>(undefined);

interface RecurrencesProviderProps {
    children: ReactNode;
}

export function RecurrencesProvider({
    children,
}: RecurrencesProviderProps) {
    const [series, setSeries] = useState<RecurrenceSeries[]>([]);
    const [nextOccurrences, setNextOccurrences] = useState<
        Record<string, NonNullable<
            Awaited<ReturnType<typeof recurrenceService.getNextOccurrence>>
        >>
    >({});
    const [isLoading, setIsLoading] = useState(true);

    const refreshSeries = useCallback(async () => {
        const result = await recurrenceService.getAllSeries();
        setSeries(result);

        const entries = await Promise.all(
            result.map(async (item) => {
                const occurrence =
                    await recurrenceService.getNextOccurrence(item.id);

                return [item.id, occurrence] as const;
            })
        );

        setNextOccurrences(
            Object.fromEntries(
                entries.filter((entry) => entry[1] !== undefined)
            )
        );
    }, []);

    const refreshNextOccurrences = useCallback(async () => {
        const result = await recurrenceService.getAllSeries();

        const entries = await Promise.all(
            result.map(async (item) => {
                const occurrence =
                    await recurrenceService.getNextOccurrence(item.id);

                return [item.id, occurrence] as const;
            })
        );

        setNextOccurrences(
            Object.fromEntries(
                entries.filter((entry) => entry[1] !== undefined)
            )
        );
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function loadSeries() {
            try {
                const result = await recurrenceService.getAllSeries();

                if (isMounted) {
                    setSeries(result);
                }

                await recurrenceService.refreshAllSeries();
                await refreshSeries();
            } catch (error) {
                console.error(
                    "Error al cargar las recurrencias:",
                    error
                );
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        loadSeries();

        return () => {
            isMounted = false;
        };
    }, [refreshSeries]);

    const createSeries = useCallback(
        async (newSeries: RecurrenceSeries) => {
            await recurrenceService.createSeries(newSeries);
            await refreshSeries();
        },
        [refreshSeries]
    );

    const updateSeries = useCallback(
        async (
            updatedSeries: RecurrenceSeries,
            reactivatedDates: string[] = []
        ) => {
            await recurrenceService.updateSeries(
                updatedSeries,
                reactivatedDates
            );

            await refreshSeries();
        },
        [refreshSeries]
    );

    const pauseSeries = useCallback(
        async (id: string) => {
            await recurrenceService.pauseSeries(id);
            await refreshSeries();
        },
        [refreshSeries]
    );

    const resumeSeries = useCallback(
        async (id: string) => {
            await recurrenceService.resumeSeries(id);
            await refreshSeries();
        },
        [refreshSeries]
    );

    const deleteSeries = useCallback(
        async (id: string) => {
            await recurrenceService.deleteSeries(id);
            await refreshSeries();
        },
        [refreshSeries]
    );

    const refreshOccurrences = useCallback(
        async (recurrenceId: string) => {
            await recurrenceService.refreshSeries(recurrenceId);

            return recurrenceService.getOccurrences(recurrenceId);
        },
        []
    );

    const getOccurrenceWithSchedule = useCallback(
        async (occurrence: RecurrenceOccurrence) => {
            return recurrenceService.getOccurrenceWithSchedule(occurrence);
        },
        []
    );

    const updateOccurrenceStatus = useCallback(
        async (
            id: string,
            status: RecurrenceOccurrenceStatus
        ) => {
            await recurrenceService.updateOccurrenceStatus(id, status);
        },
        []
    );

    const reactivateOccurrence = useCallback(
        async (occurrence: RecurrenceOccurrence) => {
            await recurrenceService.reactivateOccurrence(occurrence);
        },
        []
    );

    const cancelOccurrence = useCallback(
        async (occurrence: RecurrenceOccurrence) => {
            await recurrenceService.cancelOccurrence(occurrence);
        },
        []
    );

    const modifyOccurrence = useCallback(
        async (
            occurrence: RecurrenceOccurrence,
            newDate: string,
            newTime: string
        ) => {
            await recurrenceService.modifyOccurrence(
                occurrence,
                newDate,
                newTime
            );
        },
        []
    );

    const completeOccurrence = useCallback(
        async (occurrence: RecurrenceOccurrence) => {
            await recurrenceService.completeOccurrence(occurrence);
        },
        []
    );

    const getOccurrences = useCallback(
        async (recurrenceId: string) => {
            return recurrenceService.getOccurrences(recurrenceId);
        },
        []
    );

    return (
        <RecurrencesContext.Provider
            value={{
                series,
                isLoading,
                nextOccurrences,
                refreshNextOccurrences,
                refreshSeries,
                createSeries,
                updateSeries,
                pauseSeries,
                resumeSeries,
                deleteSeries,
                refreshOccurrences,
                getOccurrenceWithSchedule,
                updateOccurrenceStatus,
                reactivateOccurrence,
                cancelOccurrence,
                modifyOccurrence,
                completeOccurrence,
                getOccurrences,
            }}
        >
            {children}
        </RecurrencesContext.Provider>
    );
}

export function useRecurrences() {
    const context = useContext(RecurrencesContext);

    if (!context) {
        throw new Error(
            "useRecurrences debe utilizarse dentro de RecurrencesProvider"
        );
    }

    return context;
}
