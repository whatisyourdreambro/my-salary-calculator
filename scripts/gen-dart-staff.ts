// scripts/gen-dart-staff.ts — 사업보고서 '직원 등의 현황'의 부문·성별 표 → src/data/dart/dartStaff.ts
//
// 사용법: npx tsx --tsconfig tsconfig.json scripts/gen-dart-staff.ts [--cache <.dart-cache 폴더>] [--check]
//   원자료는 scripts/dart-etl.mjs fetch 가 받아 둔 캐시(gitignore)다. 네트워크·키를 쓰지 않는다.
//   --check 는 파일을 쓰지 않고 지금 파일과 다르면 1 로 끝난다.
//
// 싣는 회사 = 회사 쪽(/salary-db/[id])에 연결된 법인 + 상장사 쪽(/salary-db/listed/[stockCode]) 코호트. 사업연도가 다르면 뺀다.
// 숫자는 회사가 적은 값 그대로(반올림만)이고, 읽을 수 없거나 범위를 벗어난 값은 비워 둔다. 채워 넣거나 고쳐 쓰지 않는다.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { allListedCompanies } from "@/lib/salary-data/dartLite";

const FISCAL_YEAR = 2025;
const args = process.argv.slice(2);
const cacheDir = args.includes("--cache") ? args[args.indexOf("--cache") + 1] : join("scripts", ".dart-cache");
const OUT = join("src", "data", "dart", "dartStaff.ts");

interface RawRow {
  rcept_no: string;
  fo_bbm: string;
  sexdstn: string;
  sm: string;
  cnttk_co: string;
  avrg_cnwk_sdytrn: string;
  jan_salary_am: string;
}
type Cell = [people: number, tenure: number | null, avgManwon: number | null];

const num = (text: string | undefined): number | null => {
  const raw = (text ?? "").replace(/[,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : null;
};

/** '14.3' · '2년 8개월' · '12년10월' · '92개월' · '6년' → 년(소수 첫째 자리). 0~45년 밖이면 null */
export function tenureYears(text: string): number | null {
  const raw = text.replace(/\s/g, "");
  const ym = /^(?:(\d+)년)?(?:(\d+)개?월)?$/.exec(raw);
  const years = ym && (ym[1] || ym[2]) ? Number(ym[1] ?? 0) + Number(ym[2] ?? 0) / 12 : num(raw);
  return years != null && years >= 0 && years <= 45 ? Math.round(years * 10) / 10 : null;
}

const TOTAL_NAME = /(합계|소계|총계|성별계)$|^(계|전체|전사|전부문|전사업부문|전직원)$/;
const BLANK_NAME = /^[-"]?$/;

export function buildStaff(rows: RawRow[]): { segments: [string, Cell | null, Cell | null][]; contract: number | null } | null {
  const avgs = rows.map((r) => num(r.jan_salary_am)).filter((v): v is number => v != null && v > 0);
  if (!avgs.length) return null;
  // 원 단위가 정상이지만 천원·백만원으로 적은 공시가 있다 — 회사 단위로 가장 큰 값의 자릿수로 정한다(dart-etl janScale 과 같은 규칙)
  const max = Math.max(...avgs);
  const scale = max < 1_000 ? 1_000_000 : max < 1_000_000 ? 1_000 : 1;
  const manwon = (text: string): number | null => {
    const value = num(text);
    if (value == null || value <= 0) return null;
    const m = Math.round((value * scale) / 10_000);
    return m >= 1_200 && m <= 100_000 ? m : null;
  };
  // 한화에어로스페이스 2025 사업보고서는 방산 여성 줄에 "빙산"이라고 적었다 — 같은 부문으로 합친다
  const names = rows.map((r) => r.fo_bbm.replace(/\s+/g, " ").trim().replace(/^빙산$/, "방산"));
  const named = [...new Set(names.filter((n) => !BLANK_NAME.test(n)))];
  const isTotalName = (name: string) => TOTAL_NAME.test(name.replace(/\s/g, ""));
  /** 빈 칸·'-' 는 부문이 하나뿐이면 그 부문(병합된 칸), 아니면 회사 전체로 읽는다 */
  const segmentName = (name: string): string => {
    if (BLANK_NAME.test(name)) return named.length === 1 && !isTotalName(named[0]) ? named[0] : "전체";
    return isTotalName(name) ? "전체" : name;
  };
  const by = new Map<string, [string, Cell | null, Cell | null]>();
  let contract = 0;
  let hasContract = false;
  for (const [i, row] of rows.entries()) {
    const people = num(row.sm);
    const side = row.sexdstn.trim() === "남" ? 1 : row.sexdstn.trim() === "여" ? 2 : 0;
    if (!people || !side) continue;
    const name = segmentName(names[i]);
    const entry = by.get(name) ?? [name, null, null];
    if (entry[side]) return null; // 같은 부문·성별이 두 번 나오면 뜻을 알 수 없다
    entry[side] = [people, tenureYears(row.avrg_cnwk_sdytrn), manwon(row.jan_salary_am)];
    by.set(name, entry);
  }
  let segments = [...by.values()];
  if (!segments.length) return null;
  const headcount = (s: [string, Cell | null, Cell | null]) => (s[1]?.[0] ?? 0) + (s[2]?.[0] ?? 0);
  const whole = by.get("전체");
  if (whole && segments.length > 1) {
    const others = segments.reduce((n, s) => n + (s === whole ? 0 : headcount(s)), 0);
    if (headcount(whole) < others * 0.95) {
      // 이름 없는 줄이 나머지를 더한 것보다 작으면 합계가 아니라 이름 없는 부문이다. 합계라고 적었는데 작으면 뜻을 알 수 없다
      if (names.some(isTotalName)) return null;
      whole[0] = "그 밖";
    }
  }
  // 기간제 인원 — 부문 행과 합계 행을 함께 적은 회사는 합계 행만 센다
  const hasTotal = whole?.[0] === "전체" && segments.length > 1;
  for (const [i, row] of rows.entries()) {
    if (hasTotal && segmentName(names[i]) !== "전체") continue;
    const value = num(row.cnttk_co);
    if (value != null) hasContract = true;
    contract += value ?? 0;
  }
  // 급여를 합계 줄에만 적은 회사는 부문 줄을 싣지 않는다
  const paid = ([, m, f]: [string, Cell | null, Cell | null]) => Boolean(m?.[2] || f?.[2]);
  if (whole && paid(whole)) segments = segments.filter((s) => s === whole || paid(s));
  return segments.some(paid) ? { segments, contract: hasContract ? contract : null } : null;
}

function main() {
  const corps = new Set<string>();
  for (const [id, entry] of Object.entries(corpCodeMap)) if (companyRepository.getById(id)) corps.add(entry.corpCode);
  // 아직 열지 않은 상장사(newPages.ts)의 자료도 함께 만든다 — 문을 열 때 다시 모으지 않게
  for (const company of allListedCompanies) corps.add(company.corpCode);
  const out: string[] = [];
  let skipped = 0;
  for (const corp of [...corps].sort()) {
    const file = join(cacheDir, "emp", `${corp}.json`);
    if (!existsSync(file)) { skipped++; continue; }
    const { year, list } = JSON.parse(readFileSync(file, "utf8")) as { year: number | null; list: RawRow[] };
    const staff = year === FISCAL_YEAR ? buildStaff(list) : null;
    if (!staff) { skipped++; continue; }
    out.push(`  "${corp}": ${JSON.stringify([list[0].rcept_no, staff.contract, ...staff.segments])},`);
  }
  const text = `// AUTO-GENERATED by scripts/gen-dart-staff.ts — DO NOT EDIT.
// 사업보고서(${FISCAL_YEAR} 사업연도) '직원 등의 현황'의 부문·성별 직원 수, 평균 근속, 1인 평균 급여. 회사가 적은 값 그대로다(등기임원 제외).
// 값 = [접수번호, 기간제 인원 또는 null, [부문, 남, 여], …] · 남/여 = [직원 수, 평균 근속(년), 1인 평균 급여(만원)] 또는 null.
// 부문이 '전체'인 줄은 회사 전체 합계다. ★ 서버 전용 — 클라이언트 컴포넌트에서 import 금지.

export type StaffCell = readonly [people: number, tenure: number | null, avgManwon: number | null];
export type StaffSegment = readonly [name: string, men: StaffCell | null, women: StaffCell | null];
export type StaffEntry = readonly [rceptNo: string, contract: number | null, ...segments: StaffSegment[]];

export const DART_STAFF_FISCAL_YEAR = "${FISCAL_YEAR}";

export const dartStaff: Readonly<Record<string, StaffEntry>> = {
${out.join("\n")}
};
`;
  const crlf = text.replace(/\n/g, "\r\n");
  if (args.includes("--check")) {
    const same = existsSync(OUT) && readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") === text;
    console.log(same ? "[gen-dart-staff] 최신" : "[gen-dart-staff] 다름 — 다시 만들 것");
    process.exit(same ? 0 : 1);
  }
  writeFileSync(OUT, crlf);
  console.log(`[gen-dart-staff] ${out.length}곳 기록, ${skipped}곳 제외, ${Math.round(Buffer.byteLength(text) / 1024)}KB`);
}

if (process.argv[1]?.endsWith("gen-dart-staff.ts")) main();
