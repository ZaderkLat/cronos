
import {
    ChevronRight,
    LogOut,
    ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function ProfileAccount() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">
                    Cuenta y seguridad
                </CardTitle>
                <CardDescription>
                    Administra la información y seguridad de tu cuenta.
                </CardDescription>
            </CardHeader>

            <CardContent className="pt-0">
                <button
                    type="button"
                    disabled
                    className="flex w-full items-center gap-3 py-3 text-left opacity-60"
                >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ShieldCheck className="size-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                            Privacidad y seguridad
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Administra la seguridad de tu cuenta.
                        </p>
                    </div>

                    <ChevronRight className="size-5 text-muted-foreground" />
                </button>

                <Separator />

                <div className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                        <p className="text-sm font-medium">
                            Cerrar sesión
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Salir de tu cuenta de Cronos.
                        </p>
                    </div>

                    <Button variant="destructive" disabled>
                        <LogOut className="mr-2 size-4" />
                        Salir
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
