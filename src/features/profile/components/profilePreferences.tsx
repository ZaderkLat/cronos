
"use client";

import { useTheme } from "next-themes";
import {
    Bell,
    CalendarClock,
    Palette,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export function ProfilePreferences() {
    const { theme, setTheme } = useTheme();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">
                    Preferencias
                </CardTitle>
                <CardDescription>
                    Personaliza tu experiencia en Cronos.
                </CardDescription>
            </CardHeader>

            <CardContent className="pt-0">
                {/* Apariencia */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Palette className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Apariencia</p>
                        <p className="text-xs text-muted-foreground">
                            Selecciona el tema de la aplicación.
                        </p>
                    </div>

                    <Select
                        value={theme ?? "system"}
                        onValueChange={(value) => {
                            if (value !== null) setTheme(value);
                        }}
                    >
                        <SelectTrigger className="w-30">
                            <SelectValue placeholder="Tema">
                                {theme === "light"
                                    ? "Claro"
                                    : theme === "dark"
                                        ? "Oscuro"
                                        : "Sistema"}
                            </SelectValue>
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="light">Claro</SelectItem>
                            <SelectItem value="dark">Oscuro</SelectItem>
                            <SelectItem value="system">Sistema</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Separator />

                {/* Zona horaria */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <CalendarClock className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Zona horaria</p>
                        <p className="text-xs text-muted-foreground">
                            Se adapta automáticamente a tu dispositivo.
                        </p>
                    </div>

                    <Badge variant="outline">Automática</Badge>
                </div>

                <Separator />

                {/* Notificaciones */}
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Bell className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">Notificaciones</p>
                        <p className="text-xs text-muted-foreground">
                            Configura los avisos de tus eventos.
                        </p>
                    </div>

                    <Badge variant="secondary">Próximamente</Badge>
                </div>
            </CardContent>
        </Card>
    );
}
