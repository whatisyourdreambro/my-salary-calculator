// 2026-12-25 bonus-03 — 카카오 8/7 타결값, 현대로템 결과 미확인 문구, 13월의 월급 FAQ 일정, 광고 위 줄 길이.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KakaoClient from "@/app/calc/kakao-bonus/Client";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\s+/g, " ");

describe("카카오 성과급 계산기 — 2026 임금협약 8/7 타결(연봉총액 재원 6.3%·특별격려금 300만원)", () => {
  it("기본 합계는 PI 1,800만 + RSU 675만 + 격려금 300만 = 2,775만원, 세후 아래 줄은 짧은 형식", () => {
    const text = renderToStaticMarkup(createElement(KakaoClient)).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    expect(text).toContain("격려금300만원2026 노사합의");
    // 2027 요율 손 계산: 소득세 6,486,223 + 지방소득세 648,622 + 건강·장기요양 1,136,281 + 고용 249,750 = 8,520,876원
    // 358~367px 에서 한 줄 늘지 않게 '세전 '·'세율' 을 뺀 줄(광고 위)
    expect(text).toContain("2,775만원 − 공제 852만원 (실효 30.7%)");
    expect(text).not.toContain("실효세율");
  });
  it("제시안 상태 문구가 남지 않고 100만원은 '5월 제시안'으로만 나온다", () => {
    const page = read("src/app/calc/kakao-bonus/page.tsx");
    const client = read("src/app/calc/kakao-bonus/Client.tsx");
    for (const s of ["노사 합의 진행 중", "합의 가능성 높음", "6.8% 인상안"]) expect(page).not.toContain(s);
    for (const s of ["사측 제안", "6.8%", "격려금 100만원"]) expect(client).not.toContain(s);
    expect(page.match(/격려금 100만원/g)).toHaveLength(1);
    expect(page).toContain("회사 제시안(6.8% 인상 + 격려금 100만원)과는 다른 최종 내용");
  });
});

describe("현대로템 — 2026 임단협 결과를 짐작하지 않는다", () => {
  it("'진행 중' 대신 확인 기준일이 있는 '미확인'", () => {
    const page = read("src/app/calc/hyundai-rotem-bonus/page.tsx");
    for (const s of ["논의 진행 중", "2026-09-26 기준 찬반투표", "즉시 이 페이지에 반영"]) expect(page).not.toContain(s);
    expect(page).toContain("⏰ 2026 임단협 결과 미확인 — 12/25 기준");
    expect(page).toContain("찬반투표 결과 보도는 2026년 12월 25일까지 확인하지 못해");
  });
});

describe("13월의 월급 — 새해 앞뒤 모두 맞는 답", () => {
  const page = read("src/app/calc/january-bonus/page.tsx");
  it("기준일·간소화 개통일·월세 한도 구분·회사 지급 법정 기한", () => {
    expect(page).toContain("2026년 귀속 연말정산은 2026년 12월 31일까지 낸 금액이 기준입니다");
    expect(page).toContain("2027년 1월 15일(금)");
    expect(page).toContain("2026년에 낸 월세는 연 1,000만원 한도, 2027년 1월 1일 이후 낸 월세부터 1,400만원 한도");
    expect(page).toContain("국세청이 회사에 환급금을 지급하는 법정 기한은 2027년 4월 9일");
    expect(page).not.toContain("12월 31일 이전에 다음 항목을 챙기면");
    expect(page).not.toContain("5월에 환급받습니다");
  });
});
