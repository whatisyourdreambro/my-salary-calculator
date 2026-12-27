// /year-end-tax-settlement-2026 '연말정산 결과 보는 법' (2026-12-27) — 보기 금액을 손 계산과 견주고, 글·구조화 데이터·광고 자리를 고정한다.
// 종전 12월 성과급 절세 쪽의 시험(settlementDecemberTodo1115)은 그 표가 없어져 지웠다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const { ad } = vi.hoisted(() => ({ ad: (name: string) => () => `[[${name}]]` }));
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: ad("HomeTopAd"), InArticleAd: ad("InArticleAd"), CalcResultAd: ad("CalcResultAd"), GuideMidAd: ad("GuideMidAd"), MultiplexAd: ad("MultiplexAd"),
}));
vi.mock("@/components/CoupangBanner", () => ({ default: ad("CoupangBanner") }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ usePathname: () => "/year-end-tax-settlement-2026" }));

import Page, { metadata } from "@/app/year-end-tax-settlement-2026/page";
import { YEAR_END_STEPS } from "@/data/yearEndTaxHub";
import { hubs } from "@/lib/hubs";
import { cardBaseLimit } from "@/lib/cardDeduction2026";
import { SMB_BREAK_CAP_PER_YEAR } from "@/lib/smbTaxBreak";
import { PENSION_ACCOUNT_CREDIT_2026, RENT_CREDIT_2026, STANDARD_TAX_CREDIT_2026 } from "@/lib/taxConstants2026";
import { withholdingIncomeTax2026 } from "@/lib/withholdingTaxTable2026";
import * as F from "@/lib/yearEndResult2026";

const PAGE = "src/app/year-end-tax-settlement-2026/page.tsx";
const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
const html = renderToStaticMarkup(createElement(Page));
const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
const plain = (s: string) => s.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const text = plain(body);
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
/** 표의 한 줄 — 첫 칸에 key 가 들어 있는 줄의 칸들 */
const row = (key: string) =>
  [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(([, tr]) => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell))).find((cells) => cells[0]?.includes(key));

// ── 손으로 셈하기 (소득세법 제47조·제50조·제51조의3·제52조·제55조·제59조·제59조의3·제59조의4, 조세특례제한법 제126조의2) ──
const HEALTH = 0.03595 * 1.1314; // 건강보험 + 장기요양
/** 카드 2,000만원(신용 1,500만·체크 500만) — 25% 문턱은 신용카드에서 먼저 뺀다 */
const card = (gross: number) => (15_000_000 - gross * 0.25) * 0.15 + 5_000_000 * 0.3;
const premiums = (gross: number) => gross * 0.0475 + Math.round(gross * HEALTH) + gross * 0.009;

describe("보기 금액 — 손 계산과 같다", () => {
  it("근로소득 간이세액표의 칸 (소득세법 시행령 별표 2, 2026. 2. 27. 개정 — 공제대상가족 1명)", () => {
    for (const [monthly, tax] of [[2_800_000, 56_800], [3_750_000, 156_560], [4_000_000, 195_960], [4_166_667, 217_320], [4_500_000, 262_840], [5_000_000, 335_470], [10_000_000, 1_507_400]]) {
      expect(withholdingIncomeTax2026(monthly), String(monthly)).toBe(tax);
    }
    // 국세청 근로자용 안내문 3쪽의 보기: 월 400만원, 4인 가구 — 자녀 공제 전 91,670원, 3월부터 자녀 2명 45,840원
    expect(withholdingIncomeTax2026(4_000_000, 4)).toBe(91_670);
    expect(withholdingIncomeTax2026(4_000_000, 4, 2)).toBe(45_840);
  });

  it("돌려받는 사람 — 총급여 4,500만원, 카드 2,000만원, 연금저축 300만원", () => {
    const gross = 45_000_000;
    const earned = gross - (7_500_000 + (gross - 15_000_000) * 0.15);
    expect(earned).toBe(33_000_000);
    const base = Math.round(earned - 1_500_000 - premiums(gross) - card(gross));
    const tax = Math.round(base * 0.15 - 1_260_000);
    const determined = tax - 660_000 - 3_000_000 * 0.15;
    expect([base, tax, determined]).toEqual([25_064_678, 2_499_702, 1_389_702]);
    expect(F.REFUND_EXAMPLE).toEqual({
      grossSalary: gross, taxBase: base, calculatedTax: tax, taxCredit: 1_110_000,
      determined, determinedLocal: 138_970, previous: 0, previousLocal: 0,
      current: 156_560 * 12, currentLocal: 15_650 * 12,
      due: determined - 156_560 * 12, dueLocal: 138_970 - 15_650 * 12, total: -489_018 - 48_830,
    });
    expect(F.REFUND_PENSION_CREDIT).toBe(450_000);
  });

  it("결정세액 0원 — 9월에 입사해 넉 달 동안 월 280만원, 서류 없이", () => {
    const gross = 11_200_000;
    const tax = (gross - (3_500_000 + (gross - 5_000_000) * 0.4) - 1_500_000) * 0.06;
    expect(tax * 0.45 - STANDARD_TAX_CREDIT_2026.WAGE_EARNER).toBeLessThan(0);
    expect(F.ZERO_EXAMPLE).toMatchObject({ grossSalary: gross, determined: 0, current: 56_800 * 4, currentLocal: 5_680 * 4, due: -227_200, total: -249_920 });
  });

  it("더 내는 사람 — 전 직장은 반년치만 정산하고, 새 회사가 합친다", () => {
    const former = (24_000_000 - (7_500_000 + 9_000_000 * 0.15) - 1_500_000) * 0.06;
    expect(former * 0.45 - 130_000).toBe(238_550);
    expect(F.FORMER_DETERMINED).toBe(238_550);
    expect(F.FORMER_WITHHELD).toBe(195_960 * 6);
    expect(F.FORMER_REFUND).toBe(195_960 * 6 - 238_550);
    const gross = 51_000_000;
    const base = Math.round(gross - (12_000_000 + (gross - 45_000_000) * 0.05) - 1_500_000 - premiums(gross) - card(gross));
    const determined = Math.round(base * 0.15 - 1_260_000) - 660_000;
    expect(determined).toBe(2_640_995);
    expect(F.MORE_EXAMPLE).toMatchObject({ determined, previous: 238_550, current: 262_840 * 6, due: determined - 238_550 - 262_840 * 6, dueLocal: 264_099 - 23_855 - 26_280 * 6 });
    expect(F.MORE_EXAMPLE.total).toBe(907_969);
    // 한 해로 보면 두 회사가 뗀 세금이 결정세액보다 많다
    expect(F.MORE_WHOLE_YEAR).toBe(determined - 195_960 * 6 - 262_840 * 6);
    expect(F.MORE_WHOLE_YEAR).toBe(-111_805);
  });

  it("더 내게 된 이유의 크기 — 80%, 가족 한 명, 자녀", () => {
    const at80 = Math.floor((217_320 * 0.8) / 10) * 10;
    expect(F.LESS_AT_80_PERCENT).toBe((217_320 - at80) * 12);
    expect(F.ONE_DEPENDENT_LESS).toBe(1_500_000 * 0.15);
    // 국세청 신고안내 7쪽: 1명 12,500 → 20,830원, 2명 29,160 → 45,830원, 2026년 3월 원천징수분부터 열 달
    expect(F.CHILD_LESS_WITHHELD).toEqual([(20_830 - 12_500) * 10, (45_830 - 29_160) * 10]);
  });

  it("서류를 안 낸 사람 — 본인 공제와 표준세액공제만 (소득세법 제137조 제3항)", () => {
    const gross = 50_000_000;
    const base = gross - (12_000_000 + 5_000_000 * 0.05) - 1_500_000;
    expect(F.BASE_WITHOUT_PAPERS.determined).toBe(base * 0.15 - 1_260_000 - 660_000 - 130_000);
    expect(F.BASE_WITHOUT_PAPERS.total).toBe(3_387_500 - 217_320 * 12 + (338_750 - 21_730 * 12));
    const withPapers = Math.round(base - premiums(gross) - card(gross));
    expect(F.BASE_PERSON.determined).toBe(Math.round(withPapers * 0.15 - 1_260_000) - 660_000);
    // 총급여 1,302만원까지 0원, 1,303만원이면 86원
    const zero = (man: number) => (man * 10_000 - (3_500_000 + (man * 10_000 - 5_000_000) * 0.4) - 1_500_000) * 0.06 * 0.45 - 130_000;
    expect(zero(F.ZERO_TAX_SALARY_MANWON)).toBeLessThanOrEqual(0);
    expect(zero(F.ZERO_TAX_SALARY_MANWON + 1)).toBeGreaterThan(0);
    // '월급 250만원이면 8월, 300만원이면 9월 이후 입사' — 그달부터 12월까지 받은 급여
    const months = (from: number) => 13 - from;
    expect(250 * months(8)).toBeLessThanOrEqual(F.ZERO_TAX_SALARY_MANWON);
    expect(250 * months(7)).toBeGreaterThan(F.ZERO_TAX_SALARY_MANWON);
    expect(300 * months(9)).toBeLessThanOrEqual(F.ZERO_TAX_SALARY_MANWON);
    expect(300 * months(8)).toBeGreaterThan(F.ZERO_TAX_SALARY_MANWON);
  });

  it("성과급 1,000만원 — 1월에 받으면 많이 떼고, 한 해 세금은 같다 (소득세법 제136조 제1항 제2호)", () => {
    // 1월: (월급 + 성과급) 14,166,667원에 표를 적용 — 1,000만원 초과 산식
    const january = Math.floor((1_507_400 + 1_397_000 + 166_667 * 0.98 * 0.38) / 10) * 10 - 217_320;
    expect(F.bonusWithheld(1)).toBe(january);
    expect(F.bonusWithheld(12)).toBe((335_470 - 217_320) * 12);
    const determined = (gross: number) => Math.round(Math.round(gross - (12_000_000 + (gross - 45_000_000) * 0.05) - 1_500_000 - premiums(gross) - card(gross)) * 0.15 - 1_260_000) - 660_000;
    expect(F.BONUS_TAX).toBe(determined(60_000_000) - determined(50_000_000));
    expect(F.BONUS_TAX).toBeLessThan(F.bonusWithheld(12));
  });
});

describe("첫 화면과 영수증 표", () => {
  it("첫 문장이 답하고, 예시의 숫자와 들어오는 때가 이어진다", () => {
    const summary = plain(/<p class="speakable-summary[^>]*>([\s\S]*?)<\/p>/.exec(body)![1]);
    expect(summary).toBe("차감징수세액이 마이너스면 그만큼 돌려받고, 플러스면 더 냅니다. 결정세액(한 해 세금) 1,389,702원에서 기납부세액(월급에서 이미 뗀 세금) 1,878,720원을 빼면 -489,018원입니다. 이 돈은 보통 2~3월 월급에 함께 들어옵니다.");
  });

  it("줄 번호는 별지 제24호서식(1) <개정 2026. 3. 20.> 의 것", () => {
    expect(row("71 결정세액")).toEqual(["71 결정세액 한 해 동안 내야 할 세금", "1,389,702", "138,970"]);
    expect(row("72 기납부세액")).toEqual(["72 기납부세액 종(전)근무지: 전 직장의 결정세액", "0", "0"]);
    expect(row("73 기납부세액")).toEqual(["73 기납부세액 주(현)근무지: 월급에서 뗀 세금", "1,878,720", "187,800"]);
    expect(row("75 차감징수세액")).toEqual(["75 차감징수세액 71에서 72와 73을 뺀 값", "-489,018", "-48,830"]);
    expect(row("21 총급여")![1]).toBe("45,000,000");
    expect(row("47 종합소득 과세표준")![1]).toBe("25,064,678");
    expect(row("48 산출세액")![1]).toBe("2,499,702");
    expect(row("70 세액공제 계")![1]).toBe("1,110,000");
    // 71 = 48 - 53 - 70 (서식의 산식). 감면(53번)이 있는 사람도 맞게 적는다
    expect(text).toContain("48번에서 53번(감면)과 70번을 빼면 71번입니다. 줄 번호는 2026년 3월 20일 서식이라, 다르면 이름으로 찾으세요.");
  });

  it("보기 셋의 숫자와 까닭", () => {
    for (const s of ["지방소득세까지 537,848원을 받습니다", "넉 달 급여 1,120만원에서 공제를 빼면", "지방소득세까지 249,920원을 모두 받고", "반년치만 정산해 937,210원을 돌려줬습니다", "지방소득세까지 907,969원을 냅니다"]) expect(text).toContain(s);
  });
});

describe("이유, 기한, 안 했을 때", () => {
  it("이유마다 적은 금액과 기준선은 정본 상수와 같다", () => {
    for (const s of ["937,210원을 먼저 받고 825,405원을 냅니다", "세율 15%인 사람은 소득세가 225,000원 늘어납니다", "한 해에 덜 떼는 소득세가 521,640원입니다", "한 명이면 83,300원, 두 명이면 166,700원"]) expect(text).toContain(s);
    expect([PENSION_ACCOUNT_CREDIT_2026.SALARY_15_MAX, RENT_CREDIT_2026.SALARY_17_MAX, RENT_CREDIT_2026.SALARY_CAP]).toEqual([55_000_000, 55_000_000, 80_000_000]);
    expect(cardBaseLimit(true, 0)).toBeGreaterThan(cardBaseLimit(false, 0));
    expect(text).toContain("총급여 5,500만원을 넘으면 연금저축·월세 공제율이, 7,000만원을 넘으면 카드 한도가 줄고, 8,000만원을 넘으면 월세 공제가 없습니다.");
    expect(text).toContain("한 해 200만원까지입니다");
    // 부양가족 소득 기준 — 2026년 귀속은 100만원·총급여 500만원, 300만원·750만원은 2027년 귀속부터(소득세법 법률 제22151호 부칙 제20조)
    expect(text).toContain("2026년 소득금액이 100만원(근로소득만 있으면 총급여 500만원)을 넘은 가족은 빠집니다.");
    expect(SMB_BREAK_CAP_PER_YEAR).toBe(2_000_000);
  });

  it("기한: 분납은 4월분까지, 5월 신고, 경정청구 5년", () => {
    // 결과를 본 뒤에도 신청할 수 있다 — 국세청 근로자용 안내문 16쪽 "회사에 신청하면 2월분부터 4월분"
    for (const s of ["2월분~4월분 월급", "2027년 5월 1~31일", "2032년 3월 10일까지", "소득세가 10만원을 넘으면 회사에 신청해 석 달에 나눠 낼 수 있습니다(공제신고서의 '분납신청 여부' 칸)", "이미 냈다면 급여 담당자에게 말하세요"]) expect(text).toContain(s);
    // 회사가 세금을 내는 기한 = 2월에 뗀 달의 다음 달 10일(소득세법 제128조) — 평일이다. 거기서 5년(국세기본법 제45조의2 제5항)
    for (const d of ["2022-03-10", "2026-09-10", "2027-03-10", "2027-05-31"]) expect([0, 6], d).not.toContain(new Date(`${d}T00:00:00Z`).getUTCDay());
    expect(row("2021년 귀속")![1]).toBe("2027년 3월 10일");
    expect(row("2026년 귀속, 2027년 2월에 정산한 사람")![1]).toMatch(/^2032년 3월 10일\./);
    // 퇴사할 때 한 정산은 그 세금을 내는 기한(마지막 월급을 준 달의 다음 달 10일)부터 센다 — 8월이면 2026-09-10 부터
    expect(row("2026년에 퇴사하고 재취업하지 않은 사람")![1]).toContain("2026년 8월에 받았다면 2031년 9월 10일입니다");
    expect(row("2026년 귀속, 5월에 신고한 사람")![1]).toMatch(/^2032년 5월 31일\./);
  });

  it("안 했을 때의 표와 갈래", () => {
    expect(row("결과(지방소득세 포함)")).toEqual(["결과(지방소득세 포함)", "110,410원 환급", "857,650원 추가 납부"]);
    // 일당 15만원 공제(소득세법 제47조 제2항). 1,000원 기준은 한 번에 주는 돈으로 본다 — 국세청 일용근로소득 안내(cntntsId=7863): 닷새 치를 한 번에 주면 닷새의 세금을 더한다
    expect(row("일용근로자")![1]).toContain("일당 15만원까지는 떼는 세금이 없습니다. 하루치씩 받으면 187,000원까지 없지만, 여러 날 치를 한 번에 받으면 그 세금을 더해 1,000원 이상일 때 빠집니다.");
    const daily = (wage: number) => Math.max(0, wage - 150_000) * 0.06 * 0.45;
    expect(daily(150_000)).toBe(0);
    expect(daily(187_000)).toBeLessThan(1_000);
    expect(daily(187_100)).toBeGreaterThan(1_000);
    expect(daily(187_000) * 2).toBeGreaterThan(1_000);
    expect(row("한 곳에서 3개월 이상")![1]).toContain("3개월 이상 일하기로 하고 먼저 그만둔 사람도 같습니다");
    expect(text).toContain("벌금은 없지만 공제가 빠져 세금이 늘어납니다");
    // '환급 0원'을 찾은 사람 — 뗀 세금도 결정세액도 0원이거나 더 낼 세금이 1,000원 미만(소득세법 제86조 제1호, 서식 작성방법 16번)
    expect(text).toContain("차감징수세액이 0이면 돌려받을 돈도 더 낼 돈도 없습니다. 매달 뗀 세금과 결정세액이 모두 0원이거나, 더 낼 세금이 1,000원보다 적어 걷지 않는 경우입니다(소득세법 제86조).");
    // 인적용역 원천징수세율 3% → 2%: 소득세법 제129조 제1항 제3호, 법률 제22151호 부칙 제16조(2027년 1월 1일 뒤에 주는 돈부터). 보험모집·방문판매 등은 3% 그대로
    expect(row("3.3%를 떼고 받음")![1]).toContain("2027년 1월부터 받는 돈은 대부분 2.2%로 낮아집니다(소득세법 제129조)");
    expect(text).toContain("총급여 1,302만원까지 결정세액이 0원입니다. 월급 250만원이면 8월, 300만원이면 9월 이후에 입사한 사람이 여기에 듭니다.");
  });

  it("성과급 표", () => {
    expect(row("받을 때 뗀 세금")).toEqual(["받을 때 뗀 세금", won(2_749_140), won(1_417_800)]);
    expect(row("성과급에 붙는 한 해 세금")).toEqual(["성과급에 붙는 한 해 세금", won(1_335_490), won(1_335_490)]);
    expect(row("정산에서 돌아오는 돈")).toEqual(["정산에서 돌아오는 돈", won(1_413_650), won(82_310)]);
  });
});

describe("구조화 데이터, 바로 가기, 광고 자리", () => {
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, s]) => { const j = JSON.parse(s); return Array.isArray(j) ? j : j["@graph"] ?? [j]; });

  it("FAQPage 는 화면의 질문과 답 그대로다", () => {
    const faq = ld.find((x) => x["@type"] === "FAQPage");
    const shown = [...body.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>\s*<\/details>/g)].map(([, q, a]) => [plain(q), plain(a)]);
    expect(shown).toHaveLength(6);
    expect(faq.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => [q.name, q.acceptedAnswer.text])).toEqual(shown);
    // 다 펼쳐도 종전 쪽(질문 넷)보다 광고가 내려가지 않게 답을 짧게 둔다 — 자세한 것은 마지막 광고 아래 (docs/ad-experiments.md 2026-12-27)
    for (const [q, a] of shown) expect(a.length, q).toBeLessThanOrEqual(140);
  });

  it("바로 가기는 글 안에 있는 자리만 가리킨다", () => {
    const targets = [...new Set([...body.matchAll(/<a href="#([^"]+)"/g)].map(([, id]) => id))];
    expect(targets).toEqual(["why-more", "what-now", "skip", "leave", "new-hire", "bonus", "part-time", "fix", "split", "receipt", "lines"]);
    for (const id of targets) expect(body.match(new RegExp(` id="${id}"`, "g")), id).toHaveLength(1);
  });

  it("광고의 개수와 차례는 그대로이고, 긴 글은 마지막 광고 아래에만 있다", () => {
    expect([...body.matchAll(/\[\[(\w+)\]\]/g)].map(([, name]) => name)).toEqual(["InArticleAd", "CalcResultAd", "GuideMidAd", "CoupangBanner", "HomeTopAd", "MultiplexAd"]);
    const last = body.lastIndexOf("[[MultiplexAd]]");
    for (const id of ["skip", "leave", "new-hire", "part-time", "fix", "split", "bonus", "receipt", "lines", "source"]) expect(body.indexOf(` id="${id}"`), id).toBeGreaterThan(last);
    expect(read(PAGE).indexOf("<ResultMore />")).toBeLessThan(read(PAGE).indexOf("<TopicNextSteps"));
  });

  it("제목은 치는 말로 시작하고 34자 이내, 날짜 세 곳이 12월 27일", () => {
    const title = String((metadata.title as { absolute: string }).absolute).replace(/ \| .*$/, "");
    expect(title).toBe("연말정산 차감징수세액 보는 법 — 결정세액·추가납부 이유");
    expect(title.length).toBeLessThanOrEqual(34);
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
    const src = read(PAGE);
    expect(src).toContain('modifiedTime: "2026-12-27T00:00:00+09:00"');
    expect(src).toContain('modifiedDate: "2026-12-27T00:00:00+09:00"');
    expect(src).toContain('updatedDate="2026-12-27"');
  });

  it("글꼴 조각을 더 받게 하는 드문 글자가 없다 — 한 글자마다 90KB 넘는 파일이 하나씩 내려온다", () => {
    const extra = JSON.parse(read("src/app/fonts/korean-subsets.json")).extraCharacters.slice(1).join("");
    expect([...new Set(text)].filter((c) => extra.includes(c))).toEqual([]);
  });

  it("돌려받는 돈의 한도는 기납부세액이다 — 같은 물음에 답하는 가이드도 다르게 말하지 않는다", () => {
    expect(text).toContain("돌려받는 돈은 이미 낸 세금(기납부세액)까지입니다");
    // 결정세액이 한도인 것은 '공제로 늘어나는 환급액'이다. '환급액은 결정세액을 넘지 않습니다'는 틀린 말이다(결정세액 0원이면 뗀 세금을 모두 받는다)
    const guides = read("src/lib/guides/supplements-2026-10.ts");
    expect(guides).toContain("<h2>공제로 늘어나는 환급액은 결정세액까지입니다</h2>");
    expect(guides).not.toContain("환급액은 결정세액을 넘지 않습니다");
  });

  it("12월에만 맞는 말과 옛 공제 점검 카드가 남지 않았다", () => {
    for (const stale of ["12월 31일까지 입금", "12월 전략", "6대 점검", "IRP 만원", "간소화", "올해", "내년", "작년"]) expect(text, stale).not.toContain(stale);
  });
});

describe("이 쪽을 가리키는 이름", () => {
  it("허브는 환급 확인 단계에, 절세 허브는 새 이름으로 — 종전 글자보다 넓지 않다", () => {
    const hangul = (s: string) => [...s].filter((c) => /[가-힣]/.test(c)).length;
    const step = YEAR_END_STEPS.find((s) => s.entries.some((e) => e.href === "/year-end-tax-settlement-2026"))!;
    expect(step.id).toBe("refund");
    expect(YEAR_END_STEPS.map((s) => s.entries.length)).toEqual([3, 4, 3, 3, 3]);
    const card = step.entries.find((e) => e.href === "/year-end-tax-settlement-2026")!;
    expect([card.title, card.desc]).toEqual(["결과 보는 법", "차감징수세액 읽기"]);
    expect(hangul(card.title)).toBeLessThanOrEqual(hangul("놓친 공제 점검"));
    const link = hubs.flatMap((h) => h.sections.flatMap((s) => s.links)).find((l) => l.href === "/year-end-tax-settlement-2026")!;
    expect([link.label, link.desc]).toEqual(["연말정산 결과 보기", "차감징수세액 읽는 법"]);
    expect(hangul(link.label)).toBeLessThanOrEqual(hangul("12월 연말정산 가이드"));
    expect(text).toContain("결과 보기");
    // 환급금 쪽은 '언제, 얼마'를 답하고, 영수증 읽기는 이 쪽으로 잇는다(본문의 '차감징수세액'과 마지막 광고 아래 글)
    expect(read("src/app/calc/january-bonus/page.tsx")).toContain('<Link href="/year-end-tax-settlement-2026" className="text-electric underline"><strong>차감징수세액</strong></Link>');
    expect(read("src/components/calc-articles/january-bonus.tsx")).toContain('<a href="/year-end-tax-settlement-2026">연말정산 결과 보는 법</a>');
    for (const rel of ["src/components/YearEndTaxCluster.tsx", "src/data/yearEndTaxHub.ts", "src/lib/hubs.ts", "src/config/seasonLinks.ts", "src/lib/topicNextSteps.ts", "src/lib/searchIndex.ts"]) {
      for (const line of read(rel).split("\n").filter((l) => l.includes("/year-end-tax-settlement-2026"))) expect(line, rel).not.toMatch(/성과급|절세|12월 연말정산/);
    }
  });
});
