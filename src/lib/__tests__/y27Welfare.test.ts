// 회사·상장사 쪽의 육아휴직·유연근무 사용 현황 — 사업보고서 표에서 뽑은 값(scripts/dart-welfare.py)과 그 문장 (2026-12-25)
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { DART_STAFF_FISCAL_YEAR, dartStaff } from "@/data/dart/dartStaff";
import { DART_WELFARE_YEARS, dartWelfare } from "@/data/dart/dartWelfare";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";
import { getWelfareByCompany, WELFARE_MEDIAN, welfareFootnotes, welfareHeading, welfareSentences } from "@/lib/salary-data/welfare";

const text = (path: string) =>
  renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const entries = Object.entries(dartWelfare);

describe("dartWelfare — 공시 표에서 뽑은 값", () => {
  it("직원 현황과 같은 보고서에서, 같은 해 기준으로 뽑았다", () => {
    expect(DART_WELFARE_YEARS[0]).toBe(DART_STAFF_FISCAL_YEAR);
    expect(entries.length).toBeGreaterThan(450);
    for (const [corp, e] of entries) expect(e.rcept, corp).toBe(dartStaff[corp][0]);
  });

  it("사용률은 0~100%이고, 여성 사용률이 15%보다 낮게 적힌(분모가 다른) 회사는 싣지 않는다", () => {
    for (const [corp, e] of entries) {
      for (const v of [...(e.rateWomen ?? []), ...(e.rateMen ?? [])]) if (v !== null) expect(v >= 0 && v <= 100, corp).toBe(true);
      for (const v of e.rateWomen ?? []) if (v) expect(v, corp).toBeGreaterThanOrEqual(15); // 0%는 적은 그대로 싣는다
      for (const k of ["leave", "shorter", "paternity", "remote", "select", "stagger"] as const)
        for (const v of e[k] ?? []) if (v !== null) expect(Number.isInteger(v) && v >= 0, `${corp} ${k}`).toBe(true);
    }
  });

  it("원문과 맞는다 — SK텔레콤 2025 사업보고서(접수번호 20260318000532)", () => {
    const e = dartWelfare[corpCodeMap.skt.corpCode];
    expect(e).toMatchObject({
      rcept: "20260318000532", basis: "year", leave: [171, 129, 111], rateWomen: [74, 74, 71], rateMen: [13, 7, 3],
      shorter: [4, 7, 7], paternity: [100, 95, 100], remote: [4674, 4461, 4727], select: [4803, 5086, 5215],
    });
  });

  it("중간값은 같은 방법(태어난 지 1년 안)으로 센 회사끼리만 낸다", () => {
    expect(WELFARE_MEDIAN.companies).toBeGreaterThan(200);
    expect(WELFARE_MEDIAN.women).toBeGreaterThan(85);
    expect(WELFARE_MEDIAN.men).toBeLessThan(25);
  });
});

describe("문장", () => {
  it("분모가 다른 회사는 중간값과 견주지 않고 까닭을 적는다 (SK하이닉스)", () => {
    const s = welfareSentences("SK하이닉스", getWelfareByCompany("sk-hynix")!).join(" ");
    expect(s).toContain("여성 17.3%, 남성 2%");
    expect(s).toContain("직원 전체를 분모로 세어 다른 회사와 바로 견줄 수 없습니다");
    expect(s).not.toContain("중간값");
  });

  it("사람 수가 아닌 원격근무 숫자는 인원으로 말하지 않는다 — 삼성전자(하루 평균)·롯데렌탈(횟수)·한국투자증권(접속 계정)", () => {
    for (const id of ["samsung-electronics", "lotte-rental", "korea-investment", "innocean"]) {
      const w = getWelfareByCompany(id)!;
      expect(w.rows.some((r) => r.label === "재택 등 원격근무"), id).toBe(false);
      expect(welfareSentences(id, w).join(" "), id).not.toMatch(/원격근무\(재택 포함\)/);
    }
    expect(welfareSentences("삼성전자", getWelfareByCompany("samsung-electronics")!).join(" ")).toContain("평일 하루 평균 830명꼴");
  });

  it("'쓸 수 있는 인원'을 적은 회사와 제도를 없앤 회사는 그렇게 말한다", () => {
    const say = (id: string) => welfareSentences(id, getWelfareByCompany(id)!).join(" ");
    for (const id of ["naver", "kakao", "kakaopay", "hanwha-momentum", "yanolja"]) expect(say(id), id).toContain("를 쓸 수 있는 직원은");
    expect(say("hyundai-autoever")).toContain("11월에 제도를 없앴습니다");
    expect(say("krafton")).toContain("2025년 11월부터 하지 않습니다");
    expect(say("kb-financial")).toContain("지주회사 본사 144명의");
  });

  it("제목은 표에 있는 것만 말하고, 첫 문장에는 회사·연도·출처가 있다", () => {
    expect(welfareHeading("KT&G", getWelfareByCompany("ktg")!)).toBe("KT&G 육아휴직·재택근무 사용 현황");
    expect(welfareHeading("하나은행", getWelfareByCompany("hana-bank")!)).toMatch(/^하나은행 육아휴직(·(재택|유연)근무)? 사용 현황$/);
    for (const c of companyRepository.getAll()) {
      const w = getWelfareByCompany(c.id);
      if (!w) continue;
      const hasRemote = w.rows.some((r) => r.label === "재택 등 원격근무");
      expect(welfareHeading("회사", w).includes("재택근무"), c.id).toBe(hasRemote);
      const [first] = welfareSentences("회사", w);
      if (first) expect(first, c.id).toMatch(/^(회사 사업보고서의 2025년 )/);
      expect(welfareFootnotes(w).some((t) => t.startsWith("—")), c.id).toBe(w.rows.some((r) => r.values.some((v) => v === null)));
    }
  });

  it("모든 회사의 문장에 빈 값이나 이상한 숫자가 없다", () => {
    for (const c of companyRepository.getAll()) {
      const w = getWelfareByCompany(c.id);
      if (!w) continue;
      const s = welfareSentences(c.name.ko, w).join(" ");
      expect(s, c.id).not.toMatch(/undefined|null|NaN|Infinity|\(전체 직원의 약 (0|10[1-9]|1[1-9]\d|[2-9]\d\d)%\)/);
      expect(w.rows.length, c.id).toBeGreaterThanOrEqual(2);
      expect(s, c.id).not.toMatch(/회사 \d{3}곳/); // 사이트 전체 회사 수를 세는 말이라 링크 점검(qa-crawl)이 다른 숫자를 오류로 본다
    }
  });
});

describe("놓이는 자리 — 마지막 광고 아래", () => {
  it("회사 쪽과 상장사 쪽에 나오고 비교·목록 쪽에는 나오지 않는다", () => {
    expect(text("/salary-db/skt")).toContain("SK텔레콤 육아휴직·재택근무 사용 현황");
    const listed = listedCohort.find((c) => dartWelfare[c.corpCode])!;
    expect(text(`/salary-db/listed/${listed.stockCode}`)).toMatch(new RegExp(`${listed.nameKo} 육아휴직(·(재택|유연)근무)? 사용 현황`));
    for (const path of ["/salary-db", "/salary-db/compare/sk-hynix-vs-semes", "/salary-db/ranking"]) expect(text(path), path).not.toContain("사용 현황");
  });

  it("본 쪽(page.tsx)과 클라이언트 부품은 이 자료를 읽지 않는다", () => {
    for (const p of ["src/app/salary-db/[id]/page.tsx", "src/app/salary-db/[id]/CompanyDetailClient.tsx", "src/app/salary-db/listed/[stockCode]/page.tsx"])
      expect(readFileSync(p, "utf8"), p).not.toMatch(/dartWelfare|CompanyWelfareFacts|salary-data\/welfare/);
  });
});
