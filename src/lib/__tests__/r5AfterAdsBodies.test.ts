// R5 AFTERADS (2026-11-18, RL-29 재착지 — 10월 028711270 G7·9815d0bb5·f68e4d01f 의 최종 모양)
// 간이 계산기 H1 생활·환율 14종 장문 본문과 CalcAfterAdsLink 레지스트리 전체의 회귀 가드.
// - 본문·추가 FAQ·슬러그별 유의사항·출처 2건은 afterAdsBodies.ts 에만 있고, 광고 위 props 에는 실리지 않는다.
// - 항목(링크 줄·기준표·본문)이 없는 /calc 경로에서는 CalcAfterAdsLink 가 빈 출력 — 그 쪽 DOM 은 그대로다.
// - 링크 대상은 실제 라우트·URL 원장 사이트맵·redirect 출처 아님, 문장은 서로 다르고, 표결 전 정부안 표현이 없다.
// (10월 calcAfterAdsBodies.test.ts·calcAfterAdsTargets.test.ts 의 단언을 R5 규칙대로 새 파일에 옮겼다 — 옛 파일은 되살리지 않는다.)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

import nextConfig from "../../../next.config.mjs";
import CalcAfterAdsBody from "@/components/CalcAfterAdsBody";
import CalcAfterAdsLink, { calcAfterAdsBodySlugFor } from "@/components/CalcAfterAdsLink";
import LinksView from "@/components/calc-after/LinksView";
import { CALC_AFTER_ADS_FACTS, CALC_AFTER_ADS_LINKS, calcAfterAdsFactsFor, calcAfterAdsLinkFor } from "@/components/calc-after/all";
import { allCalculators, getCalculatorBySlug, toClientCalculator } from "@/lib/simpleCalculators";
import { CALC_AFTER_ADS_BODIES } from "@/lib/simpleCalculators/afterAdsBodies";
import { CALC_AFTER_ADS_BODY_SLUGS } from "@/lib/simpleCalculators/afterAdsBodySlugs";
import { isOfficialSourceUrl } from "@/lib/simpleCalculators/sourcePolicy";
import type { CalcAfterAdsBody as Body } from "@/lib/simpleCalculators/types";

const ROOT = process.cwd();
const APP_DIR = path.join(ROOT, "src/app");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const BODIES: Readonly<Record<string, Body>> = CALC_AFTER_ADS_BODIES;

const render = (pathname: string | null) => {
  nav.pathname = pathname;
  const links = calcAfterAdsLinkFor(pathname), facts = calcAfterAdsFactsFor(pathname);
  // 글이 있는 쪽은 자기 글만 next/dynamic 으로 받는다 — 여기서는 같은 그림(LinksView)에 글을 바로 넣어 본다
  return renderToStaticMarkup(links || facts ? createElement(LinksView, { links, facts }) : createElement(CalcAfterAdsLink));
};

const H1 = [
  "currency-converter",
  "delivery-fee-split",
  "discount-percent",
  "electricity-bill",
  "fuel-cost-trip",
  "increase-decrease-percent",
  "percent-of",
  "split-bill",
  "subscription-monthly",
  "time-zone-converter",
  "tip-calculator",
  "unit-converter-length",
  "water-bill",
  "what-percent",
];

/** 사이트 글꼴 서브셋(siteFonts.generated.ts 6종 unicode-range)의 코드포인트 */
function subsetCodePoints(): Set<number> {
  const source = read("src/app/fonts/siteFonts.generated.ts");
  const ranges = [...source.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)];
  expect(ranges.length).toBe(6);
  const cps = new Set<number>();
  for (const r of ranges)
    for (const part of r[1].split(",")) {
      const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
      for (let c = first; c <= last; c++) cps.add(c);
    }
  return cps;
}
const missingGlyphs = (text: string, cps: Set<number>) =>
  [...new Set([...text].filter((ch) => ch.codePointAt(0)! > 127 && !cps.has(ch.codePointAt(0)!)))];

describe("본문 목록 (RL-29)", () => {
  it("본문이 있는 슬러그는 W3-B② H1 14종이고 데이터 키와 같다", () => {
    expect([...CALC_AFTER_ADS_BODY_SLUGS].sort()).toEqual(H1);
    expect(Object.keys(BODIES).sort()).toEqual(H1);
  });

  it("레지스트리는 14종에만 afterAds 를 붙이고, 값은 afterAdsBodies.ts 그대로다", () => {
    expect(allCalculators.filter((c) => c.afterAds).map((c) => c.slug).sort()).toEqual(H1);
    for (const slug of H1) expect(getCalculatorBySlug(slug)?.afterAds).toBe(BODIES[slug]);
  });
});

describe("광고 위 — 지금과 같은 모양", () => {
  it.each(H1)("%s: 페이지 props 에 장문 본문·출처·추가 FAQ·새 유의사항이 없다", (slug) => {
    const def = getCalculatorBySlug(slug)!;
    const client = toClientCalculator(def);
    const body = BODIES[slug];
    expect(client).not.toHaveProperty("afterAds");
    expect(client.details).toBeUndefined();
    expect(client.sources).toBeUndefined();
    expect(client.faqs).toHaveLength(3);
    expect(client.caveats).toHaveLength(3);
    const questions = (client.faqs ?? []).map((f) => f.q);
    for (const f of body.faqs) expect(questions).not.toContain(f.q);
    for (const c of body.caveats) expect(client.caveats).not.toContain(c);
    expect(JSON.stringify(client)).not.toContain(body.details.slice(0, 40));
  });

  it("광고 위 컴포넌트·calc 페이지는 afterAds 본문을 읽지 않는다", () => {
    expect(read("src/components/SimpleCalculatorView.tsx")).not.toContain("afterAds");
    expect(read("src/app/calc/[slug]/page.tsx")).not.toContain("afterAds");
    expect(read("src/app/calc/layout.tsx")).not.toContain("CalcAfterAdsBody");
  });
});

describe("본문 데이터", () => {
  it.each(H1)("%s: 본문 600~1,200자·문단 4개, 추가 FAQ, 유의사항 3개, 공식 출처 2건, HTML 없음", (slug) => {
    const body = BODIES[slug];
    expect(body.details.length).toBeGreaterThanOrEqual(600);
    expect(body.details.length).toBeLessThanOrEqual(1200);
    expect(body.details.split("\n\n")).toHaveLength(4);
    expect(body.faqs.length).toBe(slug === "electricity-bill" ? 1 : 2);
    expect(body.caveats).toHaveLength(3);
    expect(body.sources).toHaveLength(2);
    expect(new Set(body.sources.map((s) => s.url)).size).toBe(2);
    for (const s of body.sources) {
      expect(isOfficialSourceUrl(s.url), s.url).toBe(true);
      expect(s.url).not.toMatch(/\s/);
      expect(s.title.trim().length).toBeGreaterThan(0);
    }
    const text = [body.details, ...body.faqs.flatMap((f) => [f.q, f.a]), ...body.caveats, ...body.sources.map((s) => s.title)].join("\n");
    expect(text).not.toContain("<");
  });

  it.each(H1)("%s: 본문 기본값 문장이 계산기 compute 결과와 같다", (slug) => {
    const def = getCalculatorBySlug(slug)!;
    const inputs = Object.fromEntries(def.fields.map((f) => [f.name, f.defaultValue]));
    const out = def.compute(inputs);
    const fmt = (v: number) => v.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
    // 기본값 결과의 주 값이 본문 둘째 문단에 숫자로 나온다(소수는 둘째 자리까지)
    const second = BODIES[slug].details.split("\n\n")[1];
    const primary = out.primary.value;
    const shown = Number.isInteger(primary) ? fmt(primary) : primary.toFixed(2);
    // 앞뒤에 다른 숫자가 붙은 우연한 일치(예: 할인율 30 이 '30000원' 안에)는 세지 않는다. '30.00%' 는 같은 값이다
    const whole = new RegExp(`(?<![\\d.])${shown.replace(/,/g, "").replace(".", "\\.")}(?!\\d|\\.0*[1-9])`);
    expect(second.replace(/,/g, ""), slug).toMatch(whole);
  });

  it("출처 제목의 '확인' 표기는 다시 연 달(2026년 11월)이고, 지난 확인 달·지난 서머타임 날짜가 없다", () => {
    const all = JSON.stringify(BODIES);
    for (const m of all.matchAll(/(\d{4})년 (\d{1,2})월 확인/g)) expect(`${m[1]}-${m[2]}`).toBe("2026-11");
    expect(all).not.toMatch(/2026년 10월 25일|2026년 11월 1일|10월 25일 전|11월 1일 전/);
    expect(all).not.toContain("2023년 11월 9일 시행분");
  });

  it("split-bill 7명 예시는 반올림 결과 17,143원(합계 120,001원)이다", () => {
    const body = BODIES["split-bill"].details;
    expect(body).toContain("17,143원");
    expect(body).not.toContain("17,142원");
    const compute = getCalculatorBySlug("split-bill")!.compute;
    expect(compute({ total: 120000, people: 7 }).primary.value).toBe(17143);
    expect(17143 * 7).toBe(120001);
  });

  it("time-zone-converter 는 해마다 같은 서머타임 규칙으로 적는다(특정 연도의 시작·종료일 없음)", () => {
    const b = BODIES["time-zone-converter"];
    const text = [b.details, ...b.faqs.map((f) => f.q + f.a), ...b.caveats].join("\n");
    expect(text).toContain("3월 마지막 일요일부터 10월 마지막 일요일까지");
    expect(text).toContain("3월 둘째 일요일부터 11월 첫째 일요일까지");
    expect(text).not.toMatch(/20\d\d년 (3|10|11)월 \d+일/);
    // 결과 칸 표기(10.5시 → 10시 30분, CALC2 99efdfebd)와 무관하게 맞는 문장 — 결과 칸 모양을 본문에 적지 않는다
    expect(text).toContain("기본 14시 기준 현지 시각은 10시 30분입니다");
    expect(text).not.toContain("10.5시");
  });

  it("electricity-bill 본문은 계산기 compute(1.127·53,037원)와 같다", () => {
    const body = BODIES["electricity-bill"];
    expect(body.details).toContain("예상 전기료 53,037원");
    expect([body.details, ...body.caveats, ...body.faqs.map((f) => f.a)].join("\n")).not.toMatch(/1\.137|1,900원|53,634원/);
    expect(getCalculatorBySlug("electricity-bill")!.compute({ kwh: 300 }).primary.value).toBe(53037);
  });
});

describe("화면", () => {
  it("CalcAfterAdsBody 는 본문·FAQ·유의사항·출처를 서버 HTML 에 내고 광고·JSON-LD·모듈 속성은 없다", () => {
    const body = BODIES["split-bill"];
    const html = renderToStaticMarkup(createElement(CalcAfterAdsBody, { slug: "split-bill" }));
    expect(html).toContain("자세히 알아보기");
    expect(html).toContain(body.details.slice(0, 30));
    for (const f of body.faqs) expect(html).toContain(f.q);
    expect(html).toContain("<details");
    expect(html).not.toContain("<details open");
    for (const s of body.sources) expect(html).toContain(`href="${s.url}" target="_blank" rel="noopener noreferrer"`);
    expect(html).not.toMatch(/ad-container|adsbygoogle|application\/ld\+json|data-msy-module/);
  });

  it("본문이 없는 슬러그는 빈 출력", () => {
    expect(renderToStaticMarkup(createElement(CalcAfterAdsBody, { slug: "bmr-quick" }))).toBe("");
  });

  it("경로 → 슬러그: 14개 /calc 경로(끝 슬래시 포함)에서만", () => {
    for (const slug of H1) {
      expect(calcAfterAdsBodySlugFor(`/calc/${slug}`)).toBe(slug);
      expect(calcAfterAdsBodySlugFor(`/calc/${slug}/`)).toBe(slug);
    }
    for (const p of ["/calc/bmr-quick", "/calc", "/calc/", "/tools/life/dutch-pay", "/split-bill", null, undefined]) {
      expect(calcAfterAdsBodySlugFor(p)).toBeNull();
    }
  });

  it("CalcAfterAdsLink 는 본문을 next/dynamic 으로만 부르고 기준표·링크 줄 뒤 맨 끝에 둔다", () => {
    const src = read("src/components/CalcAfterAdsLink.tsx");
    expect(src).toContain('const CalcAfterAdsBody = dynamic(() => import("@/components/CalcAfterAdsBody"));');
    // 본문 데이터·컴포넌트 정적 import 금지 — /calc 전 페이지 layout 청크에 실린다
    expect(src).not.toMatch(/from "@\/lib\/simpleCalculators\/afterAdsBodies"/);
    expect(src).not.toMatch(/from "@\/components\/CalcAfterAdsBody"/);
    expect(src).not.toMatch(/from "@\/lib\/simpleCalculators"/);
    expect(src).not.toMatch(/from "@\/lib\/bonusHome\/opActuals"/);
    const at = src.indexOf("{bodySlug && <CalcAfterAdsBody slug={bodySlug} />}");
    expect(at).toBeGreaterThan(src.indexOf("{Lines && <Lines />}"));
    const view = read("src/components/calc-after/LinksView.tsx");
    expect(view.indexOf("{items?.map(")).toBeGreaterThan(view.indexOf("{facts && ("));
    expect(src.slice(at).replace(/\s+/g, "")).toBe("{bodySlug&&<CalcAfterAdsBodyslug={bodySlug}/>}</>);}");
  });

  it("클라이언트 청크가 읽는 데이터 파일은 타입 외 import 가 없다", () => {
    for (const file of ["src/lib/simpleCalculators/afterAdsBodies.ts", "src/lib/simpleCalculators/afterAdsBodySlugs.ts"]) {
      const imports = read(file).match(/^import\b.*$/gm) ?? [];
      for (const line of imports) expect(line, file).toMatch(/^import type /);
    }
  });

  it("본문 머리말·데이터의 모든 글자가 siteFonts 6종 unicode-range 안에 있다", () => {
    const text = "자세히 알아보기 더 궁금한 점 확인할 점 공식 계산방법 참고 (새 창)" + JSON.stringify(BODIES);
    expect(missingGlyphs(text, subsetCodePoints())).toEqual([]);
  });
});

// ── 레지스트리 전체(링크 줄·기준표·본문) — 다음 커밋들이 항목을 더해도 이 단언이 그대로 덮는다 ────────────────
const require = createRequire(import.meta.url);
type Key = { name: string | number };
type PathToRegexp = (p: string, keys: Key[], options: { strict: boolean; sensitive: boolean; delimiter: string }) => RegExp;
const { pathToRegexp } = require("next/dist/compiled/path-to-regexp") as { pathToRegexp: PathToRegexp };
type Rule = { source: string; destination: string; permanent: boolean };

function routeExists(href: string): boolean {
  if (href.startsWith("/guides/")) {
    const slug = href.slice("/guides/".length);
    return read("src/lib/guidesMeta.generated.ts").includes(`"slug": "${slug}"`);
  }
  if (href.startsWith("/calc/") && !fs.existsSync(path.join(APP_DIR, href, "page.tsx"))) {
    return allCalculators.some((c) => `/calc/${c.slug}` === href);
  }
  return fs.existsSync(path.join(APP_DIR, href, "page.tsx"));
}

/** 모든 /calc 경로 — /calc, 정적 계산기 디렉터리, 간이 계산기 슬러그 */
function allCalcRoutes(): string[] {
  const dirs = fs
    .readdirSync(path.join(APP_DIR, "calc"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("[") && fs.existsSync(path.join(APP_DIR, "calc", d.name, "page.tsx")))
    .map((d) => `/calc/${d.name}`);
  return [...new Set(["/calc", ...dirs, ...allCalculators.map((c) => `/calc/${c.slug}`)])];
}

const items = () => [...CALC_AFTER_ADS_LINKS.values()].flat();
const allTexts = () =>
  JSON.stringify([...CALC_AFTER_ADS_LINKS.values(), ...CALC_AFTER_ADS_FACTS.values()]) + "출처:" + JSON.stringify(BODIES);

describe("레지스트리 전체 — 항목이 없는 /calc 쪽은 빈 출력", () => {
  it("링크 줄·기준표·본문이 모두 없는 /calc 경로(끝 슬래시 포함)에서는 아무것도 렌더하지 않는다", () => {
    const routes = allCalcRoutes();
    expect(routes.length).toBeGreaterThan(200);
    let empty = 0;
    for (const r of routes) {
      const hasEntry = CALC_AFTER_ADS_LINKS.has(r) || CALC_AFTER_ADS_FACTS.has(r) || calcAfterAdsBodySlugFor(r) !== null;
      if (hasEntry) continue;
      expect(render(r), r).toBe("");
      expect(render(`${r}/`), `${r}/`).toBe("");
      empty += 1;
    }
    expect(empty).toBeGreaterThan(150);
    for (const p of [null, "/", "/tools/life/dutch-pay", "/guides/split-bill", "/salary-db"]) expect(render(p), String(p)).toBe("");
  });

  it("항목이 있는 경로는 끝 슬래시와 관계없이 같은 HTML 을 낸다", () => {
    for (const r of [...CALC_AFTER_ADS_LINKS.keys(), ...CALC_AFTER_ADS_FACTS.keys()]) expect(render(`${r}/`), r).toBe(render(r));
  });
});

describe("레지스트리 전체 — 대상·문구 규칙", () => {
  it("한 경로는 목록에 한 번만 적는다 — Map 은 뒤 항목이 앞 항목을 말없이 덮어 표나 링크 줄이 사라진다", () => {
    const src = read("src/components/calc-after/all.ts").replace(/\r\n/g, "\n");
    for (const [name, map] of [["CALC_AFTER_ADS_LINKS", CALC_AFTER_ADS_LINKS], ["CALC_AFTER_ADS_FACTS", CALC_AFTER_ADS_FACTS]] as const) {
      const start = src.indexOf(`export const ${name}`);
      const block = src.slice(start, src.indexOf("\n]);", start));
      const written = [...block.matchAll(/^ {2}\[\s*"(\/calc\/[^"]+)"/gm)].map((m) => m[1]);
      expect(written, name).toEqual([...map.keys()]);
    }
  });

  it("기준표의 줄 이름(첫 칸)은 표 안에서 서로 다르다 — React key 로 쓰인다", () => {
    for (const [from, facts] of CALC_AFTER_ADS_FACTS) expect(new Set(facts.rows.map((r) => r[0])).size, from).toBe(facts.rows.length);
  });

  it("링크·기준표를 다는 쪽은 실제 /calc 라우트다", () => {
    for (const from of [...CALC_AFTER_ADS_LINKS.keys(), ...CALC_AFTER_ADS_FACTS.keys()]) {
      expect(from.startsWith("/calc/"), from).toBe(true);
      expect(routeExists(from), from).toBe(true);
    }
  });

  it("링크 대상은 실제 라우트이고 URL 원장 사이트맵에 있다", () => {
    const ledger = JSON.parse(read("scripts/url-ledger.snapshot.json")) as { sitemap: string[] };
    for (const { href } of items()) {
      const [route] = href.split("#"); // 쪽 안의 구역으로 바로 가는 링크(2026-12-27, 배당 줄 → /tax-reform-2026#already-2026)
      expect(routeExists(route), href).toBe(true);
      expect(ledger.sitemap, href).toContain(route);
    }
  });

  it("링크 대상과 링크를 다는 경로 모두 next.config redirects() 출처가 아니다", async () => {
    const cfg = nextConfig as unknown as { redirects?: () => Promise<Rule[]> };
    const rules = cfg.redirects ? await cfg.redirects() : [];
    expect(rules.length).toBeGreaterThan(0);
    const all = [...items().map((i) => i.href), ...CALC_AFTER_ADS_LINKS.keys(), ...CALC_AFTER_ADS_FACTS.keys()];
    for (const href of all) {
      const hit = rules.find((r) => pathToRegexp(r.source, [], { strict: false, sensitive: false, delimiter: "/" }).test(href));
      expect(hit?.source, href).toBeUndefined();
    }
  });

  it("경로마다 같은 대상 링크가 두 번 나오지 않고, 링크 줄 문장(before)은 사이트 전체에서 모두 다르다", () => {
    for (const [from, list] of CALC_AFTER_ADS_LINKS) expect(new Set(list.map((i) => i.href)).size, from).toBe(list.length);
    const befores = items().map((i) => i.before);
    expect(new Set(befores).size).toBe(befores.length);
  });

  it("R5 규칙 6: 법 상태를 말하는 표현(정부안·국회 통과·올해가 마지막)이 없다 — 공포된 법은 공포일·적용 연도로 적는다", () => {
    const text = allTexts();
    for (const word of ["정부안", "국회 통과", "올해가 마지막"]) expect(text, word).not.toContain(word);
  });

  it("링크 줄·기준표에 해가 바뀌면 틀리는 '올해'·'내년'·'작년'이 없다", () => {
    const text = JSON.stringify([...CALC_AFTER_ADS_LINKS.values(), ...CALC_AFTER_ADS_FACTS.values()]);
    for (const word of ["올해", "내년", "작년"]) expect(text, word).not.toContain(word);
  });

  it("링크 줄·기준표·본문의 모든 글자가 사이트 글꼴 서브셋 안에 있다", () => {
    expect(missingGlyphs(allTexts(), subsetCodePoints())).toEqual([]);
  });

  it("기준표 출처는 https 이고, 기준표·링크 줄은 JSON-LD 를 내지 않는다", () => {
    for (const [from, facts] of CALC_AFTER_ADS_FACTS) {
      expect(facts.source.url.startsWith("https://"), from).toBe(true);
      for (const row of facts.rows) expect(row.length, from).toBe(facts.columns.length);
      expect(render(from), from).not.toContain("application/ld+json");
    }
  });
});
