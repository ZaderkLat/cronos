
import type { Metadata } from "next";
import RecurrencesPage from "@/features/recurrences/components/recurrencesPage";

export const metadata: Metadata = {
    title: "Cronos | Recurrencias",
    description: "Administra tus eventos recurrentes.",
};

export default function Page() {
    return <RecurrencesPage />;
}
