import { supabase } from "@/lib/supabase";

// Everything the public pages read or send. There is no server: this runs in the visitor's browser, and once
// during `npm run build` when the pages are prerendered. It only ever uses the public (publishable) key, so
// the Row Level Security rules in Supabase decide what it can see.
const BUILDING = import.meta.env.SSR;

// `queryClient` remembers the last good answer, which starts as the one saved in the prerendered page. If
// Supabase can't be reached the visitor keeps seeing that. A build fails instead of publishing empty pages.
async function read(queryClient, key, query) {
  const queryKey = ["public", ...key];
  try {
    return await queryClient.fetchQuery({
      queryKey,
      queryFn: async () => {
        const { data, error } = await query();
        if (error) throw new Error(error.message);
        return data;
      },
      staleTime: 0,
      gcTime: Infinity,
      retry: false,
    });
  } catch (error) {
    if (BUILDING) throw error;
    console.error("Could not refresh", key.join(" "), error.message);
    return queryClient.getQueryData(queryKey) ?? [];
  }
}

export const listPublished = (queryClient, kinds) =>
  read(queryClient, kinds, () => {
    const query = supabase.from("Content").select("*").eq("status", "published").in("kind", kinds);
    // Items that identify a learner are never written into the HTML files: they load live, so that
    // withdrawing consent removes them at once instead of at the next upload.
    if (BUILDING) query.not("identifies_learner", "is", true);
    return query.order("created_date", { ascending: false }).limit(60);
  });

export const getSiteSettings = (queryClient) =>
  read(queryClient, ["settings"], () => supabase.from("Content").select("title, body").eq("kind", "setting").eq("status", "published").limit(100));

// The same limits are enforced in the database (supabase/phase5-static-hosting.sql).
export const ENQUIRY_MAX = { parent_name: 120, phone: 30, email: 120, message: 2000 };

export async function submitEnquiry({ company, elapsed_ms, ...fields }) {
  // Bots: pretend it worked, save nothing. "company" is a hidden field humans never fill.
  if (company || elapsed_ms < 1500) return;
  const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== ""));
  const { error } = await supabase.from("Enquiry").insert({ ...clean, status: "new" });
  if (error) {
    console.error("submitEnquiry failed:", error.message);
    throw new Error(error.message.includes("too_many_enquiries") ? "TOO_MANY" : "SAVE_FAILED");
  }
}
