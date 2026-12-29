import { useEffect } from "react";
import { createFileRoute, Outlet, useRouter } from "@tanstack/react-router";
import AnnouncementBar from "@/components/site/AnnouncementBar";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import WhatsAppFab from "@/components/site/WhatsAppFab";

export const Route = createFileRoute("/_site")({ component: SiteLayout });

function SiteLayout() {
  // The page arrives as a file made at build time, so load what the admin has changed since then.
  const router = useRouter();
  useEffect(() => { router.invalidate(); }, [router]);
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