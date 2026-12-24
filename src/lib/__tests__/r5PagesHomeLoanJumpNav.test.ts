// R5 PAGES RL-37 C2 — /home-loan 목적별 바로가기 위치 가드 (2026-10-05 운영자 승인 C2, 2026-11-13 재확인 B7 — #6 과 같은 방식,
// 광고 위 UI 를 첫 광고 아래로). 10월 ee397755a 의 homeLoanJumpNav.test.ts 를 그대로 이식했다(R5 규칙 1 의 파일 이름만 다름).
//
// 9/19 3de3d6037 이 히어로(header)에 넣은 바로가기 버튼 줄(min-h-11 버튼 2개)이 첫 광고 CalcResultAd 위에 있었다.
// header 에서 빼고 CalcResultAd 바로 다음에 같은 모양으로 넣었다. 첫 버튼은 mt-8(광고 바깥 여백 24px 와 병합 32px, #5 기준).
// 두 대상(#home-loan-repayment 계산기, #home-loan-policy-check 정책 대출 확인 순서)은 옮긴 자리 바로 아래가 아니라 둘 다 유지.
// 광고 컴포넌트 순서·개수는 그대로. 소스 스캔(jsdom 없음) — hyundaiBonusJumpNav.test.ts 와 같은 방식.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/app/home-loan/page.tsx"), "utf8")
  .replace(/\r\n/g, "\n")
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const NAV = 'aria-label="주택담보대출 목적별 바로가기"';

describe("/home-loan 바로가기는 첫 광고 아래", () => {
  it("히어로(header)에는 바로가기 줄·페이지 안 앵커 링크가 없다", () => {
    const header = page.slice(page.indexOf("<header"), page.indexOf("</header>"));
    expect(header.length).toBeGreaterThan(0);
    expect(header).not.toContain("<nav");
    expect(header).not.toMatch(/href="#/);
  });

  it("광고 순서·개수는 그대로(CalcResultAd > GuideMidAd > MultiplexAd 각 1회)이고 첫 광고는 CalcResultAd", () => {
    const ads = [...page.matchAll(/<(CalcResultAd|GuideMidAd|MultiplexAd|InArticleAd|HomeTopAd|Display2Ad) \/>/g)].map((m) => m[1]);
    expect(ads).toEqual(["CalcResultAd", "GuideMidAd", "MultiplexAd"]);
  });

  it("바로가기는 CalcResultAd 바로 다음 1회이고 첫 탭 대상은 광고 아래 32px(mt-8)", () => {
    const ad = page.indexOf("<CalcResultAd />");
    const nav = page.indexOf(NAV);
    expect(nav).toBeGreaterThan(ad);
    expect(page.indexOf(NAV, nav + 1)).toBe(-1);
    const navOpen = page.lastIndexOf("<nav", nav);
    // 광고와 nav 사이에는 공백(주석 제거 후)만
    expect(page.slice(ad + "<CalcResultAd />".length, navOpen)).toMatch(/^\s*$/);
    const tag = page.slice(navOpen, page.indexOf(">", nav) + 1);
    expect(tag).toMatch(/className="mt-8 /);
  });

  it("남은 대상 2개는 그대로이고 페이지에 실재한다", () => {
    const navOpen = page.lastIndexOf("<nav", page.indexOf(NAV));
    const nav = page.slice(navOpen, page.indexOf("</nav>", navOpen));
    expect([...nav.matchAll(/href="(#[^"]+)"/g)].map((m) => m[1])).toEqual(["#home-loan-repayment", "#home-loan-policy-check"]);
    expect(page).toContain('id="home-loan-repayment"');
    expect(page).toContain('id="home-loan-policy-check"');
    // 계산기 영역은 광고 위, 정책 확인 순서는 광고 아래(GuideMidAd 뒤)
    expect(page.indexOf('id="home-loan-repayment"')).toBeLessThan(page.indexOf("<CalcResultAd />"));
    expect(page.indexOf('id="home-loan-policy-check"')).toBeGreaterThan(page.indexOf("<GuideMidAd />"));
  });
});
