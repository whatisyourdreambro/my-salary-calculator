// 마지막 광고 아래 표의 값이 계산기 자료와 같은지 대조한다 (2026-12-25)
import { html as seollalArticle } from "@/components/calc-articles/holiday-bonus";
import { describe, expect, it } from "vitest";
import { CALC_AFTER_ADS_FACTS } from "@/components/CalcAfterAdsLink";
import { OPI_LATEST } from "@/app/calc/samsung-bonus/opiData";
import { BONUS_SEASON_ROWS } from "@/data/bonusSeason2027";
import { HOLIDAYS } from "@/lib/koreanHolidays";

const rows = (path: string) => new Map(CALC_AFTER_ADS_FACTS.get(path)!.rows.map(([key, ...rest]) => [key, rest.join(" ")]));

describe("성과급 허브의 실제 지급일 표", () => {
  it("삼성전자 OPI 는 opiData 와 같다", () => {
    const opi = rows("/calc/bonus-calculators").get("삼성전자 OPI")!;
    const rate = (id: string) => OPI_LATEST.rates.find((r) => r.id === id)!.rate;
    expect(opi).toContain(OPI_LATEST.payDateLabel);
    expect(opi).toContain(`${rate("ds-common")}%(DS)·${rate("mx")}%(MX)`);
  });

  it("날짜와 비율은 회사별 성과급 한 표(bonusSeason2027.ts)와 같다", () => {
    const facts = [...rows("/calc/bonus-calculators")];
    expect(facts).toHaveLength(12);
    for (const [name, text] of facts) {
      const row = BONUS_SEASON_ROWS.find((r) => name.replace("하반기 ", "") === `${r.companies[0][1]}${r.scheme ? ` ${r.scheme}` : ""}`);
      expect(row, name).toBeDefined();
      const day = /^(\d+)\/(\d+)/.exec(row!.paid);
      if (day) expect(text, name).toContain(`2026년 ${day[1]}월 ${day[2]}일`);
      for (const figure of text.replace(/\(DS\)|\(MX\)| 가운데 80%/g, "").match(/[\d,.]+(?=%)/g) ?? []) expect(row!.rate.replace(/%\(TV\)/, ""), name).toContain(figure);
    }
  });
});

describe("설 상여금 글", () => {
  it("2027년 설 연휴 날짜는 공휴일 자료와 같다", () => {
    const days = HOLIDAYS[2027].filter((h) => h.date.startsWith("2027-02")).map((h) => Number(h.date.slice(8)));
    expect([Math.min(...days), Math.max(...days)]).toEqual([6, 9]);
    expect(seollalArticle).toContain("2월 6~9일에 8시간 일하면");
    expect(seollalArticle).toContain("설날(2월 7일)이 일요일이라 화요일인 9일이 대체공휴일입니다");
  });
});
