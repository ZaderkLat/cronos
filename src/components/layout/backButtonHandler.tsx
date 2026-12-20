
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

export default function BackButtonHandler() {
    const pathname = usePathname();
    const router = useRouter();

    const historyStack = useRef<string[]>([]);

    // Registrar los cambios de ruta de Cronos
    useEffect(() => {
        const stack = historyStack.current;

        // Primera ruta de la aplicación
        if (stack.length === 0) {
            stack.push(pathname);
            return;
        }

        // Evitar registrar nuevamente la misma ruta
        if (stack[stack.length - 1] === pathname) {
            return;
        }

        // La ruta pública no debe formar parte
        // del historial interno del dashboard
        if (pathname === "/" || stack[stack.length - 1] === "/") {
            stack.length = 0;
            stack.push(pathname);
            return;
        }

        // Guardar la nueva ubicación
        stack.push(pathname);

    }, [pathname]);

    // Controlar el botón Atrás de Android
    useEffect(() => {
        if (!Capacitor.isNativePlatform() ||
            Capacitor.getPlatform() !== "android") {
            return;
        }

        let cancelled = false;
        let removeListener: (() => void) | undefined;

        const setupListener = async () => {
            const listener = await App.addListener(
                "backButton",
                () => {
                    const stack = historyStack.current;

                    if (stack.length > 1) {
                        // Eliminar la ubicación actual
                        stack.pop();

                        // Recuperar la ubicación anterior
                        const previousRoute = stack[stack.length - 1];

                        router.replace(previousRoute);
                    } else {
                        // No existen ubicaciones anteriores
                        App.exitApp();
                    }
                }
            );

            if (cancelled) {
                await listener.remove();
            } else {
                removeListener = () => {
                    void listener.remove();
                };
            }
        };

        void setupListener();

        return () => {
            cancelled = true;
            removeListener?.();
        };
    }, [router]);

    return null;
}
