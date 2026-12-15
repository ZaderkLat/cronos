import type { Metadata } from "next";
import HomePage from "@/features/home/component/homePage";

export const metadata: Metadata = {
    title: "Cronos | Controla tu tiempo",
    description: "Organiza tus eventos y cuenta regresiva con Cronos.",
};

export default function Page() {
    return <HomePage />;
}