// '이어서 확인할 내용'(TopicNextSteps) 상자 — 2026-11-15 SEASONA 로 더한 행 고정
// 상자는 렌더 위치가 모든 광고 뒤인 곳에서만 키를 더한다:
//  - calc/layout: InArticleAd·쿠팡·HomeTopAd → 공유 → CalcNewsNote → TopicNextSteps (아래 위치 검사)
// 키를 더하면 PAGE_LINK_REVIEW_PATHS 에도 들어간다(사이트맵 날짜 하한 2026-10-19 — 실제 수정일은 통합 원장 단계가 올린다).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PAIR_PAGES } from "@/components/TopicNextSteps";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { hasPairPage, pairHref } from "@/lib/pairHref";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairBySlug } from "@/lib/salary-data/companyComparePairs";
import { LINKED_PAIRS, TOPIC_NEXT_STEPS, getTopicNextSteps } from "@/lib/topicNextSteps";
import { PAGE_LINK_REVIEW_PATHS } from "@/config/pageContentRevisions";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({
  default: (props: Record<string, unknown>) => createElement("a", props),
}));

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
/** 광고 태그 전부의 위치 — 마지막 광고까지 본다(첫 등장만 보면 상자 뒤에 더한 광고를 놓친다) */
const adsAt = (src: string) =>
  [...src.matchAll(/<(HomeTopAd|InArticleAd|CalcResultAd|ResultAd|GuideMidAd|SidebarAd|MultiplexAd|Display2Ad|CompanyTopAd|PageFooterAds|CoupangBanner|AffiliateSlot|OfferSlot)\b/g)].map((m) => ({ ad: m[1], at: m.index }));
const pageExists = (href: string) => existsSync(resolve(process.cwd(), "src/app", href.slice(1), "page.tsx"));

/** 이 묶음이 더한 행 (calc ideas[6]) */
const CALC_ROWS: Record<string, string[]> = {
  "/calc/year-end-bonus-tax": ["/calc/january-bonus", "/year-end-tax-2027", "/calc/bonus-calculators"],
  "/calc/year-end-bonus": ["/calc/january-bonus", "/year-end-tax-2027", "/calc/bonus-calculators"],
  "/calc/voluntary-retirement": ["/unemployment-benefit", "/tools/finance/irp", "/calc/severance-vs-pension"],
  "/calc/vacation-pay": ["/calc/annual-leave-days", "/calc/ordinary-wage", "/tools/finance/severance"],
  "/calc/severance-vs-pension": ["/tools/finance/severance", "/tools/finance/irp", "/calc/voluntary-retirement"],
  "/calc/smb-income-tax-break": ["/year-end-tax-2027", "/year-end-tax", "/calc/dependent-check"],
};

describe("calc/layout 의 TopicNextSteps 는 모든 광고 뒤", () => {
  it("adsAt 은 AdPlacement 가 내보내는 광고를 빠짐없이 안다 (새 광고가 생기면 목록도 늘린다)", () => {
    const names = [...read("src/components/AdPlacement.tsx").matchAll(/^export (?:function|const) (\w*Ad)\b/gm)].map((m) => m[1]);
    expect(names.length).toBeGreaterThanOrEqual(9);
    expect(adsAt(names.map((name) => `<${name} />`).join("\n")).map((x) => x.ad)).toEqual(names);
  });
  it("InArticleAd·CoupangBanner·HomeTopAd 뒤, CalcNewsNote 뒤에 온다", () => {
    const layout = code("src/app/calc/layout.tsx");
    const at = (s: string) => layout.indexOf(s);
    for (const ad of ["<InArticleAd />", "<CoupangBanner", "<HomeTopAd />"]) {
      expect(at(ad), ad).toBeGreaterThan(-1);
      expect(at("<TopicNextSteps />"), ad).toBeGreaterThan(at(ad));
    }
    for (const { ad, at: adAt } of adsAt(layout)) expect(at("<TopicNextSteps />"), ad).toBeGreaterThan(adAt);
    expect(at("<CalcNewsNote />")).toBeGreaterThan(-1);
    expect(at("<TopicNextSteps />")).toBeGreaterThan(at("<CalcNewsNote />"));
  });
});

describe("시즌·퇴직 계산기 6곳 (SEASONA calc ideas[6])", () => {
  it.each(Object.entries(CALC_ROWS))("%s 행", (source, targets) => {
    expect(TOPIC_NEXT_STEPS[source]).toEqual(targets);
    expect(pageExists(source), source).toBe(true);
    for (const href of targets) expect(pageExists(href), href).toBe(true);
    const cards = getTopicNextSteps(source);
    expect(cards.map((c) => c.href)).toEqual(targets);
    for (const card of cards) {
      expect(card.title.length, card.href).toBeGreaterThan(3);
      expect(card.description.length, card.href).toBeGreaterThan(20);
    }
    // 사이트맵 링크 검토 경로에 들어간다 — 통합 원장 단계가 실제 수정일로 날짜를 올린다
    expect(PAGE_LINK_REVIEW_PATHS.has(source)).toBe(true);
  });

  it("상자는 path 로 렌더되고 기존 모듈 id topic-next-steps 를 그대로 쓴다", async () => {
    const TopicNextSteps = (await import("@/components/TopicNextSteps")).default;
    const html = renderToStaticMarkup(createElement(TopicNextSteps, { path: "/calc/vacation-pay" }));
    expect(html).toContain('data-msy-module="topic-next-steps"');
    for (const href of CALC_ROWS["/calc/vacation-pay"]) expect(html).toContain(`href="${href}"`);
    expect(renderToStaticMarkup(createElement(TopicNextSteps, { path: "/calc/bmi-quick" }))).toBe("");
  });
});

// 2027-01-01: 종전 목적지(내 집 마련·계산기 모음·연말정산)를 성과급을 셈한 사람의 다음 물음으로 바꿨다 — 세 쪽 모두 셋을 넘지 않는다
describe("성과급 계산기 세 곳 — 그 회사의 직급별 연봉 · 맞수와의 비교 · 지급일 표", () => {
  const ROWS = {
    "/calc/samsung-bonus": ["samsung-electronics", "samsung-electronics-vs-sk-hynix"],
    "/calc/sk-hynix-bonus": ["sk-hynix", "samsung-electronics-vs-sk-hynix"],
    "/calc/hd-hyundai-bonus": ["hd-hyundai-heavy", "hd-hyundai-heavy-vs-hanwha-ocean"],
  } as const;
  const total = (id: string) => companyRepository.getById(id)!.salary.entry.base + (companyRepository.getById(id)!.salary.entry.incentive.avgAmount || 0);

  it.each(Object.entries(ROWS))("%s", (source, [company, pair]) => {
    expect(TOPIC_NEXT_STEPS[source]).toEqual([`/salary-db/${company}`, `/company/compare#${pair}`, "/insights/bonus-payout-history-2026"]);
    const [own, duel, payday] = getTopicNextSteps(source);
    const { name, disclosed } = companyRepository.getById(company)!;
    expect(own.title).toBe(`${name.ko} 직급별 연봉과 세후 월급`);
    expect(own.description).toContain(`${disclosed!.fiscalYear}년 공시 평균은 ${formatManwonKorean(disclosed!.avgSalaryManwon)}입니다`);
    // 신입 금액은 사이트 추정이라 추정이라고 적는다
    const [a, b] = pair.split("-vs-");
    const [high, low] = total(a) > total(b) ? [a, b] : [b, a];
    expect(duel.description).toContain(`신입은 ${companyRepository.getById(high)!.name.ko}`);
    expect(duel.description).toContain(`${formatManwonKorean((total(high) - total(low)) / 10_000)} 많습니다(추정)`);
    expect(pageExists(payday.href)).toBe(true);
  });

  it("비교 쪽이 있는 짝은 그 쪽으로, 없는 짝은 두 회사를 골라 둔 화면으로 간다", () => {
    expect([...LINKED_PAIRS].sort()).toEqual([...new Set(Object.values(ROWS).map(([, pair]) => pair))].sort());
    expect(PAIR_PAGES).toEqual(LINKED_PAIRS.filter((pair) => getComparePairBySlug(pair)));
    expect(PAIR_PAGES).toContain("hd-hyundai-heavy-vs-hanwha-ocean");
    for (const pair of LINKED_PAIRS) expect(pairHref(pair)).toBe(getComparePairBySlug(pair) ? `/salary-db/compare/${pair}` : `/company/compare#${pair}`);
    expect(hasPairPage("samsung-electronics-vs-nowhere")).toBe(false);
    for (const [source, [, pair]] of Object.entries(ROWS)) {
      expect(getTopicNextSteps(source, [pair])[1].href).toBe(`/salary-db/compare/${pair}`);
      expect(getTopicNextSteps(source, [])[1].href).toBe(`/company/compare#${pair}`);
    }
  });

  it("짝 목록을 읽는 서버 쪽 상자를 클라이언트 파일이 가져다 쓰지 않는다", () => {
    const users = (readdirSync("src", { recursive: true }) as string[]).map((file) => `src/${file.replace(/\\/g, "/")}`)
      .filter((file) => file.endsWith(".tsx") && !file.includes("__tests__") && /components\/TopicNextSteps["']/.test(read(file)));
    expect(users.length).toBeGreaterThan(10);
    for (const file of users) expect(read(file), file).not.toMatch(/^["']use client["']/);
    expect(read("src/components/TopicNextStepsView.tsx")).not.toMatch(/comparePairSlugs|pairHref/);
  });
});

describe("홈 — 마지막 광고 바로 아래의 첫 글 (2027-01-01)", () => {
  it("회사 쪽으로 이어지는 링크 셋: 대기업 순위 · 삼성전자와 SK하이닉스 비교 · 성과급 지급일 표", async () => {
    const HomeSeoSection = (await import("@/components/home/HomeSeoSection")).default;
    const html = renderToStaticMarkup(createElement(HomeSeoSection));
    const first = html.slice(html.indexOf("<p "), html.indexOf("</p>"));
    expect([...first.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(["/salary-db/ranking", pairHref("samsung-electronics-vs-sk-hynix"), "/insights/bonus-payout-history-2026"]);
    // 이 구역은 홈의 마지막 광고(HomeClient 끝 MultiplexAd) 뒤에 그려지고 광고를 품지 않는다
    const page = code("src/app/page.tsx");
    expect(page.indexOf("<HomeSeoSection />")).toBeGreaterThan(page.indexOf("<HomeClient"));
    expect(adsAt(code("src/components/home/HomeSeoSection.tsx"))).toEqual([]);
    expect(adsAt(page)).toEqual([]);
  });
});

describe("연말정산 시즌 목적지 (SEASONA lib ideas[3])", () => {
  it("/year-end-tax-settlement-2026 첫 카드는 끝난 추석 시즌이 아니라 연말정산 2027 총정리", () => {
    expect(TOPIC_NEXT_STEPS["/year-end-tax-settlement-2026"]).toEqual(["/year-end-tax-2027", "/year-end-tax-checklist", "/money-check"]);
    expect(TOPIC_NEXT_STEPS["/year-end-tax-settlement-2026"]).not.toContain("/chuseok-bonus-2026");
  });

  it.each([
    ["src/app/year-end-tax-settlement-2026/page.tsx", "<TopicNextSteps path=\"/year-end-tax-settlement-2026\" />"],
    ["src/app/hub/[id]/page.tsx", "<TopicNextSteps path={`/hub/${hub.id}`} />"],
  ])("%s: 상자는 그 쪽의 모든 광고 컴포넌트 뒤", (file, tag) => {
    const src = code(file);
    const box = src.indexOf(tag);
    expect(box, tag).toBeGreaterThan(-1);
    const ads = adsAt(src);
    // 지금 이 두 쪽에 있는 광고 6종 — 하나도 못 찾으면 아래 비교가 빈 반복이 된다
    expect(ads.map((x) => x.ad)).toEqual(
      expect.arrayContaining(["InArticleAd", "HomeTopAd", "CalcResultAd", "GuideMidAd", "MultiplexAd", "CoupangBanner"]),
    );
    for (const { ad, at } of ads) expect(box, `${file} ${ad}`).toBeGreaterThan(at);
  });

  it("/hub/tax-saving 행 — 허브 본문 목록에 없는 시즌 쪽 3곳", async () => {
    const targets = ["/year-end-tax-2027", "/social-insurance-rates-2027", "/table/2027/monthly"];
    expect(TOPIC_NEXT_STEPS["/hub/tax-saving"]).toEqual(targets);
    const { hubs } = await import("@/lib/hubs");
    const hub = hubs.find((h) => h.id === "tax-saving")!;
    const listed = new Set(hub.sections.flatMap((sec) => sec.links.map((l) => l.href)));
    for (const href of targets) {
      expect(pageExists(href), href).toBe(true);
      expect(listed.has(href), href).toBe(false);
    }
    expect(PAGE_LINK_REVIEW_PATHS.has("/hub/tax-saving")).toBe(true);
  });
});

describe("일반 성과급 세금 계산기 → 회사별 계산기 (SEASONA app-tools-fun ideas[3])", () => {
  it("/tools/finance/bonus 행은 회사별 모음·삼성전자·SK하이닉스·내 집 마련 4장(상한)", () => {
    const targets = ["/calc/bonus-calculators", "/calc/samsung-bonus", "/calc/sk-hynix-bonus", "/calc/bonus-home-plan"];
    expect(TOPIC_NEXT_STEPS["/tools/finance/bonus"]).toEqual(targets);
    expect(getTopicNextSteps("/tools/finance/bonus")).toHaveLength(4);
    for (const href of targets) expect(pageExists(href), href).toBe(true);
  });

  it("tools/layout 의 상자는 모든 레이아웃 광고(InArticleAd·쿠팡·HomeTopAd) 뒤, 도구 쪽 본문 광고는 레이아웃 위", () => {
    const layout = code("src/app/tools/layout.tsx");
    const box = layout.indexOf("<TopicNextSteps />");
    const ads = adsAt(layout);
    expect(ads.map((x) => x.ad)).toEqual(["InArticleAd", "CoupangBanner", "HomeTopAd"]);
    for (const { ad, at } of ads) expect(box, ad).toBeGreaterThan(at);
    expect(layout.indexOf("{children}")).toBeGreaterThan(-1);
    expect(layout.indexOf("{children}")).toBeLessThan(ads[0].at);
  });
});
