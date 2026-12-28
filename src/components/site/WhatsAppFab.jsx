import { MessageCircle } from "lucide-react";
import { useSite } from "@/lib/siteSettings";

export default function WhatsAppFab() {
  const site = useSite();
  // bottom-20 (80px) clears the 64px-tall "Powered by Netlify" badge in the same corner.
  return (
    <a
      href={site.waLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with the school office on WhatsApp"
      className="fixed bottom-20 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1F7A4C] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}