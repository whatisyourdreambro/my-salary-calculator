// SK하이닉스 인센티브 범위 '최대 50%' -> '최대 150%'와 비교 문단 기준 표기 '연봉' (운영자 결정 2026-11-22 '예, 허용',
// 질문 1 한 줄 규칙 — 더 짧게 쓸 수 없는 사실 정정은 광고를 한 줄(약 32px)까지 내릴 수 있고, 쪽마다 재서 docs/ad-experiments.md 에 적는다)
//
// 종전 max 50 은 PS 옛 상한(월 기본급의 1,000% = 연봉의 최대 50% 가량, 이투데이 2023-02-01)이다. 노사가 2025년 9월 상한을 폐지했고
// (파이낸셜뉴스 2025-09-01, 한국경제 2025-09-04), 2025년분 PS 는 2,964%로 연봉 1억원 직원이 1억4,820만원(연봉의 약 148%)을 받았다
// (뉴시스 2026-02-04). 회사 기록의 base(신입 5,400만)는 PS·PI 를 뺀 연 고정급(연봉)이고 incentive % 도 그 대비다 — 회사 카드도
// '연봉 대비 비율'로 적는다. 그런데 비교 문단은 숫자 앞에 '기본급의'를 하드코딩했고, 이 사이트에서 '기본급의 N%'는 월 기본급
// 기준으로 읽힌다(/calc/sk-hynix-bonus '기본급의 2,964%'). 그래서 CompanyProfile.incentiveBasis '연봉'을 SK하이닉스에만 두고,
// 비교 문단은 그 회사 숫자 앞에 '연봉'을 쓴다. 뒤 회사일 때 꼬리 '% 수준으로'는 '%로'로 줄였다(더 짧게 쓸 수 있으면 줄인다).
// SK하이닉스가 없는 쌍은 이때 글자 그대로 두었고, 바뀐 세 문장은 모두 종전보다 좁다(InArticleAd 위).
// 2026-12-25: 나머지 회사의 인센티브 값은 회사가 밝힌 것이 아니라 자체 추정이라 꼬리를 '책정되어 있습니다' → '봅니다'로 줄였다(모든 쌍에서 좁아짐).
// 이 정정 때 회사 기록 lastUpdated 는 바꾸지 않았다(제자리 사실 정정 선례 fb07ae042·companyFactFixesN2a). 지금 값 2026-12-25 는
// 뒤에 직급별 연봉표를 공시 평균과 실제 지급된 성과급에 다시 맞춘 날이다(dc834c40b).
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub,
  CalcResultAd: stub,
  GuideMidAd: stub,
  SidebarAd: stub,
  InArticleAd: stub,
  MultiplexAd: stub,
  Display2Ad: stub,
  ResultAd: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/CompareViewTracker", () => ({ default: stub }));
vi.mock("@/components/RelatedCalculators", () => ({ default: stub }));
vi.mock("@/components/ShareButtons", () => ({ default: stub }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/salary-db",
  permanentRedirect: () => {
    throw new Error("redirect");
  },
}));

import ComparePage from "@/app/salary-db/compare/[slug]/page";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { allCompanies } from "@/data/companies";
import { getPublicPay } from "@/data/publicPay";

const LEVELS = ["entry", "junior", "senior", "lead"] as const;

const hynix = () => {
  const c = companyRepository.getById("sk-hynix");
  if (!c) throw new Error("sk-hynix 없음");
  return c;
};

/** 운영 cde042e64 화면 문장(종전)과 이번 문장 — 비교 3쪽 '인센티브 구조' 문단의 회사별 절 */
const SENTENCES = {
  "sk-hynix-vs-semes": {
    before: "SK하이닉스의 인센티브 타깃은 기본급의 50%·최대 50%이며, 세메스는 타깃 20%·최대 50% 수준으로 책정되어 있습니다.",
    after: "SK하이닉스의 인센티브 타깃은 연봉 50%·상한 없음이며, 세메스는 타깃 20%·최대 50% 수준으로 봅니다.",
  },
  "nvidia-vs-sk-hynix": {
    before: "엔비디아 (NVIDIA)의 인센티브 타깃은 기본급의 10%·최대 20%이며, SK하이닉스는 타깃 50%·최대 50% 수준으로 책정되어 있습니다.",
    after: "엔비디아 (NVIDIA)의 인센티브 타깃은 기본급의 10%·최대 20%이며, SK하이닉스는 연봉 50%·상한 없음으로 봅니다.",
  },
  "samsung-display-vs-sk-hynix": {
    before: "삼성디스플레이의 인센티브 타깃은 기본급의 50%·최대 50%이며, SK하이닉스는 타깃 50%·최대 50% 수준으로 책정되어 있습니다.",
    after: "삼성디스플레이의 인센티브 타깃은 기본급의 50%·최대 50%이며, SK하이닉스는 연봉 50%·상한 없음으로 봅니다.",
  },
} as const;
const HYNIX_SLUGS = Object.keys(SENTENCES).sort();

/** 템플릿 문장 — SK하이닉스가 없는 쌍은 모두 이 꼴이어야 한다(추정치라 '봅니다'로 끝낸다) */
const COMMON_SHAPE = /의 인센티브 타깃은 기본급의 \d+%·최대 \d+%이며, .+ 타깃 \d+%·최대 \d+% 수준으로 봅니다\.$/;

function decode(html: string): string {
  return html
    .replace(/&apos;|&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/** '인센티브 구조' 문단 본문(태그 제거) */
function incentiveParagraph(html: string, slug: string): string {
  const m = html.match(/<p><strong>인센티브 구조<\/strong>([\s\S]*?)<\/p>/);
  if (!m) throw new Error(`${slug}: 인센티브 구조 문단 없음`);
  return decode(m[1].replace(/<[^>]+>/g, ""));
}

/** '인센티브 타깃·최대' 표 행의 두 회사 칸 */
function incentiveCells(html: string, slug: string): [string, string] {
  const m = html.match(/인센티브 타깃·최대\s*<\/div><div[^>]*>([^<]*)<\/div><div[^>]*>([^<]*)<\/div>/);
  if (!m) throw new Error(`${slug}: 인센티브 타깃·최대 행 없음`);
  return [m[1].trim(), m[2].trim()];
}

/** MoneySalaryText 기본 인스턴스 advance (unitsPerEm 2048, companyFactFixesN2a.test.ts 와 같은 표) */
const ADVANCE: Record<string, number> = {
  "0": 1220, "1": 898, "2": 1202, "3": 1264, "4": 1278, "5": 1222, "6": 1256, "7": 1130, "8": 1242, "9": 1256,
  " ": 514, "·": 520, ",": 528, ".": 520, "(": 698, ")": 698,
};
const HANGUL = 1770;

/** 사이트 글꼴 서브셋 unicode-range 합집합(companyFactFixesN2a.test.ts 와 같은 방법) — 새 문장에 서브셋 밖 글자가 없어야 한다 */
const FONT = (() => {
  const source = readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8");
  const set = new Set<number>();
  for (const range of source.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)) {
    for (const part of range[1].split(",")) {
      const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
      for (let code = first; code <= last; code++) set.add(code);
    }
  }
  return set;
})();

/**
 * after 와 before 의 글꼴 단위 차(after - before). 두 문장에 같은 수만큼 있는 글자는 상쇄된다.
 * after 에 더 많은 글자는 잰 값이 있어야 하고(없으면 실패), before 에 더 많은 글자는 표에 없으면 0 으로 친다(차가 커질 뿐 — 엄격).
 */
function widthDelta(after: string, before: string): number {
  const count = new Map<string, number>();
  for (const ch of after) count.set(ch, (count.get(ch) ?? 0) + 1);
  for (const ch of before) count.set(ch, (count.get(ch) ?? 0) - 1);
  let delta = 0;
  for (const [ch, n] of count) {
    if (n === 0) continue;
    const known = /[가-힣]/.test(ch) ? HANGUL : ADVANCE[ch];
    if (known === undefined) {
      if (n > 0) throw new Error(`advance 표에 없는 새 글자: ${JSON.stringify(ch)}`);
      continue;
    }
    delta += n * known;
  }
  return delta;
}

describe("SK하이닉스 incentive — 최대 150 (연봉 대비), 운영자 2026-11-22", () => {
  it("신입·주니어·시니어·리드 max 150, target 50 그대로, 임원 행은 종전 50/50 그대로", () => {
    const s = hynix().salary;
    for (const lv of LEVELS) {
      expect(s[lv].incentive.max, lv).toBe(150);
      expect(s[lv].incentive.target, lv).toBe(50);
    }
    expect(s.executive.incentive.target).toBe(50);
    expect(s.executive.incentive.max).toBe(50);
  });

  it("평균 성과급 비율(avgAmount/base)은 50 과 새 max 150 사이 — 종전 max 50 은 이 비율보다 작았다", () => {
    const s = hynix().salary;
    for (const lv of LEVELS) {
      const ratio = ((s[lv].incentive.avgAmount ?? 0) / s[lv].base) * 100;
      expect(ratio, lv).toBeGreaterThan(50);
      expect(ratio, lv).toBeLessThan(150);
    }
  });

  it("incentiveBasis '연봉'은 SK하이닉스 한 곳에만 있다(원본 기록과 파생 목록 모두)", () => {
    expect(hynix().incentiveBasis).toBe("연봉");
    const derived = companyRepository.getAll().filter((c) => c.incentiveBasis !== undefined).map((c) => c.id);
    expect(derived).toEqual(["sk-hynix"]);
    const raw = allCompanies.filter((c) => c.incentiveBasis !== undefined).map((c) => c.id);
    expect(raw).toEqual(["sk-hynix"]);
  });

  it("데이터 옆 주석에 보도 출처 네 곳과 2,964%가 있고, lastUpdated 는 연봉표를 다시 맞춘 2026-12-25", () => {
    const src = readFileSync("src/data/seedCompanies.ts", "utf8");
    const at = src.indexOf('id: "sk-hynix"');
    const block = src.slice(at, src.indexOf("careerLevels:", at));
    for (const url of [
      "https://www.etoday.co.kr/news/view/2217429",
      "https://www.fnnews.com/news/202509011824310367",
      "https://www.hankyung.com/article/202509041955g",
      "https://www.newsis.com/view/NISX20260204_0003502924",
    ]) {
      expect(block).toContain(url);
    }
    expect(block).toContain("2,964%");
    expect(block.match(/max: 150,/g)).toHaveLength(4);
    const raw = allCompanies.filter((c) => c.id === "sk-hynix");
    expect(raw).toHaveLength(1);
    expect(raw[0].lastUpdated).toBe("2026-12-25");
  });

  it("회사 카드의 기본 글은 '최대 {max}%'·'연봉 대비 비율' — SK하이닉스는 PS 상한이 없어 '상한 없음'으로 적는다(2026-12-25)", () => {
    const client = readFileSync("src/app/salary-db/[id]/CompanyDetailClient.tsx", "utf8");
    expect(client).toContain("`최대 ${company.salary.entry.incentive.max}%`");
    expect(client).toContain('"연봉 대비 비율"');
    // 상한은 2025년 9월에 없어졌고 2025년분 PS 는 연봉의 148%(연봉 1억원에 1억4,820만원)였다. 비교 3쪽도 같은 말을 쓴다
    expect(hynix().incentiveCard).toEqual({ value: "상한 없음", sub: "2025년분 연봉의 148%" });
  });
});

describe("비교 페이지 '인센티브 구조' 문단 — SK하이닉스 3쪽만 바뀐다", () => {
  const pairs = getComparePairs();
  const rendered = new Map<string, string>();

  beforeAll(async () => {
    for (const p of pairs) {
      rendered.set(p.slug, renderToStaticMarkup(await ComparePage({ params: Promise.resolve({ slug: p.slug }) })));
    }
  }, 180_000);

  it("SK하이닉스가 들어간 쌍은 정확히 3개", () => {
    const withHynix = pairs.filter((p) => p.aId === "sk-hynix" || p.bId === "sk-hynix").map((p) => p.slug).sort();
    expect(withHynix).toEqual(HYNIX_SLUGS);
  });

  it("3쪽 문단은 새 문장으로 끝나고, 표 칸은 '상한 없음'", () => {
    for (const [slug, s] of Object.entries(SENTENCES)) {
      const html = rendered.get(slug);
      if (!html) throw new Error(`${slug} 렌더 없음`);
      const para = incentiveParagraph(html, slug);
      expect(para.endsWith(` ${s.after}`), `${slug}: ${para}`).toBe(true);
      expect(para).not.toContain("최대 150%");
      const [aCell, bCell] = incentiveCells(html, slug);
      expect(slug.startsWith("sk-hynix-") ? aCell : bCell, slug).toBe("상한 없음");
    }
  });

  it("SK하이닉스가 없는 쌍은 모두 같은 문장 꼴('기본급의'·' 타깃 '·'% 수준으로 봅니다')", () => {
    const off: string[] = [];
    let checked = 0;
    let publicPairs = 0;
    for (const p of pairs) {
      if (HYNIX_SLUGS.includes(p.slug)) continue;
      // 급여 공시를 옮긴 공공기관이 낀 쌍은 목표·상한 % 대신 공시된 1인 평균 성과상여금을 적는다(2026-12-25, y27Top5PublicFacts.test.ts)
      if (getPublicPay(p.aId) || getPublicPay(p.bId)) {
        publicPairs++;
        continue;
      }
      const para = incentiveParagraph(rendered.get(p.slug) ?? "", p.slug);
      if (!COMMON_SHAPE.test(para)) off.push(`${p.slug}: ${para.slice(-90)}`);
      checked++;
    }
    expect(checked).toBe(pairs.length - 3 - publicPairs);
    expect(publicPairs).toBeLessThan(pairs.length / 5);
    expect(off.slice(0, 10)).toEqual([]);
  });

  it("바뀐 세 문장은 모두 종전보다 좁다(글꼴 단위) — 새 글자는 사이트 글꼴 표 안", () => {
    const deltas = Object.fromEntries(
      Object.entries(SENTENCES).map(([slug, s]) => [slug, widthDelta(s.after, s.before)]),
    );
    // '최대 50%' -> '상한 없음' = 2*1770 - (1222 + 1220) = 1098, 꼬리 '책정되어 있습니다' -> '봅니다' = -5*1770 - 514 = -9364
    // 앞 회사 절: '기본급의'(4자) -> '연봉'(2자) = -3540 → -3540 + 1098 - 9364
    expect(deltas["sk-hynix-vs-semes"]).toBe(-11806);
    // 뒤 회사 절: '타깃' -> '연봉'(같은 폭), ' 수준으로' -> '으로' = -514 - 2*1770 → 1098 - 4054 - 9364
    expect(deltas["nvidia-vs-sk-hynix"]).toBe(-12320);
    expect(deltas["samsung-display-vs-sk-hynix"]).toBe(-12320);
    const outside = Object.values(SENTENCES).flatMap((s) =>
      [...s.after].filter((ch) => ch.codePointAt(0)! > 127 && !FONT.has(ch.codePointAt(0)!)),
    );
    expect(outside).toEqual([]);
  });
});
