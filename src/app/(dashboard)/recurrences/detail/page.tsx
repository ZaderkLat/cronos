import type { Metadata } from "next";
import { Suspense } from "react";

import RecurrenceDetailPage from "@/features/recurrences/components/recurrenceDetailPage";

export const metadata: Metadata = {
    title: "Cronos | Detalle de recurrencia",
    description: "Consulta y administra una recurrencia.",
};

export default function Page() {
    return (
        <Suspense fallback={<p className="p-4">Cargando detalle...</p>}>
            <RecurrenceDetailPage />

        </Suspense>
    );
}