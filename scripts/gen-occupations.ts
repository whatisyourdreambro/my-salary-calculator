// scripts/gen-occupations.ts
//
// 임금직업포털 워크피디아(한국고용정보원)에서 받아 둔 직업 자료 → src/data/occupations/occupations.generated.ts
//
//   npx tsx scripts/gen-occupations.ts --in <받아 둔 폴더>            파일을 만든다
//   npx tsx scripts/gen-occupations.ts --in <받아 둔 폴더> --check    달라진 것이 있는지만 본다(있으면 종료 코드 1)
//
// 폴더 안: list.json(직업 461개의 코드·이름·중위 연봉) · detail/<코드>.json(임금·학력·자격·전망) · wave1.json(쪽을 만드는 직업의 치는 이름과 주소).
// 원본 JSON 은 저장소에 넣지 않는다. 네트워크를 쓰지 않고, 몇 번을 돌려도 같은 자료면 같은 파일이 나온다.
// detail 을 아직 받지 못한 직업은 list 의 값만 싣고 나머지는 비워 둔다 — 다 받은 뒤 다시 돌리면 채워진다.
//
// 자료가 바뀌면 멈추는 곳(조용히 틀린 값을 싣지 않으려고):
//   - 같은 소분류(세 자리)인데 고용보험·채용공고 값이 직업마다 다를 때 — 지금은 135개 묶음 모두 값이 하나씩이다.
//   - 하위 25% ≤ 중위 ≤ 상위 25% 가 아닐 때, list 와 detail 의 이름·중위가 다를 때, 주소가 겹칠 때.
//   - 전망 글이 있는데 다섯 등급 가운데 하나로 읽히지 않을 때.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { EducationShares, MajorShares, Occupation, OccupationOutlook, OccupationPayGroup, OutlookGrade, YearPay } from "../src/data/occupations/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/occupations/occupations.generated.ts");

// ── 원본의 모양(쓰는 것만) ─────────────────────────────────────────────
interface RawListItem { konetOccpCd: string; konetOcnm: string; avwgCnvAmt: number }
interface RawYear { wanted: number | null; categories: string }
interface RawClass { occpClType: string; occpClLv1Code: string; occpClLv1: string; occpClLv3Code: string; occpClLv3: string }
export interface RawDetail {
  Wage?: { wageInfo?: { konetOccpNm: string; lwprAvrgIcomAmt: number | null; avwgCnvAmt: number | null; upprAvrgIcomAmt: number | null; stdrYear: string | null; aditWageIfspYn: string | null; avgSalChartDataList: RawYear[] | null; posSalChartDataList: RawYear[] | null } };
  Sumr?: { sumrInfo?: { mstrInfo?: { occpNvgtClSytmList?: RawClass[] | null } } };
  Edc?: { edcInfo?: { accrChartDataList?: { accrName: string; accrScor: number | null }[] | null; sbjtChartDataList?: { sbjtName: string; sbjtScor: number | null }[] | null; edcRlvtQulfList?: { cqnm: string }[] | null } };
  Stdg?: { stdgInfo?: { exptPsctInfo?: { nocpPsctCn?: string | null } | null } };
}
interface RawPage { slug: string; name: string; official: string; code: string }

const oneSpace = (text: string) => text.replace(/\s+/g, " ").trim();
const plain = (html: string) => oneSpace(html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));

// ── 전망 ───────────────────────────────────────────────────────────────
const GRADES: readonly OutlookGrade[] = ["다소 증가", "다소 감소", "유지", "증가", "감소"];
/** 이름을 견줄 때 띄어쓰기·가운뎃점·괄호 속 설명은 보지 않는다 — '치과 의사' = '치과의사' */
const nameKey = (name: string) => name.replace(/\([^)]*\)/g, "").replace(/[\s·・,/]/g, "");

/** 직업전문가가 쓴 10년 전망 글에서 등급과 연평균 증감률을 읽는다. 글이 없거나 '관련 직업을 참고' 뿐이면 null */
export function parseOutlook(html: string | null | undefined, occupation: string): OccupationOutlook | null {
  const text = plain(html ?? "");
  if (!text || text.includes("전문가가 분석한 일자리전망은")) return null;
  const start = text.search(/향후 10년/);
  const conclusion = start < 0 ? "" : text.slice(start).split(/(?<=다)\./)[0];
  const grade = GRADES.find((g) => conclusion.includes(g));
  if (!grade) throw new Error(`전망 등급을 읽지 못함: ${occupation} — ${text.slice(0, 160)}`);
  const out: OccupationOutlook = { grade };
  const rate = /([^.]*?)연평균 취업자 수 증감률은\s*([+\-−–]?)\s*(\d+(?:\.\d+)?)\s*%/.exec(text);
  if (rate) {
    out.yearlyPct = Number(rate[3]) * (/[-−–]/.test(rate[2]) ? -1 : 1) || 0; // || 0: -0 을 0 으로
    const period = /(20\d\d)\s*년부터\s*(20\d\d)\s*년까지/.exec(rate[1]);
    if (period) {
      out.from = Number(period[1]);
      out.to = Number(period[2]);
    }
    // '… 에 따르면 2023년부터 2033년까지 번역가 및 통역가의' 또는 '… 에 따르면 환경미화원 및 재활용품 수거원의 2023년부터 2033년까지'
    const subject = oneSpace(rate[1].replace(/^.*에 따르면/, "").replace(/20\d\d\s*년부터\s*20\d\d\s*년까지/, " ")).replace(/의$/, "").trim();
    if (subject && nameKey(subject) !== nameKey(occupation)) out.measuredFor = subject;
  }
  const written = /\((20\d\d)년\s*작성\)/.exec(text);
  if (written) out.writtenYear = Number(written[1]);
  return out;
}

// ── 자격증 ─────────────────────────────────────────────────────────────
const KIND = /\((국가전문|국가기술|국가공인 민간|비공인 ?민간|외국)\)$/;
const LEVELS = "기능사|산업기사|기사|기능장|기술사";

/** '정보처리기능사·산업기사·기사(국가기술)' → [정보처리기능사, 정보처리산업기사, 정보처리기사]. 이름 견주기에만 쓴다 */
function licenceNames(licence: string): string[] {
  const base = licence.replace(KIND, "").replace(/\([^)]*\)/g, " ").replace(/자격증?$/, "");
  const [head, ...rest] = base.split(/[·,\s]+/).filter(Boolean);
  const stem = head?.replace(new RegExp(`(?:${LEVELS})$`), "") ?? "";
  return [head ?? "", ...rest.map((part) => (new RegExp(`^(?:${LEVELS})$`).test(part) ? stem + part : part))].map((n) => n.replace(/\s/g, ""));
}

/** 워크피디아의 관련 자격 목록에서 겹치는 것과 괄호 표기 차이를 정리한다. 이름을 새로 만들지 않는다 */
export function cleanLicences(raw: readonly string[]): string[] {
  const pieces = raw
    .flatMap((item) => oneSpace(item).split(/(?<=\))\s*,\s*/))
    .map((item) =>
      oneSpace(item.replace(/[,\s]+$/, ""))
        .replace(/《([^》]*)》/g, "($1)")
        .replace(/제 (\d)종/g, "제$1종")
        .replace(/(\d급?)\s*,\s*(?=\d)/g, "$1·")
        .replace(new RegExp(`(${LEVELS})\\s*,\\s*(?=(?:${LEVELS})(?:[(,\\s]|$))`, "g"), "$1·"),
    )
    // 'A·B(국가기술)' 다음에 또 등급이 이어지는 드문 표기까지 한 번 더
    .map((item) => item.replace(new RegExp(`(${LEVELS})\\s*,\\s*(?=(?:${LEVELS})(?:[(,·\\s]|$))`, "g"), "$1·"))
    .filter(Boolean);
  const kept: string[] = [];
  const byLength = [...new Set(pieces)].sort((a, b) => Number(KIND.test(b)) - Number(KIND.test(a)) || licenceNames(b).length - licenceNames(a).length);
  const seen = new Set<string>();
  for (const piece of byLength) {
    const names = licenceNames(piece);
    if (names.every((n) => seen.has(n))) continue;
    names.forEach((n) => seen.add(n));
    kept.push(piece);
  }
  return pieces.filter((piece, i) => kept.includes(piece) && pieces.indexOf(piece) === i);
}

// ── 한 직업 ────────────────────────────────────────────────────────────
function shares<T>(rows: readonly (number | null)[] | undefined, length: number): T | null {
  if (!rows || rows.length !== length || rows.some((n) => n === null) || !rows.some((n) => n! > 0)) return null;
  return rows as unknown as T;
}

const EDUCATION = ["중졸이하", "고졸", "전문대졸", "대졸", "석사졸", "박사졸"];
const MAJORS = ["인문계열", "사회계열", "교육계열", "공학계열", "자연계열", "의학계열", "예체능계열"];

function ordered(names: readonly string[], rows: readonly { name: string; value: number | null }[] | undefined, occupation: string) {
  if (!rows?.length) return undefined;
  if (rows.map((r) => r.name).join() !== names.join()) throw new Error(`칸 이름이 달라짐: ${occupation} — ${rows.map((r) => r.name).join()}`);
  return rows.map((r) => r.value);
}

const series = (rows: RawYear[] | null | undefined): YearPay[] =>
  (rows ?? []).flatMap((row) => {
    const year = Number(/^(20\d\d)년$/.exec(row.categories)?.[1]);
    return year && row.wanted ? [[year, row.wanted] as const] : [];
  });

export interface Parsed {
  occupation: Occupation;
  fieldName?: string;
  payGroup?: OccupationPayGroup;
}

export function parseOccupation(item: RawListItem, detail: RawDetail | null): Parsed {
  const name = oneSpace(item.konetOcnm);
  const empty: Occupation = { code: item.konetOccpCd, name, field: null, payGroup: null, pay: [null, item.avwgCnvAmt, null], surveyYear: null, education: null, majors: null, licences: [], outlook: null };
  if (!detail) return { occupation: empty };

  const wage = detail.Wage?.wageInfo;
  if (wage && (oneSpace(wage.konetOccpNm) !== name || wage.avwgCnvAmt !== item.avwgCnvAmt)) {
    throw new Error(`list 와 detail 이 다름: ${name} ${item.avwgCnvAmt} / ${wage.konetOccpNm} ${wage.avwgCnvAmt}`);
  }
  const lower = wage?.lwprAvrgIcomAmt || null;
  const upper = wage?.upprAvrgIcomAmt || null;
  if ((lower !== null && lower > item.avwgCnvAmt) || (upper !== null && upper < item.avwgCnvAmt)) throw new Error(`사분위의 차례가 틀림: ${name} ${lower}/${item.avwgCnvAmt}/${upper}`);

  const classes = (detail.Sumr?.sumrInfo?.mstrInfo?.occpNvgtClSytmList ?? []).filter((c) => c.occpClType === "한국고용직업분류");
  if (classes.length > 1) throw new Error(`분류가 둘 이상: ${name}`);
  const cls = classes[0];
  const more = wage?.aditWageIfspYn === "Y";
  const edu = detail.Edc?.edcInfo;
  return {
    fieldName: cls && oneSpace(cls.occpClLv1),
    payGroup: cls && { name: oneSpace(cls.occpClLv3), insured: more ? series(wage?.avgSalChartDataList) : [], offered: more ? series(wage?.posSalChartDataList) : [] },
    occupation: {
      ...empty,
      field: cls ? Number(cls.occpClLv1Code) : null,
      payGroup: cls?.occpClLv3Code ?? null,
      pay: [lower, item.avwgCnvAmt, upper],
      surveyYear: wage?.stdrYear ? Number(wage.stdrYear) : null,
      education: shares<EducationShares>(ordered(EDUCATION, edu?.accrChartDataList?.map((r) => ({ name: r.accrName, value: r.accrScor })), name), EDUCATION.length),
      majors: shares<MajorShares>(ordered(MAJORS, edu?.sbjtChartDataList?.map((r) => ({ name: r.sbjtName, value: r.sbjtScor })), name), MAJORS.length),
      licences: cleanLicences((edu?.edcRlvtQulfList ?? []).map((q) => q.cqnm)),
      outlook: parseOutlook(detail.Stdg?.stdgInfo?.exptPsctInfo?.nocpPsctCn, name),
    },
  };
}

// ── 전체 ───────────────────────────────────────────────────────────────
export function render(folder: string): { text: string; summary: string } {
  const readJson = <T>(path: string) => JSON.parse(readFileSync(join(folder, path), "utf8")) as T;
  const list = Object.values(readJson<Record<string, RawListItem>>("list.json"));
  const pages = existsSync(join(folder, "wave1.json")) ? readJson<RawPage[]>("wave1.json") : [];
  const pageOf = new Map(pages.map((p) => [p.code, p]));
  if (pageOf.size !== pages.length || new Set(pages.map((p) => p.slug)).size !== pages.length) throw new Error("wave1.json 에 같은 코드나 주소가 두 번 있음");

  const fields: string[] = [];
  const groups = new Map<string, OccupationPayGroup>();
  const occupations: Occupation[] = [];
  let missing = 0;
  for (const item of list) {
    const path = join("detail", `${item.konetOccpCd}.json`);
    const detail = existsSync(join(folder, path)) ? readJson<RawDetail>(path) : null;
    if (!detail) missing += 1;
    const { occupation, fieldName, payGroup } = parseOccupation(item, detail);
    if (fieldName) {
      const at = occupation.field!;
      if (fields[at] !== undefined && fields[at] !== fieldName) throw new Error(`대분류 ${at} 의 이름이 둘: ${fields[at]} / ${fieldName}`);
      fields[at] = fieldName;
    }
    if (payGroup) {
      const known = groups.get(occupation.payGroup!);
      if (known && JSON.stringify(known) !== JSON.stringify(payGroup)) throw new Error(`소분류 ${occupation.payGroup}(${payGroup.name}) 의 값이 직업마다 다름: ${occupation.name}`);
      groups.set(occupation.payGroup!, payGroup);
    }
    const page = pageOf.get(occupation.code);
    if (page && oneSpace(page.official) !== occupation.name) throw new Error(`wave1.json 의 공식 이름이 다름: ${page.official} / ${occupation.name}`);
    occupations.push(page ? { ...occupation, searchName: oneSpace(page.name), slug: page.slug } : occupation);
    pageOf.delete(occupation.code);
  }
  if (pageOf.size) throw new Error(`list.json 에 없는 직업: ${[...pageOf.values()].map((p) => p.name).join(", ")}`);
  occupations.sort((a, b) => (a.payGroup ?? "~").localeCompare(b.payGroup ?? "~") || a.code.localeCompare(b.code));

  const details = existsSync(join(folder, "detail")) ? readdirSync(join(folder, "detail")).filter((f) => f.endsWith(".json")) : [];
  const newest = Math.max(statSync(join(folder, "list.json")).mtimeMs, ...details.map((f) => statSync(join(folder, "detail", f)).mtimeMs));
  const checkedOn = new Date(newest + 9 * 3600_000).toISOString().slice(0, 10); // 받은 날(한국 시간)

  const text = [
    "// AUTO-GENERATED by scripts/gen-occupations.ts — 손으로 고치지 않는다. 다시 만들기: npx tsx scripts/gen-occupations.ts --in <받아 둔 폴더>",
    `// 임금직업포털 워크피디아(한국고용정보원) 직업 ${list.length}개. 받은 날 ${checkedOn}. ★ 서버에서만 쓴다(약 200KB) — 브라우저로 보내는 코드에서 가져오지 않는다.`,
    "// 값의 뜻과 잰 단위는 types.ts. 고용보험·채용공고 값은 직업이 아니라 소분류 묶음(OCCUPATION_PAY_GROUPS)의 값이다.",
    'import type { Occupation, OccupationPayGroup } from "./types";',
    "",
    "/** 자료를 받은 날 */",
    `export const OCCUPATIONS_CHECKED_ON = "${checkedOn}";`,
    "",
    "/** 한국고용직업분류 대분류 0~9 */",
    `export const OCCUPATION_FIELDS: readonly string[] = ${JSON.stringify(fields)};`,
    "",
    "/** 한국고용직업분류 소분류 → 고용보험 월평균보수와 채용공고 제시임금([해, 월 만원]) */",
    "export const OCCUPATION_PAY_GROUPS: Readonly<Record<string, OccupationPayGroup>> = {",
    ...[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([code, group]) => `  ${JSON.stringify(code)}: ${JSON.stringify(group)},`),
    "};",
    "",
    "export const occupations: readonly Occupation[] = [",
    ...occupations.map((o) => `  ${JSON.stringify(o)},`),
    "];",
    "",
  ].join("\n");

  const has = (test: (o: Occupation) => boolean) => occupations.filter(test).length;
  const summary =
    `직업 ${occupations.length}개 · detail 없음 ${missing} · 사분위 ${has((o) => o.pay[0] !== null && o.pay[2] !== null)} · 학력 ${has((o) => !!o.education)} · 전공 ${has((o) => !!o.majors)} · ` +
    `자격 ${has((o) => o.licences.length > 0)} · 전망 ${has((o) => !!o.outlook)}(증감률 ${has((o) => o.outlook?.yearlyPct !== undefined)}) · 소분류 묶음 ${groups.size} · 쪽 ${has((o) => !!o.slug)}`;
  return { text, summary };
}

function main(argv: readonly string[]) {
  const at = argv.indexOf("--in");
  const folder = at < 0 ? undefined : argv[at + 1];
  if (!folder || !existsSync(join(folder, "list.json"))) throw new Error("사용법: npx tsx scripts/gen-occupations.ts --in <list.json 이 있는 폴더> [--check]");
  const { text, summary } = render(folder);
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8").replace(/\r\n/g, "\n") : "";
  if (argv.includes("--check")) {
    if (current !== text) throw new Error("[gen-occupations] 원본과 만든 파일이 다르다 — --check 없이 다시 돌린다");
    console.log(`[gen-occupations] 그대로 · ${summary}`);
    return;
  }
  if (current !== text) writeFileSync(OUT, text);
  console.log(`[gen-occupations] ${current === text ? "바뀐 것 없음" : "만듦"} · ${summary}`);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
