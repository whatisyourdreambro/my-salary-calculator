// scripts/gen-wage-stats.ts
//
// 공개 통계의 숫자(scripts/data/official-wage-inputs.json)로 연봉 통계 쪽의 자료를 만든다.
//   src/data/officialWageCurve.generated.ts     '상위 몇 %' 곡선과 나이대별 월 보수 — 홈·연봉 카드·순위 계산기(브라우저)
//   src/data/officialWageTable.generated.ts     10분위(2025년 귀속)와 100칸 표(2024년 귀속) — /fun/rank 만(브라우저)
//   src/data/officialWageGroups.generated.ts    나이·성별·지역·업태·회사 크기·근속 — 서버에서만
// 실행: npx tsx scripts/gen-wage-stats.ts  (--check 는 드리프트 검사, --proof 는 곡선이 얼마나 맞는지 출력)
// 파일이 자료와 같은지, 곡선이 발표된 숫자와 맞는지는 src/lib/__tests__/y27OfficialWage2025.test.ts 가 지킨다.
//
// ★ 2025년 귀속 곡선을 만드는 법
//   국세청은 2025년 귀속으로 급여 구간별 인원·총급여와 10분위 평균만 냈다(1% 단위 자료는 2027-02 예정).
//   그래서 구간의 경계 14곳(1천만~10억원)은 발표된 비율을 그대로 쓰고, 경계 사이는 2024년 귀속 1% 자료의 모양을 따른다:
//   ① 경계마다 '2024년에 같은 순위였던 급여'에서 얼마나 올랐는지 구한다(1.005~1.06배).
//   ② 경계 사이에서는 그 배율이 급여의 로그를 따라 고르게 바뀐다고 보고, 2024년 곡선을 그만큼 늘린다.
//   ③ 구간마다 배율을 조금(1.2% 이내) 더 움직여, 곡선으로 셈한 구간의 총급여가 발표된 총급여와 같게 한다.
//   10분위 평균은 만드는 데 쓰지 않고 맞춰 보는 데만 쓴다.
//   2024년 자료의 상위 57% 경계(2,999만원)는 뺀다: 딱 3,000만원을 받은 9만 4천 명이 몰린 자리라 급여가 올라도 따라 움직이지 않는다.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { payAtTopPercent, topPercentAt, type WageCurve } from "../src/lib/wageCurve";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

type Bracket = [upTo: number | null, people: number, pay: number];
interface Inputs {
  nts2025: {
    brackets: Bracket[];
    tenths: [people: number, pay: number, tax: number][];
    tenthsTaxTotal: number;
    men: [people: number, pay: number][];
    women: [people: number, pay: number][];
    noTaxDue: number;
    provinces: [name: string, people: number, pay: number, over100m: number][];
    districts: Record<string, [name: string, people: number, pay: number][]>;
    business: [name: string, people: number, pay: number, over100m: number][];
  };
  nts2024: { groups: [upTo: number, people: number, pay: number, tax: number][]; borders: number[]; brackets: Bracket[] };
  mods2024: {
    ages: [age: string, mean: number, median: number, menMean: number, menMedian: number, womenMean: number, womenMedian: number][];
    shares: Record<string, number[]>;
    sizeAges: [age: string, ...number[]][];
    service: [years: string, ...number[]][];
  };
}
export const inputs: Inputs = JSON.parse(readFileSync(join(ROOT, "scripts/data/official-wage-inputs.json"), "utf8"));
const { nts2025, nts2024, mods2024 } = inputs;

/**
 * 국세청의 2025년 귀속 시·군·구 표에는 제주시와 서귀포시의 이름이 서로 바뀌어 있다: 서귀포시가 188,642명으로 주민 수보다 많고,
 * 2024년 귀속 표(KOSIS 133/DT_133001N_4215)에서는 제주시 185,520명·서귀포시 59,507명이다(2023년 귀속 표도 이번처럼 바뀌어 있다).
 * 입력 파일에는 발표된 그대로 두고 쪽에 쓸 때 바로잡는다. 다른 226곳은 인원이 모두 2024년의 0.98~1.18배라 이름이 맞다(2026-12-26 대조).
 */
const SWAPPED_NAMES: Readonly<Record<string, string>> = { 제주시: "서귀포시", 서귀포시: "제주시" };

/** 발표된 백만원·억원을 만원으로 */
const MANWON = { nts2025: 100, nts2024: 10_000 } as const;
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const round = (value: number, digits = 0) => Math.round(value * 10 ** digits) / 10 ** digits;

/** 구간의 경계와 그보다 많이 받은 사람 — 작은 금액부터 */
export function linesOf(brackets: readonly Bracket[]): { pay: number; above: number; topPercent: number }[] {
  const people = sum(brackets.map(([, n]) => n));
  let above = people;
  return brackets.flatMap(([upTo, n]) => {
    above -= n;
    return upTo === null ? [] : [{ pay: upTo, above, topPercent: (above / people) * 100 }];
  });
}

/** 비율 곡선 아래 넓이로 구간의 총급여를 센다: 사람 × (아래 경계×비율 − 위 경계×비율 + 그 사이 비율의 합) */
function payBetween(topPercent: (pay: number) => number, people: number, low: number, high: number, steps = 1500): number {
  const width = (high - low) / steps;
  let area = (topPercent(low) + topPercent(high)) / 2;
  for (let i = 1; i < steps; i++) area += topPercent(low + i * width);
  return (people * (low * topPercent(low) - high * topPercent(high) + area * width)) / 100;
}

/** 경계 사이를 guide 의 모양으로 잇는다(위 ①~③) */
export function followShape(guide: WageCurve, brackets: readonly Bracket[], unit: number): (pay: number) => number {
  const people = sum(brackets.map(([, n]) => n));
  const lines = linesOf(brackets);
  const growth = lines.map(({ pay, topPercent }) => Math.log(pay / payAtTopPercent(guide, topPercent)));
  const nudge: number[] = lines.map(() => 0);
  const at = (pay: number): number => {
    let i = 0;
    if (pay <= lines[0].pay || pay >= lines[lines.length - 1].pay) {
      i = pay <= lines[0].pay ? 0 : lines.length - 1;
      return topPercentAt(guide, pay / Math.exp(growth[i]));
    }
    while (pay > lines[i + 1].pay) i++;
    const t = Math.log(pay / lines[i].pay) / Math.log(lines[i + 1].pay / lines[i].pay);
    return topPercentAt(guide, pay / Math.exp(growth[i] * (1 - t) + growth[i + 1] * t + nudge[i] * 4 * t * (1 - t)));
  };
  for (let i = 0; i < lines.length - 1; i++) {
    const published = brackets[i + 1][2] * unit;
    let low = -0.1, high = 0.1;
    for (let step = 0; step < 40; step++) {
      nudge[i] = (low + high) / 2;
      if (payBetween(at, people, lines[i].pay, lines[i + 1].pay) < published) low = nudge[i]; else high = nudge[i];
    }
  }
  return at;
}

const solve = (topPercent: (pay: number) => number, target: number): number => {
  let low = 0, high = 200_000;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (topPercent(middle) > target) low = middle; else high = middle;
  }
  return (low + high) / 2;
};

const byPay = (points: [number, number][]): WageCurve => points.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
const linePoints = (brackets: readonly Bracket[]) => linesOf(brackets).map((line): [number, number] => [line.pay, line.topPercent]);
/** 상위 0.1~0.9%, 1~99% */
export const BORDER_PERCENTS: readonly number[] = nts2024.groups.slice(0, -1).map(([upTo]) => upTo);
const HEAPED_BORDER = 57; // 위 설명

/** 2024년 귀속 곡선 — 1% 자료의 경계와 구간 경계를 모두 담은 것(견주는 기준) */
export const curve2024 = byPay([
  ...BORDER_PERCENTS.map((percent, i): [number, number] => [nts2024.borders[i], percent]),
  ...linePoints(nts2024.brackets),
]);
const top2024 = linePoints(nts2024.brackets).at(-1)!;
const shape2024 = byPay([
  top2024,
  ...BORDER_PERCENTS.flatMap((percent, i): [number, number][] => (percent === HEAPED_BORDER ? [] : [[nts2024.borders[i], percent]])),
]);

/** 2025년 귀속: 상위 p% 에 드는 총급여(만원, 정수) — 화면이 쓰는 값 */
export const borders2025: readonly number[] = (() => {
  const topPercent = followShape(shape2024, nts2025.brackets, MANWON.nts2025);
  return BORDER_PERCENTS.map((percent) => Math.round(solve(topPercent, percent)));
})();
export const curve2025 = byPay([
  ...BORDER_PERCENTS.map((percent, i): [number, number] => [borders2025[i], percent]),
  ...linePoints(nts2025.brackets),
]);

/** 곡선이 얼마나 맞는지 — 시험이 이 숫자들을 붙잡아 둔다 */
export function proof() {
  const people = sum(nts2025.brackets.map(([, n]) => n));
  const at = (pay: number) => topPercentAt(curve2025, pay);
  // 구간 평균: 만드는 데 쓴 숫자라 거의 같아야 한다
  const lines = linesOf(nts2025.brackets);
  const brackets = lines.slice(1).map((line, i) => {
    const [, n, pay] = nts2025.brackets[i + 1];
    return round((payBetween(at, people, lines[i].pay, line.pay) / (pay * MANWON.nts2025) - 1) * 100 * (n > 0 ? 1 : 0), 3);
  });
  // 10분위 평균: 쓰지 않은 숫자. 평균의 차이(%)와, 그 묶음에서 비율이 평균 얼마나 어긋나는지(%포인트)
  const cuts = [Infinity, ...[10, 20, 30, 40, 50, 60, 70, 80, 90].map((percent) => payAtTopPercent(curve2025, percent)), 0];
  const topTotal = nts2025.brackets.slice(10).reduce((total, [, , pay]) => total + pay * MANWON.nts2025, 0);
  const tenths = nts2025.tenths.map(([n, pay], i) => {
    const published = pay * MANWON.nts2025;
    const calculated = i === 0
      ? topTotal + payBetween(at, people, cuts[1], 10_000)
      : payBetween(at, people, Math.max(cuts[i + 1], 0.001), cuts[i], 4000);
    const meanGap = (calculated - published) / n;
    return {
      meanPercent: round((calculated / published - 1) * 100, 3),
      sharePoints: i === 0 ? 0 : round((meanGap * 10) / (cuts[i] - cuts[i + 1]), 3),
    };
  });
  // 경계 하나를 모른다고 치고 같은 방법으로 읽어 본 값 − 발표된 비율(%포인트)
  const leftOut = lines.slice(1, -1).map((line, i) => {
    const merged = nts2025.brackets.slice();
    const [a, b] = [merged[i + 1], merged[i + 2]];
    merged.splice(i + 1, 2, [b[0], a[1] + b[1], a[2] + b[2]]);
    return { pay: line.pay, points: round(followShape(shape2024, merged, MANWON.nts2025)(line.pay) - line.topPercent, 3) };
  });
  // 2024년으로 하는 시험: 1% 자료의 모양을 모른 채(곧은 선) 구간 경계와 총급여만으로 이었을 때, 1% 자료와의 차이(%포인트)
  const straight: WageCurve = Array.from({ length: 900 }, (_, i): [number, number] => [100_000 * 0.98 ** i, 0.001 / 0.98 ** i]).filter(([, percent]) => percent <= 100);
  const without = followShape(straight, nts2024.brackets, MANWON.nts2024);
  const blind = Array.from({ length: 286 }, (_, i) => 1_500 + i * 100)
    .map((pay) => ({ pay, points: round(without(pay) - topPercentAt(curve2024, pay), 3) }));
  const largest = (from: number, to: number) => blind.filter(({ pay }) => pay >= from && pay <= to)
    .reduce((worst, row) => (Math.abs(row.points) > Math.abs(worst.points) ? row : worst));
  return { brackets, tenths, leftOut, blind2024: { all: largest(1_500, 30_000), from3500: largest(3_500, 30_000), from10000: largest(10_000, 30_000) } };
}

// ---------- 파일 만들기 ----------
const HEADER = (use: string) => [
  "// 자동 생성 — 직접 고치지 않는다. 숫자의 출처와 셈한 법: scripts/data/official-wage-inputs.json, scripts/gen-wage-stats.ts",
  "// 다시 만들기: npx tsx scripts/gen-wage-stats.ts",
  `// ${use}`,
  "",
];
const wrap = (values: readonly (number | string)[], indent = "  ", width = 150): string[] => {
  const rows: string[] = [];
  for (const value of values) {
    const last = rows.at(-1);
    if (last !== undefined && last.length + String(value).length + 2 <= width) rows[rows.length - 1] = `${last} ${value},`;
    else rows.push(`${indent}${value},`);
  }
  return rows;
};
const list = (name: string, type: string, values: readonly (number | string)[], note: string) =>
  [`/** ${note} */`, `export const ${name}: ${type} = [`, ...wrap(values), "];", ""];
const row = (values: readonly (number | string)[]) => `[${values.map((value) => (typeof value === "string" ? `"${value}"` : value)).join(",")}]`;
const mean = (pay: number, people: number) => Math.round((pay * MANWON.nts2025) / people);

/** 순위 계산기가 고르게 하는 나이대 — 5세 단위가 있는 곳은 5세 단위로. [화면 이름, 국가데이터처 나이, 국세청 나이 순서] */
const PEER_AGES: [label: string, mods: string, nts: number][] = [
  ["20대 초반", "20~24세", 0], ["20대 후반", "25~29세", 0], ["30대 초반", "30~34세", 1], ["30대 후반", "35~39세", 1],
  ["40대 초반", "40~44세", 2], ["40대 후반", "45~49세", 2], ["50대 초반", "50~54세", 3], ["50대 후반", "55~59세", 3],
  ["60대", "60대", 4], ["70세 이상", "70세 이상", 5],
];
export const NTS_AGE_LABELS = ["20대 이하", "30대", "40대", "50대", "60대", "70세 이상"] as const;

export function renderFiles(): Record<string, string> {
  const people = sum(nts2025.brackets.map(([, n]) => n));
  const pay = sum(nts2025.brackets.map(([, , p]) => p));
  const modsAge = new Map(mods2024.ages.map((r) => [r[0], r]));
  const curve = [
    ...HEADER("브라우저로 가는 자료 — 짧게 둔다(시험이 크기를 지킨다)."),
    "/** 2025년 귀속 근로소득 연말정산을 신고한 사람 */",
    `export const WAGE_FILERS_2025 = ${people};`,
    "/** 그 사람들의 평균 총급여(만원) */",
    `export const WAGE_MEAN_2025 = ${mean(pay, people)};`,
    "/** 2024년 귀속에서 총급여 1억원을 넘은 사람의 비율(%) */",
    `export const OVER_100M_PERCENT_2024 = ${round(linesOf(nts2024.brackets).find((line) => line.pay === 10_000)!.topPercent, 2)};`,
    "",
    ...list("WAGE_LINES_2025", "readonly (readonly [grossManwon: number, peopleAbove: number])[]",
      linesOf(nts2025.brackets).reverse().map((line) => row([line.pay, line.above])),
      "국세청이 발표한 급여 구간의 경계: [총급여 만원, 그보다 많이 받은 사람]"),
    ...list("WAGE_BORDERS_2025", "readonly number[]", borders2025, "상위 0.1~0.9%, 1~99% 에 드는 총급여(만원) — 발표값이 아니라 셈한 값"),
    ...list("PEER_AGES", "readonly (readonly [label: string, ageBand: string, ntsAge: string, ntsMeanManwon: number, monthMean: number, monthMedian: number, shares: readonly number[]])[]",
      PEER_AGES.map(([label, mods, nts]) => {
        const [, monthMean, monthMedian] = modsAge.get(mods)!;
        const [n, p] = [nts2025.men[nts][0] + nts2025.women[nts][0], nts2025.men[nts][1] + nts2025.women[nts][1]];
        return `["${label}","${mods}","${NTS_AGE_LABELS[nts]}",${mean(p, n)},${monthMean},${monthMedian},${row(mods2024.shares[mods])}]`;
      }),
      "나이대: 국세청 2025년 귀속 10세 단위 평균 총급여(만원), 국가데이터처 2024년 12월 한 달 보수의 평균·중위(만원)와 구간별 일자리 비중(%, 85만원 미만부터 1,000만원 이상까지 열 칸)"),
  ];
  const table = [
    ...HEADER("/fun/rank 의 두 표. 2024년 귀속은 위에서부터 0.1% 묶음 열 개, 1% 묶음 99개."),
    ...list("GROUP_PAY_2024", "readonly number[]", nts2024.groups.map(([, , p]) => p), "묶음의 총급여 합계(억원)"),
    ...list("GROUP_TAX_2024", "readonly number[]", nts2024.groups.map(([, , , tax]) => tax), "묶음의 결정세액 합계(억원)"),
    ...list("GROUP_BORDERS_2024", "readonly number[]", nts2024.borders, "상위 0.1~0.9%, 1~99% 에 드는 총급여(만원) — 발표값이 아니라 셈한 값"),
    "/** 2024년 귀속 신고 인원 */",
    `export const WAGE_FILERS_2024 = ${sum(nts2024.groups.map(([, n]) => n))};`,
    "",
    "/** 2025년 귀속에서 결정세액이 0원인 사람의 비율(%) */",
    `export const NO_TAX_DUE_PERCENT_2025 = ${round((nts2025.noTaxDue / people) * 100, 1)};`,
    "",
    ...list("WAGE_TENTHS_2025", "readonly (readonly [meanManwon: number, paySharePercent: number, taxSharePercent: number])[]",
      nts2025.tenths.map(([n, p, tax]) => row([mean(p, n), round((p / pay) * 100, 1), round((tax / nts2025.tenthsTaxTotal) * 100, 1)])),
      "2025년 귀속 10분위(상위 10% 부터): 평균 총급여(만원), 총급여의 몫(%), 소득세(결정세액)의 몫(%)"),
  ];
  const groups = [
    ...HEADER("서버에서만 쓴다 — 'use client' 파일에서 가져오지 않는다(크기)."),
    ...list("AGES_2025", "readonly (readonly [age: string, people: number, meanManwon: number, menMean: number, womenMean: number])[]",
      NTS_AGE_LABELS.map((label, i) => {
        const [men, women] = [nts2025.men[i], nts2025.women[i]];
        return row([label, men[0] + women[0], mean(men[1] + women[1], men[0] + women[0]), mean(men[1], men[0]), mean(women[1], women[0])]);
      }),
      "국세청 2025년 귀속: 나이, 사람, 평균 총급여(만원), 남자 평균, 여자 평균. '20대 이하'는 30세 미만"),
    `/** 남자·여자 전체의 평균 총급여(만원) */`,
    `export const SEX_MEANS_2025 = { men: ${mean(sum(nts2025.men.map(([, p]) => p)), sum(nts2025.men.map(([n]) => n)))}, women: ${mean(sum(nts2025.women.map(([, p]) => p)), sum(nts2025.women.map(([n]) => n)))} } as const;`,
    "",
    ...list("PROVINCES_2025", "readonly (readonly [name: string, people: number, meanManwon: number, over100mPercent: number])[]",
      nts2025.provinces.filter(([name]) => name !== "기타").map(([name, n, p, over]) => row([name, n, mean(p, n), round((over / n) * 100, 1)])),
      "국세청 2025년 귀속, 사는 곳(주소지)별: 시·도, 사람, 평균 총급여(만원), 총급여 1억원 넘는 사람의 비율(%)"),
    "/** 국세청 2025년 귀속, 사는 곳(주소지)별 시·군·구: [이름, 평균 총급여(만원)] — 높은 곳부터 */",
    "export const DISTRICTS_2025: Readonly<Record<string, readonly (readonly [name: string, meanManwon: number])[]>> = {",
    ...Object.entries(nts2025.districts).flatMap(([province, rows]) => [
      `  ${province}: [`,
      ...wrap(rows.map(([name, n, p]): [string, number] => [SWAPPED_NAMES[name] ?? name, mean(p, n)]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko")).map(row), "    "),
      "  ],",
    ]),
    "};",
    "",
    ...list("BUSINESS_2025", "readonly (readonly [name: string, people: number, meanManwon: number, over100mPercent: number])[]",
      nts2025.business.map(([name, n, p, over]) => [name, n, mean(p, n), round((over / n) * 100, 1)] as [string, number, number, number]).sort((a, b) => b[2] - a[2]).map(row),
      "국세청 2025년 귀속 업태별: 업태, 사람, 평균 총급여(만원), 총급여 1억원 넘는 사람의 비율(%) — 높은 곳부터"),
    ...list("MONTHLY_AGES_2024", "readonly (readonly [age: string, mean: number, median: number, menMean: number, menMedian: number, womenMean: number, womenMedian: number])[]",
      mods2024.ages.map(row), "국가데이터처 2024년 12월 한 달 세전 보수(만원): 나이, 평균, 중위, 남 평균, 남 중위, 여 평균, 여 중위"),
    ...list("MONTHLY_SIZE_AGES_2024", "readonly (readonly [age: string, largeMean: number, largeMedian: number, smallMean: number, smallMedian: number])[]",
      mods2024.sizeAges.map(row), "국가데이터처 2024년 12월(만원): 나이, 대기업 평균·중위, 중소기업 평균·중위"),
    ...list("MONTHLY_SERVICE_2024", "readonly (readonly [years: string, mean: number, median: number, largeMean: number, largeMedian: number, smallMean: number, smallMedian: number])[]",
      mods2024.service.map(row), "국가데이터처 2024년 12월(만원): 지금 회사에서 일한 기간, 전체 평균·중위, 대기업 평균·중위, 중소기업 평균·중위"),
  ];
  return {
    "src/data/officialWageCurve.generated.ts": curve.join("\n"),
    "src/data/officialWageTable.generated.ts": table.join("\n"),
    "src/data/officialWageGroups.generated.ts": groups.join("\n"),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes("--proof")) {
    console.log(JSON.stringify(proof(), null, 1));
  } else {
    const lf = (text: string) => text.replace(/\r\n/g, "\n");
    for (const [file, text] of Object.entries(renderFiles())) {
      const path = join(ROOT, file);
      let current = "";
      try { current = readFileSync(path, "utf8"); } catch { /* 처음 만들 때 */ }
      const same = lf(current) === lf(text);
      if (process.argv.includes("--check")) {
        if (!same) { console.error(`[gen-wage-stats] 드리프트: ${file} — npx tsx scripts/gen-wage-stats.ts 를 실행하세요.`); process.exitCode = 1; }
      } else if (!same) writeFileSync(path, current.includes("\r\n") || process.platform === "win32" ? lf(text).replace(/\n/g, "\r\n") : text);
      if (process.exitCode !== 1) console.log(`[gen-wage-stats] ${file} ${same ? "같음" : "씀"} (${lf(text).length}자)`);
    }
  }
}
