// 2027 공무원 봉급표 쪽의 새해 전후 문구와 정근수당·명절휴가비 예시표 (2026-12-25).
// 표는 마지막 광고(MultiplexAd) 아래에만 있고, 값은 2026 봉급표·수당규정 정본에서 계산한다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/civil-servant-pay-2027",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/components/AppLink", () => ({
  default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props),
}));
vi.mock("@/components/AdPlacement", () => {
  const Ad = () => createElement("div", { "data-test-ad": "ad" });
  return { InArticleAd: Ad, HomeTopAd: Ad, CalcResultAd: Ad, GuideMidAd: Ad, MultiplexAd: Ad };
});
// 이 파일은 확정 전(예상) 문구를 고정한다 — 확정표를 넣은 뒤에도 null 로 강제해 계속 돈다. 확정 문구는 pay2027ConfirmedSlot.test.ts 가 본다.
vi.mock("@/lib/payTablesFull2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/payTablesFull2027")>()),
  PAY_FULL_2027: null,
  PAY_2027_CONFIRMED: false,
  PAY_APPROVAL_2027: null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/PrivateFeedback", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import CivilPage from "@/app/civil-servant-pay-2027/page";

const html = renderToStaticMarkup(createElement(CivilPage));
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("/civil-servant-pay-2027 정근수당·명절휴가비 예시", () => {
  const section = html.slice(html.indexOf('aria-labelledby="civil-extra-pay-title"'));
  const rows = [...section.slice(0, section.indexOf("</table>")).matchAll(/<tr class="border-b border-canvas-100">([\s\S]*?)<\/tr>/g)].map((m) =>
    [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1].replace(/<[^>]+>/g, "")),
  );

  it("모든 광고 아래에 있다", () => {
    expect(html.indexOf("civil-extra-pay-title")).toBeGreaterThan(html.lastIndexOf("data-test-ad="));
  });

  it("봉급 × 지급률(근무연수)·60% 로 계산한 6행", () => {
    expect(rows).toEqual([
      ["9급 1호봉", "2,133,000", "1년", "213,300 (10%)", "1,279,800"],
      ["9급 5호봉", "2,226,100", "4년", "445,220 (20%)", "1,335,660"],
      ["8급 5호봉", "2,331,700", "6년", "699,510 (30%)", "1,399,020"],
      ["7급 5호봉", "2,567,100", "8년", "1,026,840 (40%)", "1,540,260"],
      ["7급 10호봉", "3,133,300", "12년", "1,566,650 (50%)", "1,879,980"],
      ["6급 15호봉", expect.stringMatching(/^3,\d{3},\d00$/), "18년", expect.stringContaining("(50%)"), expect.any(String)],
    ]);
  });

  it("2026년 봉급 기준임을 제목과 각주에 밝힌다", () => {
    expect(section).toContain("정근수당·명절휴가비 예시 — 2026년 봉급 기준");
    expect(section).toContain("2027년 봉급으로 계산하므로 실제 금액은 이 표와 다릅니다");
  });
});

describe("새해 전후에 모두 맞는 문구", () => {
  const visible = html.replace(/<[^>]+>/g, "");
  it("2027 봉급표 쪽에 지난 단계·상대 시점 표현이 없다", () => {
    expect(visible).not.toMatch(/국회 심의 중|진행 중|현재 시행 중|아직 확정되지|내년|12월 29일/);
    expect(visible).toContain("국회 예산 의결 — 12월 2일 완료");
  });
  it("소방 봉급표의 2027 링크 문장은 연도로 말한다", () => {
    expect(read("src/app/firefighter-pay-2026/page.tsx")).not.toMatch(/내년 인상률|정부 예산안 기준/);
  });
  it("피부양자 판정기는 바뀐 원천징수율(3.3%)을 고정해 말하지 않는다", () => {
    for (const f of ["page.tsx", "Client.tsx"]) expect(read(`src/app/health-insurance-dependent/${f}`)).not.toContain("3.3%");
  });
});
