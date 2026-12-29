// renews the review ledger entry of the routes given on the command line (content really changed; the date comes from the sitemap). copy into a worktree as _ledger.ts, commit the content first, then: npx tsx _ledger.ts "<what was reviewed>" /route [/route ...]
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
import sitemap from "@/app/sitemap"; import { contentSnapshot, koreanDay } from "./scripts/lib/sitemap-freshness.mjs";
const [note, ...routes] = process.argv.slice(2); const root = process.cwd(); const file = "scripts/sitemap-content-reviews.json"; const raw = readFileSync(file, "utf8"); const ledger = JSON.parse(raw);
const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(); const map = new Map(sitemap().map((e: any) => [new URL(e.url).pathname, e.lastModified]));
for (const route of routes) { const prev = ledger.routes[route]; if (!prev) { console.log("no entry", route); continue; } const snap = contentSnapshot(root, route, prev.dependencies); const day = koreanDay(map.get(route)!);
  ledger.routes[route] = { ...prev, contentDate: day, reviewedAtCommit: commit, reason: `${prev.reason} Review ${koreanDay(new Date())} (${commit.slice(0, 9)}): ${note}`, files: snap.files, sha256: snap.sha256 }; console.log(route, day, snap.sha256.slice(0, 12)); }
const text = JSON.stringify(ledger, null, 2) + "\n"; writeFileSync(file, raw.includes("\r\n") ? text.replace(/\n/g, "\r\n") : text);
