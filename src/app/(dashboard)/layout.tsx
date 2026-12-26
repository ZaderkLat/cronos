
import BottomNavigation from "@/components/layout/bottomNavigation";

import { EventsProvider } from "@/features/countdowns/context/eventsProvider";
import { RecurrencesProvider } from "@/features/recurrences/context/recurrencesProvider";

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="h-dvh w-full flex flex-col overflow-hidden">
            <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
                <EventsProvider>
                    <RecurrencesProvider>
                        {children}
                    </RecurrencesProvider>
                </EventsProvider>
            </main>

            <BottomNavigation />
        </div>
    );
}
