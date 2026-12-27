// R5 AFTERADS (2026-11-18, RL-31 재착지 — 10월 c40f74d43·6de4b0439 SJ-01)
// 삼성전자·SK하이닉스 성과급 계산기 마지막 광고 아래 분기별 영업이익표 — 값은 opActuals.ts(DART, R4 가 2026-11-16 3분기보고서 반영)와 같다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

import CalcAfterAdsLink from "@/components/CalcAfterAdsLink";
import LinksView from "@/components/calc-after/LinksView";
import { CALC_AFTER_ADS_FACTS, calcAfterAdsFactsFor, calcAfterAdsLinkFor } from "@/components/calc-after/all";
import {
  SAMSUNG_DS_OP_2026,
  SAMSUNG_OP,
  SAMSUNG_Q2_2026_MILLION,
  SAMSUNG_Q3_2026_MILLION,
  SK_OP_2026,
  SK_Q2_2026_MILLION,
  SK_Q3_2026_MILLION,
  dartViewerUrl,
  toTril1,
} from "@/lib/bonusHome/opActuals";

const render = (pathname: string) => {
  nav.pathname = pathname;
  const links = calcAfterAdsLinkFor(pathname), facts = calcAfterAdsFactsFor(pathname);
  // 글이 있는 쪽은 자기 글만 next/dynamic 으로 받는다 — 여기서는 같은 그림(LinksView)에 글을 바로 넣어 본다
  return renderToStaticMarkup(links || facts ? createElement(LinksView, { links, facts }) : createElement(CalcAfterAdsLink));
};
const t = (millionWon: number) => `${toTril1(millionWon)}조원`;

const cases = [
  { path: "/calc/samsung-bonus", q1: SAMSUNG_OP.q1_2026, q2: SAMSUNG_Q2_2026_MILLION, h1: SAMSUNG_OP.h1_2026, q3: SAMSUNG_Q3_2026_MILLION, ytd: SAMSUNG_OP.q1q3_2026, name: "삼성전자" },
  { path: "/calc/sk-hynix-bonus", q1: SK_OP_2026.q1, q2: SK_Q2_2026_MILLION, h1: SK_OP_2026.h1, q3: SK_Q3_2026_MILLION, ytd: SK_OP_2026.q1q3, name: "SK하이닉스" },
] as const;

describe("성과급 계산기 분기 영업이익표 (RL-31) — opActuals(DART) 값과 같다", () => {
  for (const c of cases) {
    it(`${c.name}: 1·2·3분기와 1~3분기 누적 행, 3분기보고서 출처`, () => {
      const facts = CALC_AFTER_ADS_FACTS.get(c.path)!;
      expect(facts.title).toBe(`${c.name} 2026년 분기별 영업이익(연결, DART 공시)`);
      expect(facts.columns).toEqual(["기간", "영업이익(연결)", "구분"]);
      expect(facts.rows).toEqual([
        ["2026년 1분기", t(c.q1.millionWon), "확정(1분기보고서)"],
        ["2026년 2분기", t(c.q2), "확정(반기-1분기)"],
        ["2026년 3분기", t(c.q3), "확정(누적-반기)"],
        ["2026년 1~3분기 누적", t(c.ytd.millionWon), "확정(3분기보고서)"],
      ]);
      expect(facts.source.url).toBe(dartViewerUrl(c.ytd.source.rcpNo));
      expect(facts.source.label).toContain(`${c.ytd.source.filedAt} 접수`);
      expect(c.ytd.source.filedAt).toBe("2026-11-16");
      expect(facts.note).toContain(`${c.q1.source.filedAt} 접수`);
      expect(facts.note).toContain(`${c.h1.source.filedAt} 접수`);
      // 행마다 0.1조 반올림이라 세 분기 합이 누적과 0.1조 다를 수 있다 — 주석으로 밝힌다(10월 6de4b0439)
      expect(facts.note).toContain("0.1조원 단위 반올림");
      const sum = Math.round((toTril1(c.q1.millionWon) + toTril1(c.q2) + toTril1(c.q3)) * 10) / 10;
      expect(Math.abs(sum - toTril1(c.ytd.millionWon))).toBeLessThanOrEqual(0.1);
      // 조건·컨센서스·자리표시 행은 넣지 않는다
      expect(JSON.stringify(facts)).not.toMatch(/200조|컨센서스|전망|예상|잠정/);
    });
  }

  it("삼성 주석의 DS부문 값(계산기 영업이익 칸 기준)은 같은 3분기보고서의 부문별 보고 값이다", () => {
    const note = CALC_AFTER_ADS_FACTS.get("/calc/samsung-bonus")!.note!;
    expect(note).toContain(`DS부문 영업이익은 1~3분기 ${t(SAMSUNG_DS_OP_2026.q1q3.millionWon)}(3분기 ${t(SAMSUNG_DS_OP_2026.q3.millionWon)})`);
    expect(SAMSUNG_DS_OP_2026.q1q3.source.rcpNo).toBe(SAMSUNG_OP.q1q3_2026.source.rcpNo);
  });

  it("표는 서버 HTML 에 들어간다", () => {
    expect(render("/calc/samsung-bonus")).toContain(">254.2조원</td>");
    expect(render("/calc/samsung-bonus")).toContain('data-msy-module="calc-after-ads-facts"');
    expect(render("/calc/sk-hynix-bonus")).toContain(">83.3조원</td>");
  });
});
