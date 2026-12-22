import BottomNavigation from "@/components/layout/bottomNavigation";
import { EventsProvider } from "@/features/countdowns/context/eventsProvider";
import { NotificationPermissionDialog } from "@/features/notifications/components/notificationPermissionDialog";
export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="h-dvh w-full flex flex-col overflow-hidden">
            <main className="flex flex-1 min-h-0 flex-col overflow-hidden ">
                <EventsProvider>
                    {children}
                    <NotificationPermissionDialog />
                </EventsProvider>
            </main>

            <BottomNavigation />
        </div>
    );
}