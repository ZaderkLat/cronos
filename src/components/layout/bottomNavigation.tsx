
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    CalendarDays,
    CircleUserRound,
    Repeat,
} from "lucide-react";

const navigationItems = [
    {
        label: "Inicio",
        href: "/home",
        icon: Home,
    },
    {
        label: "Calendar",
        href: "/calendar",
        icon: CalendarDays,
    },
    {
        label: "Profile",
        href: "/profile",
        icon: CircleUserRound,
    },
    {
        label: "Recurrencias",
        href: "/recurrences",
        icon: Repeat,
    },
];

export default function BottomNavigation() {
    const pathname = usePathname();

    return (
        <nav className="shrink-0 bg-card border-t border-border">
            <div className="flex justify-center items-center">
                {navigationItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (pathname.startsWith(`${item.href}/`));

                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-label={item.label}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex w-full justify-center items-center
                                py-3 transition-colors hover:bg-accent
                                ${isActive
                                    ? "text-cronos border-t-2 border-cronos"
                                    : "text-muted-foreground hover:text-cronos"
                                }`}
                        >
                            <Icon className="w-7 h-7" />
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
