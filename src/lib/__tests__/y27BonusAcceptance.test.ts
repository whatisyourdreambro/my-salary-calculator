// 게시 전 최종 검토(성과급) — 계산기·표·글이 같은 사실을 다른 값으로 적던 곳
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeDivisionPool, defaultDivisionCounts, defaultDivisionRatios } from "@/app/calc/samsung-bonus/model";
import { CALC_AFTER_ADS_LINKS } from "@/components/calc-after/all";
import { html as hdArticle } from "@/components/calc-articles/hd-hyundai-bonus";
import { BONUS_PROFILES } from "@/data/bonusData";
import { getTopicNextSteps, TOPIC_NEXT_STEPS } from "@/lib/topicNextSteps";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("성과급 실지급률 리포트", () => {
  it("방문자가 보는 비고·출처에 코드 파일 이름이 없다", () => {
    const shown = BONUS_PROFILES.flatMap((p) => p.payouts.map((x) => `${x.note ?? ""} ${x.source ?? ""}`));
    expect(shown.filter((s) => /\.tsx?|SOURCES|PS_HISTORY|전사\)/.test(s))).toEqual([]);
  });

  it("리포트는 기준을 나눠 싣는다 — '같은 기준으로 맞춘' 표라고 소개하지 않는다", () => {
    const REPORT = "/insights/bonus-payout-history-2026";
    // 삼성전자·SK하이닉스 계산기의 이 줄은 2027-01-01 에 '이어서 확인할 내용' 상자로 옮겼다 — 리포트를 소개하는 줄과 상자를 모두 본다
    const lines = [...CALC_AFTER_ADS_LINKS.values()].flat().filter(({ href }) => href === REPORT).map(({ before, after }) => `${before}${after ?? ""}`);
    const boxes = Object.keys(TOPIC_NEXT_STEPS).flatMap((path) => getTopicNextSteps(path)).filter(({ href }) => href === REPORT).map(({ title, description }) => `${title} ${description}`);
    expect(lines.join(" ")).toContain("나눠 모은");
    expect(boxes.length).toBeGreaterThanOrEqual(3);
    for (const text of [...lines, ...boxes]) expect(text).not.toContain("같은 기준으로 맞춘");
    // 삼성전자·SK하이닉스 상자는 두 기준을 나눈다는 말을 그대로 지닌다(링크 줄에 있던 약속)
    for (const path of ["/calc/samsung-bonus", "/calc/sk-hynix-bonus"]) {
      expect(getTopicNextSteps(path).find(({ href }) => href === REPORT)?.description, path).toContain("연봉 기준과 기본급 기준을 나눠");
    }
  });
});

describe("회사별 계산기", () => {
  it("기아 2025년 정액은 항목(700+380+500)과 합계가 맞는다", () => {
    const page = read("src/app/calc/kia-bonus/page.tsx");
    expect(page).toContain("생산판매 격려금 <strong>100% + 380만원</strong>");
    expect(page).toContain("정액 1,580만");
    expect(read("src/app/calc/hyundai-rotem-bonus/page.tsx")).toContain("기아는 450% + 1,580만원 + 무상주 53주");
  });

  it("HD현대중공업은 2026년분 지급일과 2025년분 추가 지급을 함께 적는다", () => {
    for (const s of ["2026년 12월 31일", "638%", "상한인 1,000%", "600~800%"]) expect(hdArticle).toContain(s);
  });

  it("한전 1인당 평균은 국회 제출 자료 보도값(회사 쪽과 같은 1,195만원)이다", () => {
    const page = read("src/app/calc/kepco-bonus/page.tsx");
    expect(page).toContain("1인당 평균 성과급은 1,195만원");
    expect(page).not.toContain("1인당 평균 지급액 보도는 확인되지 않았습니다");
    expect(read("src/data/companyPay/part04.ts")).toContain("2025년 1인 평균은 1,195만원");
  });
});

describe("삼성 특별경영성과급 프리뷰 글의 합산 예시", () => {
  it("모델 값과 OPI 상한이 같은 연봉(8천만원)을 쓴다", () => {
    const pool = (tril: number) => {
      const memory = computeDivisionPool(tril, defaultDivisionCounts(), defaultDivisionRatios(), true).perDivision.find((d) => d.id === "memory")!;
      return Math.round((memory.buPart + memory.saPart) / 100) * 100; // 만원, 백만원 단위 반올림
    };
    expect([pool(375), pool(350)]).toEqual([73_600, 68_700]);
    const guide = read("src/lib/guides/semiconductor-bonus-news-2026-09.ts");
    expect(guide).toContain("연봉 8천만원·375조원 시나리오의 두 층을 합산하면, 7억 3,600만원(특별경영성과급) + 4,000만원(OPI 상한 가정)");
    expect(guide).toContain("약 7억 7,600만원(세전)");
  });
});
