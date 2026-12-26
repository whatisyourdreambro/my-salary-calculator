// 2026-12-25 검토 — 삼성 임금협상 쪽·HBM 글·증여 예시에서 보도나 계산과 어긋나 고친 문장이 돌아오지 않게 한다.
// 근거 보도와 날짜는 각 파일의 주석에 있다.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { koGuides } from "@/lib/guidesContent";
import { calcIncomeTax2026 } from "@/lib/taxConstants2026";
import { formatManwonKorean } from "@/lib/manwonFormat";

const read = (p: string) => readFileSync(p, "utf-8").replace(/\r\n/g, "\n");
/** 주석을 빼고 화면에 나오는 글만 — 주석에는 옛 문장을 설명으로 적는다 */
const shown = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, " ");
const guide = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`guide not found: ${slug}`);
  return g;
};
/** "8,000만원"·"1억 3,000만원" → 만원 */
const manwon = (s: string) => {
  const m = /^(?:(\d+)억)?\s*(?:([\d,]+)만)?원$/.exec(s);
  if (!m) throw new Error(s);
  return Number(m[1] ?? 0) * 10_000 + Number((m[2] ?? "0").replace(/,/g, ""));
};

describe("삼성 임금협상 쪽 — 보도에 있는 것만", () => {
  const page = shown("src/app/samsung-negotiation-2026/page.tsx");

  it("노조가 요구했다는 보도가 없는 쟁점(TAI·OPI 통합, 자녀 학자금, 사내 병원)이 없다", () => {
    expect(page).not.toMatch(/TAI와 OPI를 합쳐|TAI 통합|통합·단순화|자녀 학자금 범위|사내 병원/);
    expect(page).toContain("특별성과급은 부문 40%, 사업부 60%로 나눕니다. 적자 사업부 감액은 2027년분부터입니다.");
    expect(page).toContain("무주택자 주택대출이 생기고, 출산 지원금이 100만~500만원으로 올랐습니다.");
    expect(page).toContain("첫째 100만원·둘째 200만원·셋째 이상 500만원");
  });

  it("직급별 예시 연봉은 평균 6.2%를 올려도 같은 쪽에 적힌 직급별 연봉 상한을 넘지 않는다", () => {
    const [, cl2, cl3, cl4] = /CL2 ([\d,억 ]+만원), CL3 ([\d,억 ]+만원), CL4 ([\d,억 ]+만원)/.exec(page)!;
    const cap: Record<string, number> = { 사원: manwon(cl2), 대리: manwon(cl2), 책임: manwon(cl3), 수석: manwon(cl4) };
    const rows = [...page.matchAll(/\{ rank: "(\S+) \([^)]+\)", salary: ([\d_]+) \}/g)];
    expect(rows).toHaveLength(4);
    for (const [, rank, salary] of rows) expect(Number(salary.replace(/_/g, "")) * 1.062, rank).toBeLessThanOrEqual(cap[rank]);
  });

  it("직급별 표와 임금협상 글의 계산표가 같은 값이다(7,500만원의 4.1% 인상은 7,807만원이 아니라 7,808만원)", () => {
    expect(page).toContain("Math.round((salary * (1000 + BASE_RAISE)) / 1000)");
    expect(page).toContain("Math.round((salary * (1000 + AVERAGE_RAISE)) / 1000)");
    const table = guide("samsung-wage-negotiation-2026").content;
    for (const [, salary] of page.matchAll(/\{ rank: "\S+ \([^)]+\)", salary: ([\d_]+) \}/g)) {
      const n = Number(salary.replace(/_/g, ""));
      const row = [n, Math.round((n * 1041) / 1000), Math.round((n * 1062) / 1000)].map((v) => `<td class="p-3">${formatManwonKorean(v)}</td>`);
      expect(table.replace(/>\s+</g, "><"), salary).toContain(row.join(""));
    }
  });

  it("특별경영성과급은 주총 승인이 전제이고, 지급 여부까지 달라질 수 있다고 적는다", () => {
    expect(page).toContain("정기 주주총회에서 지급 안건이 승인되면 3월 말~4월 초에 자사주로 지급된다고");
    expect(page).toContain("지급 여부나 시기가 달라질 수 있으니");
    expect(page).not.toContain("시기나 금액이 달라질 수");
    expect(page).toContain("법원에 신청(가처분)할");
    expect(shown("src/app/calc/samsung-bonus/page.tsx")).toContain("3월 정기 주주총회 의결이 조건이며, 한 주주단체 대표가 2026년 12월 14일 이 조항을 두고 소송을 냈습니다");
  });

  it("HBM 글 카드가 그 글에서 뺀 자산 배분을 약속하지 않는다", () => {
    expect(page).not.toContain("시나리오별 자산 배분");
    expect(page).toContain("HBM 슈퍼사이클과 직장인 성과급");
  });
});

describe("HBM 글 — 2026년에 맞는 사실", () => {
  const g = guide("hbm-supercycle-worker-2026");

  it("일반 D램보다 훨씬 비싸다, 가격이 잘 떨어지지 않는다는 낡은 말이 없다", () => {
    expect(g.content).not.toMatch(/훨씬 비쌉니다|비싼 메모리|가격이 잘 떨어지지 않지만/);
    expect(g.content).toContain("2025년 초 가격은 같은 용량 일반 D램의 4~5배였지만, 2026년에는 일반 D램이 더 비싸졌습니다.");
  });

  it("2027~2028년에 새로 도는 공장은 용인 1공장과 평택 5공장이다(M15X·P4 는 2026년, 인디애나는 2029년)", () => {
    expect(g.content).toContain("SK 용인 1공장(2027년)과 삼성 평택 5공장(2028년)이 돌면 공급이 늘어납니다.");
    expect(g.content).not.toMatch(/M15X|인디애나/);
    expect(g.content).not.toContain("먼저 양산을 시작");
  });

  it("2024년분 1,500%에는 특별성과급 500%가 들어 있다고 밝히고, 제목은 빠진 자산 시나리오를 약속하지 않는다", () => {
    expect(g.content).toContain("1,500%(특별성과급 500% 포함)와 2,964%");
    expect(g.title).not.toContain("자산 시나리오");
    expect(g.content).not.toContain("지난 5년");
  });
});

describe("증여와 양도 비교 — 부담부증여 예시", () => {
  it("10년 전 5억에 산 10억 집, 대출 6억: 증여세 6,000만원과 양도세를 더해 약 1.4억원이고 검색 설명도 같은 값이다", () => {
    const giftTax = (400_000_000 - 50_000_000) * 0.2 - 10_000_000;
    const gain = 600_000_000 - 500_000_000 * 0.6; // 넘긴 대출 몫의 차익
    const transferTax = calcIncomeTax2026(gain * 0.8 - 2_500_000) * 1.1; // 10년 보유 20% 공제, 기본공제, 지방소득세
    expect(giftTax).toBe(60_000_000);
    expect(((giftTax + transferTax) / 1e8).toFixed(1)).toBe("1.4");
    // 산 지 3년이 안 됐다면 공제가 없어 1.6억원 — 그래서 '10년 전'이 있어야 맞는 숫자다
    expect(((giftTax + calcIncomeTax2026(gain - 2_500_000) * 1.1) / 1e8).toFixed(1)).toBe("1.6");
    const g = guide("gift-vs-transfer-asset-2026");
    expect(g.content).toContain("10년 전 5억에 산 집이면 증여세와 양도세 약 1.4억원");
    expect(g.metaDescription).toContain("부담부증여 약 1.4억(10년 전 5억에 산 집)");
  });
});
