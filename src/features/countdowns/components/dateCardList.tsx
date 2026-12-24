
"use client";

import { useState } from "react";
import {
    Search,
    X,
    SlidersHorizontal,
    ArrowUpDown,
    CalendarClock,
    History,
    ListFilter,
} from "lucide-react";

import type { CountdownEvent } from "../types/event";
import {
    useEventFilters,
    type EventStatus,
    type EventSort,
} from "../hooks/useEventFilters";

import { EVENT_CATEGORIES } from "../types/category";
import { DateCard } from "./dateCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/features/countdowns/context/eventsProvider";
import { CreateEventDialog } from "@/components/shared/createEventDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DateCardListProps {
    events: CountdownEvent[];
    eventsLoading?: boolean;
    eventsError?: string | null;
}

export function DateCardList({
    events,
    eventsLoading,
    eventsError,
}: DateCardListProps) {
    const { deleteEvent } = useEvents();

    const {
        search,
        setSearch,
        status,
        setStatus,
        selectedCategories,
        toggleCategory,
        sort,
        setSort,
        upcomingEvents,
        completedEvents,
        hasActiveFilters,
        clearFilters,
    } = useEventFilters({ events });

    const [editingEvent, setEditingEvent] =
        useState<CountdownEvent | null>(null);

    const [deletingEvent, setDeletingEvent] =
        useState<CountdownEvent | null>(null);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    function handleEdit(event: CountdownEvent) {
        setEditingEvent(event);
        setDialogOpen(true);
    }

    function handleDialogChange(open: boolean) {
        setDialogOpen(open);

        if (!open) {
            setEditingEvent(null);
        }
    }

    async function handleDelete() {
        if (!deletingEvent) return;

        setDeleting(true);
        setDeleteError(null);

        try {
            await deleteEvent(deletingEvent.id);
            setDeletingEvent(null);
        } catch (error) {
            console.error("Error al eliminar el evento:", error);
            setDeleteError(
                "No se pudo eliminar el evento. Inténtalo de nuevo."
            );
        } finally {
            setDeleting(false);
        }
    }

    if (eventsLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="rounded-xl border border-border bg-card p-4 space-y-14"
                    >
                        <div className="flex items-center gap-3">
                            <Skeleton className="size-10 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                            </div>
                        </div>

                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-2/3" />

                        <div className="flex justify-between pt-2">
                            <Skeleton className="h-5 w-20" />
                            <Skeleton className="h-5 w-16" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (eventsError) {
        return (
            <p className="text-sm text-destructive">
                {eventsError}
            </p>
        );
    }

    const totalFilteredEvents =
        upcomingEvents.length + completedEvents.length;

    const hasFiltersToClear =
        hasActiveFilters || sort !== "date-asc";

    function renderEventGrid(items: CountdownEvent[]) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((event) => (
                    <DateCard
                        key={event.id}
                        event={event}
                        onEdit={handleEdit}
                        onDelete={(event) => {
                            setDeleteError(null);
                            setDeletingEvent(event);
                        }}
                    />
                ))}
            </div>
        );
    }

    return (
        <>
            <div className="space-y-5">
                {events.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-8 text-center">
                        <CalendarClock className="mx-auto mb-3 size-9 text-muted-foreground" />
                        <p className="font-medium">
                            No tienes eventos registrados
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Cuando crees un evento, aparecerá aquí.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Búsqueda */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Buscar eventos por nombre o descripción..."
                                className="h-10 bg-card pl-9 pr-9"
                            />

                            {search && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-1 top-1/2 size-8 -translate-y-1/2"
                                    onClick={() => setSearch("")}
                                    aria-label="Limpiar búsqueda"
                                >
                                    <X className="size-4" />
                                </Button>
                            )}
                        </div>

                        {/* Estado */}
                        <Tabs
                            value={status}
                            onValueChange={(value) => setStatus(value as EventStatus)}
                        >
                            <TabsList className="grid h-10 w-full grid-cols-3 border border-border bg-card">
                                <TabsTrigger
                                    value="all"
                                    className="data-active:bg-primary data-active:text-primary-foreground"
                                >
                                    Todos
                                </TabsTrigger>

                                <TabsTrigger
                                    value="upcoming"
                                    className="data-active:bg-primary data-active:text-primary-foreground"
                                >
                                    Próximos
                                </TabsTrigger>

                                <TabsTrigger
                                    value="completed"
                                    className="data-active:bg-primary data-active:text-primary-foreground"
                                >
                                    Finalizados
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        {/* Filtros adicionales */}
                        <div className="flex flex-wrap items-center gap-2">
                            <Popover>
                                <PopoverTrigger
                                    className="inline-flex h-9 min-w-39 items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                    <span className="flex items-center gap-2">
                                        <ListFilter className="size-4 shrink-0" />
                                        Categoría
                                    </span>

                                    {selectedCategories.length > 0 && (
                                        <Badge variant="secondary" className="shrink-0">
                                            {selectedCategories.length}
                                        </Badge>
                                    )}
                                </PopoverTrigger>

                                <PopoverContent
                                    align="start"
                                    className="w-64 bg-popover"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">Categorías</p>

                                        {selectedCategories.length > 0 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    selectedCategories.forEach(toggleCategory)
                                                }
                                            >
                                                Limpiar
                                            </Button>
                                        )}
                                    </div>

                                    <div className="max-h-64 space-y-1 overflow-y-auto">
                                        {EVENT_CATEGORIES.map((category) => {
                                            const selected = selectedCategories.includes(category.id);

                                            return (
                                                <label
                                                    key={category.id}
                                                    className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-accent"
                                                >
                                                    <Checkbox
                                                        checked={selected}
                                                        onCheckedChange={() =>
                                                            toggleCategory(category.id)
                                                        }
                                                    />

                                                    <span
                                                        className="size-2.5 shrink-0 rounded-full"
                                                        style={{ backgroundColor: category.color }}
                                                    />

                                                    <span className="flex-1 text-sm">
                                                        {category.name}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </PopoverContent>
                            </Popover>

                            <Select
                                value={sort}
                                onValueChange={(value) => setSort(value as EventSort)}
                            >
                                <SelectTrigger className="h-9 w-47.5 bg-card">
                                    <ArrowUpDown className="size-4 text-muted-foreground" />

                                    <SelectValue>
                                        {(value: EventSort | null) => {
                                            const labels: Record<EventSort, string> = {
                                                "date-asc": "Fecha más próxima",
                                                "date-desc": "Fecha más lejana",
                                                "name-asc": "Nombre A-Z",
                                            };

                                            return value ? labels[value] : "Ordenar por";
                                        }}
                                    </SelectValue>
                                </SelectTrigger>

                                <SelectContent className="bg-popover">
                                    <SelectItem value="date-asc">
                                        Fecha más próxima
                                    </SelectItem>

                                    <SelectItem value="date-desc">
                                        Fecha más lejana
                                    </SelectItem>

                                    <SelectItem value="name-asc">
                                        Nombre A-Z
                                    </SelectItem>
                                </SelectContent>
                            </Select>


                        </div>

                        {/* Resultados */}
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <p className="text-sm text-muted-foreground">
                                {totalFilteredEvents === 1
                                    ? "1 evento encontrado"
                                    : `${totalFilteredEvents} eventos encontrados`}
                            </p>

                            {hasFiltersToClear && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="ml-auto text-muted-foreground"
                                >
                                    <X className="size-4" />
                                    Limpiar filtros
                                </Button>
                            )}
                        </div>

                        {/* Sección de próximos eventos */}
                        {upcomingEvents.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <CalendarClock className="size-5 text-primary" />
                                        <h2 className="font-semibold">
                                            Próximos eventos
                                        </h2>
                                    </div>

                                    <Badge variant="secondary">
                                        {upcomingEvents.length}
                                    </Badge>
                                </div>

                                {renderEventGrid(upcomingEvents)}
                            </section>
                        )}

                        {/* Separación entre secciones */}
                        {upcomingEvents.length > 0 &&
                            completedEvents.length > 0 && (
                                <div className="flex items-center gap-3 py-2">
                                    <div className="h-px flex-1 bg-border" />
                                    <History className="size-4 text-muted-foreground" />
                                    <div className="h-px flex-1 bg-border" />
                                </div>
                            )}

                        {/* Sección de eventos finalizados */}
                        {completedEvents.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <History className="size-5 text-muted-foreground" />
                                        <h2 className="font-semibold text-muted-foreground">
                                            Eventos finalizados
                                        </h2>
                                    </div>

                                    <Badge variant="secondary">
                                        {completedEvents.length}
                                    </Badge>
                                </div>

                                {renderEventGrid(completedEvents)}
                            </section>
                        )}

                        {/* Sin resultados */}
                        {totalFilteredEvents === 0 && (
                            <div className="rounded-xl border border-dashed border-border p-8 text-center bg-popover">
                                <SlidersHorizontal className="mx-auto mb-3 size-8 text-muted-foreground" />

                                <p className="font-medium">
                                    No encontramos eventos
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Prueba cambiando los filtros o la búsqueda.
                                </p>

                                {hasFiltersToClear && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-4"
                                        onClick={clearFilters}
                                    >
                                        Limpiar filtros
                                    </Button>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Diálogo de edición */}
            <CreateEventDialog
                open={dialogOpen}
                onOpenChange={handleDialogChange}
                initialDate={
                    editingEvent
                        ? new Date(`${editingEvent.eventDate}T00:00:00`)
                        : new Date()
                }
                event={editingEvent}
            />

            {/* Confirmación de eliminación */}
            <AlertDialog
                open={!!deletingEvent}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setDeletingEvent(null);
                        setDeleteError(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            ¿Eliminar evento?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Estás a punto de eliminar{" "}
                            <span className="font-semibold text-foreground">
                                {deletingEvent?.title}
                            </span>
                            . Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {deleteError && (
                        <p className="text-sm text-destructive">
                            {deleteError}
                        </p>
                    )}

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>
                            Cancelar
                        </AlertDialogCancel>

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting
                                ? "Eliminando..."
                                : "Eliminar evento"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
