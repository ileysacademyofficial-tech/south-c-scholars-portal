import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import FeeTable from "@/components/site/FeeTable";
import Eyebrow from "@/components/site/Eyebrow";
import { getSiteSettings } from "@/lib/public-data";
import { buildSite, useSite } from "@/lib/siteSettings";

export const Route = createFileRoute("/_site/fees")({
  // The same rows the root route loads (one shared request), needed here for the title and description.
  loader: ({ context }) => getSiteSettings(context.queryClient),
  head: ({ loaderData }) => {
    const { year, termFrom, freeAdmission } = buildSite(loaderData).fees;
    const description = `ILEYS Academy ${year} fee structure: termly tuition from ${termFrom}, and optional school meals. ${freeAdmission}`.trim();
    return { meta: [{ title: `${year} School Fees | ILEYS Academy, South C Nairobi` }, { name: "description", content: description }] };
  },
  component: Fees,
});

function Fees() {
  const { fees } = useSite();
  return (
    <>
      <PageHero
        eyebrow={`Admissions · ${fees.year}`}
        title="School fees"
        intro={`Our official ${fees.year} fee structure. Compulsory school fees and optional meal charges are shown separately.`}
        compact
      >
        <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6 border-t border-border pt-6">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Termly fees from</p>
            <p className="mt-2 font-heading text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-none tracking-tight text-navy">{fees.termFrom}</p>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {fees.freeAdmission && `${fees.freeAdmission} `}Admission is open throughout the year, subject to available vacancies.
          </p>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <FeeTable
            tone="navy"
            title="One-time admission fee"
            note="Paid once on admission"
            rows={fees.admission}
          />
          <FeeTable
            tone="gold"
            title="School fees per term"
            note="Compulsory tuition"
            rows={fees.term}
          />
        </div>

        <div className="mt-6 rounded-3xl border border-border bg-card p-7 md:p-10">
          <Eyebrow>Optional</Eyebrow>
          <h3 className="mt-1 font-heading text-2xl font-semibold text-navy">School meals</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {fees.meals.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-secondary p-5">
                <p className="text-sm text-muted-foreground">{k}</p>
                <p className="mt-1 font-heading text-2xl font-semibold text-navy">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Estimates assume about 20 school days per month and 60 per term; actual amounts depend on the school calendar.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-6 rounded-3xl bg-secondary p-7 md:flex-row md:items-center md:justify-between md:p-10">
          <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            <li>School transport is charged separately.</li>
            <li>Admission is open throughout the year, subject to available vacancies.</li>
          </ul>
          <Button asChild size="lg" variant="outline" className="h-auto min-h-12 w-full whitespace-normal rounded-full bg-background px-6 py-3 text-center text-navy hover:bg-background/80 hover:text-navy sm:w-fit">
            <a href={fees.brochureUrl} target="_blank" rel="noreferrer">
              <Download className="h-4 w-4" /> Download the {fees.brochureYear} brochure (PDF)
            </a>
          </Button>
        </div>
      </section>

      <CtaBand />
    </>
  );
}