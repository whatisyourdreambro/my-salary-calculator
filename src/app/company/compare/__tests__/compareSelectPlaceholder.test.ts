// /company/compare — 회사 연봉 DB 아무 두 곳이나 골라 그 자리에서 견준다 (2026-12-28 다시 만듦).
// 종전에는 여섯 회사만 든 선택 상자 두 개라 오퍼 두 개를 든 사람은 대부분 자기 회사를 찾지 못했다.
// 아래에 광고가 있어 카드 높이는 고르기 전과 뒤가 같아야 한다 — 자리는 picker.css 의 min-height 가 잡고, 폭별 실측은 docs/ad-experiments.md 에 적는다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ComparePage from "../page";
import { findCompanies, leadingSide, pairSlug, pickHash, readPickHash, rivalsOf, type PickCompany } from "@/lib/companyPick";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { ladderSteps } from "@/app/salary-db/[id]/companyBody";

const html = renderToStaticMarkup(createElement(ComparePage));
/** 서버가 넘기는 목록 — 쪽이 만든 요소의 props 에서 그대로 꺼낸다 */
const { companies, pairs, slugs } = (ComparePage() as { props: { children: [{ props: { companies: PickCompany[]; pairs: [string, string][]; slugs: string[] } }, unknown] } }).props.children[0].props;
const by = (id: string) => companies.find((company) => company[0] === id)!;

describe("두 회사 고르기 — 목록", () => {
  it("회사 연봉 DB 의 모든 회사를 고를 수 있고, 금액은 회사 쪽의 직급 계단과 같다", () => {
    expect(companies).toHaveLength(companyRepository.getAll().length);
    expect(new Set(companies.map((company) => company[0])).size).toBe(companies.length);
    for (const company of companies) {
      expect(company[3], company[0]).toHaveLength(4);
      expect(company[4], company[0]).toHaveLength(4);
      expect([...company[3], ...company[4]].every((value) => Number.isFinite(value) && value > 0), company[0]).toBe(true);
    }
    const ocean = ladderSteps(companyRepository.getById("hanwha-ocean")!).slice(0, 4);
    expect(by("hanwha-ocean")[3]).toEqual(ocean.map((step) => step.base + step.bonus));
    expect(by("hanwha-ocean")[4]).toEqual(ocean.map((step) => step.net));
  });

  it("이름·다른 이름·치는 도중의 한글·첫소리로 찾는다", () => {
    const first = (query: string) => findCompanies(companies, query)[0]?.[0];
    expect(first("한화오션")).toBe("hanwha-ocean");
    expect(first("한화 오션")).toBe("hanwha-ocean");
    expect(first("카캉")).toBe("kakao");
    expect(first("ㄴㅇㅂ")).toBe("naver");
    expect(first("하이닉스")).toBe("sk-hynix");
    expect(first("삼성ㅈ")).toBe("samsung-electronics");
    expect(findCompanies(companies, "없는회사이름")).toEqual([]);
    // 빈 칸이면 목록의 앞(많이 찾는 곳)부터
    expect(findCompanies(companies, "  ", 3)).toEqual(companies.slice(0, 3));
  });

  it("맞수는 같은 업종에서 신입 연봉이 가까운 차례다", () => {
    const ocean = by("hanwha-ocean");
    const rivals = rivalsOf(companies, ocean);
    expect(rivals).toHaveLength(6);
    expect(rivals.every((company) => company[2] === ocean[2] && company !== ocean)).toBe(true);
    const gaps = rivals.map((company) => Math.abs(company[3][0] - ocean[3][0]));
    expect(gaps).toEqual([...gaps].sort((a, b) => a - b));
  });

  it("왕관은 네 직급을 더해 3% 넘게 앞선 쪽에만", () => {
    const make = (id: string, pay: number[]): PickCompany => [id, id, "", pay, pay];
    expect(leadingSide(make("a", [100, 100, 100, 100]), make("b", [90, 90, 90, 90]))).toBe(0);
    expect(leadingSide(make("a", [90, 90, 90, 90]), make("b", [100, 100, 100, 100]))).toBe(1);
    expect(leadingSide(make("a", [100, 100, 100, 100]), make("b", [101, 101, 101, 101]))).toBeNull();
  });
});

describe("고른 두 곳은 주소의 #조각에만 남는다", () => {
  it("한 곳·두 곳을 적고 그대로 다시 읽는다", () => {
    const [a, b] = [by("hanwha-ocean"), by("samsung-heavy")];
    expect(pickHash(a, b)).toBe("#hanwha-ocean-vs-samsung-heavy");
    expect(pickHash(a, null)).toBe("#hanwha-ocean");
    expect(pickHash(null, null)).toBe("");
    expect(readPickHash("#hanwha-ocean-vs-samsung-heavy", companies)).toEqual([a, b]);
    expect(readPickHash("#hanwha-ocean", companies)).toEqual([a, null]);
    expect(readPickHash("#hanwha-ocean-vs-hanwha-ocean", companies)).toEqual([a, null]);
    expect(readPickHash("#nowhere-vs-samsung-heavy", companies)).toEqual([null, b]);
  });

  it("망가진 조각이 와도 그리다 멈추지 않는다", () => {
    expect(readPickHash("#%E0%A4%A", companies)).toEqual([null, null]);
  });

  it("자세한 비교 쪽은 두 곳의 순서와 상관없이 찾는다", () => {
    const [one] = slugs;
    const [a, b] = one.split("-vs-");
    expect(pairSlug(slugs, a, b)).toBe(one);
    expect(pairSlug(slugs, b, a)).toBe(one);
    expect(pairSlug(slugs, a, "nowhere")).toBeUndefined();
  });
});

describe("처음 화면", () => {
  it("선택 상자 대신 두 칸과 많이 견주는 짝 여섯 개가 서버 HTML 에 있다", () => {
    expect(html).not.toContain("<select");
    expect(html).toContain('aria-label="첫 번째 회사 고르기"');
    expect(html).toContain('aria-label="두 번째 회사 고르기"');
    expect(html.match(/class="ms-pick-tile"/g)).toHaveLength(6);
    for (const id of pairs.flat()) expect(html).toContain(by(id)[1]);
    expect(html).toContain(`${companies.length}곳 가운데 두 곳을 골라 보세요.`);
  });

  it("h1 과 색인 제외는 그대로다", async () => {
    expect(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].trim()).toBe("회사 연봉 비교");
    const { metadata } = await import("../page");
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it("카드는 고르기 전과 뒤의 높이가 같다 — 아래에 광고가 있다", () => {
    const css = readFileSync("src/app/company/compare/picker.css", "utf8");
    expect(css).toContain(".ms-pick-body { margin-top: 0.875rem; min-height: 18.5rem; }");
    // 768px 부터는 왼쪽(두 칸·답)과 오른쪽(직급마다의 막대)으로 나눠 246px — 옆으로 누인 휴대폰처럼 낮은 창에서도 아래 광고가 종전보다 내려가지 않는다
    expect(css).toContain("min-height: 15.375rem; padding: 1.25rem; }");
    expect(css).toContain(".ms-pick-who { min-width: 0; max-width: 100%; min-height: 2.25rem; }");
  });
});
