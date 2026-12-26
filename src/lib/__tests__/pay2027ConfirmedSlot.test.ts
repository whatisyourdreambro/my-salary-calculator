// 2027 봉급표 확정 전환 가드 — 개정 공무원보수규정이 공포된 날에는 payTablesFull2027.ts 의 PAY_FULL_2027 에 원문 숫자만
// 넣는다. 이 파일은 가짜 확정 데이터(payFull2027.fixture.ts — 실제 공표값 아님)를 넣었을 때 2027 봉급표 4쪽(일반직·교사·
// 경찰·소방)이 어떻게 바뀌는지 미리 고정한다:
//  (1) 광고 컴포넌트 순서는 확정 전과 같다 (2027 4쪽, 2026 4쪽)
//  (2) 2027 전 호봉 전체표는 모든 광고(사이드바 포함)·공유 버튼 뒤, 페이지 맨 끝에만 나온다
//  (3) 광고 위·광고 사이 구간의 글자 수가 확정 전보다 늘지 않는다 (광고 위 높이 증가 금지)
//  (4) title·description·배지·리드·FAQ·공유 문구가 확정 문구로 바뀌고 '예상·확정 전·심의 중' 같은 옛 문구가 남지 않는다
//  (5) Dataset JSON-LD 가 원문 출처(citation)·확인일과 함께 나온다
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";
import {
  FIXTURE_BASIS,
  FIXTURE_CHECKED,
  FIXTURE_SOURCE,
  buildPayFull2027Fixture,
} from "./payFull2027.fixture";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";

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
vi.mock("@/components/ShareButtons", () => ({
  // 공유 문구는 화면 글자가 아니므로 속성으로만 싣는다(구간 글자 수 계산에서 빠지게)
  default: (props: { title: string; description: string }) =>
    createElement("div", { "data-test-share": "1", "data-share-text": `${props.title} ${props.description}` }),
}));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/PrivateFeedback", () => ({ default: () => null }));
vi.mock("@/components/CitationCopyButton", () => ({ default: () => null }));

type PageModule = { default: () => unknown; metadata: Metadata };
type Mode = "forecast" | "confirmed";

async function loadPages(mode: Mode) {
  vi.resetModules();
  vi.doMock("@/lib/payTablesFull2027", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@/lib/payTablesFull2027")>();
    if (mode === "forecast") {
      return { ...actual, PAY_FULL_2027: null, PAY_2027_CONFIRMED: false, PAY_2027_PAGES_MODIFIED: PAY_2027_PAGES_PUBLISHED, PAY_APPROVAL_2027: null };
    }
    const data = buildPayFull2027Fixture();
    return { ...actual, PAY_FULL_2027: data, PAY_2027_CONFIRMED: true, PAY_2027_PAGES_MODIFIED: data.checked, PAY_APPROVAL_2027: null };
  });
  // 수당규정은 아직인 날을 본다 — 광고 사이의 글이 가장 긴 상태다. 수당규정까지 공포된 상태는 pay2027Rehearsal.test.ts 가 본다
  vi.doMock("@/lib/civilServantAllowances2027", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/civilServantAllowances2027")>()),
    ALLOWANCE_DECREE_2027: null,
  }));
  const [teacher27, police27, fire27, civil27, teacher26, police26, fire26, civil26] = (await Promise.all([
    import("@/app/teacher-pay-2027/page"),
    import("@/app/police-pay-2027/page"),
    import("@/app/firefighter-pay-2027/page"),
    import("@/app/civil-servant-pay-2027/page"),
    import("@/app/teacher-pay-2026/page"),
    import("@/app/police-pay-2026/page"),
    import("@/app/firefighter-pay-2026/page"),
    import("@/app/civil-servant-pay-2026/page"),
  ])) as unknown as PageModule[];
  return { teacher27, police27, fire27, civil27, teacher26, police26, fire26, civil26 };
}

type Loaded = Awaited<ReturnType<typeof loadPages>>;
let FORECAST: Loaded;
let CONFIRMED: Loaded;

beforeAll(async () => {
  FORECAST = await loadPages("forecast");
  CONFIRMED = await loadPages("confirmed");
}, 60_000);

const text = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const len = (s: string) => [...s].length;
const won = (n: number) => n.toLocaleString("ko-KR");

function render(mod: PageModule) {
  const html = renderToStaticMarkup(createElement(mod.default as never));
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const ads = [...body.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => ({ name: m[1], index: m.index ?? 0 }));
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const parsed = JSON.parse(m[1]) as unknown;
    return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
  });
  return { html, body, ads, jsonLd };
}

/** 광고 기준 구간별 본문 글자 수 — [첫 광고 위, 광고1~2 사이, …]. PublishedMeta '최종 갱신' 표기는 뺀다 */
function segmentLengths(mod: PageModule) {
  const { body, ads } = render(mod);
  const cuts = [0, ...ads.map((a) => a.index)];
  return cuts.map((from, i) => {
    const to = i + 1 < cuts.length ? cuts[i + 1] : body.length;
    return len(text(body.slice(from, to)).replace(/ · 최종 갱신 \d{4}\.\d{2}\.\d{2}/, ""));
  });
}

const fixture = buildPayFull2027Fixture();
const numericCells = (rows: ReadonlyArray<ReadonlyArray<number | null>>) =>
  rows.flatMap((r) => r.slice(1)).filter((v) => typeof v === "number").length;

const PAGES_2027 = [
  {
    name: "/teacher-pay-2027",
    key: "teacher27" as const,
    query: "2027 교사 봉급표",
    fullId: "teacher-full-table",
    cells: fixture.teacher.length,
    entryLabel: "9호봉",
    entry2027: fixture.teacher.find(([h]) => h === 9)![1],
  },
  {
    name: "/police-pay-2027",
    key: "police27" as const,
    query: "2027 경찰 봉급표",
    fullId: "police-full-table",
    cells: numericCells(fixture.policeFire),
    entryLabel: "순경 1호봉",
    entry2027: fixture.policeFire[0][1] as number,
  },
  {
    name: "/firefighter-pay-2027",
    key: "fire27" as const,
    query: "2027 소방공무원 봉급표",
    fullId: "fire-full-table",
    cells: numericCells(fixture.policeFire),
    entryLabel: "소방사 1호봉",
    entry2027: fixture.policeFire[0][1] as number,
  },
];

const CIVIL_2027 = {
  name: "/civil-servant-pay-2027",
  key: "civil27" as const,
  query: "2027년 공무원 봉급표",
  fullId: "general-full-table",
  cells: numericCells(fixture.general),
  entryLabel: "9급 1호봉",
  entry2027: fixture.general[0][1] as number,
};
const PAGES_ALL_2027 = [...PAGES_2027, CIVIL_2027];

const ALL_PAGES = [
  { name: "/teacher-pay-2027", key: "teacher27" as const },
  { name: "/police-pay-2027", key: "police27" as const },
  { name: "/firefighter-pay-2027", key: "fire27" as const },
  { name: "/civil-servant-pay-2027", key: "civil27" as const },
  { name: "/teacher-pay-2026", key: "teacher26" as const },
  { name: "/police-pay-2026", key: "police26" as const },
  { name: "/firefighter-pay-2026", key: "fire26" as const },
  { name: "/civil-servant-pay-2026", key: "civil26" as const },
];

describe("광고 배치 — 확정 전과 같다", () => {
  it.each(ALL_PAGES)("$name: 광고 컴포넌트 순서 불변", ({ key }) => {
    const before = render(FORECAST[key]).ads.map((a) => a.name);
    const after = render(CONFIRMED[key]).ads.map((a) => a.name);
    expect(after).toEqual(before);
    expect(after.length).toBeGreaterThanOrEqual(6);
  });

  it.each(PAGES_ALL_2027)(
    "$name: 광고 위·광고 사이 구간 글자 수가 확정 전보다 늘지 않는다",
    ({ key }) => {
      const before = segmentLengths(FORECAST[key]);
      const after = segmentLengths(CONFIRMED[key]);
      expect(after.length).toBe(before.length);
      // 마지막 구간(마지막 광고 뒤 = 전체표 자리)만 늘 수 있다
      after.slice(0, -1).forEach((n, i) => expect(n, `구간 ${i}`).toBeLessThanOrEqual(before[i]));
    }
  );
});

describe("2027 전 호봉 확정표 — 페이지 맨 끝", () => {
  it.each(PAGES_ALL_2027)("$name: 모든 광고·공유 버튼 뒤, 금액 칸 수 = 확정 데이터", ({ key, fullId, cells }) => {
    const { body, ads } = render(CONFIRMED[key]);
    const at = body.indexOf(`id="${fullId}"`);
    expect(at, "전체표 섹션").toBeGreaterThan(0);
    expect(at).toBeGreaterThan(Math.max(...ads.map((a) => a.index)));
    expect(at).toBeGreaterThan(body.lastIndexOf('data-test-share="1"'));
    expect(body.slice(at)).not.toContain("data-test-ad=");
    const section = body.slice(at, body.indexOf("</section>", at));
    const tds = [...section.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
    expect(tds.filter((t) => /^\d{1,3}(,\d{3})+$/.test(t)).length).toBe(cells);
    expect(section).toContain(`href="${FIXTURE_SOURCE}"`);
    expect(section).toContain('class="relative overflow-x-auto"');
    // 확정 전에는 같은 자리에 아무것도 없다
    expect(render(FORECAST[key]).body).not.toContain(`id="${fullId}"`);
  });

  it.each(PAGES_ALL_2027)("$name: Dataset JSON-LD — 확정 뒤에만, 원문 출처·확인일", ({ key }) => {
    expect(render(FORECAST[key]).jsonLd.some((d) => d["@type"] === "Dataset")).toBe(false);
    const dataset = render(CONFIRMED[key]).jsonLd.find((d) => d["@type"] === "Dataset");
    expect(dataset).toBeDefined();
    expect((dataset!.citation as { url: string }).url).toBe(FIXTURE_SOURCE);
    expect(String(dataset!.dateModified)).toContain(FIXTURE_CHECKED);
    expect(dataset!.temporalCoverage).toBe("2027");
    expect(String(dataset!.description).length).toBeGreaterThanOrEqual(50);
  });
});

describe("확정 문구 전환 — 일반직·교사·경찰·소방 2027", () => {
  it.each(PAGES_ALL_2027)("$name: title·description 확정 문구, 검색어 시작, 길이", ({ key, query, entry2027 }) => {
    const meta = CONFIRMED[key].metadata;
    const title = (meta.title as { absolute: string }).absolute;
    const bare = title.replace(/ \| 머니샐러리$/, "");
    expect(title.startsWith(query), title).toBe(true);
    expect(len(bare), bare).toBeLessThanOrEqual(40);
    expect(bare).toContain("확정");
    expect(bare).not.toMatch(/예상|예산안/);
    const description = String(meta.description);
    expect(len(description), description).toBeGreaterThanOrEqual(80);
    expect(len(description), description).toBeLessThanOrEqual(125);
    expect(description).toContain("확정됐습니다");
    expect(description).toContain(`${won(entry2027)}원`);
    expect(description).not.toMatch(/예상|확정 전|심의 중/);
    expect(meta.openGraph?.title).toBe(title);
    expect(meta.twitter?.description).toBe(description);
    const article = render(CONFIRMED[key]).jsonLd.find((d) => d["@type"] === "Article");
    expect(article?.headline).toBe(bare);
    // 일반직 쪽의 수정일은 손으로 올린다(payTablesFull2027.test.ts 가 확인)
    if (key === "civil27") return;
    expect(String(article?.dateModified)).toContain(FIXTURE_CHECKED);
    expect(String(article?.datePublished)).toContain(PAY_2027_PAGES_PUBLISHED);
  });

  it.each(PAGES_ALL_2027)("$name: 첫 광고 위 — 확정 리드·원문 출처, 옛 예상 문구 없음", ({ key, entryLabel, entry2027 }) => {
    const { body, ads } = render(CONFIRMED[key]);
    const aboveHtml = body.slice(0, ads[0].index);
    const above = text(aboveHtml);
    expect(above).toContain("확정됐습니다");
    expect(above).toContain(entryLabel);
    expect(above).toContain(`${won(entry2027)}원`);
    expect(above).toContain(FIXTURE_BASIS);
    expect(aboveHtml).toContain(`href="${FIXTURE_SOURCE}"`);
    expect(aboveHtml).not.toContain("cntId=1317");
    expect(above).not.toMatch(/예상|확정 전|심의 중|예산 통과|국회 통과 예산/);
  });

  it.each(PAGES_ALL_2027)("$name: 본문 전체·FAQ·공유 문구에 옛 예상 문구가 남지 않는다", ({ key }) => {
    const { html, jsonLd } = render(CONFIRMED[key]);
    const all = text(html);
    expect(all).not.toMatch(/예상|확정 전|심의 중|진행 중|아직|단순 적용|단순 계산|1\.039/);
    const faq = jsonLd.find((d) => d["@type"] === "FAQPage");
    const answers = (faq?.mainEntity as { acceptedAnswer: { text: string } }[]).map((q) => q.acceptedAnswer.text);
    expect(answers[0]).toContain("확정됐습니다");
    expect(answers[0]).toContain(FIXTURE_BASIS);
    for (const a of answers) expect(a).not.toMatch(/예상|확정 전|단순/);
    const share = html.match(/data-share-text="([^"]*)"/)?.[1] ?? "";
    expect(share).toContain("확정");
    expect(share).not.toMatch(/예상|확정 전|단순/);
  });

  it.each(PAGES_2027)("$name: 비교표 = 2026 확정 → 2027 확정(가짜 데이터 값), 7행", ({ key, entry2027 }) => {
    const { body } = render(CONFIRMED[key]);
    const table = body.slice(body.indexOf("<table"), body.indexOf("</table>"));
    expect(table).toContain("2027 확정");
    expect(table).not.toContain("2027 예상");
    expect(table.match(/<tr\b/g)?.length).toBe(1 + 7);
    expect(table).toContain(won(entry2027));
  });
});

describe("일반직 2027 — 표·선택기·수당 예시도 확정 금액", () => {
  const amounts = (html: string) => [...html.matchAll(/<td\b[^>]*>(?:<!-- -->)?(\d{1,3}(?:,\d{3})+)/g)].map((m) => m[1]);

  it("요약표 50칸 = 확정 데이터 9급~5급 1~10호봉, 열 머리글 '(확정)'", () => {
    const { body } = render(CONFIRMED.civil27);
    const section = body.slice(body.indexOf('id="civil-forecast-table"'));
    const table = section.slice(section.indexOf("<table"), section.indexOf("</table>"));
    expect(table.match(/급 \(확정\)/g)).toHaveLength(5);
    const expected = fixture.general.slice(0, 10).flatMap((row) => row.slice(1, 6)).map((v) => won(v as number));
    expect(amounts(table)).toEqual(expected);
  });

  it("선택기 첫 결과(9급 1호봉)가 확정 금액이고 확정 전에는 예상 계산 그대로", () => {
    const before = text(render(FORECAST.civil27).body);
    const after = text(render(CONFIRMED.civil27).body);
    expect(before).toContain("9급 1호봉 · 2027년 예상 월 기본급2,216,000원");
    expect(after).toContain(`9급 1호봉 · 2027년 확정 월 기본급${won(CIVIL_2027.entry2027)}원`);
    expect(after).toContain(`월 기본급 증가액+${won(CIVIL_2027.entry2027 - 2133000)}원`);
  });

  it("정근수당·명절휴가비 예시가 2027 봉급으로 바뀐다", () => {
    const after = text(render(CONFIRMED.civil27).body);
    expect(after).toContain("정근수당·명절휴가비 예시 — 2027년 봉급 기준");
    expect(after).toContain(won(Math.round(CIVIL_2027.entry2027 * 0.6)));
    expect(after).not.toContain("실제 금액은 이 표와 다릅니다");
    expect(text(render(FORECAST.civil27).body)).toContain("정근수당·명절휴가비 예시 — 2026년 봉급 기준");
  });
});

describe("연봉제 대상 안내 — 확정 전후 모두", () => {
  // 공무원보수규정 별표 31: 5급(상당) 이상, 경정·소방령 이상은 성과급적 연봉제 — 봉급표 금액이 실제 월급처럼 읽히지 않게 한다
  it.each([
    { name: "/police-pay-2027", key: "police27" as const, phrase: "경정 이상은 성과급적 연봉제 대상" },
    { name: "/firefighter-pay-2027", key: "fire27" as const, phrase: "소방령 이상은 성과급적 연봉제 대상" },
    { name: "/civil-servant-pay-2027", key: "civil27" as const, phrase: "5급 이상은 대부분 성과급적 연봉제 대상" },
  ])("$name", ({ key, phrase }) => {
    expect(text(render(FORECAST[key]).body)).toContain(phrase);
    const { body } = render(CONFIRMED[key]);
    // 확정 뒤에는 상위 계급까지 실은 맨 끝 전체표에도 같은 안내가 있다
    expect(text(body.slice(body.lastIndexOf("data-test-ad=")))).toContain(phrase);
  });
});

describe("2026 봉급표 4쪽 — 2027 링크 문구", () => {
  it.each([
    { name: "/teacher-pay-2026", key: "teacher26" as const, id: "teacher-full-table", label: "2027 교사 봉급표" },
    { name: "/police-pay-2026", key: "police26" as const, id: "police-full-table", label: "2027 경찰 봉급표" },
    { name: "/firefighter-pay-2026", key: "fire26" as const, id: "fire-full-table", label: "2027 소방공무원 봉급표" },
    { name: "/civil-servant-pay-2026", key: "civil26" as const, id: "general-full-table", label: "2027 공무원 봉급표" },
  ])("$name: 확정 뒤 '… 예상' 링크 문구가 확정 표현으로", ({ key, id, label }) => {
    const box = (mod: PageModule) => text(render(mod).body.split(`id="${id}"`)[1].split("</details>")[0]);
    const before = box(FORECAST[key]);
    const after = box(CONFIRMED[key]);
    expect(before).toContain(`2027년 금액은 ${label} 예상`);
    expect(after).toContain(`2027년 금액은 ${label}`);
    expect(after).not.toContain("예상");
  });

  it.each([
    { name: "/teacher-pay-2026", key: "teacher26" as const, href: "/teacher-pay-2027" },
    { name: "/police-pay-2026", key: "police26" as const, href: "/police-pay-2027" },
  ])("$name: 광고 아래 마지막 줄의 '공포되면 확정됩니다'가 확정 문장으로 바뀌고 확정표 쪽을 가리킨다", ({ key, href }) => {
    const line = (mod: PageModule) => /<p\b[^>]*>(?:(?!<\/p>)[\s\S])*실수령액 계산기[\s\S]*?<\/p>/.exec(render(mod).body.split('data-test-ad="coupang"')[1])![0];
    expect(text(line(FORECAST[key]))).toContain("공포되면 확정됩니다");
    expect(text(line(CONFIRMED[key]))).toContain("공포돼 확정됐습니다");
    expect(text(line(CONFIRMED[key]))).not.toContain("공포되면");
    expect(line(CONFIRMED[key])).toContain(`href="${href}"`);
  });
});
