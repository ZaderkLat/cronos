
import {
    EVENT_CATEGORIES,
    type EventCategory,
} from "@/features/countdowns/types/category";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface RecurrenceBasicFieldsProps {
    category: EventCategory;
    setCategory: (value: EventCategory) => void;
    title: string;
    setTitle: (value: string) => void;
    description: string;
    setDescription: (value: string) => void;
}

export function RecurrenceBasicFields({
    category,
    setCategory,
    title,
    setTitle,
    description,
    setDescription,
}: RecurrenceBasicFieldsProps) {
    return (
        <>
            <div className="space-y-2">
                <label
                    htmlFor="recurrence-category"
                    className="text-sm font-medium"
                >
                    Categoría *
                </label>

                <select
                    id="recurrence-category"
                    value={category}
                    onChange={(e) =>
                        setCategory(e.target.value as EventCategory)
                    }
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {EVENT_CATEGORIES.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="recurrence-title"
                    className="text-sm font-medium"
                >
                    Nombre del evento *
                </label>

                <Input
                    id="recurrence-title"
                    placeholder="Ej. Tomar medicamento"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={100}
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="recurrence-description"
                    className="text-sm font-medium"
                >
                    Descripción
                </label>

                <Textarea
                    id="recurrence-description"
                    placeholder="Añade detalles sobre el evento..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    maxLength={500}
                />
            </div>
        </>
    );
}
