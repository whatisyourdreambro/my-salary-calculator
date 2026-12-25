// 게시 전 최종 검토(성과급) — 계산기·표·글이 같은 사실을 다른 값으로 적던 곳
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeDivisionPool, defaultDivisionCounts, defaultDivisionRatios } from "@/app/calc/samsung-bonus/model";
import { calcAfterAdsLinkFor } from "@/components/CalcAfterAdsLink";
import { calcNewsNoteFor } from "@/components/CalcNewsNote";
import { BONUS_PROFILES } from "@/data/bonusData";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("성과급 실지급률 리포트", () => {
  it("방문자가 보는 비고·출처에 코드 파일 이름이 없다", () => {
    const shown = BONUS_PROFILES.flatMap((p) => p.payouts.map((x) => `${x.note ?? ""} ${x.source ?? ""}`));
    expect(shown.filter((s) => /\.tsx?|SOURCES|PS_HISTORY|전사\)/.test(s))).toEqual([]);
  });

  it("리포트는 기준을 나눠 싣는다 — '같은 기준으로 맞춘' 표라고 소개하지 않는다", () => {
    const lines = (calcAfterAdsLinkFor("/calc/sk-hynix-bonus") ?? []).map((x) => x.before).join(" ");
    expect(lines).toContain("기준별로 나눠 모은");
    expect(lines).not.toContain("같은 기준으로 맞춘");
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
    const note = calcNewsNoteFor("/calc/hd-hyundai-bonus")!.points.join(" ");
    for (const s of ["2026년 12월 31일", "638%", "상한인 1,000%", "600~800%"]) expect(note).toContain(s);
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
