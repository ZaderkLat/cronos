
import { Mail, UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ProfileHeader() {
    return (
        <Card>
            <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                    <Avatar className="size-16">
                        <AvatarFallback className="bg-cronos text-lg font-semibold text-white">
                            CR
                        </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold">
                            Usuario de Cronos
                        </h2>

                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="size-4 shrink-0" />
                            usuario@ejemplo.com
                        </p>

                        <Badge variant="secondary" className="mt-2">
                            Cuenta gratuita
                        </Badge>
                    </div>
                </div>

                <div className="sm:ml-auto ">
                    <Button variant="outline" disabled>
                        <UserRound className="mr-2 size-4" />
                        Editar perfil
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
