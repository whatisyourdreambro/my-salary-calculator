// 계급·급수별 월급 29쪽(2026-12-26) — /military-pay·/police-pay·/firefighter-pay·/civil-servant-pay·/teacher-pay 의 [rank].
//
// 고정하는 것:
//  (1) 29쪽이 모두 그려지고 제목이 겹치지 않으며, 찾는 말로 시작하고 37자·설명 160자를 넘지 않는다. 제목과 첫 화면은 공포 전에도 2027년이다
//  (2) 표의 숫자는 rankPay.ts 의 값이고, 열다섯 줄 뒤는 닫힌 상자 안에 남는다
//  (3) 광고는 기관별 연봉 쪽(/public-institutions/[slug])과 같은 순서이고 새 링크 표는 마지막 광고 아래다
//  (4) 공포 전에는 첫 화면이 2027년 예상, 호봉표와 글이 공포된 2026년 금액이고 어느 해인지 적는다
//      공포 전·봉급표만 공포·모두 공포 어느 때에도 빈 값이 새지 않고, 공포 뒤에는 '예상'과 '개정안'이 남지 않는다
//  (5) 사실마다 공식 출처가 있고, 숫자나 계급 이름만 바꾼 문장이 두 쪽에 없다
// 2027년 자료는 늘 가짜 상태를 쓴다(pay2027States.fixture.ts).
import { execFileSync } from "node:child_process";
import { createElement, type AnchorHTMLAttributes, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";
import { mockPayState, type PayState } from "./pay2027States.fixture";
import { RANK_FAMILIES, RANK_NAV, rankPath, ranksOf } from "@/data/rankPay/nav";
import type { RankContent, Source } from "@/data/rankPay/kit";
import type { RankFamily, SteppedRank } from "@/lib/rankPay";

vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); }, permanentRedirect: () => { throw new Error("redirect"); }, usePathname: () => "/military-pay/daewi", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => { const Mock = () => createElement("div", { "data-test-ad": name }); Mock.displayName = name; return Mock; };
  return { CalcResultAd: ad("calc-result"), GuideMidAd: ad("guide-mid"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top"), MultiplexAd: ad("multiplex"), SidebarAd: ad("sidebar") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/AutoShareSection", () => ({ default: () => createElement("div", { "data-share": "" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

const ROUTES = {
  military: () => import("@/app/military-pay/[rank]/page"),
  police: () => import("@/app/police-pay/[rank]/page"),
  fire: () => import("@/app/firefighter-pay/[rank]/page"),
  general: () => import("@/app/civil-servant-pay/[rank]/page"),
  teacher: () => import("@/app/teacher-pay/[rank]/page"),
} as const satisfies Record<RankFamily, unknown>;

const STATES = {
  // 2026-12-29 에 개정안이 의결됐다 — 공포 전의 지금 상태
  예상: { approval: true },
  "봉급표만 공포": { pay: true, military: true },
  "모두 공포": { pay: true, military: true, allowance: true },
  "모두 공포, 병 봉급도 인상": { pay: true, military: "enlisted", allowance: true },
  "봉급표 공포, 별표 13 은 아직": { pay: true },
} as const satisfies Record<string, PayState>;
type StateName = keyof typeof STATES;
const NAMES = Object.keys(STATES) as StateName[];

interface Shot {
  path: string;
  family: RankFamily;
  name: string;
  html: string;
  /** 스크립트를 뺀 본문 */
  body: string;
  text: string;
  title: string;
  description: string;
  ads: string[];
  content: RankContent;
  /** 글과 호봉표의 해 — 공포된 가장 새 해 */
  year: number;
}
interface StepRow { step: number; pay: number; net: number }
const shots = {} as Record<StateName, Shot[]>;
/** 상태마다 계급별 호봉표 — 그 상태의 모듈에서 뽑는다 */
const tables = {} as Record<StateName, Map<string, StepRow[]>>;

const plain = (html: string) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");

async function shoot(name: StateName): Promise<void> {
  mockPayState(STATES[name]);
  const { rankEntry } = await import("@/data/rankPay");
  const { rankYear, stepRows } = await import("@/lib/rankPay");
  tables[name] = new Map();
  shots[name] = [];
  for (const nav of RANK_NAV) {
    const route = await ROUTES[nav.family]();
    const params = () => Promise.resolve({ rank: nav.slug });
    const html = renderToStaticMarkup((await route.default({ params: params() })) as ReactNode as never);
    const metadata = (await route.generateMetadata({ params: params() })) as Metadata;
    const entry = rankEntry(nav.family, nav.slug)!;
    for (const rank of entry.ranks) tables[name].set(rank, stepRows(rank));
    const { title } = metadata;
    shots[name].push({
      path: rankPath(nav),
      family: nav.family,
      name: nav.name,
      html,
      body: html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ""),
      text: plain(html),
      title: typeof title === "string" ? title : (title as { absolute: string }).absolute,
      description: metadata.description ?? "",
      ads: [...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]),
      content: entry.content(),
      year: rankYear(nav.family),
    });
  }
}

beforeAll(async () => {
  for (const name of NAMES) await shoot(name);
}, 180_000);

const factsOf = (content: RankContent) => [...content.extras.facts, ...content.extras.rows, ...content.career.facts, ...content.career.rows];

describe("주소", () => {
  it("29쪽이고 다섯 묶음의 정적 주소가 이름표와 같다", async () => {
    expect(RANK_NAV).toHaveLength(29);
    expect(new Set(RANK_NAV.map(rankPath)).size).toBe(29);
    for (const family of Object.keys(ROUTES) as RankFamily[]) {
      const route = await ROUTES[family]();
      expect(route.dynamicParams).toBe(false);
      expect(route.generateStaticParams()).toEqual(ranksOf(family).map(({ slug }) => ({ rank: slug })));
      await expect(route.default({ params: Promise.resolve({ rank: "constructor" }) })).rejects.toThrow("not found");
      expect(await route.generateMetadata({ params: Promise.resolve({ rank: "constructor" }) })).toMatchObject({ robots: { index: false } });
    }
  });

  it("사이트맵에 한 번씩 있고 수정일은 실제 내용 날짜다 — 처음 낸 날, 봉급표가 공포되면 그 표를 확인한 날", async () => {
    // sitemap.ts 는 require 를 써서 따로 띄운 node 에서 읽는다(hubSitemapDates1115.test.ts 와 같은 방법)
    const script = `globalThis.fetch=()=>{throw new Error('Network forbidden')};
      const {default:sitemap}=require('./src/app/sitemap.ts');
      const {RANK_NAV,rankPath}=require('./src/data/rankPay/nav.ts');
      const {rankPagesModified}=require('./src/lib/rankPay.ts');
      const rows=sitemap();
      console.log(JSON.stringify(RANK_NAV.map(nav=>({path:rankPath(nav),want:new Date(rankPagesModified(nav.family)+'T00:00:00+09:00').toISOString(),found:rows.filter(row=>new URL(row.url).pathname===rankPath(nav)).map(row=>new Date(row.lastModified).toISOString())}))));`;
    const rows = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "-e", script], { cwd: process.cwd(), encoding: "utf8", timeout: 60_000, maxBuffer: 1024 * 1024 })) as { path: string; want: string; found: string[] }[];
    expect(rows).toHaveLength(29);
    for (const { path, want, found } of rows) expect(found, path).toEqual([want]);

    const modified = async (state: PayState) => {
      mockPayState(state);
      const { rankPagesModified } = await import("@/lib/rankPay");
      return (Object.keys(ROUTES) as RankFamily[]).map(rankPagesModified);
    };
    expect(new Set(await modified({}))).toEqual(new Set(["2027-01-02"]));
    expect(new Set(await modified({ pay: true, military: true }))).toEqual(new Set(["2027-01-05"]));
    expect(await modified({ pay: true })).toEqual(["2027-01-02", "2027-01-05", "2027-01-05", "2027-01-05", "2027-01-05"]);
  }, 90_000);

  it("사이트 검색에서 계급 이름과 '월급'으로 찾으면 그 쪽이 맨 앞이다", async () => {
    vi.resetModules();
    const { searchEntries } = await import("@/lib/searchIndex");
    for (const [query, path] of [
      ["대위 월급", "/military-pay/daewi"], ["병장 월급", "/military-pay/enlisted"], ["순경 실수령액", "/police-pay/sungyeong"], ["소방위 월급", "/firefighter-pay/sobangwi"],
      ["8급 공무원 월급", "/civil-servant-pay/grade-8"], ["6급 월급", "/civil-servant-pay/grade-6"], ["교장 월급", "/teacher-pay/principal"], ["소장 월급", "/military-pay/general"],
    ]) expect(searchEntries(query)[0]?.href, query).toBe(path);
  }, 60_000);
});

describe.each(NAMES)("%s", (name) => {
  it("쪽마다 h1 하나, 광고 다섯, 빈 값 없음", () => {
    for (const shot of shots[name]) {
      expect(shot.body.match(/<h1/g), shot.path).toHaveLength(1);
      // 기관별 연봉 쪽과 같은 차례. 둘이 맞닿지 않게 사이마다 글이 있다
      expect(shot.ads, shot.path).toEqual(["calc-result", "guide-mid", "home-top", "in-article", "coupang"]);
      const all = `${shot.text}\n${shot.title}\n${shot.description}\n${JSON.stringify(shot.content)}`;
      expect(all, shot.path).not.toMatch(/⟦|⟧|NaN|undefined|Infinity|\[object|null/);
      // 오르지 않은 금액을 '0원 많습니다'로 적지 않는다
      expect(shot.text, shot.path).not.toMatch(/(?<![\d,])0원/);
    }
  });

  it("다른 계급으로 가는 표는 마지막 광고 아래에 있고, 형제 쪽을 빠짐없이 잇되 자기 자신은 잇지 않는다", () => {
    for (const shot of shots[name]) {
      const at = shot.body.indexOf('data-msy-module="rank-pay-links"');
      expect(at, shot.path).toBeGreaterThan(shot.body.lastIndexOf("data-test-ad="));
      const links = [...shot.body.slice(at).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      for (const sibling of ranksOf(shot.family)) expect(links.includes(rankPath(sibling)), `${shot.path} → ${rankPath(sibling)}`).toBe(rankPath(sibling) !== shot.path);
      expect(links).toContain(RANK_FAMILIES[shot.family].hub.path);
      if (shot.family === "general") for (const job of [9, 7, 5]) expect(links).toContain(`/job/civil-servant-${job}`);
    }
  });

  it("제목은 찾는 말로 시작하고 겹치지 않으며, 제목·설명에는 2027년이, 첫 문단에는 그 금액의 해가 있다", () => {
    expect(new Set(shots[name].map((shot) => shot.title)).size).toBe(29);
    expect(new Set(shots[name].map((shot) => shot.description)).size).toBe(29);
    for (const shot of shots[name]) {
      // 사이트 이름은 buildPageMetadata 가 뒤에 붙인다
      const { title } = shot.content;
      expect(shot.title.startsWith(title), shot.title).toBe(true);
      expect(title.startsWith(`${shot.name.split("·")[0]} 월급`), title).toBe(true);
      expect(title.length, title).toBeLessThanOrEqual(37);
      // 공포 전의 설명은 2027년 예상 한 문장을 앞에 붙인다
      expect(shot.content.description.length, shot.content.description).toBeLessThanOrEqual(126);
      expect(shot.description.length, shot.description).toBeLessThanOrEqual(shot.year === 2027 ? 126 : 160);
      for (const text of [shot.title, shot.description]) expect(text, shot.path).toContain("2027");
      expect(shot.content.lead.join(" "), shot.path).toContain(String(shot.year));
      expect(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(shot.body)![1], shot.path).toContain("2027년");
      // 처음 두 문장이 '얼마를 받나'에 답한다
      expect(shot.content.lead.slice(0, 2).join(" "), shot.path).toMatch(/\d[\d,]*(만)?원/);
      expect(shot.text, shot.path).toContain(shot.content.lead[0]);
    }
  });

  it("호봉표의 모든 줄이 계산과 같고, 열다섯 줄 뒤는 닫힌 상자 안에 있다", () => {
    let rows = 0;
    for (const shot of shots[name]) {
      const parts = [...shot.body.matchAll(/data-rank-steps="([^"]+)"([\s\S]*?)(?=data-rank-steps=|<\/section>)/g)];
      expect(parts.length, shot.path).toBe(shot.path.endsWith("/enlisted") ? 0 : shot.path.endsWith("/general") ? 2 : 1);
      for (const [, rank, html] of parts) {
        const school = rank === "교장";
        const want = tables[name].get(rank)!.filter((row) => !school || row.step >= 9);
        const [open, closed = ""] = html.split("<details");
        const read = (part: string) =>
          [...part.matchAll(/<tr><th scope="row">(\d+)<\/th>([\s\S]*?)<\/tr>/g)].map(([, step, cells]) => ({ step: Number(step), cells: [...cells.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((m) => m[1]) }));
        const [first, rest] = [read(open), read(closed)];
        expect(first.length, rank).toBe(Math.min(15, want.length));
        expect(first.length + rest.length, rank).toBe(want.length);
        expect(html).not.toMatch(/<details[^>]*\sopen/);
        for (const { step, cells } of [...first, ...rest]) {
          const row = want.find((item) => item.step === step)!;
          expect(cells, `${rank} ${step}호봉`).toContain(row.pay.toLocaleString("ko-KR"));
          expect(cells, `${rank} ${step}호봉`).toContain((row.net / 10_000).toFixed(1));
          rows += 1;
        }
      }
    }
    expect(rows).toBeGreaterThan(550);
  });

  it("표 아래의 셈을 그대로 빼 보면 세후가 나온다", () => {
    let examples = 0;
    for (const shot of shots[name]) {
      const line = /data-pay-example=""[^>]*>([\s\S]*?)<\/p>/.exec(shot.body)?.[1];
      // 병은 호봉이 없고, 연봉제 세 쪽은 연봉에서 셈하는 법을 글로 적는다
      if (!line) { expect(shot.path).toMatch(/enlisted|gyeongjeong|chonggyeong|grade-4/); continue; }
      const [, gross, pension, health, tax, net] = plain(line).replace(/,/g, "").match(/세전 (\d+)원 − 기여금 (\d+)원 − 건강·장기요양 (\d+)원 − 세금 (\d+)원 = 세후 (\d+)원/)!.map(Number);
      expect(gross - pension - health - tax, shot.path).toBe(net);
      // 셈에 쓴 호봉은 접히지 않은 줄에 있다
      expect(Number(/(\d+)호봉의 셈/.exec(plain(line))![1]), shot.path).toBeLessThanOrEqual(shot.family === "teacher" ? 40 : 15);
      examples += 1;
    }
    expect(examples).toBe(25);
  });

  it("병 쪽에는 정년 이야기가 없고, 함정·항공·위험근무수당을 싣는 군인 쪽에는 함께 받지 못한다고 적는다", () => {
    for (const shot of shots[name].filter((item) => item.family === "military")) {
      if (shot.path.endsWith("/enlisted")) expect(shot.text).not.toContain("정년");
      const special = shot.content.extras.rows.some((row) => /특수지|위험근무|함정|항공/.test(row.label));
      expect(shot.text.includes("둘 이상 해당해도 함께 주지 않습니다"), shot.path).toBe(special);
    }
  });

  it("질문 셋이 화면과 구조화 데이터에 똑같이 있다", () => {
    for (const shot of shots[name]) {
      expect(shot.content.faq, shot.path).toHaveLength(3);
      const data = [...shot.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => [JSON.parse(m[1])].flat() as Record<string, never>[]);
      const faq = data.find((item) => item["@type"] === "FAQPage") as unknown as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
      expect(faq.mainEntity.map((q) => ({ question: q.name, answer: q.acceptedAnswer.text })), shot.path).toEqual(shot.content.faq);
      for (const { question, answer } of shot.content.faq) { expect(shot.text, shot.path).toContain(question); expect(shot.text, shot.path).toContain(answer); }
      const crumbs = data.find((item) => item["@type"] === "BreadcrumbList") as unknown as { itemListElement: { item: string }[] };
      expect(crumbs.itemListElement.map((item) => new URL(item.item).pathname)).toEqual(["/", RANK_FAMILIES[shot.family].hub.path, shot.path]);
    }
  });
});

describe("2027년 봉급표의 상태", () => {
  const of = (name: StateName) => shots[name];

  it("공포 전에는 첫 화면이 2027년 예상이고, 호봉표와 글은 공포된 2026년 금액이다 — 무엇을 넣어 셈했는지 적는다", () => {
    for (const shot of of("예상")) {
      expect(shot.year, shot.path).toBe(2026);
      const step = shot.body.slice(shot.body.indexOf('id="step-heading"'));
      expect(shot.text, shot.path).toContain("2026년 12월 29일 국무회의에서 의결된 개정안(공포되어야 확정)");
      if (shot.path.endsWith("/enlisted")) {
        // 병 봉급은 공고에 금액이 없고 2026년에 동결이라 예상을 적지 않는다
        expect(shot.text).not.toContain("2027년 예상 세후");
        expect(shot.text).toContain("2027년 병 봉급은 새 봉급표가 공포되어야 확정됩니다.");
        continue;
      }
      expect(shot.title, shot.path).toMatch(/예상|^교장 월급 2027/);
      expect(shot.text, shot.path).toMatch(/2027년 [^.]*세후 월급 예상/);
      expect(shot.text, shot.path).toMatch(/2026년 봉급에 [35]\.9% 인상을 넣고 2027년 보험료율로 셈했습니다|새 봉급표가 공포되면 달라질 수 있습니다/);
      expect(plain(step), shot.path).toContain("공포된 2026년 봉급표 2027년 봉급표는 2026년 12월 29일 국무회의에서 의결됐고 아직 공포되지 않았습니다.");
      expect(`${shot.content.next.intro}`, shot.path).toMatch(/3\.9%/);
    }
  });

  it("호봉을 미는 막대: 첫 호봉부터 끝 호봉까지 있고, 처음 자리의 금액이 첫 화면과 같고, 공포 전에는 2026년 금액을 함께 보인다", () => {
    let slides = 0;
    for (const name of ["예상", "모두 공포"] as const) {
      for (const shot of of(name)) {
        const at = shot.body.indexOf('aria-labelledby="rank-slide"');
        if (shot.path.endsWith("/enlisted")) { expect(at).toBe(-1); continue; }
        const box = shot.body.slice(at, shot.body.indexOf("</section>", at));
        expect(box, shot.path).toContain('type="range"');
        // 첫 화면(큰 금액) 아래, 호봉표와 첫 광고 위
        expect(at, shot.path).toBeGreaterThan(shot.body.indexOf("</h1>"));
        expect(at, shot.path).toBeLessThan(shot.body.indexOf('id="step-heading"'));
        const last = Number(/max="(\d+)"/.exec(box)![1]);
        const rank = shot.path.endsWith("/principal") ? "교장" : shot.path.endsWith("/general") ? "준장" : [...tables[name].keys()].find((key) => key === shot.name || `${key} 공무원` === shot.name)!;
        const rows = tables[name].get(rank)!;
        expect(last + 1, shot.path).toBe(rank === "교장" ? 21 : rows.length);
        const text = plain(box);
        expect(text, shot.path).toMatch(/\d+호봉/);
        expect(text.includes("예상"), shot.path).toBe(name === "예상");
        expect(text, shot.path).toMatch(/2026년 (?:봉급|연봉) [\d,]+원 2026년 세후 [\d,]+만원/);
        expect(box, shot.path).not.toMatch(/<a |<button/);
        slides += 1;
      }
    }
    expect(slides).toBe(28 * 2);
  });

  it("첫 화면의 줄: 사람이 선 자리가 큰 금액과 같고, 같은 계급은 어느 쪽의 줄에서도 같은 값이다", async () => {
    for (const state of ["예상", "모두 공포"] as const) {
      mockPayState(STATES[state]);
      const { rankEntry } = await import("@/data/rankPay");
      const { rankPicture } = await import("@/lib/rankPicture");
      let lines = 0;
      for (const family of Object.keys(ROUTES) as RankFamily[]) {
        const seen = new Map<string, number>();
        const pictures = ranksOf(family).map(({ slug }) => rankPicture(family, slug, rankEntry(family, slug)!.content())).filter((picture) => picture.ladder);
        // 쪽마다의 큰 금액 — 계급의 값은 이것 하나다
        for (const { ladder, lead } of pictures) {
          // 큰 금액은 소수 첫째 자리까지, 줄은 만원까지 적는다
          expect(Math.abs(ladder!.value - parseFloat(lead[1])), `${state} ${ladder!.name} ${ladder!.value} ${lead[1]}`).toBeLessThanOrEqual(0.56);
          seen.set(ladder!.name, ladder!.value);
        }
        for (const { ladder } of pictures) {
          for (const [rank, value] of ladder!.others) if (seen.has(rank)) expect(value, `${state} ${ladder!.name} 쪽의 ${rank}`).toBe(seen.get(rank));
          const values = ladder!.others.map(([, value]) => value);
          expect(values, ladder!.name).toEqual([...values].sort((a, b) => a - b));
          expect(ladder!.ends.map(([rank]) => rank), ladder!.name).toEqual([ladder!.others[0][0], ladder!.others.at(-1)![0]]);
          lines += 1;
        }
      }
      // 교장·교감과 병에는 줄이 없다
      expect(lines, state).toBe(27);
    }
    const general = of("예상").find((shot) => shot.path === "/military-pay/general")!;
    expect(general.text).toContain("줄에는 군인 계급 13개를 한 호봉씩 놓았습니다(2027년 세후, 만원).");
    expect(general.text).toContain("소장은 9호봉입니다.");
  }, 60_000);

  it("더 오른다고 발표된 칸만 5.9%로 셈하고, 그 위의 호봉이 1호봉보다 적게 나오지 않는다", async () => {
    vi.doUnmock("@/lib/payTablesFull2027"); vi.doUnmock("@/lib/militaryPayFull"); vi.doUnmock("@/lib/civilServantAllowances2027");
    vi.resetModules();
    const { PAY_FULL_2027 } = await import("@/lib/payTablesFull2027");
    const { MILITARY_PAY_FULL } = await import("@/lib/militaryPayFull");
    const { draftFloor, draftRaise, lastStep, tablePay } = await import("@/lib/rankPay");
    const pay = (rank: string, step: number) => tablePay(rank as SteppedRank, step, 2027);
    if (!PAY_FULL_2027) {
      // 2026년 봉급 × 1.059 를 백원에서 반올림 — 인사혁신처 2026-12-29 발표(7~9급 상당 1호봉). 9급과 8급, 7급의 값은 발표 뒤의 보도와도 같다
      for (const [rank, want] of [["9급", 2_258_800], ["8급", 2_289_700], ["7급", 2_453_800], ["순경", 2_258_800], ["경장", 2_346_000], ["경사", 2_618_000], ["경위", 2_655_700], ["소방사", 2_258_800], ["소방위", 2_655_700]] as const) {
        expect(pay(rank, 1), rank).toBe(want);
        expect(draftRaise(rank, 1), rank).toBe("5.9");
        expect(draftRaise(rank, 2), rank).toBe("3.9");
        for (let step = 2; step <= lastStep(rank); step += 1) expect(pay(rank, step), `${rank} ${step}호봉`).toBeGreaterThanOrEqual(pay(rank, step - 1));
      }
      // 공통 인상률로 셈한 2호봉(224만원)이 1호봉보다 적은 칸은 1호봉 금액에서 멈추고 '이상'이라고 적는다
      expect([pay("순경", 2), draftFloor("순경", 2), draftFloor("순경", 3)]).toEqual([2_258_800, true, false]);
      for (const [rank, step, want] of [["6급", 1, 2_483_000], ["경감", 1, 2_804_000], ["순경", 5, 2_370_000], ["교장", 40, 6_448_000]] as const) expect(pay(rank, step), `${rank} ${step}`).toBe(want);
    }
    if (!MILITARY_PAY_FULL[2027]) {
      // 국방부 2026-12-31 발표(하사·중사, 소위·중위 기본급 5.9%)
      for (const [rank, step, want] of [["하사", 1, 2_258_800], ["하사", 10, 2_512_700], ["소위", 1, 2_277_300], ["소위", 3, 2_467_900], ["중사", 1, 2_310_200], ["중사", 2, 2_340_000], ["중위", 1, 2_442_800], ["중위", 7, 2_974_000], ["대위", 1, 2_914_000], ["상사", 3, 2_792_000]] as const)
        expect(pay(rank, step), `${rank} ${step}`).toBe(want);
    }
  });

  it("봉급표가 공포되면 2027년 쪽이 되고 예상이 남지 않는다. 수당규정이 아직이면 그 부분만 개정안이다", () => {
    for (const name of ["봉급표만 공포", "모두 공포", "모두 공포, 병 봉급도 인상"] as const) {
      for (const shot of of(name)) {
        expect(shot.year, shot.path).toBe(2027);
        // '예상 결원'은 총경 승진 인원 규정의 말이다
        const text = shot.text.replaceAll("예상 결원", "");
        expect(text, `${name} ${shot.path}`).not.toMatch(/예상|3\.9%(?:를|만|가|로)? ?(?:넣|인상|오른다)/);
        if (name !== "봉급표만 공포") expect(text, `${name} ${shot.path}`).not.toMatch(/개정안|공포되면|공포되어야|공포 전/);
      }
    }
    const drafts = of("봉급표만 공포").filter((shot) => shot.text.includes("개정안"));
    expect(drafts.length).toBeGreaterThan(15);
    for (const shot of drafts) expect(shot.text, shot.path).toContain("봉급표는 공포된 규정, 수당은 2026년 12월 29일 의결된 개정안");
  });

  it("추가 인상과 예산 통과를 말하는 글에는 발표나 보도를 달고, 공포된 뒤에는 그 줄이 사라진다", () => {
    const label = "인상률을 알린 발표와 보도:";
    let cited = 0;
    for (const shot of of("예상")) {
      const { intro, sources = [] } = shot.content.next;
      if (/5\.9%|추가 인상|국회를 통과/.test(intro)) expect(sources.length, `${shot.path} ${intro}`).toBeGreaterThan(0);
      expect(shot.text.includes(label), shot.path).toBe(sources.length > 0);
      for (const { href } of sources) expect(shot.body.replaceAll("&amp;", "&"), shot.path).toContain(`href="${href}"`);
      cited += sources.length;
    }
    expect(cited).toBeGreaterThan(10);
    for (const shot of of("모두 공포")) expect(shot.text, shot.path).not.toContain(label);
  });

  it("아직 정해지거나 나오지 않았다는 말에는 확인한 날이 있다 — 국무회의에서 의결되어도 틀린 문장이 되지 않는다", () => {
    for (const { path, content } of of("예상"))
      for (const sentence of content.next.intro.split(/(?<=\.)\s+/))
        if (/나오지 않|정해지지 않|발표가 없|찾지 못/.test(sentence)) expect(sentence, path).toMatch(/2026년 12월 2\d일/);
  });

  it("2027년 연봉 한계액을 넣기 전에도 낮은 호봉이 2026년 하한액보다 적지 않고, 그렇게 적었다고 밝힌다", () => {
    for (const [path, low] of [["/police-pay/chonggyeong", 63_274_000], ["/civil-servant-pay/grade-4", 60_991_000]] as const) {
      const shot = of("모두 공포").find((item) => item.path === path)!;
      expect(shot.text, path).toContain(`2026년 하한액 ${low.toLocaleString("ko-KR")}원`);
      const first = /data-rank-steps="[^"]+"[\s\S]*?<tr><th scope="row">1<\/th>([\s\S]*?)<\/tr>/.exec(shot.body)![1];
      expect(first, path).toContain(`>${Math.round(low / 10_000).toLocaleString("ko-KR")}</td>`);
    }
  });

  it("군인 봉급표가 늦으면 군인 쪽만 2026년에 남는다", () => {
    for (const shot of of("봉급표 공포, 별표 13 은 아직")) expect(shot.year, shot.path).toBe(shot.family === "military" ? 2026 : 2027);
  });

  it("병 봉급이 오르면 병 쪽의 제목과 표가 새 금액이다", () => {
    const raised = of("모두 공포, 병 봉급도 인상").find((shot) => shot.path.endsWith("/enlisted"))!;
    expect(raised.text).toContain("1,558,500");
    expect(raised.text).toContain("2027년 병장 월급은 1,558,500원입니다");
  });

  it("시간외 단가는 수당규정이 공포된 뒤에만 60%로 오른다", () => {
    const hour = (name: StateName, path: string) => of(name).find((shot) => shot.path === path)!.content.extras.rows.find((row) => row.label === "시간외근무 1시간")!.value;
    expect(hour("예상", "/police-pay/gyeongsa")).toContain("12,934원 (10호봉 봉급의 55%로 계산)");
    expect(hour("봉급표만 공포", "/police-pay/gyeongsa")).toContain("55%");
    expect(hour("모두 공포", "/police-pay/gyeongsa")).toContain("60%");
    expect(hour("모두 공포", "/military-pay/daewi")).toContain("60%");
  });
});

describe("글", () => {
  it("사실마다 공식 출처가 있다", () => {
    const official = new Set(["www.law.go.kr", "www.korea.kr", "www.mpm.go.kr", "www.mma.go.kr", "www.mnd.go.kr"]);
    let facts = 0;
    for (const { path, content } of shots.예상) {
      for (const fact of factsOf(content)) {
        const sources = [fact.source].flat() as Source[];
        expect(sources.length, path).toBeGreaterThan(0);
        for (const source of sources) {
          expect(source.label, path).toMatch(/[가-힣]/);
          expect(official.has(new URL(source.href).hostname), `${path} ${source.href}`).toBe(true);
        }
        facts += 1;
      }
      expect(content.extras.facts.length + content.career.facts.length, path).toBeGreaterThanOrEqual(5);
    }
    expect(facts).toBeGreaterThan(450);
  });

  it("숫자나 계급 이름만 바꾼 문장이 두 쪽에 없다", () => {
    const ranks = [...new Set(RANK_NAV.flatMap(({ name, aliases = [] }) => [...name.split("·"), ...aliases]))].sort((a, b) => b.length - a.length);
    const shape = (sentence: string) => ranks.reduce((text, rank) => text.replaceAll(rank, "◇"), sentence).replace(/약 /g, "").replace(/[\d,.]+(?:만\d*)?/g, "#").replace(/\s+/g, " ").trim();
    for (const name of ["예상", "모두 공포"] as const) {
      const seen = new Map<string, string>();
      const again: string[] = [];
      for (const { path, content } of shots[name]) {
        const items = content.next.items.map((item) => (name === "예상" ? item.draft : item.done ?? ""));
        const prose = [...content.lead, ...content.tableNotes, ...content.extras.facts.map((f) => f.text), ...content.career.facts.map((f) => f.text), ...content.gap.text, content.next.intro, ...items, ...content.faq.flatMap((q) => [q.question, q.answer])];
        for (const sentence of new Set(prose.flatMap((text) => text.split(/(?<=[.?])\s+/)).filter((text) => text.length > 18).map(shape))) {
          const other = seen.get(sentence);
          if (other) again.push(`${other} = ${path}: ${sentence}`);
          else seen.set(sentence, path);
        }
      }
      expect(again, name).toEqual([]);
      expect(seen.size).toBeGreaterThan(500);
    }
  });

  it("법에 없는 '보통 몇 년'을 쓰지 않는다", () => {
    for (const { path, text } of shots.예상) expect(text, path).not.toMatch(/보통 \d+년|평균 \d+년|대개 \d+년|입법예고 중/);
  });

  it("금액이 있는 사실에는 해가 붙어 있다", () => {
    for (const { path, content } of shots.예상)
      for (const text of [content.lead.join(" "), ...content.extras.facts.map((f) => f.text), ...content.career.facts.map((f) => f.text), ...content.faq.map((q) => `${q.question} ${q.answer}`)])
        if (/\d[\d,]*(?:\.\d)?(?:원|만원)/.test(text)) expect(text, path).toMatch(/20\d\d년/);
  });
});

describe("있는 쪽에 더한 것", () => {
  const HUBS: Readonly<Record<RankFamily, () => Promise<{ default: unknown }>>> = {
    military: () => import("@/app/military-pay-2026/page"),
    police: () => import("@/app/police-pay-2027/page"),
    fire: () => import("@/app/firefighter-pay-2027/page"),
    general: () => import("@/app/civil-servant-pay-2027/page"),
    teacher: () => import("@/app/teacher-pay-2027/page"),
  };

  it("봉급표 다섯 쪽은 마지막 광고 아래에서 그 묶음의 쪽을 모두 잇는다", async () => {
    mockPayState({});
    for (const family of Object.keys(HUBS) as RankFamily[]) {
      const page = await HUBS[family]();
      const html = renderToStaticMarkup(createElement(page.default as never));
      // 군인 쪽의 옆 칼럼(aside)은 PC 에서만 나란히 놓인다
      const column = family === "military" ? html.slice(0, html.indexOf("<aside")) : html;
      const at = column.indexOf('data-msy-module="rank-pay-links"');
      expect(at, family).toBeGreaterThan(column.lastIndexOf("data-test-ad="));
      const table = column.slice(at, column.indexOf("</section>", at));
      for (const nav of ranksOf(family)) expect(table, rankPath(nav)).toContain(`href="${rankPath(nav)}"`);
      // 자기 자신으로 가는 링크는 없다
      expect(table, family).not.toContain(`href="${RANK_FAMILIES[family].hub.path}"`);
    }
  }, 60_000);

  it("9급·7급·5급 직업 쪽은 마지막 광고 아래에 호봉표가 있고, 다른 직업에는 없다", async () => {
    mockPayState({});
    const { default: JobPage } = await import("@/app/job/[slug]/page");
    const { stepPay } = await import("@/lib/rankPay");
    const render = async (slug: string) => renderToStaticMarkup((await JobPage({ params: Promise.resolve({ slug }) })) as ReactNode as never);
    for (const [slug, rank, next] of [["civil-servant-9", "9급", "grade-8"], ["civil-servant-7", "7급", "grade-6"], ["civil-servant-5", "5급", "grade-4"]] as const) {
      const html = await render(slug);
      const at = html.indexOf('data-msy-module="job-step-pay"');
      expect(at, slug).toBeGreaterThan(html.lastIndexOf("data-test-ad="));
      expect([...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]), slug).toEqual(["home-top", "calc-result", "in-article", "guide-mid", "coupang", "multiplex"]);
      const block = html.slice(at, html.indexOf("</section>", at));
      const first = stepPay(rank as SteppedRank, 1);
      expect(block, slug).toContain(first.pay.toLocaleString("ko-KR"));
      expect(block, slug).toContain((first.net / 10_000).toFixed(1));
      expect(block, slug).toContain(`href="/civil-servant-pay/${next}"`);
      expect(block, slug).not.toMatch(/NaN|undefined/);
    }
    expect(await render("nurse")).not.toContain("job-step-pay");
  }, 60_000);
});
