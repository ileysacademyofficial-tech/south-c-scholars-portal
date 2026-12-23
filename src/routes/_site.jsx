import { createFileRoute, Outlet } from "@tanstack/react-router";
import AnnouncementBar from "@/components/site/AnnouncementBar";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppFab from "@/components/site/WhatsAppFab";

export const Route = createFileRoute("/_site")({ component: SiteLayout });

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1"><Outlet /></main>
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}