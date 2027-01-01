// /calc/bonus-dc-pension 화면 (2026-12-26 신설) — 광고 자리, 결과의 첫 문장과 안내 세 줄, 글 속 숫자, 360px 표, 쓰지 않을 말.
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/bonus-dc-pension" }));
vi.mock("@/components/AdPlacement", () => ({
  CalcResultAd: () => createElement("div", { "data-test-ad": "calc-result" }),
  GuideMidAd: () => createElement("div", { "data-test-ad": "guide-mid" }),
  InArticleAd: () => createElement("div", { "data-test-ad": "in-article" }),
}));

import BonusDcPensionClient from "@/app/calc/bonus-dc-pension/Client";
import BonusDcPensionPage, { metadata } from "@/app/calc/bonus-dc-pension/page";
import SeveranceVsPensionPage from "@/app/calc/severance-vs-pension/page";
import {
  ARTICLE_AFTER_MID_AD,
  ARTICLE_BEFORE_MID_AD,
  FAQ_ITEMS,
  LAW_SOURCES,
  NEWS_SOURCES,
} from "@/app/calc/bonus-dc-pension/article";
import { calculateBonusDcPension } from "@/lib/bonusDcPension";
import { fitPhoneTables, phoneTableMinWidth } from "@/lib/phoneTables";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const PAGE = "src/app/calc/bonus-dc-pension/page.tsx";
const CLIENT = "src/app/calc/bonus-dc-pension/Client.tsx";
const ARTICLE = "src/app/calc/bonus-dc-pension/article.ts";
const FILES = [PAGE, CLIENT, ARTICLE, "src/lib/bonusDcPension.ts"];

const decode = (html: string) => html.replace(/&amp;/g, "&").replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"');
/** 도는 숫자(Reels)는 읽는 글 하나로 — 드럼은 화면 읽기 도구와 검색이 읽지 않는 그림이고, 줄의 높이는 자리 수와 상관없이 같다 */
const undrum = (html: string) => html.replace(/<span><span class="sr-only">([^<]*)<\/span><span aria-hidden="true" class="ms-reels">(?:<i[^>]*><\/i>|<span>[^<]*<\/span>)*<\/span><\/span>/g, "$1");
const text = (html: string) => decode(undrum(html).replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
type State = Record<string, string>;
const render = (initial: State = {}) =>
  renderToStaticMarkup(createElement(BonusDcPensionClient as never, { initial } as never)).replace(/<!-- -->/g, "");
const resultOf = (html: string) => html.slice(html.indexOf('aria-label="계산 결과"'), html.indexOf('data-test-ad="calc-result"'));

const page = renderToStaticMarkup(createElement(BonusDcPensionPage));
const pageText = text(page);
const defaults = render();

describe("광고 자리 — /calc/severance-vs-pension 과 같다", () => {
  const adTags = (file: string) => [...read(file).matchAll(/<(\w*Ads?|CoupangBanner|AffiliateSlot|OfferSlot)\b/g)].map((m) => m[1]);
  const adsIn = (html: string) => [...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);

  it("같은 컴포넌트가 같은 순서로 하나씩: 결과 바로 아래, 글 가운데, 글과 질문 사이", () => {
    const sibling = "src/app/calc/severance-vs-pension";
    expect(adTags(CLIENT)).toEqual(adTags(`${sibling}/Client.tsx`));
    expect(adTags(PAGE)).toEqual(adTags(`${sibling}/page.tsx`));
    const order = ["calc-result", "guide-mid", "in-article"];
    expect(adsIn(renderToStaticMarkup(createElement(SeveranceVsPensionPage)))).toEqual(order);
    expect(adsIn(page)).toEqual(order);
  });

  it("입력 → 결과 → 광고 → 글 → 광고 → 글 → 광고 → 질문 → 안내 → 관련 계산기", () => {
    const marks = [
      'id="bdc-salary"', 'aria-label="계산 결과"', 'data-test-ad="calc-result"', "성과급을 퇴직연금(DC)에 넣으면 그해의", "연봉이 달라지면</h2>",
      'data-test-ad="guide-mid"', "성과급이 나온 해의 명세서</h2>", "넣기 전에 따져 볼 것</h2>", 'data-test-ad="in-article"',
      "자주 묻는 질문</h2>", "법령(국가법령정보센터)", 'data-msy-module="related-calc"',
    ];
    const at = marks.map((mark) => page.indexOf(mark));
    for (const [i, position] of at.entries()) expect(position, marks[i]).toBeGreaterThan(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it("결과 상자와 광고 사이에 다른 것이 없다", () => {
    expect(page).toMatch(/<\/ul><\/section><div data-test-ad="calc-result"><\/div>/);
  });
});

describe("결과 — 첫 문장이 답이다", () => {
  it("기본값: 적립 쪽이 약 727만원 더 남습니다, 이어서 값과 안내 세 줄", () => {
    const result = resultOf(defaults);
    expect(undrum(result)).toMatch(/<p id="bdc-answer" aria-live="polite" aria-atomic="true"[^>]*>적립 쪽이 <span[^>]*>약 727만원 더 남습니다<\/span><\/p>/);
    const t = text(result);
    for (const line of [
      "2,000만원을 한 번 넣고 근속 25년에 퇴직해 한 번에 받는 경우",
      "퇴직할 때 받는 돈 1,852만원 적립금 2,000만원에서 세금 149만원을 뗀 돈",
      "건강·요양보험료가 붙는다고 보면 1,770만원",
      "현금으로 받아 굴렸을 때 1,125만원",
      "차이 +727만원",
      "지금 통장에 덜 들어오는 돈 1,125만원 한 해",
      "늘어나는 퇴직소득세 149만원 적립금의 7.4%",
      "적립금이 이만큼 줄면 현금과 같아집니다 39.3%",
      "비율은 회사 규약이 정하고 해마다 바꿀 수 없습니다.",
      "연봉과 성과급이 해마다 같고 2027년 세율이 그대로라고 본 어림값입니다. 만원 아래는 반올림해서, 더하거나 뺀 값이 1만원쯤 다를 수 있습니다.",
      "건강·요양보험료는 적립한 돈에 붙지 않는 것으로 셈했습니다. 성과급 적립을 직접 다룬 공단 안내는 찾지 못했습니다.",
    ]) expect(t, line).toContain(line);
  });

  it("현금 쪽이 더 남을 때, 넣는 돈이 없을 때, 칸이 비었을 때", () => {
    const cash = text(resultOf(render({ salary: "2500", bonus: "300", ratio: "50", tenure: "5", other: "200000" })));
    expect(cash).toMatch(/현금 쪽이 약 \d+만원 더 남습니다/);
    expect(cash).toMatch(/차이 -\d+만원/);
    expect(cash).toContain("지금도 현금 쪽이 같거나 더 남습니다");
    expect(text(resultOf(render({ ratio: "0" })))).toContain("넣는 돈이 0원이라 차이가 없습니다");
    const blanks: State[] = [{ salary: "" }, { bonus: "" }];
    for (const blank of blanks) {
      const t = text(resultOf(render(blank)));
      expect(t).toContain("연봉과 성과급을 넣으면 차이가 나옵니다");
      expect(t).toContain("퇴직할 때 받는 돈 –");
    }
    // 값이 모두 '–' 일 때 셈하다 만 비율이나 세금이 남지 않는다
    for (const blank of [{ salary: "0", bonus: "500000", ratio: "100" }, { salary: "", receive: "annuity10" }] as State[]) {
      const t = text(resultOf(render(blank)));
      expect(t).toContain("늘어나는 퇴직소득세 – 적립금 때문에 더 내는 세금");
      expect(t).not.toMatch(/적립금의 \d|연금이면/);
    }
  });

  it("근속보다 많은 해와 남은 해는 근속에 맞춘 값으로 셈하고 그렇게 했다고 알린다", () => {
    const over = text(render({ times: "30", yearsLeft: "40" }));
    expect(over).toContain("해마다 25번 넣고 근속 25년에");
    expect(over).toContain("25해로 셈합니다");
    expect(over).toContain("근속연수에 맞춰 0년으로 셈합니다");
    expect(text(defaults)).toContain("근속 안에서 25해까지");
  });

  it("칸을 벗어나면 그 칸의 글자만 맞춘다 — 근속을 잘못 쳤다가 고쳐도 친 '넣는 해'가 남아 있다", () => {
    const source = read(CLIENT);
    const settled = [...source.matchAll(/onValueChange=\{\(value\) => set\("(\w+)", value\)\}\s*onBlur=\{settle\("(\w+)"\)\}/g)].map((m) => [m[1], m[2]]);
    expect(settled).toEqual(["ratio", "tenure", "times", "yearsLeft", "returnRate"].map((key) => [key, key]));
    expect(source).toMatch(/const settle = \(key: [^)]+\) => \(\) => set\(key, String\(input\[key\]\)\);/);
    // 근속이 3년인 동안 셈과 안내는 3해, 칸에는 친 10 이 그대로
    const html = render({ times: "10", tenure: "3" });
    expect(html).toMatch(/<input (?=[^>]*id="bdc-times")(?=[^>]*value="10")[^>]*>/);
    expect(text(html)).toContain("3해로 셈합니다");
    expect(text(html)).toContain("해마다 3번 넣고 근속 3년에");
  });

  it("연금으로 받으면 세금의 몫을 적는다", () => {
    const annuity = text(resultOf(render({ receive: "annuity10" })));
    expect(annuity).toContain("퇴직해 연금으로 받는 경우(세금은 모두 70%)");
    expect(annuity).toContain("늘어나는 퇴직소득세 149만원 적립금의 7.4%, 연금이면 그 70%인 104만원만");
    expect(annuity).toContain("퇴직할 때 받는 돈 1,896만원 적립금 2,000만원에서 세금 104만원을 뗀 돈");
  });

  it("어떤 입력에서도 결과 상자의 줄 구성이 같고 깨진 값이 없다 — 아래 광고가 오르내리지 않게", () => {
    const shape = (html: string) => [...undrum(resultOf(html)).matchAll(/<(\w+)/g)].map((m) => m[1]);
    const base = shape(defaults);
    expect(base.length).toBeGreaterThan(30);
    const states: State[] = [
      { ratio: "0" }, { salary: "" }, { bonus: "" }, { times: "10", receive: "annuity21" }, { returnRate: "-20", yearsLeft: "24" },
      { salary: "2500", bonus: "300", ratio: "50", tenure: "5", other: "200000" }, { salary: "9999999", bonus: "9999999", ratio: "100", tenure: "1" },
      { salary: "3000", bonus: "1", ratio: "10" },
    ];
    for (const state of states) {
      const html = render(state);
      expect(shape(html), JSON.stringify(state)).toEqual(base);
      expect(html, JSON.stringify(state)).not.toMatch(/NaN|undefined|Infinity|null/);
    }
  });
});

describe("입력 — 휴대폰에서 치기 쉽고, 이름과 상태를 읽을 수 있다", () => {
  it("칸 여덟 개에 모두 라벨이 있고, 금액은 만원 단위, 숫자 자판을 띄운다", () => {
    const all = [...defaults.matchAll(/<input [^>]*>/g)].map((m) => m[0]);
    const inputs = all.filter((input) => !input.includes('type="range"'));
    expect(inputs).toHaveLength(8);
    // 연봉·성과급·근속·넣는 해의 칸 밑 막대 넷(2027-01-01) — 같은 값을 치는 칸이 옆에 있어 키보드와 화면 읽기 도구에는 내놓지 않는다
    const sliders = all.filter((input) => input.includes('type="range"'));
    expect(sliders).toHaveLength(4);
    for (const slider of sliders) expect(slider).toMatch(/(?=.*aria-hidden="true")(?=.*tabindex="-1")/i);
    for (const input of inputs) {
      const id = /\bid="([^"]+)"/.exec(input)![1];
      expect(defaults, id).toContain(`<label for="${id}"`);
      expect(input, id).toMatch(/inputMode="(numeric|decimal)"/i);
    }
    expect(defaults.match(/>만원<\/span>/g)).toHaveLength(3);
    const value = (id: string) => new RegExp(`id="${id}"[^>]*value="([^"]*)"|value="([^"]*)"[^>]*id="${id}"`).exec(defaults)?.slice(1).find(Boolean);
    expect(["bdc-salary", "bdc-bonus", "bdc-ratio", "bdc-tenure", "bdc-times", "bdc-years-left", "bdc-return"].map(value)).toEqual(
      ["10,000", "10,000", "20", "25", "1", "0", "0"],
    );
    // 다른 퇴직금은 연봉과 근속을 따라가고(1억원 ÷ 12 × 25년), 직접 넣으면 그 값이다
    expect(value("bdc-other")).toBe("20,833");
    expect(render({ salary: "6000", tenure: "10" })).toContain('value="5,000"');
    expect(render({ other: "3000" })).toContain('value="3,000"');
  });

  it("비율·받는 방법·수익률 단추는 묶음 이름과 눌린 상태가 있다", () => {
    expect(defaults.match(/role="group"/g)).toHaveLength(3);
    expect([...defaults.matchAll(/aria-pressed="true"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => text(m[1]).trim())).toEqual(["20%", "한 번에 퇴직소득세 전부", "0%"]);
    expect(defaults.match(/aria-pressed="false"/g)).toHaveLength(3 + 3 + 3);
    expect(render({ ratio: "15" }).match(/aria-pressed="true"/g)).toHaveLength(2); // 규약 비율을 직접 넣으면 눌린 비율 단추가 없다
    expect(defaults).toContain('<details class="group');
    expect(defaults).not.toMatch(/<details[^>]*\sopen/);
  });

  it("계측은 공용 훅 하나 — 금액을 보내지 않는다", () => {
    const source = read(CLIENT);
    expect(source).toContain('calcType: "bonus_dc_pension"');
    expect(source.match(/\{\.\.\.measurement\.inputProps\}/g)).toHaveLength(1);
    expect(source.match(/ref=\{measurement\.resultRef\}/g)).toHaveLength(1);
    expect(source).not.toMatch(/trackEvent\(|window\.gtag|\bfetch\(|localStorage|sessionStorage/);
  });
});

describe("글 — 숫자는 계산기 함수에서 나온다", () => {
  const before = text(ARTICLE_BEFORE_MID_AD);
  const after = text(ARTICLE_AFTER_MID_AD);

  it("첫 문단과 첫 표", () => {
    expect(before).toContain("2,000만원을 현금으로 받으면 약 1,125만원이 남고, 넣어 두면 근속 25년에 퇴직할 때 약 1,852만원을 받습니다(2027년 요율, 수익률 0%)");
    for (const row of [
      "지금 떼는 소득세·지방소득세 773만원 0원",
      "지금 떼는 건강·요양·고용보험료 102만원 0원",
      "퇴직할 때 늘어나는 퇴직소득세 없음 149만원",
      "손에 남는 돈 1,125만원 1,852만원",
      "연금으로 나눠 받으면 (10년째까지) - 1,896만원",
    ]) expect(before, row).toContain(row);
    // 계산기가 보여 주는 39.3% 와 같은 값 — 39% 라고 쓰면 39.1% 줄었을 때 틀린 말이 된다
    expect(before).toContain("적립금이 39.3%보다 더 줄면 현금으로 받은 것보다 적게 남습니다");
    // 2,000 − 149 = 1,851 인데 표는 1,852만원이다(1,851만 5,000원의 반올림)
    expect(before).toContain("이 글의 금액은 만원으로 반올림한 값이라, 더하면 1만원쯤 다를 수 있습니다");
  });

  it("여러 해·짧은 근속과 연봉별 표", () => {
    for (const row of [
      "넣는 해 10해 5해 1해",
      "넣은 돈 2억원 3,750만원 7,410만원",
      "현금이면 세후 1억 1,246만원 2,775만원 4,176만원",
      "늘어나는 퇴직소득세 2,272만원 (11.4%) 273만원 (6.9%) 1,474만원 (19.9%)",
      "퇴직할 때 한 번에 1억 7,728만원 3,709만원 5,936만원",
      "수익률은 가운데 칸만 연 3%이고 나머지는 0%입니다",
      "가운데 칸은 적립금이 3,982만원으로 불어난 뒤의 값",
      "6,000만원 379만원 24.1% 487만원 2.6%",
      "8,000만원 356만원 28.8% 467만원 6.6%",
      "1억원 352만원 29.6% 463만원 7.4%",
      "1억 5,000만원 296만원 40.9% 427만원 14.5%",
      "연봉 6,000만원은 국민연금 상한(연 7,908만원)보다 낮아, 현금에서 빠지는 비율에 국민연금 보험료 5%(2027년 본인 몫)가 들어 있습니다.",
    ]) expect(before, row).toContain(row);
    // 위 문장의 근거: 네 연봉 가운데 6,000만원에서만 적립한 500만원에 국민연금 5% 가 붙는다
    const pension = [60_000_000, 80_000_000, 100_000_000, 150_000_000].map((salary) => {
      const r = calculateBonusDcPension({ salary, bonus: 10_000_000, ratio: 50, times: 1, tenure: 20 });
      return r.allCash.pensionDelta - r.afterDeposit.pensionDelta;
    });
    expect(pension).toEqual([250_000, 0, 0, 0]);
  });

  it("명세서 표와 질문의 답", () => {
    for (const row of [
      "소득세·지방소득세 3,507만원 2,734만원",
      "건강·요양보험료 409만원 328만원",
      "고용보험료 100만원 80만원",
      "통장에 들어오는 돈 5,983만원 4,859만원",
      "상한(연 7,908만원)",
      "2,000만원에 약 82만원입니다",
    ]) expect(after, row).toContain(row);
    // 회사 소식은 매체와 날짜를 함께 적는다
    expect(after).toContain("직원 약 80%가 신청했습니다(SBS Biz 2026년 1월 27일)");
    expect(after).toContain("성과배분금의 5~30%를 넣게 했고, 2026년 11월에 준 1차분에서 4,027명이 골랐습니다(시사저널e 2026년 12월 15일)");
    expect(FAQ_ITEMS).toHaveLength(5);
    expect(FAQ_ITEMS[4].answer).toContain("2,000만원을 한 번 넣을 때 7.4%, 10해 넣어 2억원이 되면 11.4%입니다");
  });

  it("표 네 개가 360px 화면에서 옆으로 밀지 않고 들어간다", () => {
    const html = ARTICLE_BEFORE_MID_AD + ARTICLE_AFTER_MID_AD;
    const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
    expect(tables).toHaveLength(4);
    for (const table of tables) {
      expect(table).toMatch(/^<table class="ms-(?:tight-table|fit-360) /);
      expect(phoneTableMinWidth(table)!).toBeLessThanOrEqual(360 - 32 - 2); // main 의 px-4 두 쪽 + 테두리
    }
    expect(html).not.toContain("overflow-x-auto");
    expect(fitPhoneTables(html, 32)).toBe(html);
  });

  it("'5~30%를' 같은 말은 % 뒤에서 줄이 갈라지지 않는다", () => {
    const html = ARTICLE_BEFORE_MID_AD + ARTICLE_AFTER_MID_AD;
    const whole = html.match(/<span class="whitespace-nowrap">[\d.,~]+%[가-힣]+<\/span>/g) ?? [];
    expect(whole.length).toBeGreaterThan(5);
    expect(html.match(/%[가-힣]/g)).toHaveLength(whole.length);
  });

  it("글 안의 링크는 있는 쪽으로 가고, 근거는 법령정보센터와 언론 보도다", () => {
    const hrefs = [...(ARTICLE_BEFORE_MID_AD + ARTICLE_AFTER_MID_AD).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["/calc/severance-vs-pension", "/insights/bonus-payout-history-2026", "/calc/sk-hynix-bonus"]);
    for (const href of hrefs) expect(existsSync(`src/app${href}/page.tsx`), href).toBe(true);
    for (const { url } of LAW_SOURCES) expect(url).toMatch(/^https:\/\/www\.law\.go\.kr\/법령\//);
    for (const { url } of NEWS_SOURCES) expect(url).toMatch(/^https:\/\//);
    for (const { url } of [...LAW_SOURCES, ...NEWS_SOURCES]) expect(decode(page), url).toContain(`href="${url}"`);
  });
});

describe("제목·질문·쓰지 않을 말", () => {
  it("제목과 설명, 질문 구조화 데이터", () => {
    expect((metadata.title as { absolute: string }).absolute).toBe("성과급 퇴직연금(DC) 계산기 — 현금과 세금 비교 | 머니샐러리");
    expect(String(metadata.description)).toContain("2027년 세율과 보험료율, 퇴직소득세");
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
    expect(metadata.alternates?.canonical).toBe("https://www.moneysalary.com/calc/bonus-dc-pension");
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, never>);
    expect(ld.map((item) => item["@type"])).toEqual(["SoftwareApplication", "BreadcrumbList", "FAQPage"]);
    expect((ld[2].mainEntity as { name: string }[]).map((q) => q.name)).toEqual(FAQ_ITEMS.map((item) => item.question));
    expect(page.match(/<h1/g)).toHaveLength(1);
  });

  it("질문은 닫혀 있고 답은 화면에 그대로 있다", () => {
    const faq = page.slice(page.indexOf("자주 묻는 질문</h2>"));
    expect(faq.match(/<details/g)).toHaveLength(5);
    expect(page).not.toMatch(/<details[^>]*\sopen/);
    for (const { question, answer } of FAQ_ITEMS) {
      expect(pageText).toContain(question);
      expect(pageText).toContain(answer);
    }
  });

  it("무조건 유리하다, 개인이 비율을 고른다, 금융회사 권유, 해가 바뀌면 틀리는 말이 없다", () => {
    const t = `${pageText} ${String(metadata.description)}`;
    expect(t).not.toMatch(/무조건|반드시 유리|꼭 넣/);
    expect(t).not.toMatch(/비율(?:은|을|도)? ?(?:자유롭게|마음대로|직접 정)/);
    expect(t).not.toMatch(/올해|내년|작년|이번 달/);
    expect(t).not.toMatch(/미래에셋|삼성증권|한국투자증권|신한투자|KB증권|NH투자증권|키움/);
    expect(t).toContain("비율은 개인이 바꿀 수 없습니다.");
    expect(t).toContain("특별경영성과급은 자사주로 주기 때문에 넣을 수 없다고 보도됐습니다");
  });

  it("금액을 손으로 적지 않는다 — 요율은 정본 상수, 표의 값은 함수", () => {
    for (const file of FILES) expect(read(file), file).not.toMatch(/0\.03595|1\.139|0\.05\b|7,908|79_080_000/);
    expect(read(ARTICLE)).not.toMatch(/1,852|1,125|773만원|1억 ?1,246/);
  });

  it("모든 글자가 사이트 글꼴 안에 있다", () => {
    const fonts = read("src/app/fonts/siteFonts.generated.ts");
    const known = new Set<number>();
    for (const [, value] of fonts.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)) {
      for (const part of value.split(",")) {
        const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
        for (let c = first; c <= last; c++) known.add(c);
      }
    }
    // '▾' 는 다른 계산기의 접는 상자와 같은 장식(aria-hidden)이라 기기 글꼴로 그려도 된다
    const all = FILES.slice(0, 3).map(read).join("").replace(/^\s*(?:\/\/|\*|\/\*|\{\/\*).*$/gm, "").replaceAll("▾", "");
    expect([...new Set([...all].filter((ch) => ch.codePointAt(0)! > 127 && !known.has(ch.codePointAt(0)!)))]).toEqual([]);
  });
});
