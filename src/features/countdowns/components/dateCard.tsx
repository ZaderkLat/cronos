
import { CalendarDays, Clock, Trash, SquarePen } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { EVENT_CATEGORIES } from "../types/category";
import {
    User,
    BriefcaseBusiness,
    GraduationCap,
    Cake,
    Stethoscope,
    HeartPulse,
    Users,
    Handshake,
    Plane,
    Dumbbell,
    Wallet,
    House,
    PawPrint,
    Clapperboard,
    PartyPopper,
    Shapes,
    type LucideIcon,
} from "lucide-react";
import type { IndividualEvent } from "../types/event";
import { CountdownTimer } from "./countdownTimer";
import { Button } from "@/components/ui/button";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
    personal: User,
    work: BriefcaseBusiness,
    studies: GraduationCap,
    birthday: Cake,
    medicine: Stethoscope,
    health: HeartPulse,
    family: Users,
    friends: Handshake,
    travel: Plane,
    sports: Dumbbell,
    finance: Wallet,
    home: House,
    pets: PawPrint,
    entertainment: Clapperboard,
    celebrations: PartyPopper,
    other: Shapes,
};
interface DateCardProps {
    event: IndividualEvent;
    onEdit: (event: IndividualEvent) => void;
    onDelete: (event: IndividualEvent) => void;
}

export function DateCard({
    event,
    onEdit,
    onDelete,
}: DateCardProps) {
    const category = EVENT_CATEGORIES.find(
        (item) => item.id === event.category
    ) ?? EVENT_CATEGORIES.find((item) => item.id === "other")!;

    const CategoryIcon = CATEGORY_ICONS[category.id] ?? Shapes;
    const date = new Date(`${event.eventDate}T00:00:00Z`);

    const formattedDate = new Intl.DateTimeFormat("es-CR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(date);

    const [hours, minutes] = event.eventTime
        .slice(0, 5)
        .split(":")
        .map(Number);

    const time = new Date(Date.UTC(2000, 0, 1, hours, minutes));

    const formattedTime = new Intl.DateTimeFormat("es-CR", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
    }).format(time);

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                        <CardTitle className="font-bold">
                            {event.title}
                        </CardTitle>

                        {event.description && (
                            <CardDescription>
                                {event.description}
                            </CardDescription>
                        )}
                        <div className="flex items-center gap-1.5 w-fit rounded-full px-2.5 py-1 text-xs font-medium"
                            style={{
                                backgroundColor: `${category.color}20`,
                                color: category.color,
                            }}
                        >
                            <CategoryIcon className="size-3.5" />
                            <span>{category.name}</span>
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-row rounded-lg p-1 gap-1.5">
                        <Button
                            type="button"
                            className="h-6 w-6 transition-transform hover:-translate-y-0.5 hover:bg-transparent active:bg-transparent"
                            variant="ghost"
                            size="icon"
                            aria-label={`Eliminar ${event.title}`}
                            onClick={() => onDelete(event)}
                        >
                            <Trash className="size-5 text-destructive" />
                        </Button>

                        <Button
                            type="button"
                            className="h-6 w-6 transition-transform hover:-translate-y-0.5 hover:bg-transparent active:bg-transparent"
                            variant="ghost"
                            size="icon"
                            aria-label={`Editar ${event.title}`}
                            onClick={() => onEdit(event)}
                        >
                            <SquarePen className="size-5 text-cronos" />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-x-5 gap-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="size-4" />
                        <span>{formattedDate}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="size-4" />
                        <span>{formattedTime}</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-medium">
                        Tiempo restante
                    </p>

                    <CountdownTimer
                        eventDate={event.eventDate}
                        eventTime={event.eventTime}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
