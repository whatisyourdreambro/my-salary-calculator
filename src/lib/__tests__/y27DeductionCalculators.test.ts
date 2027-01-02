// 기부금·의료비·근로장려금·종합소득세 계산기 — 2026-12-22 공포된 개정법 안내와 계산 가장자리 (2026-12-25).
// 근거(law.go.kr): 소득세법 법률 제22151호 제59조의4·제129조·부칙 제16조, 조세특례제한법 법률 제22152호
// 제58조·제100조의3·제100조의5·제100조의7 제3항·부칙 제51조·제61조.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import DonationClient from "@/app/donation-tax-credit-2026/Client";
import { EARNED_INCOME_CREDIT_FAQ } from "@/app/earned-income-credit/faq";
import EarnedIncomeCreditPage from "@/app/earned-income-credit/page";
import IncomeTaxClient from "@/app/income-tax-2026/IncomeTaxClient";
import MedicalClient from "@/app/medical-tax-credit-2026/Client";

const read = (dir: string, file = "page.tsx") => readFileSync(resolve(process.cwd(), "src/app", dir, file), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
/** 파일 안 마지막 광고 태그의 위치 */
const lastAd = (src: string) =>
  Math.max(...[...src.matchAll(/<(HomeTopAd|InArticleAd|CalcResultAd|GuideMidAd|MultiplexAd|CoupangBanner|OfferSlot)\b/g)].map((m) => m.index ?? 0));

// 근로장려금의 셈(산정표·최소 지급액·두 해의 기준)은 2026-12-27 src/lib/eitc.ts 로 옮겼고 eitc2027.test.ts 가 지킨다.

describe("근로장려금 — 오른 기준은 2027년 소득분부터", () => {
  const src = read("earned-income-credit", "EarnedIncomeCreditContent.tsx");
  const html = renderToStaticMarkup(createElement(EarnedIncomeCreditPage));
  it("비교 표는 마지막 광고 아래 글(children)에 있고, 처음 화면의 최대액은 165·285·330 이다", () => {
    expect(src.indexOf("{children}")).toBeGreaterThan(lastAd(src));
    const top = html.slice(0, html.indexOf('id="amounts"')).replace(/<!-- -->/g, "");
    for (const v of ["165만원", "285만원", "330만원"]) expect(top).toContain(v);
    for (const v of ["180만원", "310만원", "360만원"]) expect(top.slice(top.indexOf("<h1"))).not.toContain(v);
    for (const v of ["최대 180만원", "최대 310만원", "최대 360만원", "소득 2,600만원 미만", "소득 3,700만원 미만", "소득 5,200만원 미만"]) expect(html).toContain(v);
    expect(html).toContain("2027년 9월 반기 신청과 2028년 5월 정기 신청부터 적용됩니다.");
  });
  it("FAQ 도 3월·5월 신청은 종전 기준이라고 말한다", () => {
    const a = EARNED_INCOME_CREDIT_FAQ.find((f) => f.question.startsWith("반기 신청과 정기 신청"))!.answer;
    expect(a).toContain("두 신청 모두 종전 기준");
    expect(a).toContain("2027년 9월 상반기분 신청 때 처음 적용됩니다.");
    expect(a.startsWith("받는 금액은 같고 때만 다릅니다.")).toBe(true);
  });
  it("가구 유형 단추는 묶음 이름과 선택 상태를 읽어 준다", () => {
    expect(html).toContain('role="group" aria-labelledby="eic-household-label"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(2);
  });
});

describe("기부금 — 2027년 기부분 고향사랑 공제율 표", () => {
  const src = read("donation-tax-credit-2026");
  it("마지막 광고 아래에 있고 지역은 행정안전부 권역으로 적는다(재정경제부 「2027년부터 이렇게 달라집니다」 18쪽)", () => {
    const at = src.indexOf('aria-labelledby="hometown-2027"');
    expect(at).toBeGreaterThan(lastAd(src));
    const block = flat(src.slice(at, src.indexOf("</section>", at)));
    expect(block).toContain("40% 또는 50%");
    expect(block).toContain("15% 또는 25%");
    expect(block).toContain("50%는 행정안전부 지방우대 권역의 3권역");
    expect(block).toContain("25%는 4권역입니다");
    expect(block).toContain('href="/calc/smb-income-tax-break#region-tier"');
    // 20만원 기부 예시 — 10만원 전액 + 10만원 × 40%·50% × 1.1(지방소득세)
    for (const rate of [40, 50]) {
      const won = 100_000 + 1_100 * rate;
      expect(block).toContain(`${Math.floor(won / 10_000)}만 ${((won % 10_000)).toLocaleString("ko-KR")}원`);
    }
  });
  it("자주 묻는 질문도 두 구간이 모두 달라진다고 말한다", () => {
    const answer = src.slice(src.indexOf('q: "고향사랑기부제는'), src.indexOf('q: "기부금 공제 한도는'));
    expect(answer).toContain("10만원 초과 20만원 이하 구간이 40% 또는 50%(3·4권역), 20만원 초과분이 15% 또는 25%(4권역)");
  });
});

describe("종합소득세 — 원천징수 변경과 지방소득세 신고", () => {
  const src = read("income-tax-2026");
  it("2.2% 안내는 마지막 광고 아래, 지방소득세는 따로 신고", () => {
    const at = src.indexOf('aria-labelledby="freelancer-withholding-2027"');
    expect(at).toBeGreaterThan(lastAd(src));
    expect(flat(src.slice(at))).toContain("2027년 1월 1일 지급분부터 2.2%");
    expect(src).not.toContain("별도 신고 없이 함께 부과");
    expect(src).toContain("종합소득세와 따로 신고합니다");
  });
});

describe("의료비 — 개정법 공포 뒤 문구", () => {
  it("국회 통과 전·미리보기 문장이 없다", () => {
    for (const src of [read("medical-tax-credit-2026"), read("medical-tax-credit-2026", "Client.tsx")]) {
      for (const stale of ["국회 통과 필요", "전망입니다", "미리보기", "올해 지출", "올해 의료비"]) expect(src, stale).not.toContain(stale);
    }
  });
});

describe("입력칸 이름표 연결", () => {
  it("모든 label 의 for 가 실제 입력칸 id 를 가리킨다", () => {
    for (const [name, C, min] of [["donation", DonationClient, 6], ["income", IncomeTaxClient, 2], ["medical", MedicalClient, 6]] as const) {
      const html = renderToStaticMarkup(createElement(C));
      const fors = [...html.matchAll(/<label[^>]*\bfor="([^"]+)"/g)].map((m) => m[1]);
      expect(html.match(/<label/g), name).toHaveLength(fors.length);
      expect(fors.length, name).toBe(min);
      for (const id of fors) expect(html, `${name} ${id}`).toMatch(new RegExp(`<input[^>]*\\bid="${id}"`));
    }
  });
});
