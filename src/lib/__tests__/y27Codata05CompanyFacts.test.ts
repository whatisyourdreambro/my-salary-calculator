// 회사 데이터 사실 정정(2026-12-25, codata-05: COMPANY-03 외) — 틀린 옛 문구가 되돌아오지 않게 막는다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const textOf = (id: string) => {
  const c = companyRepository.getById(id)!;
  expect(c, id).toBeDefined();
  return JSON.stringify([c.description, c.benefits, c.culture, c.workLife.remoteWork]);
};

/** [회사, 있어야 할 문구, 있으면 안 되는 옛 문구] */
const FACTS: [string, string, string][] = [
  ["samsung-electronics", "약 13만명", "시가총액 1위"],
  ["samsung-electronics", "평균 연봉은 약 1억 5,800만원", "평탄화 기준"],
  ["sk-hynix", "월 1회 휴무", "월 2회"],
  ["sk-hynix", "횟수 제한 없이", "최대 1000만원"],
  ["naver", "자율 근무(재택 선택)", "완전 자율"],
  ["kakao", "최대 1.5억 대출 이자", "최대 3억"],
  ["kakao", "연 360만원", "점심/저녁 식대"],
  ["lgensol", "GM·혼다", "스텔란티스"],
  ["lgensol", "기본급 870%", "400~700%"],
  // 유럽 공장은 폴란드 브로츠와프다(https://www.lg.co.kr/media/release/28772).
  ["lgensol", "미국·폴란드·인도네시아", "헝가리"],
  ["hdc-hyundai", "아이파크현대산업개발로 개명", "지향하는 건설사"],
  ["samsung-engineering", "글로벌 EPC 기업", "No.1"],
  ["lg-chem", "석유화학·양극재·생명과학", "배터리"],
  ["lotte-chemical", "기초소재·첨단소재", "Greater Tomorrow"],
  ["hitejinro", "참이슬의 높은", "테라의 압도적"],
  ["coway", "환경가전 렌탈 1위", "Best Life"],
  ["kb-bank", "2025년 평균 연봉 1억 2,300만원", "리브 넥스트"],
  ["shinhan-card", "업계 1위 카드사", "신한플레이"],
  ["samsung-securities", "자산관리에 강한 증권사", "자산관리 1위"],
  ["kyobo-life", "고객 보장 중심", "사람이 미래다"],
];

describe("회사 데이터 사실 정정 (codata-05)", () => {
  it.each(FACTS)("%s: 새 문구 '%s' 가 있고 '%s' 는 없다", (id, now, before) => {
    expect(textOf(id)).toContain(now);
    expect(textOf(id)).not.toContain(before);
  });

  it("임원 줄은 2025년 사업보고서 미등기임원 평균이다 (삼성전자 744백만원·네이버 539백만원)", () => {
    const exec = (id: string) =>
      companyRepository
        .getById(id)!
        .careerLevels!.flatMap((group) => group.steps)
        .filter((step) => step.label.startsWith("미등기임원"));
    expect(exec("samsung-electronics").map((s) => s.totalManwon)).toEqual([74400]);
    expect(exec("naver").map((s) => s.totalManwon)).toEqual([53900]);
    expect(exec("naver")[0].description).toContain("5억3,900만원");
    expect(JSON.stringify(companyRepository.getById("samsung-electronics")!.careerLevels)).not.toMatch(/전무|상무보|2억 5,600/);
  });

  it("공시 카드 설명: 현대자동차 남녀 평균은 DART 값, 한국전력은 내부 작업 말이 없다", () => {
    const note = (id: string) => companyRepository.getById(id)!.disclosed!.note!;
    expect(note("hyundai")).toContain("남 1억3,200만/여 1억1,800만원");
    expect(note("kepco")).not.toMatch(/재검증|취업포털/);
  });

  it("바뀐 회사 소개문은 사이트 글꼴 서브셋 안의 글자만 쓴다", () => {
    const source = readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8");
    const font = new Set<number>();
    for (const range of source.matchAll(/prop: "unicode-range", value: "([^"]+)"/g)) {
      for (const part of range[1].split(",")) {
        const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
        for (let code = first; code <= last; code++) font.add(code);
      }
    }
    expect(font.size).toBeGreaterThan(1000);
    for (const id of new Set(FACTS.map(([id]) => id))) {
      const missing = [...textOf(id)].filter((ch) => ch.codePointAt(0)! > 127 && !font.has(ch.codePointAt(0)!));
      expect([...new Set(missing)], id).toEqual([]);
    }
  });
});
