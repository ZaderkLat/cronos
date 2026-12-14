"use client";
import { ThemeSwitch } from "@/components/layout/themeSwitch";
export default function Home() {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="text-foreground font-semibold">
        Próximo evento
      </h2>

      <span className="text-primary text-2xl font-bold">
        24 días
      </span>
      <ThemeSwitch />
    </div>
  );
}
