// 2027년 성과급 철 글(2026-12-26) — 계산기 글 넷과 삼성 OPI·LG전자 글의 세후 금액을 사이트의 계산 함수로 다시 셈해 견준다.
// 표의 금액은 손으로 옮긴 숫자라, 요율이나 계산이 바뀌면 여기서 먼저 드러난다.
import { describe, expect, it } from "vitest";
import { html as hd } from "@/components/calc-articles/hd-hyundai-bonus";
import { html as seollal } from "@/components/calc-articles/holiday-bonus";
import { html as samsung } from "@/components/calc-articles/samsung-bonus";
import { html as hynix } from "@/components/calc-articles/sk-hynix-bonus";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { guideSupplements } from "@/lib/guides/supplements";
import { koGuides } from "@/lib/guidesContent";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const net = (annual: number, gross: number) => calcBonusNet(annual, gross, 0, true, INSURANCE_RATES_2027).net;
const man = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");
const guide = (slug: string) => koGuides.find((g) => g.slug === slug)!;
/** 표 한 줄의 칸들 — 첫 칸이 name 인 줄 */
const row = (html: string, name: string) => {
  const line = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, tr]) => [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => cell.replace(/<[^>]+>/g, "")));
  return line.find((cells) => cells[0] === name)!;
};

describe("삼성 OPI 2027 글", () => {
  it("연봉별 세후 표(광고 아래)가 계산과 같다", () => {
    const table = guideSupplements["samsung-opi-forecast-2027"];
    for (const rate of [50, 47, 41, 36, 12]) {
      const cells = row(table, `${rate}%`);
      expect(cells.slice(1).map((cell) => cell.replace(/만원$/, "")), `${rate}%`).toEqual([60, 80, 100].map((million) => man(net(million * 1e6, million * 1e4 * rate))));
    }
  });
  it("첫 문단이 지급률·날짜·지난번 값을 답하고, 재원은 2026년분부터 영업이익의 10%라고 적는다", () => {
    const { title, content } = guide("samsung-opi-forecast-2027");
    expect(title.length).toBeLessThanOrEqual(34);
    const lead = /<p class="lead">([\s\S]*?)<\/p>/.exec(content)![1];
    for (const fact of ["47%", "50%", "1월 30일 지급", "2027년 1월 말"]) expect(lead).toContain(fact);
    expect(content).toContain("2026년분부터 <strong>영업이익의 10%</strong>");
    expect(content).toContain("상여 기초액");
  });
});

describe("LG전자 성과급 글", () => {
  it("사업부별 세후 표(광고 아래)가 계산과 같다 — 기본급은 연봉의 20분의 1", () => {
    const table = guideSupplements["lg-hyundai-posco-bonus-2026"];
    for (const [name, percent] of [["전장(VS)", 539], ["공조 에어케어", 445], ["가전 리빙솔루션", 320], ["TV(MS)", 47]] as const) {
      const cells = row(table, name);
      expect(cells[1]).toBe(`${percent}%`);
      expect(cells.slice(2).map((cell) => cell.replace(/만원$/, "")), name).toEqual([60, 80, 100].map((million) => man(net(million * 1e6, (million * 1e6 / 20) * (percent / 100)))));
    }
  });
  it("전사 공통 지급률이 없다고만 하던 옛 문장이 없다", () => {
    const text = `${guide("lg-hyundai-posco-bonus-2026").content}${guide("lg-hyundai-posco-bonus-2026").description}`;
    expect(text).not.toMatch(/전사 공통 지급률|전사 공통값|사내 공지/);
    expect(text).toContain("539%");
  });
});

describe("계산기 글", () => {
  it("설 상여금: 기본급 50% 표와 연휴 근무수당", () => {
    for (const [base, name] of [[250, "250만원(연봉 3,000만원)"], [300, "300만원(연봉 3,600만원)"], [500, "500만원(연봉 6,000만원)"]] as const) {
      expect(row(seollal, name)[2], name).toBe(`${(Math.round(net(base * 12e4, base * 5e3) / 1000) / 10).toFixed(1)}만원`);
    }
    // 시급 10,700원 × 8시간 = 85,600원, 휴일 가산 50% = 128,400원, 쉬어도 받는 하루치까지 214,000원
    expect([10_700 * 8, 10_700 * 8 * 1.5, 10_700 * 8 * 2.5]).toEqual([85_600, 128_400, 214_000]);
    for (const amount of ["214,000원", "128,400원", "85,600원"]) expect(seollal).toContain(amount);
  });

  it("SK하이닉스: 연봉별 합계는 PI 150%와 PS 80%", () => {
    // PS 2,964% × 80% + PI 150% = 기본급의 2,521.2%
    for (const [salary, name] of [[60, "6,000만원"], [80, "8,000만원"], [100, "1억원"]] as const) {
      const gross = Math.round((salary * 1e6 / 20) * (150 + 2964 * 0.8) / 100);
      const text = row(hynix, name)[1].replace(/억 ?/g, "억").replace(/,/g, "");
      const korean = (won: number) => { const m = Math.round(won / 1e4); return m >= 10_000 ? `${Math.floor(m / 10_000)}억${m % 10_000 || ""}만원` : `${m}만원`; };
      expect(text, name).toBe(`${korean(gross)} → ${korean(net(salary * 1e6, gross))}`);
    }
  });

  it("삼성: 사업부별 주식 몫은 세전의 45.5%이고, 바로 파는 몫은 그 3분의 1이다", () => {
    const won = (text: string) => { const [, eok, m] = /^(?:(\d+)억 ?)?(?:([\d,]+)만원)?$/.exec(text)!; return Number(eok ?? 0) * 10_000 + Number((m ?? "0").replace(/,/g, "")); };
    for (const name of ["메모리", "공통", "파운드리, 시스템LSI"]) {
      const [, gross, stock, sellable] = row(samsung, name);
      expect(won(stock) / won(gross), name).toBeCloseTo(0.455, 2);
      expect(Math.abs(won(stock) / 3 - won(sellable)), name).toBeLessThanOrEqual(1);
    }
  });

  it("HD현대: 638%와 559%는 보도값이고 세후는 계산기와 같은 가정(연봉 = 월 기준임금의 28배)", () => {
    expect(row(hd, "HD현대중공업").slice(0, 3)).toEqual(["HD현대중공업", "638%", "기준임금"]);
    for (const fact of ["2026년 12월 31일", "600~800%", "기준임금의 28배"]) expect(hd).toContain(fact);
  });
});
