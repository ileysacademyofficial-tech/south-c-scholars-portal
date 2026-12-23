import { Megaphone } from "lucide-react";
import { useSite } from "@/lib/siteSettings";

// The announcement typed under Admin > Website content. Nothing shows while it is empty.
export default function AnnouncementBar() {
  const { announcement } = useSite();
  if (!announcement) return null;
  return (
    <div role="status" className="bg-navy px-5 py-2.5 text-center text-sm text-navy-foreground">
      <span className="inline-flex items-start gap-2 text-left">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="whitespace-pre-line">{announcement}</span>
      </span>
    </div>
  );
}
