import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ALL_FIELDS, DEFAULTS, GROUPS, SETTING_KIND, mergeSettings, parsePin } from "@/lib/siteSettings";

const REQUIRED = new Set(["email", "phone1", "whatsapp", "address", "heroHeadline"]);
const digits = (s) => s.replace(/\D/g, "");

function check(f) {
  const problems = {};
  for (const key of REQUIRED) if (!f[key].trim()) problems[key] = "This cannot be empty.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) problems.email = "This does not look like an email address.";
  for (const key of ["phone1", "phone2", "whatsapp"]) {
    const v = f[key].trim();
    if (v && (digits(v).length < 9 || digits(v).length > 15)) problems[key] = "Enter a full phone number, with the country code.";
  }
  if (f.mapPin.trim() && !parsePin(f.mapPin)) problems.mapPin = "Paste the two numbers from Google Maps, not a link. Example: " + DEFAULTS.mapPin;
  return problems;
}

// One editor for the details shown across the public website. Each is saved as a Content row (kind "setting").
export default function SiteSettingsForm() {
  const qc = useQueryClient();
  const router = useRouter();
  const { data: rows, error: loadError } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("Content").select("id, title, body").eq("kind", SETTING_KIND);
      if (error) throw error;
      return data;
    },
  });
  const [f, setF] = useState(null);
  const [problems, setProblems] = useState({});
  const [busy, setBusy] = useState(false);

  // Fill the boxes once the saved values arrive (defaults show for anything not saved yet).
  useEffect(() => { if (rows && !f) setF(mergeSettings(rows)); }, [rows, f]);

  if (loadError) return <p className="mt-6 rounded-xl border border-destructive/40 p-4 text-sm text-destructive">Could not load the site details: {loadError.message}. Run the SQL setup snippet in Supabase, then refresh.</p>;
  if (!f) return <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading site details…</p>;

  const set = (key) => (e) => { setF({ ...f, [key]: e.target.value }); if (problems[key]) setProblems({ ...problems, [key]: undefined }); };

  const save = async (e) => {
    e.preventDefault();
    const found = check(f);
    setProblems(found);
    if (Object.values(found).some(Boolean)) { toast.error("Please fix the highlighted boxes."); return; }
    setBusy(true);
    const saved = new Map(rows.map((r) => [r.title, r]));
    const failures = [];
    for (const { key } of ALL_FIELDS) {
      const value = f[key].trim();
      const row = saved.get(key);
      if (row ? (row.body ?? "") === value : value === DEFAULTS[key]) continue; // unchanged
      const { error } = row
        ? await supabase.from("Content").update({ body: value, status: "published" }).eq("id", row.id)
        : await supabase.from("Content").insert({ kind: SETTING_KIND, title: key, body: value, status: "published" });
      if (error) failures.push(error.message);
    }
    setBusy(false);
    await qc.invalidateQueries({ queryKey: ["site-settings"] });
    setF(null); // reload the boxes from what was saved
    if (failures.length) { toast.error(`Some changes were not saved: ${failures[0]}`); return; }
    await router.invalidate(); // the public pages pick the new values up now
    toast.success("Saved. The website now shows your changes.");
  };

  const ERR = "mt-1 text-xs text-destructive";
  return (
    <form onSubmit={save} className="mt-6 space-y-6 rounded-xl border border-border bg-background p-5">
      <div>
        <h2 className="text-xl">Site details</h2>
        <p className="mt-1 text-sm text-muted-foreground">Change these boxes and press Save changes. The public website updates straight away.</p>
      </div>
      {GROUPS.map((g) => (
        <fieldset key={g.title} className="space-y-4 border-t border-border pt-5">
          <legend className="pr-2 font-heading text-base font-semibold">{g.title}</legend>
          {g.note && <p className="-mt-2 text-xs text-muted-foreground">{g.note}</p>}
          {g.fields.map((fd) => (
            <div key={fd.key}>
              <label htmlFor={`s-${fd.key}`} className="text-sm font-medium">{fd.label}{REQUIRED.has(fd.key) && <span className="text-destructive"> *</span>}</label>
              {fd.type === "textarea"
                ? <Textarea id={`s-${fd.key}`} rows={3} value={f[fd.key]} onChange={set(fd.key)} maxLength={1000} className="mt-1" aria-invalid={Boolean(problems[fd.key])} />
                : <Input id={`s-${fd.key}`} type={fd.type === "url" ? "text" : fd.type} value={f[fd.key]} onChange={set(fd.key)} maxLength={600} className="mt-1" aria-invalid={Boolean(problems[fd.key])} />}
              {fd.hint && <p className="mt-1 text-xs text-muted-foreground">{fd.hint}</p>}
              {problems[fd.key] && <p className={ERR}>{problems[fd.key]}</p>}
            </div>
          ))}
        </fieldset>
      ))}
      <Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save changes</Button>
    </form>
  );
}
