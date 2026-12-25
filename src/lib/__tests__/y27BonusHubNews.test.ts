// bonus-10 (2026-12-25) — 성과급 허브 데이터·계산기 소식 요약·연말 성과급 계산기 문구 가드.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BONUS_CALCS, BONUS_NEWS_2026 } from "@/data/bonusCalcHub";
import { CALC_NEWS_NOTES } from "@/components/CalcNewsNote";

const read = (p: string) => readFileSync(p, "utf-8").replace(/\r\n/g, "\n");

describe("허브 최근 소식", () => {
  it("항목 수는 9개 그대로, 최신순이고 끝난 SK하이닉스 8월 부결 과정은 없다", () => {
    expect(BONUS_NEWS_2026).toHaveLength(9);
    const dates = BONUS_NEWS_2026.map((n) => n.date);
    expect(dates).toEqual([...dates].sort().reverse());
    for (const d of ["2026-09-02", "2026-08-25", "2026-08-20"]) expect(dates).not.toContain(d);
  });

  it("SK이노베이션은 조합원 투표 없이 타결됐으므로 가결이라 쓰지 않는다", () => {
    const item = BONUS_NEWS_2026.find((n) => n.href === "/calc/sk-innovation-bonus");
    expect(item?.text).toContain("타결");
    expect(item?.text).not.toContain("가결");
    expect(JSON.stringify(CALC_NEWS_NOTES["/calc/sk-innovation-bonus"])).not.toContain("가결");
  });
});

describe("허브 카드 한 줄", () => {
  const hook = (slug: string) => BONUS_CALCS.find((e) => e.slug === slug)?.hook ?? "";
  it("보도된 최종 결과를 적는다", () => {
    expect(hook("kakao-bonus")).toContain("격려금 300만");
    expect(hook("hyundai-rotem-bonus")).toBe("2025 타결 450% + 1,620만원");
    expect(hook("hd-hyundai-bonus")).toContain("2026 타결 200%+1,150만");
    expect(hook("hd-hyundai-bonus")).not.toContain("영업이익 30%");
    expect(hook("s-oil-bonus")).toContain("2024년분");
  });
});

describe("계산기 소식 요약", () => {
  it("임금안 부결·가결과 일시금을 출처 날짜와 함께 적는다", () => {
    const text = (k: string) => (CALC_NEWS_NOTES[k]?.points ?? []).join(" ");
    expect(text("/calc/s-oil-bonus")).toContain("반대 72.07%로 부결");
    expect(text("/calc/gs-caltex-bonus")).toContain("반대 60.98%로 부결");
    expect(text("/calc/posco-bonus")).toContain("찬성 65.01%로 가결");
    expect(text("/calc/posco-bonus")).toContain("620만원이고, 특별조정분 60만원은 별도 항목");
    expect(text("/calc/posco-bonus")).not.toContain("680만원");
    expect(text("/calc/sk-hynix-bonus")).toContain("1,000% 미만이면 주식 없이 전액 현금");
    expect(text("/calc/samsung-bonus")).toContain("2026년 1월 16일 확정 지급률(DS 47%, MX 50%)");
  });

  it("해가 바뀌면 틀려지는 상대 날짜를 쓰지 않는다", () => {
    for (const [route, item] of Object.entries(CALC_NEWS_NOTES)) {
      expect(`${item.title} ${item.points.join(" ")}`, route).not.toMatch(/올해|내년|작년|이번 달|파업 중입니다/);
    }
  });
});

describe("연말 성과급·추석 상여 문구", () => {
  it("4대보험이 들어간 합계를 세금이라 부르지 않는다", () => {
    const tax = read("src/app/calc/year-end-bonus-tax/Client.tsx");
    expect(tax).not.toContain("세금 -{fmt(result.total");
    expect(tax.match(/공제 -\{fmt\(result\.total[AB]\)\}원/g)).toHaveLength(2);
    expect(read("src/app/calc/year-end-bonus/Client.tsx")).not.toMatch(/원 차감|실효세율/);
  });

  it("명절 상여 계산기에 없는 부양가족 입력을 약속하지 않고, 끝난 갱신 약속도 없다", () => {
    const page = read("src/app/chuseok-bonus-2026/page.tsx");
    const client = read("src/app/chuseok-bonus-2026/Client.tsx");
    expect(`${page}${client}`).not.toContain("부양가족·세액공제까지 반영한");
    expect(page).not.toContain(" · 2026 조사 발표 시 갱신");
  });
});

describe("삼성 임금협상 쟁점 카드 (검토 2026-12-25)", () => {
  const page = read("src/app/samsung-negotiation-2026/page.tsx");
  it("근거 없는 가입률 추정과 OPI 재원 오기가 돌아오지 않는다", () => {
    expect(page).not.toMatch(/가입률 약 25%|DS부문 영업이익 기반|노조 7~9% 요구/);
    expect(page).toContain("노조는 연봉 50% 상한을 없애자고 했지만 상한은 남았습니다.");
    expect(page).toContain("노조는 7%, 회사는 6.2%를 냈고 평균 6.2%로 타결됐습니다.");
  });
  it("2027년 교섭 상황은 마지막 광고 아래에만 있고, 근거 보도 세 건을 건다", () => {
    const at = page.indexOf("2027년 임금교섭, 어디까지 왔나");
    expect(at).toBeGreaterThan(page.indexOf("<HomeTopAd />"));
    expect(page.indexOf("<HomeTopAd />")).toBe(page.lastIndexOf("<HomeTopAd />"));
    const section = page.slice(at, page.indexOf("</section>", at));
    for (const url of ["https://zdnet.co.kr/view/?no=20261201101348", "https://www.khan.co.kr/article/202612061404001", "https://www.hankyung.com/article/202612150506g"]) expect(section).toContain(url);
    expect(section).toContain("나온 보도 기준");
  });
});
