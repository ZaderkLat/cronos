"use client";
import { ThemeSwitch } from "@/components/layout/themeSwitch";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Image from "next/image";
import Link from "next/link";

export default function MainPage() {
    const logo = "/logo.png";
    return (
        <div className="min-h-full flex flex-col items-center justify-center gap-4 ">
            <Card className="lg:w-100 sm:w-8/10 h-auto">
                <CardHeader>
                    <CardTitle>
                        <div className="flex flex-col items-center justify-center gap-2 m-2">
                            <h1 className="text-2xl font-bold text-center">Bienvenido a Cronos</h1>
                            <Image
                                src={logo}
                                alt="Logo"
                                width={150}
                                height={150}
                                className="mx-auto"
                            />
                            <p className="text-center text-sm font-semibold italic">
                                Controla tu tiempo
                            </p>

                        </div>
                    </CardTitle>
                    <CardDescription></CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 items-center justify-center">
                    <Button variant="default" className="w-2/3 h-10">
                        Iniciar sesión
                    </Button>
                    <Button variant="secondary" className="w-2/3 h-10">
                        Registrar cuenta
                    </Button>
                    <ThemeSwitch />
                </CardContent>
                <CardContent className="flex flex-col gap-4 items-center justify-center mb-4">

                    <p className="text-sm text-muted-foreground">
                        ¿No tienes cuenta?{" "}
                        <Link
                            href="/home"
                            replace
                            className="font-medium text-primary hover:underline"
                        >
                            Ingresar como invitado
                        </Link>
                    </p>

                </CardContent>
            </Card>
        </div>
    );
}
