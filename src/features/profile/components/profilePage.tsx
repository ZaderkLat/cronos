
import { ProfileHeader } from "./profileHeader";
import { ProfilePreferences } from "./profilePreferences";
import { ProfileAccount } from "./profileAccount";
import { ProfileAbout } from "./profileAbout";
import { NotificationTestButton } from "@/features/notifications/components/notificationTestButton"
export function ProfilePage() {
    return (
        <main className="flex-1 min-h-0 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 pb-6">
                <header className="shrink-0">
                    <h1 className="text-2xl font-bold">
                        Mi perfil
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Administra tu información y preferencias.
                    </p>
                </header>

                <ProfileHeader />
                <ProfilePreferences />
                <NotificationTestButton />
                <ProfileAccount />
                <ProfileAbout />
            </div>
        </main>
    );
}
