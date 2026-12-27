// 처우협의·연봉협상 메일 글(salary-negotiation-script-2026)과 연차수당 세금 글(annual-leave-refund-2026) — 2026-12-27 새로 씀.
//
// 지키는 것
//  1) 메일은 여덟 통이고, 제목 줄·인사·채울 괄호가 있으며, 표의 링크가 모두 그 메일로 간다. 인용문 안에 <p> 를 쓰지 않는다(큰따옴표가 그려진다).
//  2) 연차수당의 세전·세후는 2027년 요율로 손으로 셈한 값과 같다. 고용보험 요율이 바뀌면 여기서 걸리니 카드 글과 검색 설명의 숫자도 함께 고친다.
//  3) 법의 답에는 예외가 함께 있다. 근거가 없던 말(15~20% 위로 부르기, 1주일 안)은 되살아나지 않는다.
//  4) 제목·설명의 길이, 카드에 넣지 않을 말, 이어지는 주소, 출처.
import { describe, expect, it } from "vitest";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import * as S from "@/data/payRaiseStats";
import { calcVacationPay } from "@/lib/vacationPay";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { getGuidePrimaryCalculator } from "@/lib/guidePrimaryCalculator";
import { GUIDE_WORDS_DAY } from "@/lib/guideContentRevisions.season2027";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import { LEAVE_PAY_DAYS, LEAVE_PAY_EXAMPLE, LEAVE_PAY_MONTHLY, leavePay2027, manCheon } from "@/lib/guides/leavePayFigures2027";
import { guideSupplements } from "@/lib/guides/supplements";
import { SETTLED_RESPONDENTS_2024, SETTLED_SITES_2024 } from "@/lib/guides/supplements-words-2027";
import { searchIndex } from "@/lib/searchIndex";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import urlLedger from "../../../scripts/url-ledger.snapshot.json";

const MAIL = "salary-negotiation-script-2026";
const LEAVE = "annual-leave-refund-2026";
const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
/** 본문 + 광고 아래 보강 */
const full = (slug: string) => `${guide(slug).content}\n${guideSupplements[slug]}`;
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const chars = (s: string) => [...s].length;
const rowsOf = (html: string) => [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));
const hasRow = (html: string, cells: readonly string[]) => rowsOf(html).some((row) => row.length === cells.length && row.every((c, i) => c === cells[i]));

describe("1) 메일 — 그대로 복사해 괄호만 채운다", () => {
  const boxes = [...full(MAIL).matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/g)].map((m) => m[1]);
  const mails = boxes.filter((b) => b.includes("제목: "));

  it("여덟 통이고 제목이 서로 다르며, 줄마다 <div> 다", () => {
    expect(mails).toHaveLength(8);
    expect(guide(MAIL).metaDescription).toContain("예시 8가지입니다");
    const subjects = mails.map((m) => plain(m.match(/<div><strong>제목: ([\s\S]*?)<\/strong><\/div>/)![1]));
    expect(new Set(subjects).size).toBe(8);
    for (const s of subjects) expect(s, s).toMatch(/\((직무, )?이름\)$/);
    for (const b of boxes) {
      expect(b).not.toMatch(/<p\b/); // 글 스타일이 인용문의 <p> 앞뒤에 큰따옴표를 그린다
      expect(b.replace(/<\/?(div|strong)>|<br>/g, "")).not.toMatch(/[<>]/);
    }
  });

  it("짧고, 채울 괄호와 끝인사가 있다", () => {
    for (const m of mails) {
      const text = plain(m);
      expect(chars(text), text.slice(0, 30)).toBeLessThanOrEqual(300);
      expect(text, text.slice(0, 30)).toMatch(/\(이름\) 드림( \(연락처\))?$/);
      expect((text.match(/\([^)]+\)/g) ?? []).length, text.slice(0, 30)).toBeGreaterThanOrEqual(4);
      expect(text, text.slice(0, 30)).not.toMatch(/귀사|상기|하기와|바랍니다만|올림|첨부드리오니/); // 사람이 쓰는 말로
    }
    // 처우협의 답장에는 첫 문장이 말한 세 가지(금액의 기준·입사할 수 있는 날·언제까지 답할지)가 다 있다
    const reply = plain(mails[0]);
    for (const s of ["계약연봉 (0,000)만원", "원천징수 총급여 (0,000)만원", "입사 가능일: (0월 0일)부터", "(0)일 안에 답변드리겠습니다"]) expect(reply, s).toContain(s);
  });

  it("보낸 사람에게 불리하게 쓰일 말과 윗사람처럼 들리는 말이 없고, 금액에는 기준이 붙는다", () => {
    const texts = boxes.map(plain);
    expect(texts).toHaveLength(10); // 메일 여덟 통 + 신입의 희망 연봉 한 줄 + 입사 포기 문자
    for (const text of texts) {
      // 회사가 쓴 돈이나 어긴 약속을 스스로 적지 않는다(손해배상 다툼), 금액을 듣기 전에 '따르겠다'고 하지 않는다
      expect(text, text.slice(0, 30)).not.toMatch(/자리까지 준비|약속을 지키지|약속을 어|손해|따르겠습니다|편하게 말씀|봐 주세요/);
      if (text.includes("(0,000)만원")) expect(text, text.slice(0, 30)).toMatch(/계약연봉/);
    }
    // 이유를 채워 넣는 자리는 있어도, 가족이나 다른 회사를 이유로 정해 두지 않는다
    expect(texts.join(" ")).not.toMatch(/가족|타사/);
    expect(full(MAIL)).toContain("이유는 '개인 사정'이라고만 적어도 됩니다");
    expect(full(MAIL)).toContain("신입이거나 회사가 묻지 않았다면 현재 연봉 줄은 빼세요");
    expect(full(MAIL)).toContain("실제로 받은 제안일 때만 쓰세요");
  });

  it("표와 글의 #링크가 모두 있는 자리로 간다", () => {
    const html = full(MAIL);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const targets = new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]));
    expect(targets.size).toBe(9);
    for (const t of targets) expect(ids, t).toContain(t);
    // 메일 여덟 통의 제목마다 표에서 바로 갈 수 있다
    expect([...targets].filter((t) => t.startsWith("mail-"))).toHaveLength(8);
  });
});

describe("2) 연차수당 — 세전·세후 금액", () => {
  /** 손 계산 — 총급여 → 결정세액(본인 공제, 4대보험료 공제, 근로소득세액공제). 총급여 3,300만~5,500만원, 과세표준 1,400만~5,000만원 구간 */
  const handTax = (gross: number) => {
    const work = gross <= 45_000_000 ? 7_500_000 + (gross - 15_000_000) * 0.15 : 12_000_000 + (gross - 45_000_000) * 0.05;
    const health = gross * 0.03595;
    const base = gross - work - 1_500_000 - gross * 0.05 - (health + health * 0.139 + gross * 0.009);
    expect(base).toBeGreaterThan(14_000_000);
    expect(base).toBeLessThan(50_000_000);
    const tax = 840_000 + (base - 14_000_000) * 0.15;
    const limit = Math.max(740_000 - (gross - 33_000_000) * 0.008, 660_000);
    return tax - Math.min(715_000 + (tax - 1_300_000) * 0.3, limit);
  };

  it("2027년 요율이 손 계산에 쓴 값과 같다", () => {
    expect(INSURANCE_RATES_2027).toMatchObject({ NATIONAL_PENSION: 0.05, HEALTH_INSURANCE: 0.03595, LONG_TERM_CARE_RATIO: 0.139, EMPLOYMENT_INSURANCE: 0.009, LOCAL_INCOME_TAX_RATIO: 0.1 });
  });

  it("하루치·공제·세후가 손으로 셈한 값과 몇 원 안에서 같다", () => {
    for (const pay of LEAVE_PAY_MONTHLY) {
      for (const days of LEAVE_PAY_DAYS) {
        const f = leavePay2027(pay, days);
        const name = `월급 ${pay} · ${days}일`;
        const gross = Math.round((pay / 209) * 8 * days);
        const tax = (handTax(pay * 12 + gross) - handTax(pay * 12)) * 1.1;
        expect(f.gross, name).toBe(gross);
        expect(Math.abs(f.tax - tax), name).toBeLessThan(5);
        expect(Math.abs(f.pension - gross * 0.05), name).toBeLessThan(3);
        expect(Math.abs(f.health - gross * 0.03595 * 1.139), name).toBeLessThan(3);
        expect(Math.abs(f.employment - gross * 0.009), name).toBeLessThan(3);
        expect(f.deductions, name).toBe(f.tax + f.pension + f.health + f.employment);
        expect(f.net, name).toBe(f.gross - f.deductions);
      }
    }
  });

  it("글의 표·첫 문장·카드·검색 설명의 숫자", () => {
    const table = [["5일", "57만 4천 → 44만 1천원", "76만 6천 → 58만 2천원"], ["10일", "114만 8천 → 88만 1천원", "153만 1천 → 116만 3천원"], ["15일", "172만 2천 → 132만 2천원", "229만 7천 → 174만 5천원"]];
    const body = guide(LEAVE).content;
    for (const row of table) expect(hasRow(body, row), row.join(" ")).toBe(true);
    expect(plain(body)).toContain("월급 300만원이면 10일치 114만 8천원에서 88만 1천원 쯤 남습니다(2027년 요율)");
    // 카드와 검색 설명은 손으로 적은 숫자다
    expect(Math.round(LEAVE_PAY_EXAMPLE.gross / 10_000)).toBe(115);
    expect(Math.round(LEAVE_PAY_EXAMPLE.net / 10_000)).toBe(88);
    for (const text of [guide(LEAVE).description, guide(LEAVE).metaDescription!]) {
      expect(text).toContain("10일치 약 115만원");
      expect(text).toContain("88만원쯤");
    }
    // 광고 아래 표 — 네 줄을 더하면 빠지는 돈 전부
    const below = guideSupplements[LEAVE];
    const { tax, employment, health, pension } = LEAVE_PAY_EXAMPLE;
    for (const [name, won, when] of [["소득세, 지방소득세", tax, "받는 달에 먼저 떼고 연말정산에서 맞춤"], ["고용보험", employment, "받는 달"], ["건강보험, 장기요양", health, "다음 해에 보험료를 정산할 때"], ["국민연금", pension, "다음 해 7월부터 1년 동안 나눠서"]] as const) {
      expect(hasRow(below, [name, `${manCheon(won)}원`, when]), name).toBe(true);
    }
    expect(plain(below)).toContain("하루 약 11만 4,800원입니다");
    // 세전에서 빠지는 비율 — 2027년 요율로 셈한 값(23.3%, 24.0%)
    expect(plain(below)).toContain("모두 더하면 26만 7천원으로 세전 금액의 23%쯤입니다. 월급 400만원이면 24%쯤입니다");
  });

  it("연차수당 계산기(/calc/vacation-pay)와 세전이 같고, 세후는 요율 연도만 다르다", () => {
    for (const pay of LEAVE_PAY_MONTHLY) {
      for (const days of LEAVE_PAY_DAYS) {
        const calc = calcVacationPay(pay * 12, days);
        const f = leavePay2027(pay, days);
        expect(calc.grossPay).toBe(f.gross);
        // 현행 요율이 2027년이 되면 계산기와 글이 한 원까지 같다
        if (CURRENT_RATES_YEAR === 2027) expect(calc.net).toBe(f.net);
        else expect(Math.abs(calc.net - f.net)).toBeLessThan(f.gross * 0.005);
      }
    }
  });

  it("금액 쓰기", () => {
    expect([0, 9_000, 10_335, 100_400, 574_163, 1_000_000, 1_148_325].map(manCheon)).toEqual(["0", "9천", "1만", "10만", "57만 4천", "100만", "114만 8천"]);
  });
});

describe("3) 답과 예외를 함께 적는다", () => {
  const mail = plain(full(MAIL));
  const leave = plain(full(LEAVE));

  it("수락·거절·취소의 법", () => {
    for (const s of [
      "제안에 기한이 있으면 수락하는 답이 그날까지 도착해야 합니다(민법 제528조)",
      "받은 제안을 거절하고 새로 제안한 것으로 봅니다(민법 제534조)",
      "원칙적으로 해고가 아님",
      "직원 5명 이상인 회사라면 취소된 날부터 3개월 안에 노동위원회에 구제를 신청할 수 있습니다",
      "출근일을 말한 것만으로는 계약이 아니라고 본 판결도 있습니다",
      "미리 정하는 약속은 법이 금지합니다(근로기준법 제20조)",
      "회사가 실제로 손해를 입었다면 민사로 청구할 수는 있습니다",
      "기간을 정한 계약직은 부득이한 사유가 있어야 중간에 끝낼 수 있습니다(민법 제661조)",
      "공고의 조건이 곧바로 내 계약 조건이 되는 것은 아니기 때문입니다",
      "직원 30명 이상인 회사가 정당한 이유 없이 공고보다 나쁘게 바꾸는 것은 법으로 금지됩니다(채용절차법 제4조)",
      "조건을 정하기 전에 취소됐다면 해고로 다투기는 어렵습니다. 그 때문에 손해를 입었다면 민사로 배상을 요구할 수 있습니다",
      "회사가 바로 받아들이지 않으면 계약이 끝나기까지 한 달 넘게 걸릴 수 있으니",
    ]) expect(mail, s).toContain(s);
  });

  it("연봉협상 시기는 조사 값이고, 없는 통계는 없다고 쓴다", () => {
    const total = (to: number) => SETTLED_SITES_2024.slice(0, to).reduce((n, x) => n + x, 0);
    const pct = (sites: number) => Number(((sites / SETTLED_RESPONDENTS_2024) * 100).toFixed(1));
    expect(SETTLED_RESPONDENTS_2024).toBe(S.SETTLED_BY_MONTH_2024.respondents);
    expect([pct(total(1)), pct(total(3)), pct(total(6))]).toEqual([S.SETTLED_BY_MONTH_2024.january, S.SETTLED_BY_MONTH_2024.untilMarch, S.SETTLED_BY_MONTH_2024.untilJune]);
    for (const row of [["1월", "42.8%", "42.8%"], ["2월", "6.8%", "49.6%"], ["3월", "13.3%", "62.9%"], ["4~6월", "14.8%", "77.7%"], ["7~11월", "14.6%", "92.3%"], ["12월", "6.1%", "98.4%"]]) expect(hasRow(guideSupplements[MAIL], row), row[0]).toBe(true);
    expect(mail).toContain("중소기업이나 신입, 1년차만 따로 낸 공식 통계는 찾지 못했습니다");
  });

  it("퇴사·체불·촉진", () => {
    for (const s of [
      "퇴사한 날부터 14일 안 에 받아야 합니다. 더 늦추려면 서로 합의해야 합니다(근로기준법 제36조)",
      "퇴사 전에 연차를 소진할지는 직원이 정합니다. 사업에 큰 지장이 없으면 회사는 신청한 날에 쉬게 해야 합니다(제60조)",
      "5인 미만 회사는 계약서나 회사 규칙으로 약속했을 때만 줄 의무가 있습니다",
      "퇴사하고 14일이 지나면 연 20%의 지연이자가 붙습니다(제37조)",
      "딱 1년(365일)만 일하면 15일은 생기지 않습니다",
      "국민연금은 앞 해 소득으로 정해 내므로 퇴사할 때 받은 수당에는 더 붙지 않습니다",
      "2027년 1월에 받아도 2026년 소득이고, 2026년 귀속 연말정산에 들어갑니다",
      "정한 휴가일이 오기 전에 퇴사했을 때",
      "퇴사할 때 입사일 기준으로 다시 계산한다는 회사 규칙이 있으면 달라집니다(고용노동부 임금근로시간정책팀-489)",
      "수당을 주는 대상 기간이 두 해에 걸쳐 있으면 해마다 나눠 넣습니다(소득세 집행기준 24-49-3)",
    ]) expect(leave, s).toContain(s);
    for (const row of [["12월 31일까지 쓰는 연차", "7월 1일~10일", "10월 31일까지"], ["7월 1일 입사자의 첫해 연차 9일", "4월 1일~10일", "5월 31일까지"], ["그 사람의 나머지 2일", "6월 1일~5일", "6월 20일까지"]]) expect(hasRow(guideSupplements[LEAVE], row), row[0]).toBe(true);
  });

  it("근거 없던 말과 지나면 틀리는 말이 없다", () => {
    const all = [MAIL, LEAVE].map((s) => `${guide(s).title} ${guide(s).description} ${guide(s).metaTitle} ${guide(s).metaDescription} ${plain(full(s))}`).join("\n");
    expect(all).not.toMatch(/15~20%|10~20%|15~30%|절대 먼저 숫자|1주일 안에|골든 룰|몸값|카운터오퍼/);
    expect(all).not.toMatch(/올해|내년|이번 달|다음 달부터|곧 /);
    expect(all).not.toMatch(/\bNaN\b|undefined|\[object|\bnull\b|Infinity|\$\{/);
  });
});

describe("4) 제목·설명·카드·링크·출처", () => {
  it("검색 제목은 찾는 말로 시작하고 34자 이하, 검색 설명은 80~120자, 다른 글과 겹치지 않는다", () => {
    const others = koGuides.filter((g) => g.slug !== MAIL && g.slug !== LEAVE);
    const titles = new Set(others.flatMap((g) => [g.title, g.metaTitle ?? g.title]));
    for (const [slug, starts] of [[MAIL, "처우협의 메일 답장 예시"], [LEAVE, "연차수당 세금"]] as const) {
      const g = guide(slug);
      expect(g.metaTitle!.startsWith(starts), g.metaTitle).toBe(true);
      expect(chars(g.metaTitle!)).toBeLessThanOrEqual(34);
      expect(chars(g.title)).toBeLessThanOrEqual(34);
      expect(chars(g.metaDescription!)).toBeGreaterThanOrEqual(80);
      expect(chars(g.metaDescription!)).toBeLessThanOrEqual(120);
      expect(titles.has(g.title) || titles.has(g.metaTitle!), slug).toBe(false);
      expect(getGuideContentDate(g)).toBe(GUIDE_WORDS_DAY);
    }
  });

  it("카드 글 — /guides 첫 쪽의 다른 카드보다 넓지 않게 줄인 문구다. 바꾸면 목록과 관련 글 쪽의 광고 자리를 다시 잰다", () => {
    const card = (slug: string) => guideCards.find((c) => c.slug === slug)!;
    expect([card(MAIL).title, card(MAIL).description]).toEqual(["처우 협의·연봉 협상 메일 예시", "답장, 조정 요청, 수락, 거절까지 괄호만 채워 보내세요."]);
    expect([card(LEAVE).title, card(LEAVE).description]).toEqual(["연차수당 세금, 얼마 떼고 언제 받나", "10일치 약 115만원을 받으면 88만원쯤 남습니다(월 300만원 기준)."]);
    // 카드 글에 넣으면 /guides 태그 목록(?q=…)에 한 장이 늘어 아래 광고가 내려가는 낱말 — 검색 제목·설명에만 쓴다.
    // '처우협의'는 붙여 쓰면 그 태그 목록이 한 장에서 두 장이 된다(휴대폰에서 광고가 203~231px 아래로). 카드와 h1 은 띄어 쓴다
    for (const slug of [MAIL, LEAVE]) expect(`${card(slug).title} ${card(slug).description}`).not.toMatch(/월급|퇴사|입사|4대보험|실업급여|처우협의/);
  });

  it("이어지는 주소가 모두 있고, 함께 볼 쪽으로 이어진다", () => {
    const known = new Set(["/", ...urlLedger.sitemap]);
    const links = (slug: string) => new Set([...full(slug).matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]));
    for (const slug of [MAIL, LEAVE]) for (const href of links(slug)) expect(known.has(href), `${slug} → ${href}`).toBe(true);
    for (const href of ["/", "/guides/job-change-salary-jump-2026", "/salary-raise-2026", "/guides/work-contract-check-7-2026", "/guides/salary-negotiation-real-scripts-2026", "/calc/offer-compare"]) expect(links(MAIL).has(href), href).toBe(true);
    for (const href of ["/calc/vacation-pay", "/calc/annual-leave-days", "/calc/ordinary-wage", "/guides/wage-delayed-claim-2026"]) expect(links(LEAVE).has(href), href).toBe(true);
  });

  it("'내 조건으로 계산하기' 카드 — 연차수당 글은 연차수당 계산기, 메일 글은 오퍼 비교. 광고 위 카드라 이름을 바꾸면 다시 잰다", () => {
    expect(getGuidePrimaryCalculator(guide(LEAVE))).toEqual({ name: "연차수당 계산기", href: "/calc/vacation-pay" });
    expect(getGuidePrimaryCalculator(guide(MAIL)).href).toBe("/calc/offer-compare");
  });

  it("출처는 법령·정부·법원 보도이고, 확인한 날이 적혀 있다", () => {
    for (const slug of [MAIL, LEAVE]) {
      const urls = [...full(slug).matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
      expect(urls.length, slug).toBeGreaterThanOrEqual(12);
      expect(new Set(urls).size, slug).toBe(urls.length);
      for (const url of urls) expect(new URL(url).hostname, url).toMatch(/^(www\.law\.go\.kr|www\.nts\.go\.kr|taxlaw\.nts\.go\.kr|labor\.moel\.go\.kr|www\.moel\.go\.kr|kosis\.kr|www\.lawtimes\.co\.kr)$/);
      expect(plain(guideSupplements[slug])).toContain("2026년 12월 27일 확인");
    }
  });

  it("사이트 검색에서 카드 제목에 없는 말로도 찾는다", () => {
    const words = (slug: string) => searchIndex.find((e) => e.href === `/guides/${slug}`)!.keywords!.split("|");
    for (const w of ["처우협의 메일 답장", "오퍼레터 수락 메일", "입사 포기 메일", "연봉 인상 요청 메일"]) expect(words(MAIL), w).toContain(w);
    for (const w of ["퇴사 연차수당", "연차수당 지급 시기", "연차촉진제도"]) expect(words(LEAVE), w).toContain(w);
  });

  it("자주 묻는 질문이 검색용 자료(FAQPage)로도 읽힌다", () => {
    expect(extractGuideFaqs(full(MAIL))).toHaveLength(5);
    expect(extractGuideFaqs(full(LEAVE))).toHaveLength(3);
  });
});
