// `npm run zip`: checks the finished build in dist/client, then packs it into ileys-website.zip with
// index.html at the top level, ready to extract in Hostiko's public_html. See docs/hostiko.md.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PAGES } from "./pages.mjs";

const DIR = "dist/client";
const ZIP = path.resolve("ileys-website.zip");
const fail = (why) => { console.error("ZIP not made: " + why); process.exit(1); };

const rules = fs.readFileSync(`${DIR}/.htaccess`, "utf8");
for (const page of PAGES) {
  const file = page === "/" ? "index.html" : `${page.slice(1)}.html`;
  if (!fs.existsSync(`${DIR}/${file}`)) fail(`${file} is missing`);
  if (!/<h1[\s>]/.test(fs.readFileSync(`${DIR}/${file}`, "utf8"))) fail(`${file} has no content`);
  if (page !== "/" && rules.split(`${page.slice(1)}`).length < 3) fail(`${page} is missing from public/.htaccess`);
}
if (!fs.existsSync(`${DIR}/app.html`)) fail("app.html is missing");

const files = fs.readdirSync(DIR, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));
for (const f of files) {
  if (/\.map$|\.env/.test(f)) fail(`${f} must not be published`);
  const text = fs.readFileSync(f, "latin1");
  if (/sb_secret_[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(text)) fail(`${f} contains a secret key`);
  for (const [, body] of text.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\./g)) if (Buffer.from(body, "base64url").toString().includes("service_role")) fail(`${f} contains the service_role key`);
}

fs.rmSync(ZIP, { force: true });
// bsdtar ships with Windows and macOS and writes zip files; Linux has `zip`.
const names = fs.readdirSync(DIR);
if (process.platform === "linux") execFileSync("zip", ["-qr", ZIP, ...names], { cwd: DIR });
else execFileSync(process.platform === "win32" ? `${process.env.SystemRoot}\\System32\\tar.exe` : "tar", ["-a", "-cf", ZIP, ...names], { cwd: DIR });
console.log(`${ZIP}: ${files.length} files, ${(fs.statSync(ZIP).size / 1e6).toFixed(1)} MB`);
