// 근로장려금 계산기(/earned-income-credit) — 2026-12-27 소득 연도(2026·2027)를 고르게 하고, 금액을 국세청 산정표로 낸다.
//
// 지키는 것
//  1) 2026년 소득의 금액은 산정표(조세특례제한법 시행령 별표 11) 447줄과 한 줄도 다르지 않고, 국세청이 든 보기와 같다.
//  2) 2027년 소득의 기준은 공포된 법(제22152호 제100조의3·제100조의5)의 세 구간과 같다. 재산 절반·상한, 최소 지급액, 95%, 12월 35%.
//  3) 화면: 연도 단추, 처음 값(2026년), 표와 문장의 금액이 셈과 같다. 긴 글은 마지막 광고 아래에만 있다.
//  4) 제목·설명, 출처, 가이드와 나눠 맡은 물음.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: () => createElement("i", { "data-ad": "home-top" }),
  InArticleAd: () => createElement("i", { "data-ad": "in-article" }),
  CalcResultAd: () => createElement("i", { "data-ad": "result" }),
  GuideMidAd: () => createElement("i", { "data-ad": "guide-mid" }),
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("i", { "data-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import EarnedIncomeCreditPage, { metadata } from "@/app/earned-income-credit/page";
import { EITC_DEFAULT_YEAR, EITC_HOUSEHOLDS, EITC_RULES, eitcDecide, eitcResult, eitcTableAmount, type EitcHousehold, type EitcYear } from "@/lib/eitc";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import urlLedger from "../../../scripts/url-ledger.snapshot.json";
import table11 from "./fixtures/eitcTable11-2025.json";

const decode = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const html = decode(renderToStaticMarkup(createElement(EarnedIncomeCreditPage)).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ""));
const plain = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([,.)]|에 있습니다|입니다)/g, "$1").trim();
const text = plain(html);
const above = html.slice(0, html.indexOf('data-ad="guide-mid"'));
const below = html.slice(html.indexOf('data-ad="guide-mid"'));
/** 재산이 적을 때 한 해 금액 */
const amount = (household: EitcHousehold, income: number, year: EitcYear, property = 0) => eitcResult({ income, property, household, year }).amount;

describe("1) 2026년 소득 — 국세청 산정표와 같다", () => {
  it("별표 11 의 447줄: 줄의 처음과 끝, 가운데 소득에서 세 가구의 금액이 모두 같다", () => {
    const rows = table11.rows as [number, number, number, number, number][];
    expect(rows).toHaveLength(447);
    const wrong: string[] = [];
    for (const [from, to, ...thousands] of rows) {
      EITC_HOUSEHOLDS.forEach((household, i) => {
        for (const won of [from, Math.floor((from + to) / 2), to - 1]) {
          const got = eitcTableAmount(won / 10_000, household, 2026);
          if (got !== thousands[i] * 1_000) wrong.push(`${household} ${won}: 표 ${thousands[i]}천, 셈 ${got}`);
        }
      });
    }
    expect(wrong).toEqual([]);
  });

  it("국세청이 든 보기", () => {
    expect(amount("one-earner", 2000, 2026)).toBe(1_900_000); // 2026-04-30 문구점 사례: 총급여액 등 2천만원 홑벌이 190만원
    expect(amount("single", 900, 2026) * 2).toBe(3_300_000); // 2026-12-17 혼인 사례: 따로 330만원
    expect(Math.round(amount("dual-earner", 1800, 2026) / 10_000)).toBe(318); // 혼인 뒤 318만원
    // 상반기분 최대 금액(국세상담센터 2026년 9월 문답): 577,500원, 997,500원, 1,155,000원
    expect([["single", 500], ["one-earner", 1000], ["dual-earner", 1000]].map(([h, income]) => eitcResult({ income: income as number, property: 0, household: h as EitcHousehold, year: 2026 }).december)).toEqual([577_500, 997_500, 1_155_000]);
  });
});

describe("2) 두 해의 법", () => {
  it("2027년 소득은 공포된 법의 세 구간이다 — 손으로 셈한 값을 1천원에서 올림", () => {
    const up = (won: number) => Math.ceil(won / 1_000 - 1e-9) * 1_000;
    expect(EITC_RULES[2027]).toEqual({
      single: { maxIncome: 2600, peakStart: 400, peakEnd: 900, maxBenefit: 180 },
      "one-earner": { maxIncome: 3700, peakStart: 700, peakEnd: 1400, maxBenefit: 310 },
      "dual-earner": { maxIncome: 5200, peakStart: 800, peakEnd: 1800, maxBenefit: 360 },
    });
    // 늘어나는 구간(줄의 끝 금액), 최대, 줄어드는 구간(줄의 첫 금액)
    expect(eitcTableAmount(300, "single", 2027)).toBe(up((3_100_000 * 180) / 400));
    expect(eitcTableAmount(500, "one-earner", 2027)).toBe(up((5_100_000 * 310) / 700));
    expect(eitcTableAmount(700, "dual-earner", 2027)).toBe(up((7_100_000 * 360) / 800));
    expect([eitcTableAmount(900, "single", 2027), eitcTableAmount(1400, "one-earner", 2027), eitcTableAmount(1800, "dual-earner", 2027)]).toEqual([1_800_000, 3_100_000, 3_600_000]);
    expect(eitcTableAmount(1400, "single", 2027)).toBe(up(1_800_000 - (5_000_000 * 180) / 1700));
    expect(eitcTableAmount(2400, "one-earner", 2027)).toBe(up(3_100_000 - (10_000_000 * 310) / 2300));
    expect(eitcTableAmount(3900, "dual-earner", 2027)).toBe(up(3_600_000 - (21_000_000 * 360) / 3400));
  });

  it("어느 소득에서도 2027년이 2026년보다 적지 않고, 줄어드는 구간에서는 늘지 않는다", () => {
    for (const household of EITC_HOUSEHOLDS) {
      let before = Infinity;
      for (let income = 1; income <= 5300; income++) {
        expect(amount(household, income, 2027), `${household} ${income}`).toBeGreaterThanOrEqual(amount(household, income, 2026));
        if (income <= EITC_RULES[2027][household].peakEnd) continue;
        expect(amount(household, income, 2027)).toBeLessThanOrEqual(before);
        before = amount(household, income, 2027);
      }
    }
  });

  it("소득 상한, 맞벌이의 최소 합계, 재산 1억 7천만원과 2억 4천만원", () => {
    for (const year of [2026, 2027] as const) {
      for (const household of EITC_HOUSEHOLDS) expect(eitcResult({ income: EITC_RULES[year][household].maxIncome, property: 0, household, year }).status).toBe("over-income");
      expect(eitcResult({ income: 599, property: 0, household: "dual-earner", year }).status).toBe("not-dual");
    }
    const at = (property: number) => eitcResult({ income: 1400, property, household: "single", year: 2026 });
    expect([at(16_999).amount, at(17_000).amount, at(23_999).amount, at(24_000).amount]).toEqual([1_016_000, 508_000, 508_000, 0]);
    expect(at(24_000).status).toBe("over-property");
    expect(eitcResult({ income: 0, property: 0, household: "single", year: 2026 }).status).toBe("no-income");
  });

  it("최소 지급액: 1만 5천원 미만은 없고, 늘어나는 구간 10만원, 줄어드는 구간 3만원까지 올린다(제100조의7 제3항)", () => {
    expect([14_999, 15_000, 99_999, 412_500].map((won) => eitcDecide(won, "rising"))).toEqual([0, 100_000, 100_000, 412_500]);
    expect([14_000, 20_000, 500_000].map((won) => eitcDecide(won, "falling"))).toEqual([0, 30_000, 500_000]);
    expect(amount("single", 10, 2026)).toBe(100_000);
    expect(amount("single", 2184, 2026)).toBe(30_000);
    expect(amount("single", 2189, 2026)).toBe(0);
  });

  it("늦은 신청은 95%, 12월에는 35% — 15만원이 안 되면 12월에는 없다", () => {
    const single = eitcResult({ income: 1400, property: 0, household: "single", year: 2026 });
    expect([single.late, single.december]).toEqual([965_200, 355_600]);
    expect(eitcResult({ income: 2100, property: 0, household: "single", year: 2026 }).december).toBe(0); // 12만 7천원의 35%
    expect(eitcResult({ income: 1400, property: 17_000, household: "single", year: 2027 }).december).toBe(Math.round(635_500 * 0.35));
  });
});

describe("3) 화면", () => {
  it("처음에는 2026년 소득, 단독가구 1,400만원 — 연도는 라디오 단추, 가구는 누름 단추", () => {
    expect(EITC_DEFAULT_YEAR).toBe(2026);
    expect(above).toContain('role="radiogroup" aria-label="어느 해에 번 소득인가요"');
    expect(above.match(/<input type="radio"[^>]*>/g)).toHaveLength(2);
    expect(/<input type="radio"[^>]*checked=""[^>]*>/.exec(above)?.[0]).toContain('value="2026"');
    expect(above.match(/aria-pressed="true"/g)).toHaveLength(1);
    const t = plain(above);
    for (const s of ["2026년 소득 (세전, 만원)", "1,016,000 원", "3월 신청 → 6월 지급 1,016,000원", "5월 신청 → 8~9월 지급 1,016,000원", "6~11월 신청(95%) 965,200원", "2026년 6월 1일 기준이고, 빚은 빼지 않습니다"]) expect(t, s).toContain(s);
    expect(t).toContain("3월·5월 신청은 2026년, 9월은 2027년 소득으로 계산합니다");
    // 이 안내가 334~347px 에서 세 줄이 되면 결과가 한 줄인 상태(소득 초과·빈칸)에서 그 아래 광고가 2.8px 내려간다(2026-12-27 실측)
    expect(t).toContain("2,200만원 미만이면 대상, 400~900만원이면 최대. 3.3%를 떼면 떼기 전 금액의 90%를 넣으세요");
    // 자격 요건의 예외: 부모의 부양자녀는 신청하지 못하고(제100조의3 제2항 제3호), 외국인도 배우자나 부양자녀가 한국 국적이면 된다(같은 항 제2호)
    for (const s of ["연령 요건 나이 제한 없음 (부모의 부양자녀는 제외)", "국적 요건 본인, 배우자, 부양자녀 중 한 명이 한국 국적", "2026년 소득은 2027년 11월 30일까지. 95%만 받습니다"]) expect(t, s).toContain(s);
  });

  it("2027년 소득을 고르면 원천징수 비율(2.2%), 늦은 신청의 마감, 신청하는 때가 함께 바뀐다", () => {
    // 소득세법 제129조 제1항 제3호(법률 제22151호, 부칙 제16조): 2027년 1월 1일 지급분부터 2% + 지방소득세 0.2%
    const src = readFileSync(resolve(process.cwd(), "src/app/earned-income-credit/EarnedIncomeCreditContent.tsx"), "utf8").replace(/\r\n/g, "\n");
    expect(src).toContain('const WITHHELD: Record<EitcYear, string> = { 2026: "3.3%", 2027: "2.2%" };');
    expect(src).toContain("만원이면 최대. {WITHHELD[year]}를 떼면 떼기 전 금액의 <span");
    // 2027년 소득의 정기 마감은 2028-05-31(수), 그 다음 날부터 6개월 = 2028-11-30(목)
    expect(src).toContain("<p>{year}년 소득은 {year + 1}년 11월 30일까지. 95%만 받습니다.</p>");
    for (const [iso, day] of [["2027-05-31", 1], ["2027-11-30", 2], ["2028-05-31", 3], ["2028-11-30", 4]] as const) expect(new Date(`${iso}T00:00:00Z`).getUTCDay(), iso).toBe(day);
    // 5월 신청은 9월 신청 대신 고르는 것 — 세 금액을 더해 읽지 않게 '또는'을 붙인다
    expect(src).toContain('const OR = "또는 ";');
    expect(src).toContain("[`${OR}2028년 5월 신청`, amount]");
  });

  it("'최대 지급' 칸이 휴대폰에서 옆으로 밀려 숨지 않게 좁은 화면의 여백을 줄인다(종전에는 377px 부터 보였다)", () => {
    expect(above).toContain("max-[379px]:[&_:is(td,th)]:!px-0.5");
    expect(above).toContain("max-[344px]:[&_:is(td,th)]:!text-xs");
  });

  it("광고는 종전과 같은 다섯 곳, 같은 순서다. 긴 글은 모두 마지막 광고 아래", () => {
    expect([...html.matchAll(/data-ad="([^"]+)"/g)].map((m) => m[1])).toEqual(["home-top", "in-article", "result", "coupang", "guide-mid"]);
    for (const id of ["amounts", "calendar", "split", "missed", "household", "formula", "eic-2027"]) {
      expect(above, id).not.toContain(`id="${id}"`);
      expect(below, id).toContain(`id="${id}"`);
      if (id !== "amounts") expect(below, id).toContain(`href="#${id}"`);
    }
  });

  it("산정표 — 100만원마다, 두 해 모두 셈과 같다", () => {
    const tables = below.split("<details").slice(1).map((part) => part.slice(0, part.indexOf("</details>")));
    expect(tables).toHaveLength(2);
    ([2026, 2027] as const).forEach((year, i) => {
      const rows = [...tables[i].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));
      expect(rows[0]).toEqual(["연 소득", "월평균", "단독", "홑벌이", "맞벌이"]);
      expect(rows).toHaveLength(EITC_RULES[year]["dual-earner"].maxIncome / 100);
      for (const [income, , ...cells] of rows.slice(1)) {
        const man = Number(income.replace(/,/g, ""));
        EITC_HOUSEHOLDS.forEach((h, k) => expect(cells[k] === "-" ? 0 : Math.round(Number(cells[k]) * 10_000), `${year} ${income} ${h}`).toBe(eitcTableAmount(man, h, year)));
      }
    });
    expect(tables[0]).toContain("2027년 3월·5월 신청");
    expect(tables[1]).toContain("2027년 9월 신청부터");
  });

  it("세 사람의 답 — 1,400만원 단독, 3,900만원 부부, 9월을 놓친 사람", () => {
    expect([amount("single", 1400, 2026), amount("dual-earner", 3900, 2026), amount("single", 1400, 2027), amount("dual-earner", 3900, 2027)]).toEqual([1_016_000, 612_000, 1_271_000, 1_377_000]);
    for (const s of [
      "2026년에 1,400만원을 번 단독가구는 101만 6천원, 둘이 합쳐 3,900만원을 번 맞벌이 부부는 61만 2천원 을 받습니다. 2027년에 같은 돈을 벌면 127만 1천원과 137만 7천원입니다",
      "9월을 놓쳤으면 이듬해 3월이나 5월에 신청하세요. 금액은 깎이지 않습니다",
      "1,260만원으로 보아 2026년 소득분이 119만 4천원입니다", // 3.3% 는 떼기 전 금액의 90%
      "2027년에 받는 돈은 대부분 2.2%를 떼지만 셈은 같습니다. 보험 모집, 방문판매, 음료 배달, 의료 용역은 2027년에도 3.3%입니다", // 소득세법 제129조 제1항 제3호
      "가게를 하거나 2.2%(일부는 3.3%)를 떼고 받은 돈이 있으면 9월에 신청해도 이듬해 5월에 신청한 것으로 보고 8~9월에 줍니다", // 제100조의6 제3항
      "2026년에 1,400만원을 번 단독가구라면 이렇습니다", // 놓쳤을 때의 표 — 어느 해 소득인지
      "따로 330만원, 부부이면 317만 8천원입니다. 2027년 소득은 어느 쪽이든 360만원입니다",
      "1,400만원 단독가구는 25만 5천원, 2,400만원 홑벌이는 48만 6천원, 3,900만원 맞벌이는 76만 5천원을 더 받습니다",
      "단독 183만원, 홑벌이 266만원, 맞벌이 합계 366만원을 넘지 않아야 합니다. 2027년에는 216만원, 308만원, 433만원입니다",
      "대상인지 볼 때는 이자, 배당, 연금, 기타소득도 더합니다. 금액을 셈할 때는 일해서 번 돈만 넣습니다", // 시행령 제100조의3, 법 제100조의5
    ]) expect(text, s).toContain(s);
    // 반기: 444,850 + 826,150 = 1,271,000
    for (const s of ["2027년 12월 444,850원", "2028년 6월 826,150원", "합계 1,271,000원 1,271,000원"]) expect(text, s).toContain(s);
    expect(444_850 + 826_150).toBe(1_271_000);
    // 2026년 9월에 이미 신청해 12월 17일에 35%를 받은 사람 — 355,600 + 660,400 = 1,016,000
    expect(text).toContain("2026년에 달마다 고르게 벌어 1,400만원이 된 단독가구가 2026년 9월에 신청했다면 12월에 355,600원, 2027년 6월에 660,400원입니다");
    expect(355_600 + 660_400).toBe(1_016_000);
  });

  it("계산식 — 법 제100조의5 제1항의 표와 같고, 보기의 금액이 산정표로 이어진다", () => {
    for (const s of [
      "단독 2026년 400만원까지: 소득 × 165/400 900만원부터: 165만원 − (소득 − 900만원) × 165/1,300",
      "단독 2027년 400만원까지: 소득 × 180/400 900만원부터: 180만원 − (소득 − 900만원) × 180/1,700",
      "홑벌이 2027년 700만원까지: 소득 × 310/700 1,400만원부터: 310만원 − (소득 − 1,400만원) × 310/2,300",
      "맞벌이 2026년 800만원까지: 소득 × 330/800 1,700만원부터: 330만원 − (소득 − 1,700만원) × 330/2,700",
      "맞벌이 2027년 800만원까지: 소득 × 360/800 1,800만원부터: 360만원 − (소득 − 1,800만원) × 360/3,400",
      "× 165/1,300 = 101만 5,385원이고, 산정표가 1,000원 단위로 올려 101만 6천원입니다",
      "홑벌이의 소득이 400만원보다 적으면 단독 금액이 조금 더 많아서, 산정표에는 그 금액이 적혀 있습니다",
    ]) expect(text, s).toContain(s);
    for (const year of [2026, 2027] as const) for (const income of [100, 200, 300, 390]) expect(eitcTableAmount(income, "one-earner", year)).toBe(eitcTableAmount(income, "single", year));
  });

  it("달력 — 9월은 추석(15일) 때문에 17일까지, 지난 지급일", () => {
    expect(new Date(Date.UTC(2027, 8, 17)).getUTCDay()).toBe(5);
    expect(text).toContain("3월과 5월은 2026년 소득분이라 종전 금액이고, 9월은 2027년 소득분이라 오른 금액(단독 180만원, 홑벌이 310만원, 맞벌이 360만원까지)입니다");
    for (const s of ["9월 1~17일 2027년 12월 말 12월 17일 12월 18일", "3월 1~15일 2026년 6월 30일 6월 25일 6월 26일", "5월 1~31일 2026년 9월 30일 8월 27일 8월 28일", "연휴가 끝난 17일(금)까지로 늘어납니다", "2026년 11월에 늦게 신청한 사람의 지급 예정일은 2027년 1월 15일입니다"]) expect(text, s).toContain(s);
  });

  it("가구 구분 — 답부터, 예외와 함께", () => {
    for (const s of [
      "신청할 수 있습니다. 부모님이 버는 돈은 보지 않지만 재산은 합칩니다. 한집에 살면 세대를 나눴어도 합치고",
      "받을 수 있습니다. 하루 일하고 받은 일당도, 3.3%나 2.2%를 떼고 받은 돈도 됩니다",
      "나이 제한은 없지만, 18세 미만이고 부모의 부양자녀면 본인은 신청하지 못합니다", // 제100조의3 제2항 제3호
      "* 조부모도 같습니다. 각각의 연 소득금액이 100만원 이하이고 주민등록도 함께 되어 있을 때입니다", // 직계존속 — 국세상담센터 CTG12124 '90세인 할머니'
      "같이 사는 부모나 자녀가 중증장애인이면 나이를 보지 않습니다", // 제100조의3 제5항 제2호 나목 3) 단서, 제100조의4 제1항 제2호 단서
      "사업자등록이 없는 사장이나 부모님에게 받은 월급은 장려금을 셈하는 소득에서 빠집니다",
      "그해에 일해서 번 돈이 있으면 신청할 수 있습니다. 퇴직금, 실업급여, 육아휴직 급여는 소득에 넣지 않습니다",
      "12월 31일에 다니는 회사의 월급이 평균 500만원 이상이면",
      "2026년 소득은 1956년 12월 31일까지 태어난 분을 70세 이상으로 봅니다",
      "70세 이상 부모와 산다 홑벌이\u2060* 본인 본인과 부모", // 좁은 칸에서 별표만 다음 줄로 떨어지지 않게 붙인다
    ]) expect(text, s).toContain(s);
  });
});

describe("4) 제목·출처·나눠 맡은 물음", () => {
  it("검색 제목과 설명 — 금액은 셈과 같고, 해가 바뀌어도 맞는 말이다", () => {
    const title = (metadata.title as { absolute: string }).absolute;
    expect(title.startsWith("근로장려금 계산기 2027 — 산정표·조건·지급액")).toBe(true);
    const description = metadata.description!;
    expect(description).toContain("1,400만원 번 단독가구 101만 6천원, 3,900만원 맞벌이 61만 2천원");
    expect([...description].length).toBeLessThanOrEqual(120);
    expect(`${title} ${description} ${text}`).not.toMatch(/올해|내년|작년|이번 달|곧 |현재/);
    expect(text).not.toMatch(/NaN|undefined|\[object/);
    expect(plain(below)).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });

  it("신청 방법·서류는 가이드로 보내고, 출처는 공식 자료와 그것을 실은 기사뿐이다", () => {
    expect(below).toContain('href="/guides/earned-income-credit-2026"');
    const known = new Set(["/", ...urlLedger.sitemap]);
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) expect(known.has(href), href).toBe(true);
    const urls = [...below.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(15);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(new URL(url).hostname, url).toMatch(/^(www\.law\.go\.kr|www\.nts\.go\.kr|call\.nts\.go\.kr|m\.korea\.kr|www\.taxtimes\.co\.kr|www\.asiae\.co\.kr|www\.ajunews\.com)$/);
    expect(text).toContain("(2026년 12월 27일 확인)");
  });

  it("가이드(신청기간·지급일)와 같은 문장을 쓰지 않는다 — 같은 물음에 두 쪽이 같은 말로 답하면 검색에서 서로 겨룬다", () => {
    const slug = "earned-income-credit-2026";
    const guide = `${koGuides.find((g) => g.slug === slug)!.content}\n${guideSupplements[slug]}`;
    const sentences = (s: string) => new Set(plain(s.replace(/<\/?(?:strong|a|em|span|b|wbr)\b[^>]*>/g, "").replace(/<[^>]+>/g, " . ")).split(/(?<=[.?])\s+/).map((x) => x.replace(/[\s.]/g, "")).filter((x) => x.length >= 14));
    const mine = sentences(html);
    expect([...sentences(guide)].filter((s) => mine.has(s))).toEqual([]);
  });

  it("금액을 셈하는 곳은 한 곳(src/lib/eitc.ts)이다 — 계산기와 글에 기준 금액을 손으로 적지 않는다", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/earned-income-credit/EarnedIncomeCreditContent.tsx"), "utf8");
    expect(src).toContain('from "@/lib/eitc"');
    expect(src).not.toMatch(/maxBenefit: \d|maxIncome: \d/);
  });
});
