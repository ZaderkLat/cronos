import type { Metadata } from "next";

import MainPage from "@/features/main/component/mainPage";
export const metadata: Metadata = {
  title: "Cronos | Controla tu tiempo",
  description: "Organiza tus eventos y cuenta regresiva con Cronos.",
};

export default function Page() {
  return <MainPage />;
}