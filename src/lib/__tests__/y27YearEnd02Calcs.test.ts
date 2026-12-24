// 2026-12-25 yearend-02 — 카드공제·중소기업 감면·퇴직·통상임금·오퍼 비교 여섯 쪽.
// 근거: 조세특례제한법 제30조·제126조의2(법률 제22152호, 2026-12-22 공포, 부칙 제12조·제68조), 국세기본법 제45조의2 제5항,
//       소득세법 제129조, 근로자퇴직급여보장법 시행령 제3조, 근로기준법 시행령 제7조.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

type PageModule = { default: () => React.ReactNode; metadata?: { description?: unknown } };
const html = (mod: PageModule) => renderToStaticMarkup(createElement(mod.default as React.FC));
const text = (out: string) => out.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("/calc/smb-income-tax-break — 2029년 말까지 연장", () => {
  it("적용기한과 권역별 기준을 적고, 연장 전 문구는 남지 않는다", async () => {
    const mod = (await import("@/app/calc/smb-income-tax-break/page")) as PageModule;
    const t = text(html(mod));
    expect(t).toContain("2029-12-31 취업분까지 연장");
    expect(t).toContain("적용기한: 2029년 12월 31일까지 취업(재취업 포함)분");
    expect(t).toContain("청년은 90%를 5년(1권역)·6년(2권역)·7년(3권역)·10년(4권역), 그 외 대상은 70%·75%·80%·90%를 3년간");
    expect(String(mod.metadata?.description)).toContain("2029년 취업분까지 연장");
    expect(t).not.toMatch(/막차|올해|하반기 입사|2026년 12월 31일까지 취업/);
  });

  it("경정청구 5년은 연말정산만 한 근로자 기준(납부기한 다음 해 3월 10일)으로 설명한다", async () => {
    const t = text(html((await import("@/app/calc/smb-income-tax-break/page")) as PageModule));
    expect(t).toContain("2021년 귀속분은 2027년 3월 10일까지, 2022년 귀속분은 2028년 3월 10일까지");
    expect(t).not.toContain("법정신고기한부터 5년");
  });
});

describe("/credit-card-deduction-2026 — 2026년 사용분 기준 + 공포된 2027년 변경", () => {
  it("2027년 변경을 확정된 내용으로 적고 개정안 단계 문구는 남지 않는다", async () => {
    const t = text(html((await import("@/app/credit-card-deduction-2026/page")) as PageModule));
    expect(t).toContain("2027년 귀속부터 바뀌는 것 (2026-12-22 공포)");
    expect(t).toContain("300만원에서 200만원, 초과 200만원에서 100만원으로 줄어듭니다");
    expect(t).toContain("2026년 사용분(2027년 1~2월 연말정산)은 종전 기준 그대로입니다");
    expect(t).toContain("법률 제22152호(2026-12-22 공포). 기준일 2026-12-25.");
    expect(t).not.toMatch(/국회 통과|적용 예정|바뀔 수 있는|세제개편안|연말정산 미리보기에서|올해 사용액/);
  });

  it("예상 절세액은 공제 전후 세액 차이다 — 과세표준 0원, 구간 안, 구간을 넘는 경우", async () => {
    const { estimateCardTaxSaving } = await import("@/app/credit-card-deduction-2026/Client");
    expect(estimateCardTaxSaving(0, 1_000_000)).toBe(0);
    expect(estimateCardTaxSaving(1_000_000, 3_000_000)).toBeCloseTo(66_000, 6); // 100만 × 6% × 1.1
    expect(estimateCardTaxSaving(27_250_000, 1_740_000)).toBeCloseTo(287_100, 6); // 174만 × 15% × 1.1
    // 과세표준 5,145만 → 4,845만: 145만 × 24% + 155만 × 15% (전체에 24%를 곱한 79만 2,000원이 아니다)
    expect(estimateCardTaxSaving(51_450_000, 3_000_000)).toBeCloseTo((348_000 + 232_500) * 1.1, 6);
    expect(estimateCardTaxSaving(51_450_000, 0)).toBe(0);
  });

  it("입력칸은 화면 라벨과 연결되고 자녀 수 버튼은 선택 상태를 알린다", async () => {
    const out = html((await import("@/app/credit-card-deduction-2026/Client")) as PageModule);
    const labels = [...out.matchAll(/<label for="([^"]+)"/g)].map((m) => m[1]);
    expect(labels).toHaveLength(6);
    for (const id of labels) expect(out).toContain(`id="${id}"`);
    expect(new Set(labels).size).toBe(6);
    expect(out).toContain('role="group" aria-labelledby="card-children-label"');
    expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(out.match(/aria-pressed="false"/g)).toHaveLength(2);
  });
});

describe("퇴직·통상임금·오퍼 비교", () => {
  it("IRP 연금 수령 감면은 30·40·50% 세 단계다", async () => {
    const t = text(html((await import("@/app/calc/voluntary-retirement/page")) as PageModule));
    expect(t).toContain("30%(연금수령 11~20년차는 40%, 21년차부터는 50%)");
  });

  it("퇴직금 중간정산 사유에서 배우자 파산을 빼고 시행령 제3조 사유를 적는다", async () => {
    const t = text(html((await import("@/app/calc/severance-vs-pension/page")) as PageModule));
    expect(t).not.toContain("배우자 파산");
    expect(t).toContain("연간 임금총액의 12.5%를 넘는 경우");
  });

  it("상시 4명 이하 사업장의 가산수당·연차 예외를 안내한다", async () => {
    const t = text(html((await import("@/app/calc/ordinary-wage/page")) as PageModule));
    expect(t).toContain("상시 4명 이하 사업장에는 가산수당(근로기준법 제56조)과 연차유급휴가(제60조) 규정이 적용되지 않습니다");
  });

  it("오퍼 비교의 기준 연도는 현행 요율 연도에서 나온다", async () => {
    const mod = (await import("@/app/calc/offer-compare/page")) as PageModule;
    const t = text(html(mod));
    expect(t).toContain(`${CURRENT_RATES_YEAR}년 기준 월 실수령액으로 순위를 매기므로`);
    expect(t).toContain(`실수령액은 ${CURRENT_RATES_YEAR}년 적용 4대보험 요율`);
    expect(String(mod.metadata?.description)).toContain(`${CURRENT_RATES_YEAR}년 요율·근로소득 간이세액표 기준.`);
    expect(t).not.toContain("설명 수정");
  });
});
