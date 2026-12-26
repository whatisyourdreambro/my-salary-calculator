import { readdirSync } from "node:fs";
import { join } from "node:path";
import { isInRouteSlot } from "../../scripts/lib/app-route-slots.mjs";
import { beforeAll, describe, expect, it, vi } from "vitest";

// Source-only calls: these functions return React elements; no browser, hydration,
// effects, advertising SDK, or external request is involved.
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: () => null, CalcResultAd: () => null, ResultAd: () => null,
  GuideMidAd: () => null, SidebarAd: () => null, InArticleAd: () => null,
  MultiplexAd: () => null, Display2Ad: () => null, CompanyTopAd: () => null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));

const routes = [
  ["calc", "calc/[slug]", () => import("@/app/calc/[slug]/page")],
  ["company compare", "company/compare/[slug]", () => import("@/app/company/compare/[slug]/page")],
  ["English guides", "en/guides/[slug]", () => import("@/app/en/guides/[slug]/page")],
  ["English tools", "en/tools/[slug]", () => import("@/app/en/tools/[slug]/page")],
  ["glossary", "glossary/[slug]", () => import("@/app/glossary/[slug]/page")],
  ["guide category", "guides/category/[slug]", () => import("@/app/guides/category/[slug]/page")],
  ["guides", "guides/[slug]", () => import("@/app/guides/[slug]/page")],
  ["hub", "hub/[id]", () => import("@/app/hub/[id]/page")],
  ["industry", "industry/[slug]", () => import("@/app/industry/[slug]/page")],
  ["job", "job/[slug]", () => import("@/app/job/[slug]/page")],
  ["monthly", "monthly/[amount]", () => import("@/app/monthly/[amount]/page")],
  ["public institution", "public-institutions/[slug]", () => import("@/app/public-institutions/[slug]/page")],
  ["Q&A", "qna/[slug]", () => import("@/app/qna/[slug]/page")],
  ["region", "region/[slug]", () => import("@/app/region/[slug]/page")],
  ["salary", "salary/[amount]", () => import("@/app/salary/[amount]/page")],
  ["salary database compare", "salary-db/compare/[slug]", () => import("@/app/salary-db/compare/[slug]/page")],
  ["listed industry", "salary-db/listed/industry/[industryId]", () => import("@/app/salary-db/listed/industry/[industryId]/page")],
  ["listed company", "salary-db/listed/[stockCode]", () => import("@/app/salary-db/listed/[stockCode]/page")],
  ["company", "salary-db/[id]", () => import("@/app/salary-db/[id]/page")],
  ["share", "share/[data]", () => import("@/app/share/[data]/page")],
  ["military rank pay", "military-pay/[rank]", () => import("@/app/military-pay/[rank]/page")],
  ["police rank pay", "police-pay/[rank]", () => import("@/app/police-pay/[rank]/page")],
  ["firefighter rank pay", "firefighter-pay/[rank]", () => import("@/app/firefighter-pay/[rank]/page")],
  ["civil servant grade pay", "civil-servant-pay/[rank]", () => import("@/app/civil-servant-pay/[rank]/page")],
  ["school head pay", "teacher-pay/[rank]", () => import("@/app/teacher-pay/[rank]/page")],
] as const;

// The static English 404 takes no parameters, so there is nothing to wait for.
const WITHOUT_PARAMS = ["en/[...missing]"];

it("every dynamic page of the site is in the list above", () => {
  const appDir = join(process.cwd(), "src/app");
  const dynamicPages = readdirSync(appDir, { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith("/page.tsx") && file.includes("[") && !isInRouteSlot(file))
    .map((file) => file.slice(0, -"/page.tsx".length));
  expect(dynamicPages.sort()).toEqual([...routes.map(([, directory]) => directory), ...WITHOUT_PARAMS].sort());
});

describe.each(routes)("Next 15 asynchronous route parameters: %s (%s)", (_, _directory, load) => {
  let route: Awaited<ReturnType<typeof load>>;
  // Importing a route can transform large company/calculator registries. Give only
  // fixture preparation a bounded longer deadline; keep the contract test at 5s.
  beforeAll(async () => { route = await load(); }, 30_000);

  it("waits for routing before page or metadata work", async () => {
    for (const render of [route.default, route.generateMetadata]) {
      const failure = new Error("Routing parameters unavailable");
      let rejectParams!: (reason: Error) => void;
      const params = new Promise<never>((_, reject) => { rejectParams = reject; });
      const result = render({ params });
      let settled = false;
      void result.then(() => { settled = true; }, () => { settled = true; });
      await Promise.resolve();
      expect(settled).toBe(false);
      rejectParams(failure);
      await expect(result).rejects.toBe(failure);
    }
  });
});
