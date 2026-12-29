import { useMemo } from "react";
import { useMatches } from "@tanstack/react-router";
import { ASSETS, FEES, SCHOOL } from "@/lib/school";

// The editable website details. Each one is stored as one row in the Content table:
// kind = "setting", title = the key below, body = the text the admin typed.
// To make another thing editable, add it here, to DEFAULTS, and (if you want a box for it) to GROUPS.
export const SETTING_KIND = "setting";

const AMOUNTS = [...FEES.admission, ...FEES.term, ...FEES.meals];

export const DEFAULTS = {
  email: SCHOOL.email,
  phone1: SCHOOL.phones[0].display,
  phone2: SCHOOL.phones[1].display,
  whatsapp: "+" + SCHOOL.whatsapp,
  address: SCHOOL.address,
  landmark: SCHOOL.landmark,
  mapPin: SCHOOL.mapPin,
  mapLabel: SCHOOL.mapLabel,
  heroHeadline: "Excellence through *Islam and Discipline.*",
  heroIntro: "An integrated school in South C, Nairobi, uniting the Kenyan Competency-Based Education (CBE) curriculum with a structured Islamic education, from Play Group to Grade 8.",
  aboutText: `Established in ${SCHOOL.established}, ${SCHOOL.name} in South C, Nairobi, offers the Kenyan Competency-Based Education (CBE) curriculum together with a structured Islamic education programme.`,
  announcement: "",
  footerText: `${SCHOOL.name}, South C, Nairobi`,
  feeYear: FEES.year,
  ...Object.fromEntries(AMOUNTS.map(([key, , amount]) => [key, amount])),
  brochureUrl: ASSETS.brochure,
  brochureYear: FEES.brochureYear,
};

// Fields that may be left empty on purpose (everything else falls back to its default when empty).
const OPTIONAL = new Set(["mapLabel", "announcement"]);

const amountFields = (rows, prefix) => rows.map(([key, label]) => ({ key, label: `${prefix}: ${label} (KSh)`, type: "amount" }));

// How the admin form is laid out. type: text | textarea | email | tel | url | year | amount | pdf
export const GROUPS = [
  { title: "Contact details", note: "Shown on the Contact page, the footer, the mobile menu and the Enquire page.", fields: [
    { key: "email", label: "Contact email", type: "email", hint: "Where parents are told to write to you." },
    { key: "phone1", label: "Main phone number", type: "tel", hint: "Example: +254 110 666 412" },
    { key: "phone2", label: "Second phone number", type: "tel", hint: "Example: +254 716 888 115" },
    { key: "whatsapp", label: "WhatsApp number", type: "tel", hint: "Used for every WhatsApp button. Include the country code, e.g. +254 110 666 412." },
  ] },
  { title: "Location", note: "Shown on the Contact page and in the footer.", fields: [
    { key: "address", label: "Physical address", type: "text" },
    { key: "landmark", label: "Landmark note", type: "text", hint: "Example: Near Masjid Noor, South C" },
    { key: "mapPin", label: "Map pin", type: "text", hint: `Moves both the Contact page map and the Get directions link. In Google Maps, right-click the building (press and hold on a phone) and copy the two numbers, e.g. ${SCHOOL.mapPin}.` },
    { key: "mapLabel", label: "Map label", type: "text", hint: "The words under the map. Change this when you change the pin." },
  ] },
  { title: "School fees", columns: true, note: "Shown on the Fees page, with the year also on the home and Admissions pages. Type each amount as a number, e.g. 30,000, or FREE. When the fees change, update the year and all the amounts, then press Save changes once.", fields: [
    { key: "feeYear", label: "Fee year", type: "year", wide: true, hint: "The year these fees are for, e.g. 2026." },
    ...amountFields(FEES.admission, "Admission fee"),
    ...amountFields(FEES.term, "Fees per term"),
    ...amountFields(FEES.meals, "School meals"),
    { key: "brochureUrl", label: "Brochure (PDF)", type: "pdf", wide: true, hint: "Choose a new PDF to replace the brochure, then press Save changes." },
    { key: "brochureYear", label: "Year on the brochure", type: "year", wide: true, hint: "Shown on the download button. Change it only when you upload the brochure for a new year." },
  ] },
  { title: "Homepage", note: "The big words at the top of the home page.", fields: [
    { key: "heroHeadline", label: "Homepage headline", type: "text", hint: "Put a star on each side of the words you want in green italics, e.g. Excellence through *Islam and Discipline.*" },
    { key: "heroIntro", label: "Homepage intro paragraph", type: "textarea" },
    { key: "announcement", label: "Announcement", type: "textarea", hint: "A coloured bar at the top of every page, e.g. 'Term 1 admissions are open'. Leave empty to hide it." },
  ] },
  { title: "About and footer", note: "", fields: [
    { key: "aboutText", label: "About text", type: "textarea", hint: "The introduction at the top of the About page." },
    { key: "footerText", label: "Footer text", type: "text", hint: "Appears after the © year at the very bottom of every page." },
  ] },
];

export const ALL_FIELDS = GROUPS.flatMap((g) => g.fields);

// rows: [{ title, body }] from the Content table -> { key: text }, with defaults filling any gap.
export function mergeSettings(rows) {
  const saved = new Map((rows ?? []).filter((r) => r?.title in DEFAULTS).map((r) => [r.title, r.body ?? ""]));
  const out = {};
  for (const key of Object.keys(DEFAULTS)) {
    const v = saved.has(key) ? String(saved.get(key)).trim() : null;
    out[key] = v === null || (v === "" && !OPTIONAL.has(key)) ? DEFAULTS[key] : v;
  }
  return out;
}

const digits = (s) => String(s ?? "").replace(/\D/g, "");

// "0716 888 115" -> "254716888115"; "+254 716 888 115" -> "254716888115".
export function whatsappNumber(raw) {
  const d = digits(raw);
  return d.length === 10 && d.startsWith("0") ? "254" + d.slice(1) : d;
}

// "-1.3184898, 36.8290282" -> "-1.3184898,36.8290282"; anything that is not a real coordinate pair -> null.
export function parsePin(raw) {
  const m = /^\s*\(?\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*\)?\s*$/.exec(raw ?? "");
  return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${m[1]},${m[2]}` : null;
}

// "30000", "30,000" or "KSh 30,000" -> "KSh 30,000"; "free" or "0" -> "FREE"; anything else -> null.
export function formatFee(raw) {
  const v = String(raw ?? "").trim().replace(/^ksh\.?\s*/i, "");
  if (/^(free|0)$/i.test(v)) return "FREE";
  if (!/^(\d{1,7}|\d{1,3}(,\d{3})+)$/.test(v)) return null;
  const n = Number(v.replaceAll(",", ""));
  return n ? "KSh " + n.toLocaleString("en-US") : null;
}

export const isYear = (raw) => /^20\d\d$/.test(String(raw ?? "").trim());

// "Free admission for Play Group to PP2." while that is what the saved admission fees say.
function freeAdmission(rows) {
  const free = rows.filter(([, fee]) => fee === "FREE").map(([label]) => label);
  if (!free.length) return "";
  if (free.length === rows.length) return "Free admission for all classes.";
  const unbroken = free.length > 2 && rows.slice(0, free.length).every(([, fee]) => fee === "FREE");
  return `Free admission for ${unbroken ? `${free[0]} to ${free.at(-1)}` : free.join(" and ")}.`;
}

function buildFees(s) {
  const table = (rows) => rows.map(([key, label, amount]) => [label, formatFee(s[key]) ?? formatFee(amount)]);
  const admission = table(FEES.admission);
  const term = table(FEES.term);
  const shillings = (fee) => Number(fee.replace(/\D/g, "")); // "FREE" -> 0
  return {
    year: isYear(s.feeYear) ? s.feeYear : FEES.year,
    admission,
    term,
    meals: table(FEES.meals),
    termFrom: term.map(([, fee]) => fee).reduce((a, b) => (shillings(b) < shillings(a) ? b : a)),
    freeAdmission: freeAdmission(admission),
    brochureUrl: /^https:\/\//.test(s.brochureUrl) ? s.brochureUrl : ASSETS.brochure,
    brochureYear: isYear(s.brochureYear) ? s.brochureYear : FEES.brochureYear,
  };
}

// Everything the pages need, derived from the saved text.
export function buildSite(rows) {
  const s = mergeSettings(rows);
  const pin = encodeURIComponent(parsePin(s.mapPin) ?? parsePin(DEFAULTS.mapPin));
  const wa = whatsappNumber(s.whatsapp);
  return {
    ...SCHOOL,
    email: s.email,
    phones: [
      { label: "Primary", display: s.phone1, tel: "+" + digits(s.phone1) },
      { label: "Alternative", display: s.phone2, tel: "+" + digits(s.phone2) },
    ].filter((p) => digits(p.display)),
    whatsapp: wa,
    address: s.address,
    landmark: s.landmark.replace(/\.+$/, ""),
    heroHeadline: s.heroHeadline,
    heroIntro: s.heroIntro,
    aboutText: s.aboutText,
    announcement: s.announcement,
    footerText: s.footerText,
    mapLabel: s.mapLabel,
    fees: buildFees(s),
    waLink: (text = "Assalamu alaikum, I would like to enquire about admission at ILEYS Academy.") => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pin}`,
    embedUrl: `https://www.google.com/maps?q=${pin}&z=17&output=embed`,
  };
}

// The saved rows load once in the root route (see __root.jsx); this reads them in any component.
export function useSite() {
  const rows = useMatches({ select: (ms) => ms[0]?.loaderData });
  return useMemo(() => buildSite(rows), [rows]);
}

// "Excellence through *Islam and Discipline.*" -> [["Excellence through ", false], ["Islam and Discipline.", true]]
export const headlineParts = (text) => String(text).split("*").map((t, i) => [t, i % 2 === 1]).filter(([t]) => t);
