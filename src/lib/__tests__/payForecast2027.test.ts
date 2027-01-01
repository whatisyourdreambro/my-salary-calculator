// 2027 교사·경찰·소방 봉급표 — 확정 전 예상 상태 가드
//
// 고정하는 것:
//  (1) 대표 호봉 예상치 = 2026 원문 × 1.039, 천원 반올림 — 손계산 기대값과 대조
//  (2) 3.9% 는 국회를 통과한 예산의 총보수 인상률로만 말하고, 호봉별 금액은 '예상'으로만 쓴다. 상대 시점 표현이 없다
//  (3) 2027 전체 호봉표를 싣지 않는다 — 광고 사이 예상 표는 대표 7행뿐, Dataset JSON-LD 없음. 마지막 광고 아래의 세후 표도 대표 호봉만
//  (4) 광고 컴포넌트 순서 = 대응하는 2026 페이지와 1:1
//  (5) 본문의 '2026년 호봉별 인상률'은 인사혁신처 2025 봉급표 원문 앵커로 재계산한 값과 같다
//  (6) 제목은 검색어 형태('2027 교사 봉급표' 등)로 시작, 사이트명 제외 40자 이내 · 2026 페이지와 제목이 겹치지 않는다
//  (7) 등록: 검색 인덱스, 2026 페이지·/civil-servant-pay-2027 에서 링크(마지막 광고 아래)
//  (8) 확정표가 없는(PAY_FULL_2027 = null) 상태에서는 2027 전체표 섹션·Dataset 이 그려지지 않는다
//  (9) 마지막 광고 아래에는 세후·수당 글만 있고, 그 표들은 모두 '예상'이나 '2026년'이라고 밝힌다(2026-12-26)
// 이 파일은 '확정 전' 상태를 고정한다 — PAY_FULL_2027 에 원문 숫자를 넣어도 여기서는 null 로 강제해
// 예상 체제 가드가 계속 돌게 한다. 확정 체제는 pay2027ConfirmedSlot.test.ts(가짜 확정 데이터)가 본다.
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";

vi.mock("next/navigation", () => ({
  usePathname: () => "/police-pay-2026",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return {
    HomeTopAd: ad("home-top"),
    CalcResultAd: ad("calc-result"),
    InArticleAd: ad("in-article"),
    GuideMidAd: ad("guide-mid"),
    MultiplexAd: ad("multiplex"),
    SidebarAd: ad("sidebar"),
  };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/PrivateFeedback", () => ({ default: () => null }));
vi.mock("@/components/CitationCopyButton", () => ({ default: () => null }));
vi.mock("@/app/civil-servant-pay-2027/CivilPayForecastSelector", () => ({ default: () => null }));
vi.mock("@/lib/payTablesFull2027", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/payTablesFull2027")>();
  const { PAY_2027_PAGES_PUBLISHED } = await import("@/config/siteDates");
  return { ...actual, PAY_FULL_2027: null, PAY_2027_CONFIRMED: false, PAY_2027_PAGES_MODIFIED: PAY_2027_PAGES_PUBLISHED, PAY_APPROVAL_2027: null };
});
vi.mock("@/lib/civilServantAllowances2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/civilServantAllowances2027")>()),
  ALLOWANCE_DECREE_2027: null,
}));

import Teacher2027, { metadata as teacherMeta } from "@/app/teacher-pay-2027/page";
import Police2027, { metadata as policeMeta } from "@/app/police-pay-2027/page";
import Fire2027, { metadata as fireMeta } from "@/app/firefighter-pay-2027/page";
import Teacher2026, { metadata as teacher2026Meta } from "@/app/teacher-pay-2026/page";
import Police2026, { metadata as police2026Meta } from "@/app/police-pay-2026/page";
import Fire2026, { metadata as fire2026Meta } from "@/app/firefighter-pay-2026/page";
import Civil2027 from "@/app/civil-servant-pay-2027/page";
import { RAISE_2027_BUDGET, forecast2027 } from "@/lib/civilServantPay";
import { POLICE_FIRE_PAY_FULL_2026, TEACHER_PAY_FULL_2026 } from "@/lib/payTablesFull2026";
import { policeFireForecastRows, teacherForecastRows } from "@/lib/payForecast2027";
import { searchIndex } from "@/lib/searchIndex";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";

const pct = `${(RAISE_2027_BUDGET * 100).toFixed(1)}%`;
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const text = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
const len = (s: string) => [...s].length;

function render(Page: () => unknown) {
  const html = renderToStaticMarkup(createElement(Page as never));
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const ads = [...body.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1]) as unknown;
    return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
  });
  return { html, body, ads, jsonLd };
}

function metaStrings(meta: Metadata) {
  return {
    title: (meta.title as { absolute: string }).absolute,
    description: meta.description ?? "",
    ogTitle: meta.openGraph?.title,
    twDescription: meta.twitter?.description,
  };
}

describe("대표 호봉 예상치 — 2026 원문 × 1.039, 천원 반올림", () => {
  it("교원 7행: 9·14·18·23·28·33·40호봉, 손계산 기대값", () => {
    const rows = teacherForecastRows();
    expect(rows.map((r) => r.label)).toEqual(["9호봉", "14호봉", "18호봉", "23호봉", "28호봉", "33호봉", "40호봉"]);
    // 2,495,600 × 1.039 = 2,592,928.4 → 2,593,000 · 6,205,700 × 1.039 = 6,447,722.3 → 6,448,000
    expect(rows[0]).toMatchObject({ base2026: 2495600, pay2027: 2593000, monthlyIncrease: 97400, note: "신규 교사 통상 시작" });
    expect(rows[2]).toMatchObject({ base2026: 3241500, note: "약 10년 차" });
    expect(rows[6]).toMatchObject({ base2026: 6205700, pay2027: 6448000, note: "최고 호봉" });
    for (const r of rows) {
      expect(r.base2026).toBe(TEACHER_PAY_FULL_2026.find(([h]) => `${h}호봉` === r.label)?.[1]);
      expect(r.pay2027).toBe(forecast2027(r.base2026));
      expect(r.pay2027 % 1000).toBe(0);
      expect(r.monthlyIncrease).toBe(r.pay2027 - r.base2026);
    }
  });

  it("경찰·소방 7행: 같은 금액, 계급 이름만 다름", () => {
    const police = policeFireForecastRows("police");
    const fire = policeFireForecastRows("fire");
    expect(police.map((r) => r.label)).toEqual([
      "순경 1호봉", "순경 5호봉", "경장 5호봉", "경사 10호봉", "경위 15호봉", "경감 20호봉", "경정 25호봉",
    ]);
    expect(fire.map((r) => r.label)).toEqual([
      "소방사 1호봉", "소방사 5호봉", "소방교 5호봉", "소방장 10호봉", "소방위 15호봉", "소방경 20호봉", "소방령 25호봉",
    ]);
    // 2,133,000 × 1.039 = 2,216,187 → 2,216,000 · 3,276,600 × 1.039 = 3,404,387.4 → 3,404,000
    expect(police[0]).toMatchObject({ base2026: 2133000, pay2027: 2216000, monthlyIncrease: 83000 });
    expect(police[3]).toMatchObject({ base2026: 3276600, pay2027: 3404000 });
    expect(police[6]).toMatchObject({ base2026: 5631200, pay2027: 5851000 });
    police.forEach((r, i) => {
      expect(fire[i].base2026).toBe(r.base2026);
      expect(fire[i].pay2027).toBe(r.pay2027);
    });
  });
});

// 인사혁신처 2025 봉급표 원문 앵커 (mpm.go.kr/mpm/info/resultPay/bizSalary/2025/, 2026-09-25 파싱) —
// 본문 '2026년 호봉별 인상률' 표기를 재계산하는 데만 쓴다.
const TEACHER_2025: Record<number, number> = {
  1: 1915100, 8: 2325100, 9: 2365500, 10: 2387800, 11: 2408300, 12: 2455700, 13: 2567600, 40: 5995800,
};
// [계급 열(1 = 순경), 호봉, 2025 금액]
const POLICE_2025: Array<[number, number, number]> = [
  [1, 1, 2000900], [1, 7, 2331000], [1, 8, 2420900],
  [2, 1, 2078100], [2, 5, 2334100], [2, 6, 2436900],
  [3, 1, 2319000], [3, 4, 2509900], [3, 5, 2618900],
  [4, 1, 2352400], [4, 2, 2439600], [4, 3, 2550700],
  [5, 1, 2607300], [5, 32, 5190800],
  [10, 1, 4739200], [10, 23, 7971400],
];
const rate = (now: number, before: number) => ((now / before - 1) * 100).toFixed(1);

describe("본문 '2026년 호봉별 인상률' = 2025·2026 원문 재계산", () => {
  it("교원: 1~8호봉 6.6 · 9호봉 5.5 · 10~11호봉 5.4 · 12호봉 5.3 · 13호봉 이상 3.5", () => {
    const t26 = (h: number) => TEACHER_PAY_FULL_2026.find(([x]) => x === h)![1];
    const r = (h: number) => rate(t26(h), TEACHER_2025[h]);
    expect([r(1), r(8), r(9), r(10), r(11), r(12), r(13), r(40)]).toEqual(["6.6", "6.6", "5.5", "5.4", "5.4", "5.3", "3.5", "3.5"]);
    const page = text(render(Teacher2027).html);
    for (const s of ["1~8호봉+6.6%", "9호봉+5.5%", "10~11호봉+5.4%", "12호봉+5.3%", "13~40호봉+3.5%"]) {
      expect(page.replace(/\s+/g, ""), s).toContain(s);
    }
  });

  it("경찰·소방: 순경 1~7호봉 3.7~6.6 · 경장 1~5 4.0~6.6 · 경사 1~4 4.0~6.6 · 경위 1~2 5.3~6.6 · 그 밖·경감 이상 3.5", () => {
    const r = (c: number, h: number) => {
      const a = POLICE_2025.find(([cc, hh]) => cc === c && hh === h)!;
      const now = POLICE_FIRE_PAY_FULL_2026.find((row) => row[0] === h)![c] as number;
      return rate(now, a[2]);
    };
    expect([r(1, 1), r(1, 7), r(1, 8)]).toEqual(["6.6", "3.7", "3.5"]);
    expect([r(2, 1), r(2, 5), r(2, 6)]).toEqual(["6.6", "4.0", "3.5"]);
    expect([r(3, 1), r(3, 4), r(3, 5)]).toEqual(["6.6", "4.0", "3.5"]);
    expect([r(4, 1), r(4, 2), r(4, 3)]).toEqual(["6.6", "5.3", "3.5"]);
    expect([r(5, 1), r(5, 32), r(10, 1), r(10, 23)]).toEqual(["3.5", "3.5", "3.5", "3.5"]);
    const police = text(render(Police2027).html).replace(/\s+/g, "");
    const fire = text(render(Fire2027).html).replace(/\s+/g, "");
    for (const s of ["순경1~7호봉+3.7~6.6%", "경장1~5호봉+4.0~6.6%", "경사1~4호봉+4.0~6.6%", "경위1~2호봉+5.3~6.6%", "경감이상+3.5%"]) {
      expect(police, s).toContain(s);
    }
    for (const s of ["소방사1~7호봉+3.7~6.6%", "소방교1~5호봉+4.0~6.6%", "소방장1~4호봉+4.0~6.6%", "소방위1~2호봉+5.3~6.6%", "소방경이상+3.5%"]) {
      expect(fire, s).toContain(s);
    }
  });
});

const CASES = [
  {
    name: "/teacher-pay-2027",
    path: "/teacher-pay-2027",
    Page: Teacher2027,
    meta: teacherMeta,
    Page2026: Teacher2026,
    meta2026: teacher2026Meta,
    query: "2027 교사 봉급표",
    entry: teacherForecastRows()[0],
    full2026: "/teacher-pay-2026#teacher-full-table",
    fullId: "teacher-full-table",
    below: ["net-table", "jan-feb", "first-pay", "contract-teacher", "rank-pay"],
  },
  {
    name: "/police-pay-2027",
    path: "/police-pay-2027",
    Page: Police2027,
    meta: policeMeta,
    Page2026: Police2026,
    meta2026: police2026Meta,
    query: "2027 경찰 봉급표",
    entry: policeFireForecastRows("police")[0],
    full2026: "/police-pay-2026#police-full-table",
    fullId: "police-full-table",
    below: ["police-net", "police-overtime", "police-investigation", "police-january", "rank-pay"],
  },
  {
    name: "/firefighter-pay-2027",
    path: "/firefighter-pay-2027",
    Page: Fire2027,
    meta: fireMeta,
    Page2026: Fire2026,
    meta2026: fire2026Meta,
    query: "2027 소방공무원 봉급표",
    entry: policeFireForecastRows("fire")[0],
    full2026: "/firefighter-pay-2026#fire-full-table",
    fullId: "fire-full-table",
    below: ["fire-net", "fire-shift", "fire-january", "rank-pay"],
  },
];

describe("2027 직렬별 예상 페이지 — 메타", () => {
  it.each(CASES)("$name: title 은 검색어로 시작, 사이트명 빼고 40자 이내, '예상'과 세후를 밝힌다", ({ meta, query }) => {
    const m = metaStrings(meta);
    expect(m.title.startsWith(query), m.title).toBe(true);
    const bare = m.title.replace(/ \| 머니샐러리$/, "");
    expect(len(bare), bare).toBeLessThanOrEqual(40);
    expect(bare).toContain("예상");
    expect(bare).toContain("세후");
    expect(m.ogTitle).toBe(m.title);
  });

  it.each(CASES)("$name: description 80~125자, 공포되면 확정된다고 먼저 말하고 금액이 예상임을 밝힌다", ({ meta }) => {
    const m = metaStrings(meta);
    expect(len(m.description), m.description).toBeGreaterThanOrEqual(80);
    expect(len(m.description), m.description).toBeLessThanOrEqual(125);
    expect(m.description).toMatch(/^2027년 \S+ 봉급표는 보수규정이 공포되면 확정됩니다\./);
    expect(m.description).toContain("세후");
    // 세후 금액의 바탕이 예상 봉급이라고 적는다
    expect(m.description.includes("예상") || m.description.includes(`인상률 ${pct}를 넣은`), m.description).toBe(true);
    expect(m.description).not.toMatch(/확정됐|봉급표 확정/);
    expect(m.twDescription).toBe(m.description);
  });

  it.each(CASES)("$name: 2026 페이지와 title·description 이 연도만 바꾼 중복이 아니다", ({ meta, meta2026 }) => {
    const a = metaStrings(meta);
    const b = metaStrings(meta2026);
    expect(a.title.replace("2027", "2026")).not.toBe(b.title);
    expect(a.description.replace(/2027/g, "2026")).not.toBe(b.description);
  });
});

describe("2027 직렬별 예상 페이지 — 본문·구조", () => {
  it.each(CASES)("$name: 광고 컴포넌트 순서가 2026 페이지와 1:1", ({ Page, Page2026 }) => {
    const ads = render(Page).ads;
    expect(ads).toEqual(["home-top", "calc-result", "in-article", "guide-mid", "coupang", "sidebar", "coupang"]);
    expect(ads).toEqual(render(Page2026).ads);
  });

  it.each(CASES)("$name: 첫 문단이 국회 통과 예산·공포로 확정·대표 예상액을 답한다 (첫 광고 위)", ({ Page, entry }) => {
    const { body } = render(Page);
    const above = text(body.slice(0, body.indexOf("data-test-ad=")));
    expect(above).toContain("국회 통과 예산");
    expect(above).toContain(pct);
    expect(above).toContain("공포로 확정됩니다");
    expect(above).toContain(`약 ${won(entry.pay2027)}`);
    // 계산 방법과 한계 — 2026년 봉급 × 1.039, 반올림, 수당 미반영, 확정 봉급표 아님
    expect(above).toContain("2026년 봉급 × 1.039 예상치(천원 단위 반올림)이며 확정 봉급표가 아닙니다");
    expect(above).toMatch(/수당은 미반영/);
    // 출처 링크 — 2026 봉급표 원문·인사혁신처 공고(제2026-670호)
    expect(body.slice(0, body.indexOf("data-test-ad="))).toContain("https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2026/");
    expect(body.slice(0, body.indexOf("data-test-ad="))).toContain("cntId=1317");
  });

  it.each(CASES)("$name: 2027 전체 호봉표 없음 — 예상 표는 대표 7행, Dataset JSON-LD 없음", ({ Page }) => {
    const { body, jsonLd } = render(Page);
    // 광고 위와 광고 사이의 표는 하나뿐이다
    const upper = body.slice(0, body.lastIndexOf("data-test-ad="));
    expect(upper.match(/<table\b/g) ?? []).toHaveLength(1);
    const table = body.slice(body.indexOf("<table"), body.indexOf("</table>"));
    expect(table.match(/<tr\b/g)?.length).toBe(1 + 7);
    expect(table).toContain("2027 예상");
    // 마지막 광고 아래의 세후 표도 대표 호봉만 — 확정표처럼 전 호봉을 싣지 않는다
    for (const [t] of body.matchAll(/<table\b[\s\S]*?<\/table>/g)) expect(t.match(/<tr\b/g)!.length).toBeLessThanOrEqual(1 + 8);
    expect(jsonLd.some((d) => d["@type"] === "Dataset")).toBe(false);
    expect(jsonLd.some((d) => d["@type"] === "FAQPage")).toBe(true);
  });

  it.each(CASES)("$name: 확정표 빈칸(null) — 2027 전체표 섹션이 그려지지 않고, 마지막 광고 아래에는 세후·수당 글과 계급별 월급 링크 표만 있다", ({ Page, fullId, below }) => {
    const { body } = render(Page);
    expect(body).not.toContain(`id="${fullId}"`);
    expect(body).not.toContain(`id="${fullId}-title"`);
    const tail = body.slice(body.lastIndexOf("data-test-ad="));
    expect([...tail.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1])).toEqual(below);
    expect(tail.match(/<section\b/g)).toHaveLength(below.length);
    // 그 글들은 광고 위에 다시 나오지 않는다
    for (const id of below) expect(body.indexOf(`id="${id}"`), id).toBeGreaterThan(body.lastIndexOf("data-test-ad="));
  });

  it.each(CASES)("$name: 발행일·수정일 = 봉급표 묶음 배포일 상수(siteDates.ts)", ({ Page, meta }) => {
    const article = render(Page).jsonLd.find((d) => d["@type"] === "Article");
    expect(String(article?.datePublished)).toContain(PAY_2027_PAGES_PUBLISHED);
    expect(String(article?.dateModified)).toContain(PAY_2027_PAGES_PUBLISHED);
    const og = meta.openGraph as { publishedTime?: string; modifiedTime?: string };
    expect(og.publishedTime).toBe(PAY_2027_PAGES_PUBLISHED);
    expect(og.modifiedTime).toBe(PAY_2027_PAGES_PUBLISHED);
  });

  it.each(CASES)("$name: 호봉별 금액을 확정처럼 쓰지 않고, 상대 시점·지난 단계 표현이 없다", ({ Page, meta }) => {
    const all = JSON.stringify(meta) + text(render(Page).html);
    expect(all).not.toMatch(/봉급표 확정|3\.9% 확정|확정된 2027|2027년? [^ ]+ 봉급표는 [^ ]+원으로 확정/);
    const faq = render(Page).jsonLd.find((d) => d["@type"] === "FAQPage");
    const first = (faq?.mainEntity as { acceptedAnswer: { text: string } }[])[0];
    expect(first.acceptedAnswer.text).toMatch(/2026년 12월 2일 국회를 통과/);
    expect(first.acceptedAnswer.text).toMatch(/공포되면 확정됩니다|공포를 거쳐야 확정됩니다/);
    expect(all).not.toMatch(/올해|내년|작년|이번 달|아직|심의 중|정부안 단계|입법예고 중|12월 29일/);
    // 정근수당은 10~50% (0% 구간 없음 — payAllowanceFacts2026.test.ts)
    expect(all).not.toMatch(/[^0-9]0~50%/);
  });

  it.each(CASES)("$name: Article headline·description 이 메타와 같다", ({ Page, meta }) => {
    const article = render(Page).jsonLd.find((d) => d["@type"] === "Article");
    const m = metaStrings(meta);
    expect(article?.headline).toBe(m.title.replace(/ \| 머니샐러리$/, ""));
    expect(article?.description).toBe(m.description);
  });

  it.each(CASES)("$name: 2026 확정 전체표·다른 직렬 2027·일반직 2027 로 링크", ({ Page, full2026, path }) => {
    const { body } = render(Page);
    expect(body).toContain(`href="${full2026}"`);
    expect(body).toContain('href="/civil-servant-pay-2027"');
    for (const other of ["/teacher-pay-2027", "/police-pay-2027", "/firefighter-pay-2027"].filter((p) => p !== path)) {
      if (path === "/teacher-pay-2027" || other !== "/teacher-pay-2027") expect(body, other).toContain(`href="${other}"`);
    }
  });
});

describe("등록 — 검색 인덱스·기존 페이지 링크", () => {
  it.each(CASES)("$name: 검색 인덱스에 있다", ({ path }) => {
    expect(searchIndex.some((e) => e.href === path)).toBe(true);
  });

  it("/civil-servant-pay-2027: 직렬별 2027 링크는 마지막 광고(Multiplex) 아래에만", () => {
    const { body } = render(Civil2027);
    const lastAd = body.lastIndexOf("data-test-ad=");
    for (const href of ["/teacher-pay-2027", "/police-pay-2027", "/firefighter-pay-2027"]) {
      const at = body.indexOf(`href="${href}"`);
      expect(at, href).toBeGreaterThan(lastAd);
    }
    // 확정표 빈칸(null) — 일반직 2027 전체표·Dataset 없음
    expect(body).not.toContain('id="general-full-table"');
  });
});
