// /year-end-tax-settlement-2026 — 날짜순 할 일 표 (2026-11-15 SEASONB, app-pages ideas[4], 2026-12-25 새해 일정으로 교체).
// 운영자 결정 2번(2026-11-13): 마지막 광고 아래 새 표·링크 줄 허용. 이 페이지의 마지막 광고는 MultiplexAd 이고
// 그 뒤에는 TopicNextSteps 뿐이다 — 표는 MultiplexAd 와 TopicNextSteps 사이에만 둔다.
// 날짜는 발표·조문으로 확인한 것만(2026-12-25): 간소화 1/15·의료비 신고센터 1/15~17·일괄제공 동의 1/19·회사 제공 1/20·
// 환급금 지급 법정 기한 4/9(국세청 보도자료 2026-12-16 nttSn=1356780), 연금계좌 600·900만원(소득세법 제59조의3 제1항),
// 회사 제출·정산(소득세법 제140조 제1항·제137조 제1항). 쪽 날짜 필드(PublishedMeta 2026-10-19, 광고 위)는 건드리지 않는다.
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
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/YearEndTaxCluster", () => ({ default: () => null }));
vi.mock("@/components/PublishedMeta", () => ({ default: () => null }));
vi.mock("@/components/TopicNextSteps", () => ({ default: () => createElement("div", { "data-test": "topic-next-steps" }) }));

import YearEndTaxSettlement2026Page from "@/app/year-end-tax-settlement-2026/page";

const FILE = "src/app/year-end-tax-settlement-2026/page.tsx";
const AD_TAG = /<(HomeTopAd|InArticleAd|CalcResultAd|GuideMidAd|MultiplexAd|Display2Ad|CoupangBanner|OfferSlot)\b/g;

describe("/year-end-tax-settlement-2026 — 날짜순 할 일 표 (SEASONB ideas[4])", () => {
  const src = readFileSync(resolve(process.cwd(), FILE), "utf8");
  const html = renderToStaticMarkup(createElement(YearEndTaxSettlement2026Page));
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  it("소스에서 모든 광고 태그보다 아래, TopicNextSteps 보다 위", () => {
    const at = src.indexOf('aria-labelledby="season-todo"');
    expect(at).toBeGreaterThan(-1);
    const ads = [...src.matchAll(AD_TAG)].map((m) => m.index ?? Infinity);
    expect(ads.length).toBeGreaterThanOrEqual(6);
    for (const a of ads) expect(a).toBeLessThan(at);
    expect(at).toBeLessThan(src.indexOf("<TopicNextSteps"));
  });

  it("SSR DOM 에서 마지막 광고(멀티플렉스) 뒤, TopicNextSteps 앞", () => {
    const block = html.indexOf('id="season-todo"');
    const lastAd = html.lastIndexOf("data-test-ad=");
    expect(html.slice(lastAd, lastAd + 30)).toContain("multiplex");
    expect(lastAd).toBeLessThan(block);
    expect(block).toBeLessThan(html.indexOf('data-test="topic-next-steps"'));
  });

  it("여섯 줄 — 발표·조문으로 확인한 날짜만, 기준일 표기", () => {
    expect(html).toContain('<time dateTime="2026-12-25">2026년 12월 25일</time>');
    for (const t of [
      "국세청 2026년 12월 16일 안내",
      "2026년 12월 31일(목)까지",
      "연금저축 600만원, IRP 합산 900만원 한도(소득세법 제59조의3)",
      // 리뷰 2026-11-15: 법정 기준은 12월 31일 납입분이지만 금융회사 입금 마감 시각은 회사마다 다르다
      "금융회사마다 연말 입금 마감 시각이 다르니 미리 확인",
      "신용카드 사용액·의료비·기부금도 이날까지 쓰고 낸 금액이 2026년 귀속분",
      "2027년 1월 15일(금)",
      "연말정산 간소화 서비스 개통. 조회되지 않는 의료비는 1월 15~17일 신고센터에 신고",
      "2027년 1월 19일(화)까지",
      "동의한 자료는 1월 20일에 회사로 제공",
      "2027년 4월 9일(금)",
      "국세청이 회사에 환급금을 지급하는 법정 기한",
      "2월분 급여에서 정산(소득세법 제137조·제140조)",
    ]) {
      expect(text).toContain(t);
    }
    const block = src.slice(src.indexOf("const SEASON_TODO"), src.indexOf("const FAQ_ITEMS"));
    // 끝난 미리보기 줄·해가 바뀌면 틀리는 말이 없다
    expect(block).not.toMatch(/12월 18일|올해|내년|지금/);
  });

  it("링크는 있는 페이지 4곳", () => {
    const block = src.slice(src.indexOf("const SEASON_TODO"), src.indexOf("const FAQ_ITEMS"));
    const hrefs = [...block.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(["/tools/finance/irp", "/year-end-tax-checklist", "/year-end-tax-2027", "/year-end-tax"]);
  });

  it("날짜와 요일이 맞는다 (2026-12-31 목, 2027-01-15 금, 01-19 화, 04-09 금)", () => {
    // 표에 적힌 '연·월·일(요일)' 을 그대로 읽어 달력과 비교한다
    const block = src.slice(src.indexOf("const SEASON_TODO"), src.indexOf("const FAQ_ITEMS"));
    const dates = [...block.matchAll(/(\d{4})년 (\d{1,2})월 (\d{1,2})일\(([일월화수목금토])\)/g)];
    expect(new Set(dates.map((m) => m[0]))).toEqual(
      new Set(["2026년 12월 31일(목)", "2027년 1월 15일(금)", "2027년 1월 19일(화)", "2027년 4월 9일(금)"]),
    );
    for (const [text, y, m, d, day] of dates) {
      expect("일월화수목금토"[new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()], text).toBe(day);
    }
  });

  // 2026-11-18 R5 PAGES(dates-01 b): 이 표를 넣은 11/15 SEASONB 뒤 쪽 날짜 세 필드를 마지막 내용 정정일 2026-11-15
  // (617c404c6·875a585ae·54b8dc095·e2ee8787b)로 함께 옮겼다 — 이 표 커밋 자체는 날짜를 건드리지 않았다.
  it("광고 위 쪽 날짜 필드는 마지막 내용 정정일 2026-11-15", () => {
    expect(src).toContain('modifiedTime: "2026-11-15T00:00:00+09:00"');
    expect(src).toContain('modifiedDate: "2026-11-15T00:00:00+09:00"');
    expect(src).toContain('updatedDate="2026-11-15"');
  });
});
