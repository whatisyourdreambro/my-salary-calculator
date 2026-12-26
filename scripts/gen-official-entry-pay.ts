// scripts/gen-official-entry-pay.ts — 회사가 직접 밝힌 신입 초봉(확인을 마친 JSON) → src/data/officialEntryPay.ts
//
// 사용법: npx tsx scripts/gen-official-entry-pay.ts <확인을 마친 JSON> [--check]
//   JSON 은 지속가능경영보고서·모집요강·보도의 원문을 한 줄씩 열어 확인한 자료이고 저장소 밖에 있다. 네트워크를 쓰지 않는다.
//   --check 는 파일을 쓰지 않고 지금 파일과 다르면 1 로 끝난다.
//
// 싣는 것: use 가 rank(연봉·월급 금액을 적은 곳)와 by-basis(최저임금 비율·시급·기본급만 적은 곳)인 줄. caution·excluded 는 싣지 않는다.
// 숫자는 바꾸지 않는다. 적힌 값(월급 × 12, 시급 × 2,508시간, 최저임금 × 209시간 × 12 × 비율)을 여기서 다시 셈해 1만원 넘게 다르면 멈추고,
// 셈법이 남다른 곳은 HOW 에 까닭을 적어야 통과한다. 줄마다 출처 주소, 낸 날, 쪽(보고서), 해, 기준이 있어야 한다.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MINIMUM_WAGE_2024, MINIMUM_WAGE_2025, MONTHLY_HOURS } from "../src/config/minimumWage";

const OUT = join("src", "data", "officialEntryPay.ts");
/** 원문을 모두 다시 열어 본 날 */
const CHECKED_ON = "2026-12-26";

interface RawRow {
  company: string;
  unit_name?: string;
  stock: string | null;
  site_id: string | null;
  year: number;
  amount: number;
  amount_to?: number;
  amount_men?: number;
  amount_women?: number;
  approx?: boolean;
  kind: "annual" | "monthly" | "hourly" | "ratio" | "new-hires-average";
  basis: "base" | "total" | "unknown";
  who: string;
  level: string;
  page: number | null;
  quote: string;
  conditions?: string;
  stated?: { unit: string; all?: number; men?: number; women?: number; average?: number; to?: number } | null;
  includes_bonus?: boolean;
  use: "rank" | "by-basis" | "caution" | "excluded";
  checked: boolean;
  source: { type: "report" | "recruit" | "press"; title: string; date: string; url: string };
}

/** 표에 쓰는 짧은 대상 — who 를 줄여 적었다(비율이 연봉이나 총보수 기준이면 그것도). 적지 않은 곳은 그냥 신입사원이다. 같은 회사가 두 묶음에 있으면 '#by-basis' 를 붙인다 */
const LABELS: Readonly<Record<string, string>> = {
  HL홀딩스: "대졸 사무직",
  "교보증권/5급": "5급 공채",
  "교보증권/6급": "6급",
  에스엘: "신입 평균",
  SK하이닉스: "기술사무직",
  현대엘리베이터: "대졸",
  LG전자: "대졸 사무직",
  코오롱인더스트리: "신입 평균",
  "HL D&I": "본사 신입",
  한국콜마: "대졸 사무직",
  "팬오션/육상": "육상직",
  콜마비앤에이치: "대졸",
  "상상인증권/주임급": "주임급",
  "상상인증권/사원급": "사원급",
  대웅제약: "대졸 공채",
  한국유나이티드제약: "영업직",
  포스에스엠: "육상직",
  남양유업: "환경관리직",
  영원무역: "본사 신입",
  영원무역홀딩스: "본사 신입",
  오뚜기: "대졸",
  한샘: "대졸 사무직",
  JW중외제약: "JW그룹 신입",
  더존비즈온: "교육 뒤 입사한 개발자",
  한진: "대졸",
  농심: "공무직",
  "롯데쇼핑/백화점": "백화점",
  "롯데쇼핑/e커머스": "e커머스",
  "롯데쇼핑/마트": "마트",
  "롯데쇼핑/슈퍼": "슈퍼",
  현대백화점: "대졸",
  기아: "일반직",
  "NC(엔씨소프트)/개발 직군": "개발직",
  "NC(엔씨소프트)/비개발 직군": "비개발직",
  "넷마블/개발 직군": "개발직",
  "넷마블/비개발 직군": "비개발직",
  "SK증권/주임급": "주임급",
  "SK증권/사원급": "사원급",
  현대홈쇼핑: "대졸 공채",
  SGC에너지: "대졸",
  일동제약: "대졸",
  BGF리테일: "대졸, 총보수",
  미래에셋증권: "연봉 기준",
  DL이앤씨: "본사",
  HD현대마린솔루션: "본사",
  한독: "대졸",
  루닛: "본사",
  "오뚜기#by-basis": "생산직",
  GS칼텍스: "대졸 사무직",
  HK이노엔: "대졸 사무직",
  ...Object.fromEntries(
    ["삼양사", "삼양홀딩스", "삼양패키징", "삼양바이오팜"].flatMap((name) => [
      [`${name}/R(연구직)`, "연구직 R"],
      [`${name}/P3`, "일반직 P3"],
      [`${name}/P4`, "일반직 P4"],
    ]),
  ),
};

/** 대상에 회사 이름이 겹치거나 말의 차례가 어색한 곳. 나머지는 확인 자료 그대로다 */
const WHO: Readonly<Record<string, string>> = {
  영원무역: "국내 본사 신입",
  영원무역홀딩스: "국내 본사 신입",
  미래에셋생명: "전체 사업장 신입사원",
};

/** '4,400만원 이상'처럼 아래 끝만 적은 곳(농심은 '3,900만원 + a') */
const AT_LEAST = new Set(["남양유업", "오뚜기", "농심"]);

/** 같은 쪽에서 연봉과 성과급을 나눠 적었을 뿐, 초임에서 성과급을 뺐다고 쓰지는 않은 곳 */
const BONUS_NOT_STATED = new Set(["풀무원"]);

/** 셈법이 남다른 곳 — 적힌 값에서 바로 나오지 않는 까닭 */
const HOW: Readonly<Record<string, string>> = {
  한국콜마: "표에 적힌 월 4.3백만원(반올림)과 202.7%에 함께 맞는 월 425만원에 12를 곱함",
  "NC(엔씨소프트)/개발 직군": "회사가 2021년에 발표한 신입 시작 연봉 5,500만원이 2022~2025년 비율과 모두 맞아 그 금액을 적음(뉴시스 2021-03-11)",
  "NC(엔씨소프트)/비개발 직군": "회사가 2021년에 발표한 신입 시작 연봉 4,700만원이 2022~2025년 비율과 모두 맞아 그 금액을 적음(뉴시스 2021-03-11)",
  "넷마블/개발 직군": "2021년에 정한 신입 연봉 5,000만원이 2023~2025년 비율과 월 243시간으로 모두 맞아 그 금액을 적음(재경일보 2021-02-10)",
  "넷마블/비개발 직군": "2021년에 정한 신입 연봉 4,500만원이 2023~2025년 비율과 월 243시간으로 모두 맞아 그 금액을 적음(재경일보 2021-02-10)",
  GC녹십자: "회사가 적은 연 최저임금 2,700만원에 1.629를 곱함",
  "오뚜기#by-basis": "회사가 적은 월 240시간으로 셈함",
};

/** 조건을 더 쉬운 말로 다시 적은 곳. 나머지는 확인 자료의 조건 그대로다 */
const NOTES: Readonly<Record<string, string>> = {
  LG전자: "2025년 3월 노사 합의로 정한 직급별 초임. 월 고정급에 고정 연장근로 20시간이 들어 있음. 회사 보고서에는 최저임금의 190%(사무직)라는 비율만 있음",
  대한해운: "같은 표에 적힌 최저임금 대비 비율(남 311%·여 230%)은 이 금액과 맞지 않아 쓰지 않음",
  남양유업: "공고의 복리후생 칸에 적힌 금액이고, 급여 칸은 '면접 후 결정'",
  오뚜기: "B2B 영업·홍보영양 부문 모집, 정규직(수습 3개월)",
  한화생명:
    "남녀 같음. 2023년 234.4%, 2024년 247.3%. 2024년 4월 인사 담당자는 1년차 평균 연봉을 '5000만원대 중반'이라고 말해(뉴스투데이) 환산한 금액보다 낮음",
};

/** 출처로 쓰지 않는 곳(주소의 이름으로 본다 — 대학 공지의 '/blog/' 같은 경로는 걸리지 않는다) */
const BANNED_HOSTS = /(^|\.)(blog|cafe|tistory|brunch|namu|wikipedia|jobkorea|saramin|jobplanet|teamblind|incruit)\./i;
const won = (value: number) => value.toLocaleString("ko-KR");
const keyOf = (r: RawRow) => (r.unit_name ? `${r.company}/${r.unit_name}` : r.company);
/** 두 묶음에 모두 있는 회사(오뚜기: 모집요강의 대졸과 보고서의 생산직)는 '#by-basis' 를 붙인 글만 비율 줄에 쓴다 — 다른 직군의 조건이 섞이지 않게 */
const pick = <T,>(map: Readonly<Record<string, T>>, r: RawRow, inBoth: ReadonlySet<string>): T | undefined =>
  map[`${keyOf(r)}#${r.use}`] ?? (r.use === "by-basis" && inBoth.has(keyOf(r)) ? undefined : map[keyOf(r)]);

/** 적힌 값으로 다시 셈한 연 금액(만원) — 적힌 값이 없으면 null */
function recompute(r: RawRow): number | null {
  const s = r.stated;
  const value = s?.average ?? s?.all ?? s?.men;
  if (value === undefined) return null;
  if (r.kind === "annual") return value / 10_000;
  if (r.kind === "monthly") return (value * 12) / 10_000;
  if (r.kind === "hourly") return (value * MONTHLY_HOURS * 12) / 10_000;
  const wage = r.year === 2025 ? MINIMUM_WAGE_2025 : r.year === 2024 ? MINIMUM_WAGE_2024 : null;
  return wage ? (wage.yearly * value) / 100 / 10_000 : null;
}

/** 비율·시급·월급으로 적힌 값을 표에 그대로 옮긴 글 */
function statedText(r: RawRow): string | undefined {
  const s = r.stated;
  if (r.use !== "by-basis" || !s) return undefined;
  if (r.kind === "ratio") return s.men !== undefined ? `남 ${s.men}%·여 ${s.women}%` : `${s.all}%`;
  if (r.kind === "hourly") return `시급 ${won(s.all!)}원`;
  if (r.kind === "monthly") return `월 ${won(s.all!)}원`;
  return undefined;
}

function toRow(r: RawRow, inBoth: ReadonlySet<string>, errors: string[]) {
  const key = keyOf(r);
  const fail = (message: string) => errors.push(`${key}: ${message}`);
  const how = pick(HOW, r, inBoth);
  const again = recompute(r);
  if (!r.checked) fail("원문을 확인했다는 표시가 없음");
  if (!(r.amount > 2_000 && r.amount < 10_000)) fail(`금액이 범위를 벗어남 ${r.amount}`);
  if (again !== null && !how && Math.abs(again - r.amount) > 1) fail(`적힌 값으로 셈하면 ${again.toFixed(1)}만원인데 ${r.amount}만원으로 적힘`);
  if (r.use === "by-basis" && r.kind === "annual" && r.basis !== "base") fail("연봉 금액을 적은 곳인데 기본급이라는 표시가 없음");
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(r.source.date)) fail(`출처 날짜 ${r.source.date}`);
  if (!/^https:\/\//.test(r.source.url) || BANNED_HOSTS.test(new URL(r.source.url).hostname)) fail(`출처 주소 ${r.source.url}`);
  if (r.source.type === "report" && !r.page) fail("보고서인데 쪽 번호가 없음");
  if (!r.quote) fail("원문 문구가 없음");
  if (!["college", "unstated", "field"].includes(r.level)) fail(`대상 ${r.level}`);
  const s = r.stated;
  const men = r.amount_men ?? (s?.men !== undefined && r.kind === "annual" ? Math.round(s.men / 10_000) : undefined);
  const women = r.amount_women ?? (s?.women !== undefined && r.kind === "annual" ? Math.round(s.women / 10_000) : undefined);
  return {
    company: r.company,
    unit: r.unit_name,
    label: pick(LABELS, r, inBoth),
    who: pick(WHO, r, inBoth) ?? r.who,
    level: r.level,
    stock: r.stock || null,
    siteId: r.site_id,
    year: r.year,
    manwon: r.amount,
    to: r.amount_to,
    atLeast: AT_LEAST.has(r.company) && r.source.type === "recruit" ? true : undefined,
    approx: r.approx && !(AT_LEAST.has(r.company) && r.source.type === "recruit") ? true : undefined,
    men,
    women,
    use: r.use === "rank" ? "amount" : "basis",
    kind: r.company === "한국콜마" ? "monthly" : r.kind,
    basis: r.basis,
    bonusExcluded: r.includes_bonus === false && !BONUS_NOT_STATED.has(r.company) ? true : undefined,
    stated: statedText(r),
    quote: r.quote,
    note: pick(NOTES, r, inBoth) ?? r.conditions,
    how,
    source: { type: r.source.type, title: r.source.title, date: r.source.date, page: r.page ?? undefined, url: r.source.url },
  };
}

function main() {
  const [input, ...flags] = process.argv.slice(2);
  if (!input || !existsSync(input)) throw new Error("사용법: npx tsx scripts/gen-official-entry-pay.ts <확인을 마친 JSON> [--check]");
  const raw = JSON.parse(readFileSync(input, "utf8")) as RawRow[];
  const usable = raw.filter((r) => r.use === "rank" || r.use === "by-basis");
  const errors: string[] = [];
  const keysIn = (use: RawRow["use"]) => new Set(usable.filter((r) => r.use === use).map(keyOf));
  const inBoth = new Set([...keysIn("rank")].filter((key) => keysIn("by-basis").has(key)));
  const rows = usable
    .map((r) => toRow(r, inBoth, errors))
    .sort((a, b) => (a.use === b.use ? 0 : a.use === "amount" ? -1 : 1) || b.manwon - a.manwon || a.company.localeCompare(b.company, "ko") || (a.unit ?? "").localeCompare(b.unit ?? "", "ko"));
  const keys = new Set(usable.flatMap((r) => [keyOf(r), `${keyOf(r)}#${r.use}`]));
  for (const [name, map] of Object.entries({ LABELS, WHO, HOW, NOTES })) for (const key of Object.keys(map)) if (!keys.has(key)) errors.push(`${name} 에 자료에 없는 이름: ${key}`);
  if (errors.length) throw new Error(`[gen-official-entry-pay] 고칠 곳 ${errors.length}개\n  ${errors.join("\n  ")}`);

  /** 값이 있는 칸만, 한 줄로 */
  const literal = (value: unknown): string =>
    value !== null && typeof value === "object"
      ? `{ ${Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${literal(v)}`).join(", ")} }`
      : JSON.stringify(value);
  const places = new Set(rows.map((r) => r.company)).size;
  const text = `// AUTO-GENERATED by scripts/gen-official-entry-pay.ts — DO NOT EDIT.
// 회사가 지속가능경영보고서·모집요강에 직접 적은 신입 초봉과, 보도로만 알려진 두 곳(LG전자·한독). ${rows.length}개, ${places}곳.
// ${CHECKED_ON} 에 모두 원문을 다시 열어 해·단위·주석을 확인했다. 블로그·채용 후기 사이트의 숫자는 쓰지 않는다.
// 금액은 세전 연 금액(만원)이다. 월급은 12를, 시급은 2,508시간(월 209시간)을, 비율은 그해 최저임금의 연 환산액을 곱했다.
// 어림식을 맞추는 데 쓰는 entryPayReported.ts(성과급을 더한 첫해 총액)와 다르다 — 여기서는 자료에 적힌 값을 연 금액으로만 바꾼다.
// ★ 서버 전용 — 클라이언트 컴포넌트에서 import 금지.

export interface OfficialEntrySource {
  /** report 회사 보고서, recruit 회사의 모집요강, press 보도 */
  type: "report" | "recruit" | "press";
  title: string;
  /** 보고서를 낸 날, 공고일, 보도된 날. 보고서에 날이 없으면 달까지만 */
  date: string;
  /** 보고서 쪽 — 종이에 찍힌 번호가 아니라 PDF 파일의 차례 */
  page?: number;
  url: string;
}

export interface OfficialEntryRow {
  company: string;
  /** 같은 회사 안의 구분(직급·직군·사업부) */
  unit?: string;
  /** 표에 쓰는 짧은 대상. 없으면 신입사원 */
  label?: string;
  /** 누구의 초봉인지 자세히 */
  who: string;
  /** college 대졸, unstated 적혀 있지 않음, field 생산직·공무직 */
  level: "college" | "unstated" | "field";
  /** 종목코드 — 상장하지 않은 회사는 null */
  stock: string | null;
  /** 자세한 회사 쪽(/salary-db/[id])이 있는 회사 */
  siteId: string | null;
  /** 금액의 해 — 보고서는 사업연도, 모집요강과 보도는 낸 해 */
  year: number;
  /** 세전 연 금액(만원). 남녀 금액이 다르고 평균을 적지 않은 곳은 높은 쪽 */
  manwon: number;
  /** 범위로 적은 곳의 위 끝 */
  to?: number;
  /** '4,400만원 이상'처럼 아래 끝만 적은 곳 */
  atLeast?: boolean;
  /** 어림으로 적혀 있거나 다른 자료와 맞춰 본 금액 */
  approx?: boolean;
  men?: number;
  women?: number;
  /** amount 연봉·월급 금액을 적은 곳, basis 비율·시급·기본급만 적은 곳(순위에 넣지 않는다) */
  use: "amount" | "basis";
  /** 어떻게 적혀 있었는지 */
  kind: "annual" | "monthly" | "hourly" | "ratio";
  /** 무엇이 들어 있는지 — base 기본급만, total 계약연봉·총보수, unknown 적혀 있지 않음 */
  basis: "base" | "total" | "unknown";
  /** 성과급을 뺀 금액이라고 회사가 밝힌 곳 */
  bonusExcluded?: boolean;
  /** 비율·시급·월급으로 적힌 값 그대로. %는 그해 법정 최저임금을 100으로 본 비율 */
  stated?: string;
  /** 원문 문구 */
  quote: string;
  /** 자료에 적힌 조건 */
  note?: string;
  /** 셈법이 남다른 곳의 까닭 */
  how?: string;
  source: OfficialEntrySource;
}

/** 원문을 모두 다시 확인한 날 */
export const OFFICIAL_ENTRY_CHECKED_ON = "${CHECKED_ON}";

export const officialEntryRows: readonly OfficialEntryRow[] = [
${rows.map((row) => `  ${literal(row)},`).join("\n")}
];
`;
  if (flags.includes("--check")) {
    const same = existsSync(OUT) && readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") === text;
    console.log(same ? "[gen-official-entry-pay] 최신" : "[gen-official-entry-pay] 다름 — 다시 만들 것");
    process.exit(same ? 0 : 1);
  }
  writeFileSync(OUT, text.replace(/\n/g, "\r\n"));
  console.log(`[gen-official-entry-pay] ${rows.length}개 ${places}곳 기록, ${raw.length - usable.length}개 제외, ${Math.round(Buffer.byteLength(text) / 1024)}KB`);
}

main();
