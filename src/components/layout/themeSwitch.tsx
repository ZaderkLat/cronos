
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

import { Switch } from "@/components/ui/switch";

export function ThemeSwitch() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="flex items-center gap-2">
            <Sun className="size-4 text-muted-foreground" />
            <div className="h-5 w-9 rounded-full bg-muted" />
            <Moon className="size-4 text-muted-foreground" />
        </div>;
    }

    const isDark = resolvedTheme === "dark";

    return (
        <div className="flex items-center gap-2">
            <Sun
                className={`size-4 transition-colors ${!isDark ? "text-amber-500" : "text-muted-foreground"
                    }`}
            />

            <Switch
                checked={isDark}
                onCheckedChange={(checked) =>
                    setTheme(checked ? "dark" : "light")
                }
                aria-label="Cambiar tema"
            />

            <Moon
                className={`size-4 transition-colors ${isDark ? "text-[#F1F5F9]" : "text-muted-foreground"
                    }`}
            />
        </div>
    );
}
