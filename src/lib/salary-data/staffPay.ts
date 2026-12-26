// src/lib/salary-data/staffPay.ts
//
// 사업보고서 '직원 등의 현황'의 부문·성별 값(src/data/dart/dartStaff.ts)을 화면에 쓰기 좋게 정리한다. ★ 서버 전용.
// 값은 회사가 적은 그대로다. 성별 합계만, 회사가 합계를 적지 않았을 때 부문별 값을 직원 수로 가중해 계산하고 그 사실을 밝힌다.
import { DART_STAFF_FISCAL_YEAR, dartStaff, type StaffCell, type StaffSegment } from "@/data/dart/dartStaff";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { josa } from "@/lib/josa";

export interface StaffPay {
  fiscalYear: string;
  dartUrl: string;
  /** 직원이 많은 부문부터. 부문을 나누지 않은 회사는 빈 배열 */
  segments: StaffSegment[];
  men: StaffCell | null;
  women: StaffCell | null;
  /** 성별 합계를 부문별 값에서 계산했으면 true, 회사가 적은 합계면 false */
  weighted: boolean;
  /** 회사가 '임원' 줄을 따로 적어 성별 합계에서 뺐으면 true */
  executivesApart: boolean;
  people: number;
  /** 기간제 인원 — 회사가 적지 않았으면 null */
  contract: number | null;
}

/** 등기임원은 원래 빠져 있다. 회사가 '임원' 줄을 따로 적었으면 직원 합계와 섞지 않는다 */
const isExecutive = (segment: StaffSegment) => /임원/.test(segment[0]);
const peopleOf = (segment: StaffSegment) => (segment[1]?.[0] ?? 0) + (segment[2]?.[0] ?? 0);

function sumCells(cells: (StaffCell | null)[]): StaffCell | null {
  const list = cells.filter((c): c is StaffCell => c !== null);
  const people = list.reduce((n, c) => n + c[0], 0);
  if (!people) return null;
  const weigh = (index: 1 | 2) =>
    list.every((c) => c[index] !== null) ? list.reduce((n, c) => n + c[0] * c[index]!, 0) / people : null;
  const tenure = weigh(1);
  const pay = weigh(2);
  return [people, tenure === null ? null : Math.round(tenure * 10) / 10, pay === null ? null : Math.round(pay)];
}

export function getStaffPayByCorp(corpCode: string | undefined): StaffPay | null {
  const entry = corpCode ? dartStaff[corpCode] : undefined;
  if (!entry) return null;
  const [rceptNo, contract, ...all] = entry;
  const whole = all.find((s) => s[0] === "전체");
  const parts = all.filter((s) => s !== whole).sort((a, b) => peopleOf(b) - peopleOf(a));
  const staff = parts.filter((s) => !isExecutive(s));
  const men = whole ? whole[1] : sumCells(staff.map((s) => s[1]));
  const women = whole ? whole[2] : sumCells(staff.map((s) => s[2]));
  if (!men?.[2] && !women?.[2]) return null;
  return {
    fiscalYear: DART_STAFF_FISCAL_YEAR,
    dartUrl: `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${rceptNo}`,
    segments: parts.length > 1 ? parts : [],
    men,
    women,
    weighted: !whole && staff.length > 1,
    executivesApart: !whole && staff.length < parts.length,
    people: (men?.[0] ?? 0) + (women?.[0] ?? 0),
    contract,
  };
}

/** 평균 근속(년) — 회사 전체 값이 공시에 없으면 남녀 근속을 직원 수로 평균한다. 직원의 80%를 덮지 못하면 undefined */
export function averageTenure(c: { avgTenureYears?: number; employeeCount: number }, staff: StaffPay | null): number | undefined {
  if (c.avgTenureYears != null) return Math.round(c.avgTenureYears * 10) / 10;
  const cells = [staff?.men, staff?.women].filter((cell) => cell != null);
  const people = cells.reduce((n, cell) => n + cell[0], 0);
  if (!people || cells.some((cell) => cell[1] === null) || people < c.employeeCount * 0.8) return undefined;
  return Math.round((cells.reduce((n, cell) => n + cell[0] * cell[1]!, 0) / people) * 10) / 10;
}

export const getStaffPayByCompany = (companyId: string): StaffPay | null => getStaffPayByCorp(corpCodeMap[companyId]?.corpCode);

const won = (manwon: number) => formatManwonKorean(manwon);
const count = (n: number) => n.toLocaleString("ko-KR");

/** 회사마다 달라지는 사실만 문장으로 — 남녀 평균과 근속, 급여가 가장 높고 낮은 부문, 기간제 비율 */
export function staffPaySentences(companyName: string, staff: StaffPay): string[] {
  const { men, women, segments, people, contract, fiscalYear } = staff;
  const out: string[] = [];
  const side = (label: string, cell: StaffCell | null) =>
    cell?.[2] ? `${label}(${count(cell[0])}명${cell[1] === null ? "" : `, 평균 근속 ${cell[1]}년`}) ${won(cell[2])}` : null;
  const both = [side("남성", men), side("여성", women)].filter(Boolean);
  // 남녀 합계 줄이 없는 회사는 부문별 금액을 인원으로 평균한 값이라 '적은'이라고 하지 않는다(2026-12-25)
  out.push(
    staff.weighted
      ? `${companyName} 사업보고서의 부문별 급여를 평균하면 ${fiscalYear}년 ${both.join(", ")}입니다.`
      : `${josa(companyName, "이/가")} 사업보고서에 적은 ${fiscalYear}년 1인 평균 급여는 ${both.join(", ")}입니다.`,
  );

  // 열 명이 안 되는 줄은 한두 사람 급여에 좌우돼 순위에서 뺀다
  const cells = segments
    .filter((s) => !isExecutive(s))
    .flatMap(([name, m, f]) => [
      { name, sex: "남성", cell: m },
      { name, sex: "여성", cell: f },
    ])
    .filter((x) => x.cell && x.cell[0] >= 10 && x.cell[2]);
  if (cells.length >= 3) {
    const sorted = [...cells].sort((a, b) => b.cell![2]! - a.cell![2]!);
    const [top, low] = [sorted[0], sorted[sorted.length - 1]];
    if (top.cell![2] !== low.cell![2]) {
      const where = (x: { name: string; sex: string }) => `${x.name === "기타" ? "기타 부문" : x.name} ${x.sex}`;
      out.push(`가장 높은 곳은 ${where(top)}(${won(top.cell![2]!)}), 가장 낮은 곳은 ${where(low)}(${won(low.cell![2]!)})입니다.`);
    }
  }
  if (contract !== null && people > 0) {
    const share = (contract / people) * 100;
    if (share >= 1 && share <= 100) out.push(`직원 ${count(people)}명 가운데 ${count(contract)}명(${share.toFixed(1)}%)은 기간제입니다.`);
  }
  return out;
}
