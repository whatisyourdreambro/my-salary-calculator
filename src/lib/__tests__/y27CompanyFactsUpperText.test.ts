// 회사 쪽 위쪽의 말이 마지막 광고 아래에 새로 실은 사실과 어긋나던 곳(2026-12-27 다시 확인) — 광고 위라 새 글은 종전보다 길지 않아야 한다
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyNarrative from "@/components/CompanyNarrative";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const get = (id: string) => companyRepository.getById(id)!;
const facts = (id: string) => companyPayBelowNotes.get(id)!.points.map((point) => `${point.title} ${point.text}`).join(" ");
const narrative = (id: string) =>
  renderToStaticMarkup(createElement(CompanyNarrative, { company: get(id) })).replace(/<!--.*?-->|<[^>]+>/g, "").replace(/\s+/g, " ");
/** 한글 폭 1, 그 밖의 글자 0.6 — 실제 폭은 320~1442px 훑기로 쟀다 */
const width = (text: string) => [...text].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 1 : 0.6), 0);
const benefit = (id: string, title: string) => get(id).benefits.find((item) => item.title === title)!.description!;

describe("회사 쪽 위쪽의 말과 새로 실은 사실", () => {
  it.each([
    ["ohou", "스톡옵션", "고기여자 대상", "전 직원 스톡옵션", /고기여자에게/],
    ["naver-cloud", "스톡옵션/RSU", "네이버 그룹 RSU 부여 (3년 분할)", "네이버 그룹 RSU 연간 부여 (4년 베스팅)", /2026년·2027년·2028년 3월 31일에 나눠/],
    ["gm-korea", "성과급", "노사 교섭으로 정한 금액", "글로벌 본사 연동 성과 보상", /교섭에서 정한 금액/],
    ["hyundai-transys", "성과급·생산격려금", "노사 교섭으로 정한 성과급과 격려금 지급", "현대차그룹 수준 성과급 및 생산 격려금 지급", /2025년은 300%\+920만원/],
  ])("%s 의 %s", (id, title, now, before, fact) => {
    expect(benefit(id, title)).toBe(now);
    expect(width(now)).toBeLessThan(width(before));
    expect(facts(id)).toMatch(fact);
  });

  it("네이버클라우드 소개의 주식 기간과 근무 방식(채용 누리집), 더존비즈온의 유연근무", () => {
    expect(get("naver-cloud").description).toContain("RSU(3년 분할) 별도 부여, 재택 가능.");
    expect(get("naver-cloud").workLife.remoteWork).toEqual({ policy: "hybrid", description: "주 3일 이상 출근과 원격 중 선택" });
    expect(width("주 3일 이상 출근과 원격 중 선택")).toBeLessThan(width("주 3일 재택, 팀장 재량 추가 조정 가능"));
    expect(benefit("naver-cloud", "업무기기 예산")).toBe("입사 때 주는 예산으로 직접 선택");
    expect(JSON.stringify(get("naver-cloud"))).not.toMatch(/4년 베스팅|주 3일 재택|맥북/);
    expect(get("douzone").workLife.remoteWork.description).toBe("강촌·서울 사옥 근무");
    expect(facts("douzone")).toContain("시차출퇴근·선택근무·재택근무를 쓰는 직원이 없다고 공시했습니다");
  });

  it("카드의 '최대 N%'가 보도된 성과급보다 낮지 않다 — 셀트리온 53%, DB하이텍 50%", () => {
    for (const [id, max, fact] of [["celltrion", 53, /2024년분은 2025년 1월 8일에 최대 53%/], ["db-hitek", 50, /2023년 1월 연봉의 50%/]] as const) {
      expect(get(id).salary.entry.incentive.max, id).toBe(max);
      expect(get(id).incentiveCard, id).toBeUndefined();
      expect(facts(id), id).toMatch(fact);
    }
  });

  it("주식을 주는 쿠팡·아마존·테슬라에는 '전액 현금'·'별도 인센티브 없이'가 없고, 넷플릭스는 그대로다", () => {
    for (const id of ["coupang", "amazon", "tesla"]) {
      const text = narrative(id);
      expect(text, id).toContain("주식과 성과급은 이 추정에 넣지 않아, 기본급이 곧 영끌 연봉입니다.");
      expect(text, id).not.toMatch(/전액 현금|별도 인센티브 없이/);
      expect(get(id).salary.entry.stock?.type, id).toBe("RSU");
      expect(facts(id), id).toMatch(/주식/);
    }
    expect(narrative("netflix")).toContain("전액 현금 연봉 중심으로");
    expect(get("netflix").salary.entry.stock?.type).not.toBe("RSU");
  });

  it("맨 위 '인센티브 범위' 칸 — 주식을 주는 회사는 '현금 중심 보상' 대신 '주식 보상 별도'", () => {
    const client = readFileSync("src/app/salary-db/[id]/CompanyDetailClient.tsx", "utf8");
    expect(client).toContain('paysStock ? "주식 보상 별도" : "현금 중심 보상"');
    expect(client).toContain('paysStock ? "추정 연봉에는 넣지 않음" : "별도 인센티브 없이 연봉 중심 책정"');
    expect(width("주식 보상 별도")).toBeLessThanOrEqual(width("현금 중심 보상"));
    expect(width("추정 연봉에는 넣지 않음")).toBeLessThan(width("별도 인센티브 없이 연봉 중심 책정"));
    // 인센티브 상한이 0 이면서 주식이 있는 곳은 세 곳뿐이다
    const zero = companyRepository.getAll().filter((c) => c.salary.entry.incentive.max === 0);
    expect(zero.filter((c) => c.salary.entry.stock?.type === "RSU").map(({ id }) => id).sort()).toEqual(["amazon", "coupang", "tesla"]);
  });
});
