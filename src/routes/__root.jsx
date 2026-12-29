import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";
import { ASSETS, SCHOOL } from "@/lib/school";
import { buildSite } from "@/lib/siteSettings";
import { getSiteSettings } from "@/lib/public-data";

const FONTS = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Instrument+Serif:ital@0;1&family=Outfit:wght@400..700&display=swap";

// schema.org "School" data: what Google uses for the school's knowledge panel and local results.
const schoolJsonLd = (site) => ({
  "@context": "https://schema.org",
  "@type": "School",
  name: SCHOOL.name,
  alternateName: SCHOOL.short,
  slogan: SCHOOL.motto,
  description: "Integrated CBE and Islamic school in South C, Nairobi, from Play Group to Grade 8.",
  foundingDate: String(SCHOOL.established),
  logo: ASSETS.logo,
  image: ASSETS.campus,
  ...(SCHOOL.siteUrl ? { url: SCHOOL.siteUrl } : {}),
  telephone: site.phones[0]?.tel,
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: site.address.split(",")[0], addressLocality: "South C, Nairobi", addressCountry: "KE" },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "16:00" }],
  sameAs: SCHOOL.social,
});

export const Route = createRootRoute({
  // The editable site details (Admin > Website content). Every page reads them with useSite().
  loader: ({ context }) => getSiteSettings(context.queryClient),
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: ({ loaderData, matches }) => {
    // Each page's own address on the official domain, whichever domain it was opened from.
    const pageUrl = SCHOOL.siteUrl && SCHOOL.siteUrl + (matches.at(-1).pathname.replace(/\/+$/, "") || "/");
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ILEYS Academy Integrated School | South C, Nairobi" },
      { name: "description", content: "CBE and Islamic integrated school in South C, Nairobi. Excellence through Islam and Discipline." },
      { name: "theme-color", content: "#1C2A5F" },
      { property: "og:site_name", content: SCHOOL.name },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_KE" },
      { property: "og:image", content: ASSETS.logo },
      ...(pageUrl ? [{ property: "og:url", content: pageUrl }] : []),
      { name: "twitter:card", content: "summary" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(schoolJsonLd(buildSite(loaderData))) }],
    links: [
      { rel: "icon", type: "image/jpeg", href: ASSETS.logo },
      ...(pageUrl ? [{ rel: "canonical", href: pageUrl }] : []),
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS },
      { rel: "stylesheet", href: appCss },
    ],
    };
  },
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <Outlet />
      <Toaster />
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}