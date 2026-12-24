// 회사 데이터 사실 정정(2026-12-25, codata-04: COMPANY-01·11·12·27, REV-06) — 틀린 옛 문구가 되돌아오지 않게 막는다.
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
  ["korean-air", "2026년 아시아나 통합.", "Excellence in Flight"],
  ["hmm", "부산 본사", "여의도"],
  ["hmm", "650%", "1,800%"],
  ["sk-siltron", "국내 유일 반도체 웨이퍼 제조사", "SK 그룹 안정성"],
  ["dl-enc", "마곡 본사", "종로"],
  ["dl-enc", "국내 6위", "5위권"],
  ["hyundai-enc", "시공능력 2위", "업계 1위"],
  ["hd-hyundai-heavy", "HD현대미포 합병", "분공장"],
  ["hd-hyundai-heavy", "638%", "7년치"],
  ["samsung-fire", "금융권 상위 연봉", "금융권 최고"],
  ["samsung-fire", "OPI", "PS/PI"],
  ["hanon-system", "한국타이어 편입", "지배구조 불확실성"],
  ["kwangdong-pharm", "과천 본사", "서초"],
  ["dongkook-pharm", "강남 본사", "서초"],
  ["abl-bio", "삼성동 본사", "판교"],
  ["pharmaresearch", "판교·강릉 근무", "강남"],
  ["shift-up", "서초 사옥", "판교"],
  ["nexon-games", "서든어택", "FC 모바일"],
  ["joycity", "분당 본사", "서울 본사"],
  ["spc-samlip", "'삼립'으로 개명", "SPC그룹"],
  ["sbi-savings-bank", "교보SBI저축은행", "국내 최대 저축은행"],
  ["koroad", "한국도로교통공단으로 개명", "교통사고 분석"],
  ["kbs", "방송사(KBS)", "공공기관"],
];

describe("회사 데이터 사실 정정 (codata-04)", () => {
  it.each(FACTS)("%s: 새 문구 '%s' 가 있고 '%s' 는 없다", (id, now, before) => {
    expect(textOf(id)).toContain(now);
    expect(textOf(id)).not.toContain(before);
  });

  it("SK실트론: 거래가 끝나기 전이라 SK 계열도 두산 계열도 적지 않는다", () => {
    expect(textOf("sk-siltron")).not.toMatch(/SK ?계열|두산/);
  });

  it("기업은행·동서발전·ETRI: 공무원연금·사학연금을 받는 것처럼 적지 않는다", () => {
    for (const id of ["ibk", "korea-east-west-power", "etri"]) expect(textOf(id), id).not.toContain("연금");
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
