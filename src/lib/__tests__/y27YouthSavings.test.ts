// 청년미래적금 글(youth-jump-account-2026) — 2026-12-27 가입이 끝난 청년도약계좌 글을 새로 씀.
//
// 지키는 것
//  1) 만기 금액은 달마다 손으로 셈한 값과 같고, 금융위원회·서민금융진흥원이 발표한 금액과 만원 단위로 맞는다. 갈아타기 비교와 중도해지 이자도 따로 셈해 견준다.
//  2) 손으로 적은 카드 요약·검색 설명의 금액이 셈과 같다. 표의 원금·기여금·이자를 더하면 받는 돈이다.
//  3) 정해진 것과 정해지지 않은 것을 나눠 적는다(3차 날짜·금리·갈아타기, 지방 18개월). 답에는 예외가 함께 있다.
//  4) 제목·설명의 길이, 카드에 넣지 않을 말, 이어지는 주소, 출처.
import { describe, expect, it } from "vitest";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { GUIDE_YOUTH_DAY } from "@/lib/guideContentRevisions.season2027";
import { getGuidePrimaryCalculator } from "@/lib/guidePrimaryCalculator";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import {
  earlyInterest, equalTaxedRate, futureSavings, inMan, leapContribution, leapPayout, RATE_BASE, RATE_TOP, SAVINGS_KINDS, SAVINGS_MONTHLY, switchGain,
} from "@/lib/guides/youthSavingsFigures2027";
import { guideSupplements } from "@/lib/guides/supplements";
import { searchEntries, searchIndex } from "@/lib/searchIndex";
import koreanSubsets from "@/app/fonts/korean-subsets.json";
import urlLedger from "../../../scripts/url-ledger.snapshot.json";

const SLUG = "youth-jump-account-2026";
const guide = koGuides.find((g) => g.slug === SLUG)!;
const below = guideSupplements[SLUG];
const full = `${guide.content}\n${below}`;
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const text = plain(full);
const chars = (s: string) => [...s].length;
const man = (won: number) => won / 10_000;
const rowsOf = (html: string) => [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));
const hasRow = (html: string, cells: readonly string[]) => rowsOf(html).some((row) => row.length === cells.length && row.every((c, i) => c === cells[i]));

/** 손 계산 — 달마다 첫날 넣고 36번째 달 끝에 찾는다. 넣은 돈마다 남은 달 수만큼 단리 */
function byHand(monthly: number, percent: number, ownRate: number) {
  let total = 0;
  for (let paid = 1; paid <= 36; paid++) {
    const monthsLeft = 37 - paid;
    total += monthly + (monthly * ownRate * monthsLeft) / 12;
    total += (monthly * percent) / 100 + ((monthly * percent) / 100) * RATE_BASE * (monthsLeft / 12);
  }
  return total;
}

describe("1) 셈", () => {
  it("만기 금액이 달마다 손으로 셈한 값과 같다", () => {
    for (const monthly of SAVINGS_MONTHLY) {
      for (const { percent } of SAVINGS_KINDS) {
        for (const rate of [RATE_BASE, RATE_TOP]) {
          const f = futureSavings(monthly, percent, rate);
          expect(Math.abs(f.total - byHand(monthly, percent, rate)), `${monthly} ${percent} ${rate}`).toBeLessThan(1);
          expect(f.total).toBeCloseTo(f.own + f.contribution + f.interest, 6);
        }
      }
    }
  });

  it("금융위원회·서민금융진흥원이 발표한 금액과 같다(월 50만원)", () => {
    // 최고금리 8%: 일반형 2,138만·우대형(12%) 2,255만 = 금융위원회 2026-05-29·09-30, 우대형(15%) 2,313만·지방 2,507만 = 서민금융진흥원 2026-12-23 안내
    for (const [percent, published] of [[6, 2138], [12, 2255], [15, 2313], [25, 2507]] as const) expect(Math.round(man(futureSavings(500_000, percent, 0.08).total)), String(percent)).toBe(published);
    // 7%: 일반형 2,110만·우대형(12%) 2,227만 — 일반형은 버림이라 1만원 안에서 같다
    for (const [percent, published] of [[6, 2110], [12, 2227]] as const) expect(Math.abs(man(futureSavings(500_000, percent, 0.07).total) - published), String(percent)).toBeLessThan(1);
    // '단리 연 몇 % 적금과 같은 효과' — 14.4%, 19.4%, 30.1%
    for (const [percent, published] of [[6, 14.4], [12, 19.4], [25, 30.1]] as const) expect((equalTaxedRate(500_000, percent, 0.08) * 100).toFixed(1), String(percent)).toBe(String(published));
  });

  it("갈아타기 차이 — 두 통장을 달마다 굴려 본 값과 같다", () => {
    const [deposit, afterTax] = [0.0362, 0.846];
    const idle = (won: number, months: number) => won * (1 + (deposit * afterTax * months) / 12);
    /** 도약계좌를 처음부터 끝까지 달마다 굴린다: 3년까지 연 4.5%, 그 뒤 3%, 기여금에도 같은 이율 */
    const leap = (monthly: number, months: number) => {
      const contribution = monthly === 500_000 ? 23_000 : 29_000; // 총급여 3,600만원 이하: 50만원까지 4.6%, 그 위 3%
      let balance = 0;
      let interest = 0;
      for (let m = 1; m <= months; m++) {
        balance += monthly + contribution;
        interest += (balance * (m <= 36 ? 0.045 : 0.03)) / 12;
      }
      return balance + interest;
    };
    expect([leapContribution(500_000), leapContribution(700_000)].map(Math.round)).toEqual([23_000, 29_000]);
    for (const monthly of [500_000, 700_000]) {
      for (const paid of [12, 24, 36]) {
        expect(leapPayout(monthly, paid)).toBeCloseTo(leap(monthly, paid), 2);
        const horizon = Math.max(60 - paid, 36);
        for (const { percent } of SAVINGS_KINDS) {
          let stay = idle(leap(monthly, 60), horizon - (60 - paid));
          for (let m = 60 - paid + 1; m <= horizon; m++) stay += idle(monthly, horizon - m + 1);
          let move = idle(leap(monthly, paid), horizon) + idle(byHand(500_000, percent, RATE_BASE), horizon - 36);
          for (let m = 37; m <= horizon; m++) move += idle(500_000, horizon - m + 1);
          for (let m = 1; m <= horizon; m++) move += idle(monthly - 500_000, horizon - m + 1);
          expect(Math.abs(switchGain(monthly, paid, percent) - (move - stay)), `${monthly} ${paid} ${percent}`).toBeLessThan(1);
        }
      }
    }
  });

  it("1년 만에 해지했을 때의 이자 — 카카오뱅크 중도해지금리로 손으로 셈한 값. 계약일수를 어느 쪽으로 읽어도 3만원이 안 된다", () => {
    // 넣은 돈마다 예치한 달 수에 따른 연 이율(%): 1·2달 0.3, 3~5달 0.5(최저금리), 6달부터 기본 5%의 70%, 9달부터 80%, 11달부터 90%에 '지난 달/계약 달' 을 곱한다
    const byTerm = (term: (held: number) => number) => {
      const rate = [0.3, 0.3, 0.5, 0.5, 0.5, ...[[6, 0.7], [7, 0.7], [8, 0.7], [9, 0.8], [10, 0.8], [11, 0.9], [12, 0.9]].map(([held, share]) => (5 * share * held) / term(held))];
      return rate.reduce((sum, r, i) => sum + (500_000 * r * (i + 1)) / 1_200, 0) * 0.846;
    };
    expect(Math.abs(earlyInterest(500_000, 12) - byTerm(() => 36))).toBeLessThan(1);
    expect(Math.abs(earlyInterest(500_000, 12, true) - byTerm((held) => 24 + held))).toBeLessThan(1);
    for (const interest of [earlyInterest(500_000, 12), earlyInterest(500_000, 12, true)]) { expect(interest).toBeGreaterThan(20_000); expect(interest).toBeLessThan(30_000); }
    expect(text).toContain("이자는 세금을 떼고 3만원이 안 됩니다(카카오뱅크 기준)");
    expect(text).toContain("쌓인 기여금은 사라집니다(일반형 36만원, 우대형 90만원, 지방 중소기업 150만원)");
  });
});

describe("1-2) 갈아타기 문장", () => {
  it("우대형은 언제 옮겨도 더 받는다 — 가장 오래된 계좌(2023년 7월)가 2027년 3월까지 낸 45달까지, 월 50만·70만원", () => {
    for (const monthly of [500_000, 700_000]) for (const percent of [15, 25]) for (let paid = 1; paid <= 45; paid++) expect(switchGain(monthly, paid, percent), `${monthly} ${paid} ${percent}`).toBeGreaterThan(0);
    expect(text).toContain("우대형이면 언제 옮겨도 더 받고, 일반형은 차이가 작습니다");
  });

  it("옮길지 말지는 권하지 않고 사실만 적는다 — '3년 안에 쓸 돈이면 옮기지 말라'는 말이 틀리는 때가 있다", () => {
    // 1년을 낸 사람이 1년 뒤에 돈을 다 쓴다면: 그대로 두면 도약계좌가 3년이 안 되어 기여금이 없고 이자에 세금이 붙는다(이율을 깎지 않았다고 쳐도)
    const [deposit, afterTax] = [0.0362, 0.846];
    const stay = 500_000 * 24 + ((500_000 * 0.045) / 12) * 300 * afterTax;
    const move = leapPayout(500_000, 12) * (1 + deposit * afterTax) + 500_000 * 12 + ((500_000 * deposit) / 12) * 78 * afterTax;
    expect(move).toBeGreaterThan(stay);
    expect(text).not.toContain("그대로 두세요");
    expect(text).toContain("옮기면 그때까지 모은 돈은 기여금과 함께 돌려받고, 새로 넣는 돈은 3년을 다시 채워야 합니다");
    expect(text).toContain("도약계좌는 결혼, 출산, 첫 집(기준시가 5억원 이하) 구입 때 해지해도 혜택을 지킵니다. 미래적금은 아직 그렇지 않습니다");
    expect(text).toContain("1·2차의 옮기는 규정과 2027년 기여금 비율로 셈했고, 3차에서 옮길 수 있는지는 정해지지 않았습니다");
  });
});

describe("2) 글의 금액", () => {
  it("본문 표 — 월 10만·30만·50만원, 세 유형", () => {
    for (const row of [["10만원", "411만", "446만", "485만"], ["30만원", "1,233만", "1,338만", "1,454만"], ["50만원", "2,055만", "2,230만", "2,423만"]]) expect(hasRow(guide.content, row), row.join(" ")).toBe(true);
    expect(rowsOf(guide.content)[0]).toEqual(["월 납입", "일반형 6%", "우대형 15%", "지방 중소기업 25%"]);
    expect(text).toContain("우대금리를 모두 받아 연 8%면 월 50만원에 차례로 2,138만원, 2,313만원, 2,507만원입니다(금융위원회)");
  });

  it("광고 아래 표 — 원금 + 기여금 + 이자 = 받는 돈(반올림한 만원끼리도 맞는다)", () => {
    const num = (s: string) => Number(s.replace(/[^\d]/g, ""));
    let own = 0;
    let checked = 0;
    for (const row of rowsOf(below)) {
      const head = /^월 (\d+)만원, 3년 원금 ([\d,]+)만원$/.exec(row[0]);
      if (head) { own = num(head[2]); expect(own).toBe(Number(head[1]) * 36); continue; }
      if (!own || row.length !== 4 || !SAVINGS_KINDS.some(({ name }) => name === row[0]) || checked === 9) continue;
      expect(own + num(row[1]) + num(row[2]), row.join(" ")).toBe(num(row[3]));
      checked++;
    }
    expect(checked).toBe(9);
    expect(hasRow(below, ["지방 중소기업", "450만", "173만", "2,423만"])).toBe(true);
    for (const row of [["1년", "29만", "209만", "408만"], ["2년", "69만", "244만", "437만"], ["3년", "118만", "292만", "486만"]]) expect(hasRow(below, row), row.join(" ")).toBe(true);
    expect(text).toContain("1년을 낸 뒤 일반형으로 옮기면 14만원 적습니다");
    expect(text).toContain("금리가 일반형은 연 10.9%, 우대형은 18.3%, 지방 중소기업은 26.6%여야 합니다");
    expect(text).toContain("세금을 떼고 1,885만원입니다");
  });

  it("손으로 적은 카드 요약과 검색 설명의 금액이 셈과 같다", () => {
    const [plainKind, preferred, regional] = SAVINGS_KINDS.map(({ percent }) => inMan(futureSavings(500_000, percent).total));
    expect(guide.description).toBe(`19~34세, 월 50만원 3년이면 ${plainKind}~${regional}원`);
    expect(guide.metaDescription).toContain(`월 50만원 3년이면 일반형 ${plainKind}, 우대형 ${preferred}, 지방 중소기업 ${regional}원입니다`);
  });
});

describe("3) 정해진 것과 정해지지 않은 것", () => {
  it("3차 모집에서 아직 모르는 것은 모른다고 적는다", () => {
    for (const s of [
      "청년미래적금은 3차부터 소득이 없어도 19~34세면 가입할 수 있습니다. 3차 모집은 2027년 1분기 예정이고, 2026년 12월 27일까지 신청 날짜는 나오지 않았습니다",
      "금리가 2026년처럼 연 5%면 월 50만원씩 3년에 일반형은 2,055만원 , 우대형은 2,230만원 , 지방 중소기업 우대형은 2,423만원 입니다",
      "3차 금리는 아직 나오지 않았습니다",
      "3차에도 되는지는 발표되지 않았으니, 공고가 나올 때까지 도약계좌를 해지하지 마세요",
      "29개월 가운데 18개월 이상을 지방에서 일해야 25%입니다. 아직 잠정 기준입니다",
      "어느 해 값을 쓰는지는 공고를 보세요",
      "일반형을 나중에 우대형으로 바꾸는 방법은 안내된 것이 없습니다",
    ]) expect(text, s).toContain(s);
    expect(hasRow(guide.content, ["3차", "2027년 1분기 예정", "발표 전"])).toBe(true);
  });

  it("1·2차의 날짜, 조건, 기한", () => {
    expect(hasRow(guide.content, ["1차", "2026년 6월 22일~7월 3일", "7월 27일~8월 7일"])).toBe(true);
    expect(hasRow(guide.content, ["2차", "2026년 10월 7~16일", "11월 16~27일"])).toBe(true);
    for (const s of [
      "계좌를 여는 날 만 19~34세입니다. 군 복무 기간은 6년까지 나이에서 빼 줍니다. 2년 복무했다면 만 36세까지입니다",
      "3차부터 일반형은 소득을 보지 않습니다",
      "우대형은 3차에서도 소득을 봅니다",
      "중소기업 재직자 : 총급여 3,600만원, 가구 중위소득 150% 이하",
      "중소기업 신규 취업자 (직전 해에 처음 취업): 총급여 6,000만원, 가구 중위소득 200% 이하",
      "소상공인 : 연매출 1억원, 가구 중위소득 150% 이하",
      "이 조건에 맞고 서울·인천·경기 밖에서 일하는 중소기업 직원은 25%입니다. 본사가 서울이어도 창원에서 일하면 됩니다",
      "직장은 고용보험 기록으로, 중소기업인지는 전산 자료로 확인합니다. 전산에 없으면 회사가 발급받은 중소기업확인서를 내야 하고, 발급에는 1주일 넘게 걸립니다",
      "중소기업 우대형은 만기 한 달 전까지 중소기업에서 29개월 이상 일하고, 이직은 두 번까지여야 합니다. 모자라면 처음부터 6%로 다시 셈합니다",
      "가입한 뒤 폐업해도 우대형은 그대로입니다",
      "우대형 가운데 지방 중소기업 직원은 2027년 1월 8일까지 직접 신청 해야 25%를 받습니다. 놓치면 15%입니다", // '직원의 25%는 … 신청해야' 로 쓰면 직원 넷 가운데 하나로 읽힌다
      "법이 정한 가입 기한은 2028년 말입니다",
      "청년도약계좌가 있는 사람(갈아타기는 아래), 직전 3년 안에 금융소득종합과세 대상(이자·배당 연 2,000만원 초과)이었던 사람",
      "일반형은 6% 그대로입니다. 우대형은 12%에서 15%로, 소득이 높아 기여금이 없던 사람은 6%로 저절로 오릅니다",
      "맞벌이 부부 둘만 살면 우대형의 가구 소득 기준이 중위소득 150%에서 200%로 올라갑니다",
      "아르바이트 경력이 있어도 그 회사 전의 고용보험 기간이 1년이 안 되면 신규 취업자로 봅니다",
    ]) expect(text, s).toContain(s);
  });

  it("해지·갈아타기·군인 — 답과 예외", () => {
    for (const s of [
      "3년을 채우지 못하면 기여금을 받지 못합니다",
      "퇴직, 폐업, 3개월 이상 입원, 해외이주 때문이면 기여금과 비과세를 지킵니다",
      "결혼, 출산, 집 구입은 아직 들어 있지 않습니다. 정부는 이런 사유를 넓히는 방안을 2027년 3월에 내놓을 계획입니다",
      "1차와 2차 때는 나이와 소득이 조건에 맞으면 옮길 수 있었습니다", // 만 34세를 넘긴 도약계좌 가입자는 옮길 수 없다(금융위원회 87820 문답)
      "미래적금 계좌를 열기 전에 해지하면 옮길 수 없고, 3년이 안 된 도약계좌는 기여금과 비과세도 잃습니다",
      "복무 중에도 가입하고, 장병내일준비적금과 함께 넣을 수 있습니다",
      "대학생과 무직 : 2차까지는 직전 해 소득이 있어야 했지만, 3차부터는 없어도 됩니다",
      "12개월 만에 해지했다면 6%가 4%가 됩니다",
      "도약계좌가 만기가 된 뒤에 가입할 수 있나요? — 2026년 규정으로는 안 됩니다. 첫 만기는 2028년 7월입니다",
    ]) expect(text, s).toContain(s);
    expect((6 * (36 - 12)) / 36).toBe(4);
  });

  it("해가 바뀌면 틀리는 말, 옛 글의 말, 도약계좌 가입 권유가 없다", () => {
    const all = `${guide.title} ${guide.description} ${guide.metaTitle} ${guide.metaDescription} ${text}`;
    expect(all).not.toMatch(/올해|내년|작년|이번 달|곧 |현재/);
    expect(all).not.toMatch(/솔직|5,000만 만들기|기회비용|ETF/);
    expect(all).not.toMatch(/\bNaN\b|undefined|\[object|\bnull\b|Infinity|\$\{/);
    expect(full).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });
});

describe("4) 제목·설명·카드·링크·출처", () => {
  it("검색 제목은 '청년미래적금 2027' 로 시작하고 34자 이하, 검색 설명은 80~120자, 날짜는 쓴 날", () => {
    expect(guide.metaTitle!.startsWith("청년미래적금 2027")).toBe(true);
    expect(chars(guide.metaTitle!)).toBeLessThanOrEqual(34);
    expect(chars(guide.metaDescription!)).toBeGreaterThanOrEqual(80);
    expect(chars(guide.metaDescription!)).toBeLessThanOrEqual(120);
    expect(getGuideContentDate(guide)).toBe(GUIDE_YOUTH_DAY);
    const others = new Set(koGuides.filter((g) => g.slug !== SLUG).flatMap((g) => [g.title, g.metaTitle ?? g.title]));
    expect(others.has(guide.title) || others.has(guide.metaTitle!)).toBe(false);
  });

  it("카드 글 — /guides 와 투자 분류 목록에서 밀려나는 카드보다 좁다(휴대폰에서 그 아래 광고가 내려가지 않게). '2027' 은 넣지 않는다(#2027 태그 목록에 한 장이 늘어 휴대폰에서 아래 광고가 내려간다)", () => {
    const card = guideCards.find((c) => c.slug === SLUG)!;
    expect([card.title, card.description]).toEqual(["청년미래적금 3차: 조건, 신청기간, 수령액", "19~34세, 월 50만원 3년이면 2,055만~2,423만원"]);
    expect(`${card.title} ${card.description}`).not.toContain("2027");
    expect(card.tags).toEqual(["청년도약계좌", "청년희망적금", "정부 매칭", "청년 재테크"]);
  });

  it("이어지는 주소가 모두 있고, 맡은 물음이 다른 쪽으로 이어진다. 자매 글도 이 글로 이어진다", () => {
    const known = new Set(["/", ...urlLedger.sitemap]);
    const links = new Set([...full.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]));
    for (const href of links) expect(known.has(href), href).toBe(true);
    for (const href of ["/guides/youth-leap-account-2026", "/guides/youth-3account-combination-2026", "/savings-interest-2026", "/calc/smb-income-tax-break"]) expect(links.has(href), href).toBe(true);
    for (const slug of ["youth-leap-account-2026", "youth-3account-combination-2026", "internet-bank-savings-5percent-2026", "child-lifecycle-savings-2026"]) expect(guideSupplements[slug], slug).toContain(`href="/guides/${SLUG}"`);
    expect(getGuidePrimaryCalculator(guide)).toEqual({ name: "적금 이자 계산기", href: "/savings-interest-2026" });
  });

  it("청년미래적금의 소득 기준과 중도해지를 옛 규칙으로 적은 곳이 다른 글에 없다", () => {
    expect(plain(guideSupplements["child-lifecycle-savings-2026"])).toContain("2027년 3차부터 일반형은 소득을 보지 않습니다");
    expect(guideSupplements["child-lifecycle-savings-2026"]).not.toContain("본인과 가구의 소득을 봅니다");
    expect(hasRow(guideSupplements["youth-3account-combination-2026"], ["미래적금", "3년", "기여금을 받지 못하고 이자에 세금이 붙음"])).toBe(true);
  });

  it("글꼴 — 드문 글자 하나 때문에 90KB 파일을 더 받지 않는다(둘째 묶음부터)", () => {
    const rare = new Set([...koreanSubsets.extraCharacters.slice(1).join("")]);
    for (const [name, html] of [["이 글", `${guide.title} ${guide.description} ${full}`], ["도약계좌 글", `${koGuides.find((g) => g.slug === "youth-leap-account-2026")!.content} ${guideSupplements["youth-leap-account-2026"]}`]] as const) {
      expect([...new Set(plain(html))].filter((ch) => rare.has(ch)), name).toEqual([]);
    }
  });

  it("출처는 공식 자료와 그것을 실은 기사뿐이고, 확인한 날이 적혀 있다", () => {
    const urls = [...full.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(18);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.filter((url) => !url.startsWith("https://"))).toEqual([]);
    for (const url of urls) {
      expect(new URL(url.replace(/&amp;/g, "&")).hostname, url).toMatch(
        /^(www\.fsc\.go\.kr|www\.law\.go\.kr|www\.opm\.go\.kr|www\.bok\.or\.kr|www\.mohw\.go\.kr|portal\.kfb\.or\.kr|www\.kakaobank\.com|fill4young\.kinfa\.or\.kr|noti\.kinfa\.or\.kr|biz\.sbs\.co\.kr|www\.gukjenews\.com|www\.pinpointnews\.co\.kr)$/,
      );
    }
    expect(plain(below)).toContain("2026년 12월 27일 확인");
    // 청년미래적금 비과세는 제91조의25 다. 제91조의29 는 생산적금융 ISA
    expect(plain(below)).toContain("제91조의25·제129조의2");
    expect(full).not.toContain("제91조의29");
  });

  it("사이트 검색에서 카드 제목에 없는 말로도 찾고, 자주 묻는 질문이 FAQPage 로 읽힌다", () => {
    const words = searchIndex.find((e) => e.href === `/guides/${SLUG}`)!.keywords!.split("|");
    for (const w of ["청년미래적금 2027", "청년미래적금 우대형", "청년미래적금 갈아타기", "청년미래적금 대학생", "청년도약계좌 갈아타기"]) expect(words, w).toContain(w);
    for (const q of ["청년미래적금", "청년미래적금 조건", "청년미래적금 신청기간", "청년미래적금 만기 수령액", "청년미래적금 갈아타기", "청년적금"]) expect(searchEntries(q)[0]?.href, q).toBe(`/guides/${SLUG}`);
    for (const q of ["청년도약계좌 해지", "청년도약계좌 중도해지", "청년도약계좌 만기"]) expect(searchEntries(q)[0]?.href, q).toBe("/guides/youth-leap-account-2026");
    expect(extractGuideFaqs(full)).toHaveLength(6);
  });
});
