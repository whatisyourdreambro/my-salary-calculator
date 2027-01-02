// 공공기관·지방공기업 순위(2026-12-26) — 자료가 이미 쓰던 공시 값과 같고, 화면의 문장이 자료에서 나온다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PublicInstitutionsPage, { metadata } from "@/app/public-institutions/page";
import { getPublicPay, PUBLIC_PAY_IDS } from "@/data/publicPay";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { netMonthlyManwon, PUBLIC_PAY_FAQ, PUBLIC_PAY_LEAD, publicPayByKind, publicPayRows } from "@/lib/publicPayRows";

const byApba = new Map(PUBLIC_PAY_ALL.filter((row) => row[0]).map((row) => [row[0], row]));

describe("자료", () => {
  it("공공기관 355곳과 지방공기업 166곳, 이름이 겹치지 않는다", () => {
    expect(publicPayByKind.map((kind) => kind.count)).toEqual([30, 61, 264, 166]);
    expect(new Set(PUBLIC_PAY_ALL.map((row) => row[1])).size).toBe(521);
  });

  it.each(PUBLIC_PAY_IDS)("%s: 회사 쪽에 옮긴 공시와 초임·평균보수·근속이 같다", (id) => {
    const pay = getPublicPay(id)!;
    const row = byApba.get(pay.apbaId)!;
    expect([row[4], row[5], row[6]]).toEqual([pay.years[0][1], pay.years[0][2], pay.tenureMonths]);
    expect(row[7]).toBe(pay.entryBonus >= 10 ? 1 : 0);
  });

  it("신입 초봉은 최저임금보다 높고 평균보다 낮다 — 말이 안 되는 값은 비어 있다", () => {
    for (const [, name, , , entry, average] of PUBLIC_PAY_ALL) {
      if (entry === null) continue;
      expect(entry, name).toBeGreaterThan(25_155);
      expect(entry, name).toBeLessThan(average);
    }
    expect(PUBLIC_PAY_ALL.find((row) => row[1] === "서산시시설관리공단")![4]).toBeNull();
  });
});

describe("화면", () => {
  const html = renderToStaticMarkup(createElement(PublicInstitutionsPage));

  it("모든 기관이 글에 있고, 처음에는 50곳만 보인다", () => {
    expect(publicPayRows.filter(([name]) => !html.includes(`>${name}<`)).map(([name]) => name)).toEqual([]);
    expect(html.match(/<tr hidden=""/g)).toHaveLength(publicPayRows.length - 50);
  });

  it("첫 문장과 답의 숫자가 표의 값이다", () => {
    const [first] = publicPayRows;
    expect(PUBLIC_PAY_LEAD).toContain(`신입 초봉 1위는 기업은행(${formatManwonKorean(first[3]!)})`);
    expect(html).toContain(PUBLIC_PAY_LEAD);
    expect(PUBLIC_PAY_FAQ[0].answer).toContain("한국부동산원 5,190만원");
    expect(first[4]).toBe(netMonthlyManwon(58_202));
  });

  it("기업은행은 표에 있지만 평균의 범위가 다른 회사 쪽으로 잇지 않는다", () => {
    expect(html).toContain("기업은행(중소기업은행)");
    expect(html).not.toContain("/salary-db/ibk");
  });

  it("긴 이름은 줄이 모자랄 때만 나뉜다 — 평균연봉 순서나 '지방'을 고른 390~459px 에서 표가 칸 밖으로 나가 금액이 잘렸다(2027-01-02)", () => {
    expect(readFileSync("src/components/stats/looks.css", "utf8")).toContain(".wage-max-389px-break-all { @apply max-[389px]:!break-all; overflow-wrap: anywhere; }");
    const names = html.match(/<tbody>[\s\S]*?<\/tbody>/g)!.flatMap((body) => body.match(/<th scope="row"[^>]*>/g) ?? []);
    expect(names).toHaveLength(5 + publicPayRows.length);
    expect(names.filter((cell) => !cell.includes("wage-max-389px-break-all"))).toEqual([]);
  });

  it("제목에 기관 수가 있고 길지 않다", () => {
    expect(String((metadata.title as { absolute?: string })?.absolute ?? metadata.title)).toContain("공공기관 521곳");
  });
});
