// R5 PAGES RL-37 C4 — 가이드 중간·상단 광고 아래 탭 대상 32px 가드
// (2026-10-05 운영자 승인 C4, 2026-11-13 재확인 B7 — #5 와 같은 방식, 광고 아래만 여백. 10월 adBelowGapGuideMid.test.ts 이식)
//
// GuideMidAd 바로 다음 전폭 CTA 카드 링크가 광고 컨테이너 바깥 여백 1.5rem(24px)에 붙어 있던 4쪽은 그 링크에 mt-8(병합 32px).
// /donation-tax-credit-2026 HomeTopAd 바로 다음 계산기 카드(Client 루트 section my-6 = 24px)는 10월의 mt-8 래퍼 대신
// 부모 블록의 [&>.ad-slot-home-top+*]:!mt-8 — 래퍼 줄이 CalcResultAd 바로 위 두 줄 안에 와 2026-11-18 강화된
// ad-audit --diff 묶음 규칙에 걸리기 때문(같은 CSS 결과: 카드 위 32px, 아래 24px 그대로). 부모는 모두 일반 블록.
// 확인만 하고 바꾸지 않은 곳(이미 32px 이상 — 아래 '그대로' 블록이 고정):
//   /donation-tax-credit-2026 MultiplexAd > section my-10(40px, 링크 격자는 h2 아래)
//   /earned-income-credit HomeTopAd > 계산기 카드(부모 space-y-8 이 카드에 32px, 광고 24px 와 병합 32px)
// 소스 스캔(jsdom 없음).

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) =>
  readFileSync(resolve(process.cwd(), p), "utf8").replace(/\r\n/g, "\n").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** 광고 태그 다음에 오는 첫 여는 태그(사이의 닫는 태그·공백은 건너뜀)와 그 뒤 원문 */
function afterAd(file: string, ad: string) {
  const src = read(file);
  const at = src.indexOf(ad);
  expect(at, `${file}: ${ad}`).toBeGreaterThan(-1);
  expect(src.indexOf(ad, at + 1), `${file}: ${ad} 1회`).toBe(-1);
  const rest = src.slice(at + ad.length);
  const m = /^((?:\s|<\/[A-Za-z][\w.]*>)*)(<[A-Za-z][\w.]*\b[^>]*>)/.exec(rest);
  expect(m, `${file}: 광고 다음 여는 태그`).not.toBeNull();
  return { tag: m![2], closed: (m![1].match(/<\//g) ?? []).length, rest: rest.slice(m![0].length), src, at };
}

const MT8 = /\bmt-(8|9|10|12)\b/;

const CTA_CASES = [
  { file: "src/app/retirement-pension-2026/page.tsx", href: "/tools/finance/irp" },
  { file: "src/app/social-insurance-rates-2027/page.tsx", href: "/calc/pension-hike-2027" },
  { file: "src/app/social-insurance-rates-2026/page.tsx", href: "/" },
  { file: "src/app/tax-rates-2026/page.tsx", href: "/" },
];

describe("GuideMidAd 바로 아래 CTA 카드 링크 32px", () => {
  it.each(CTA_CASES)("$file", ({ file, href }) => {
    const { tag, closed } = afterAd(file, "<GuideMidAd />");
    expect(closed, "광고는 래퍼 없이 형제 — 다음 요소가 곧바로 온다").toBe(0);
    // 다음 요소가 바로 그 CTA 링크(카드 전체가 탭 대상)이고, className 에 mt-8
    expect(tag).toMatch(/^<Link\b/);
    expect(tag).toContain(`href="${href}"`);
    expect(/className="([^"]*)"/.exec(tag)?.[1]).toMatch(MT8);
  });
});

describe("/donation-tax-credit-2026 HomeTopAd 바로 아래 계산기 카드 32px (부모 형제 변형)", () => {
  const FILE = "src/app/donation-tax-credit-2026/page.tsx";
  const VARIANT = "[&>.ad-slot-home-top+*]:!mt-8";

  it("HomeTopAd 다음은 곧바로 DonationTaxCreditClient, 그다음 CalcResultAd — 래퍼·새 줄 없음", () => {
    const { tag, closed, rest } = afterAd(FILE, "<HomeTopAd />");
    expect(closed).toBe(0);
    expect(tag).toBe("<DonationTaxCreditClient />");
    expect(rest).toMatch(/^\s*<CalcResultAd \/>/);
  });

  it("HomeTopAd 를 직계 자식으로 품은 부모 블록이 변형 클래스 하나를 가진다", () => {
    const { src, at } = afterAd(FILE, "<HomeTopAd />");
    const open = src.lastIndexOf('<div className="max-w-3xl', at);
    expect(open, "부모 블록").toBeGreaterThan(-1);
    // 클래스 값 안에 '>' 가 있으므로 따옴표로 끝을 찾는다
    const tag = /^<div className="[^"]*">/.exec(src.slice(open))?.[0] ?? "";
    const cls = /className="([^"]*)"/.exec(tag)?.[1].split(/\s+/) ?? [];
    expect(cls).toContain(VARIANT);
    // 부모는 일반 블록(flex·grid·space-y 가 아니어야 병합 32px 이 성립)
    expect(cls.some((c) => /^(flex|inline-flex|grid|space-y-\d+)$/.test(c))).toBe(false);
    // 변형은 home-top 광고 다음 형제 하나만 겨눈다
    expect(cls.filter((c) => c.startsWith("[&"))).toEqual([VARIANT]);
    // 부모와 광고 사이의 div 는 모두 닫혀 있다 = 광고가 부모의 직계 자식
    const between = src.slice(open + tag.length, at);
    expect((between.match(/<div\b/g) ?? []).length).toBe((between.match(/<\/div>/g) ?? []).length);
    expect((between.match(/<header\b/g) ?? []).length).toBe((between.match(/<\/header>/g) ?? []).length);
  });

  it("Client 루트는 그대로 section my-6 — Client 는 손대지 않았다(변형 클래스가 이 요소의 위 여백만 32px 로)", () => {
    const client = read("src/app/donation-tax-credit-2026/Client.tsx");
    expect(client).toMatch(/return \(\s*<section className="my-6">/);
  });
});

describe("이미 32px 이상이라 그대로 둔 곳", () => {
  it("/donation-tax-credit-2026 MultiplexAd 다음은 section my-10(40px)", () => {
    const { tag, closed } = afterAd("src/app/donation-tax-credit-2026/page.tsx", "<MultiplexAd />");
    expect(closed).toBe(0);
    expect(tag).toBe('<section className="my-10">');
  });

  it("/earned-income-credit HomeTopAd 와 계산기 카드는 space-y-8 의 형제(카드 위 32px)", () => {
    const file = "src/app/earned-income-credit/EarnedIncomeCreditContent.tsx";
    const { tag, closed, src } = afterAd(file, "<HomeTopAd />");
    expect(closed).toBe(0);
    expect(tag).toMatch(/^<div className="bg-white rounded-2xl /);
    // HomeTopAd 를 직접 품은 부모가 space-y-8 — 부모가 바뀌면 간격 계산을 다시 할 것
    const at = src.indexOf("<HomeTopAd />");
    const ROOT = '<div className="max-w-2xl mx-auto px-4 py-8 space-y-8">';
    const root = src.lastIndexOf(ROOT, at);
    expect(root, "space-y-8 루트").toBeGreaterThan(-1);
    // 루트와 광고 사이의 div 는 모두 닫혀 있다 = 광고가 루트의 직계 자식
    const between = src.slice(root + ROOT.length, at);
    expect((between.match(/<div\b/g) ?? []).length).toBe((between.match(/<\/div>/g) ?? []).length);
  });
});
