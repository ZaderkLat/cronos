
import { CalendarDays, Code2, Heart } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function ProfileAbout() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">
                    Acerca de Cronos
                </CardTitle>
                <CardDescription>
                    Información sobre la aplicación.
                </CardDescription>
            </CardHeader>

            <CardContent className="pt-0">
                <div className="flex items-center gap-3 py-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <CalendarDays className="size-5 text-cronos" />
                    </div>

                    <div className="flex-1">
                        <p className="text-sm font-semibold">Cronos</p>
                        <p className="text-xs text-muted-foreground">
                            Controla tu tiempo.
                        </p>
                    </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3 py-3">
                    <Code2 className="size-4 text-muted-foreground" />
                    <p className="flex-1 text-sm">Versión</p>
                    <span className="text-sm text-muted-foreground">
                        0.2.0-alpha
                    </span>
                </div>

            </CardContent>
        </Card>
    );
}
