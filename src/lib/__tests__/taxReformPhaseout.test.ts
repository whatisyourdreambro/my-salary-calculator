// src/lib/__tests__/taxReformPhaseout.test.ts
//
// YE-06 (B43, 운영자 승인 2026-11-01 8번) — /tax-reform-2026 '2027년부터 없어지거나 줄어드는 공제'.
//   2026-12-25: 국회 통과(12/2)·공포(12/22)본으로 갱신.
//   2026-12-27: 쪽이 '2027년 달라지는 제도'로 넓어지며 세법 카드 9개도 마지막 광고 아래(ReformMore.tsx)로 내려갔다.
//   1) 섹션은 마지막 광고(HomeTopAd)·공유 버튼보다 아래에만 있고, 세법 카드(통과 완료 9·시행령 대기 1)도 그 아래에 모두 남아 있다.
//   2) 두 항목은 '국회 통과 완료' 표기와 조문 확인일을 달고, 출처로 공포된 법률 3건·국회예산정책처·정책브리핑을 단다.
//   3) 종전 수치는 정본 상수와 같다 — BIRTH_CREDIT_2026(30/50/70만원)·MARRIAGE_CREDIT_2026(50만원, 2026-12-31)·
//      CARD_RATES_2026(15/30/40%)·CARD_EXTRA_LIMIT_2026(300/200만원). 개정 수치(추가공제 한도 200/100만원)는
//      조세특례제한법 법률 제22152호 §126의2·부칙 §68, 출산·입양 공제 폐지는 소득세법 법률 제22151호 부칙 §21.
//   4) 출산·혼인 재정지원(대체 제도)은 금액을 지어내지 않는다 — 2026-12-27: 인구전략위원회가 12월 22일 발표한 혼인지원금 100만원과
//      신청 시기(하반기)를 발표한 곳과 날짜와 함께 적는다. 출산 쪽은 법 공포 전이라 아래 '혼인·출산 지원과 수당'에서 그렇게 밝힌다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: () => createElement("div", { "data-test-ad": "home-top" }),
  InArticleAd: () => createElement("div", { "data-test-ad": "in-article" }),
  CalcResultAd: () => createElement("div", { "data-test-ad": "result" }),
  GuideMidAd: () => createElement("div", { "data-test-ad": "guide" }),
  MultiplexAd: () => createElement("div", { "data-test-ad": "multiplex" }),
}));
vi.mock("@/components/CoupangBanner", () => ({
  default: () => createElement("div", { "data-test-ad": "coupang" }),
}));
vi.mock("@/components/RelatedCalculators", () => ({
  default: () => createElement("div", { "data-test": "related" }),
}));
vi.mock("@/components/ShareButtons", () => ({
  default: () => createElement("div", { "data-test": "share" }),
}));

import TaxReform2026Page from "@/app/tax-reform-2026/page";
import { CARD_EXTRA_LIMIT_2026, CARD_RATES_2026 } from "@/lib/cardDeduction2026";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { BIRTH_CREDIT_2026, MARRIAGE_CREDIT_2026 } from "@/lib/taxConstants2026";

const man = (won: number) => formatManwonKorean(won / 10_000);
const pct = (rate: number) => `${Math.round(rate * 100)}%`;
const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const TITLE_FAMILY = "출산·입양, 혼인 세액공제 종료";
const TITLE_TRANSIT = "신용카드 대중교통 추가공제(40%) 폐지";
const KOREA_KR = "https://www.korea.kr/news/policyNewsView.do?newsId=148969870";

const raw = renderToStaticMarkup(createElement(TaxReform2026Page));
const html = decode(raw);
const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const adAt = [...visible.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => ({ name: m[1], at: m.index ?? -1 }));
const lastAd = Math.max(...adAt.map((a) => a.at));
const sectionAt = visible.indexOf('id="reform-phaseout-heading"');
const section = visible.slice(sectionAt);
const above = visible.slice(0, lastAd);

describe("/tax-reform-2026 — 축소·전환 항목은 마지막 광고 아래에만", () => {
  it("마지막 광고는 HomeTopAd 이고, 섹션은 그 광고와 공유 버튼보다 아래다", () => {
    expect(adAt.map((a) => a.name)).toEqual(["result", "in-article", "guide", "coupang", "multiplex", "home-top"]);
    expect(adAt.at(-1)?.name).toBe("home-top");
    expect(sectionAt).toBeGreaterThan(lastAd);
    expect(visible.indexOf('data-test="share"')).toBeLessThan(sectionAt);
    expect(visible.indexOf('data-test="related"')).toBeLessThan(sectionAt);
  });

  it("광고 위에는 섹션 문구·출처와 세법 카드가 없고, 카드 12개(통과 완료 11·시행령 대기 1)는 모두 그 아래, 접힌 질문은 광고 사이의 6개뿐이다", () => {
    for (const s of [TITLE_FAMILY, TITLE_TRANSIT, "그 밖에 바뀌는 항목", "148969870", 'id="reform-phaseout-heading"', "· 국회 통과 완료", "· 시행령 대기"]) {
      expect(above).not.toContain(s);
    }
    const below = visible.slice(lastAd);
    expect(below.split("· 국회 통과 완료")).toHaveLength(12);
    expect(below.split("· 시행령 대기")).toHaveLength(2);
    expect(visible).not.toMatch(/국회 통과 필요|국회 통과 전/);
    expect((above.match(/<details/g) ?? []).length).toBe(6);
    expect(below).not.toContain("<details");
  });

  it("두 항목 모두 '국회 통과 완료' 표기를 달고, 확인일을 날짜로 보여 준다", () => {
    expect(section).toContain(`<h3 class="font-bold text-navy text-base mb-2">${TITLE_FAMILY}</h3>`);
    expect(section).toContain(`<h3 class="font-bold text-navy text-base mb-2">${TITLE_TRANSIT}</h3>`);
    expect(section.split("가족 · 국회 통과 완료")).toHaveLength(2);
    expect(section.split("연말정산 · 국회 통과 완료")).toHaveLength(2);
    expect(section).toContain('<time dateTime="2027-01-02">2027년 1월 2일</time> 법령 조문 확인'); // 12월 31일 고시·책자까지 다시 본 날
    expect(section).toContain("2026년 귀속 연말정산은 종전 기준");
  });

  it("출처 — 공포된 법률 3건·국회예산정책처·정책브리핑 링크가 섹션 안에 있다", () => {
    expect(section).toContain(`href="${KOREA_KR}"`);
    for (const law of ["소득세법/(22151,20261222)", "조세특례제한법/(22152,20261222)", "종합부동산세법/(22153,20261222)"]) {
      expect(section).toContain(`href="https://www.law.go.kr/법령/${law}"`);
    }
    expect(section).toContain("https://nabo.go.kr/ko/notice/releasesView.do?idx=9605");
    expect(section).toContain("국회예산정책처 개정세법 심의 결과(2026.12.18)"); // 발표일. 종전 화면의 12.8 은 틀린 날짜였다
  });
});

describe("/tax-reform-2026 축소·전환 항목 — 종전 수치는 정본 상수, 개정 수치는 공포본 그대로", () => {
  it("출산·입양·혼인 — 종전 30/50/70만원·혼인 1명당 50만원(2026-12-31 혼인신고분까지), 2027년 출산·입양분부터 폐지", () => {
    expect([BIRTH_CREDIT_2026.FIRST, BIRTH_CREDIT_2026.SECOND, BIRTH_CREDIT_2026.THIRD_PLUS]).toEqual([
      300_000, 500_000, 700_000,
    ]);
    expect(section).toContain(
      `출산·입양 세액공제(첫째 ${man(BIRTH_CREDIT_2026.FIRST)}, 둘째 ${man(BIRTH_CREDIT_2026.SECOND)}, 셋째 이상 ${man(BIRTH_CREDIT_2026.THIRD_PLUS)})는 2027년 출산·입양분부터 없어지고`
    );
    expect(MARRIAGE_CREDIT_2026.REGISTERED_UNTIL).toBe("2026-12-31");
    expect(section).toContain(
      `혼인세액공제(혼인신고한 해에 1명당 ${man(MARRIAGE_CREDIT_2026.AMOUNT)}, 생애 1회)는 2026년 12월 31일 혼인신고분까지로 끝납니다`
    );
    expect(section).toContain(
      "2026년에 출산·입양하거나 혼인신고했다면 2027년 1~2월 연말정산(2026년 귀속)에서 그대로 공제받습니다"
    );
    const familyCard = section.slice(section.indexOf(TITLE_FAMILY), section.indexOf(TITLE_TRANSIT));
    expect(familyCard).toContain("혼인지원금 100만원(1명 50만원)을 주고, 신청은 하반기부터 받을 예정입니다(인구전략위원회, 2026년 12월 22일)");
    expect(section).toContain('href="https://www.korea.kr/briefing/pressReleaseView.do?newsId=156794927"');
    expect(section).toContain("아이맞이지원금과 아동기본수당 (국회 의결 전)"); // 2027-01-02: 본회의를 통과하지 않아 '공포 전'이 아니라 '의결 전'
  });

  it("대중교통 — 종전 15/30/40%·추가공제 한도 300/200만원 → 200/100만원, 2027년 사용분부터", () => {
    expect([CARD_RATES_2026.CREDIT, CARD_RATES_2026.CHECK_CASH, CARD_RATES_2026.TRANSIT]).toEqual([0.15, 0.3, 0.4]);
    expect(section).toContain(
      `대중교통 사용분에 주던 ${pct(CARD_RATES_2026.TRANSIT)} 공제율이 2027년 사용분부터 없어지고 결제수단별 기본공제율(신용카드 ${pct(CARD_RATES_2026.CREDIT)}, 체크카드·현금영수증 ${pct(CARD_RATES_2026.CHECK_CASH)})로 공제합니다`
    );
    expect(section).toContain(
      `추가공제 한도는 총급여 7천만원 이하 ${man(CARD_EXTRA_LIMIT_2026.LOW_SALARY).replace("원", "")}→200만원, 초과 ${man(CARD_EXTRA_LIMIT_2026.HIGH_SALARY).replace("원", "")}→100만원으로 낮아지고`
    );
    expect(section).toContain("도서·공연·체육시설 등 30% 공제의 총급여 7천만원 이하 요건은 없어집니다");
    expect(section).toContain("2026년 사용분에는 40%가 그대로 적용됩니다");
  });

  it("FAQPage JSON-LD 는 접힌 질문 6개와 같다 (아래 글은 FAQ 가 아니다)", () => {
    const faq = [...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap((m) => {
        const parsed = JSON.parse(m[1]) as unknown;
        return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
      })
      .filter((d) => d["@type"] === "FAQPage");
    expect(faq).toHaveLength(1);
    expect((faq[0].mainEntity as unknown[]).length).toBe(6);
  });

  it("page.tsx 소스에서도 모든 광고 태그가 아래 글(ReformMore)보다 앞에 있고, 아래 글에는 광고 태그가 없다", () => {
    const AD_TAG = /<(HomeTopAd|InArticleAd|CalcResultAd|GuideMidAd|MultiplexAd|Display2Ad|CoupangBanner|OfferSlot)\b/g;
    const src = readFileSync(resolve(process.cwd(), "src/app/tax-reform-2026/page.tsx"), "utf8");
    const at = src.indexOf("<ReformMore />");
    expect(at).toBeGreaterThan(-1);
    const adTags = [...src.matchAll(AD_TAG)];
    expect(adTags.length).toBe(6);
    for (const m of adTags) expect(m.index ?? Infinity).toBeLessThan(at);
    const more = readFileSync(resolve(process.cwd(), "src/app/tax-reform-2026/ReformMore.tsx"), "utf8");
    expect(more).toContain('id="reform-phaseout-heading"');
    expect([...more.matchAll(AD_TAG)]).toHaveLength(0);
  });
});
