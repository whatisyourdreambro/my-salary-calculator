// 공공기관·지방공기업 521곳의 순위 자료 — 공시 원문(천원)을 화면용 만원으로 바꾸고 신입 초봉의 세후 월급을 붙인다. 서버에서만 쓴다.
import { officialEntryPayById } from "@/data/publicEntryPay";
import { tenureYears } from "@/data/publicPay";
import { PUBLIC_INSTITUTIONS } from "@/data/publicInstitutions";
import { PUBLIC_PAY_ALL, PUBLIC_PAY_ALL_YEAR } from "@/data/publicPayAll";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { jobPayMonthlyNet } from "./jobPayNet";
import { formatManwonKorean } from "./manwonFormat";
import { calculatePublicInstitutionSalary } from "./publicInstitutionSalary";
import { PUBLIC_PAY_KINDS, type PublicPayRow } from "./publicPayRanking";

/** 알리오 기관 코드 → 회사 연봉 쪽. 기업은행 쪽의 평균은 은행연합회 보고서(무기계약직·임원 포함)라 이 표와 범위가 달라 잇지 않는다 */
const pageByName = new Map(PUBLIC_INSTITUTIONS.map((item) => [item.name, `/public-institutions/${item.slug}`]));
const pageByApba = new Map([...officialEntryPayById].filter(([id]) => id !== "ibk").map(([id, entry]) => [entry.apbaId, `/salary-db/${id}`]));

/**
 * 직원이 국민연금과 고용보험이 아니라 사학연금에 드는 기관이면 그 까닭 한 문장, 아니면 null.
 * 국립대병원과 국립대치과병원은 사립학교교직원 연금법 제60조의4 제6항·제7항, 한국기술교육대학교는 사립학교라 제3조다(공시에 사립학교법 제30조의 회계연도를 쓴다고 적혀 있다).
 * 본인이 내는 몫은 기준소득월액의 9%이고(같은 법 제44조 제4항) 고용보험료는 없다(고용보험법 제10조 제1항 제4호). 국민연금 5%로 셈하면 세후가 한 달에 10만원쯤
 * 많게 나온다(2027-01-02 고침). 대학원을 둔 연구기관은 지정과 신청이 있어야 해서(제60조의4 제1항) 확인하지 못한 한국학중앙연구원은 국민연금으로 둔다.
 */
export function schoolPension(name: string): string | null {
  if (/대학교(?:치과)?병원$/.test(name)) return "국립대병원 직원은 국민연금과 고용보험 대신 사학연금에 듭니다(사립학교교직원 연금법 제60조의4).";
  if (name === "한국기술교육대학교") return "이 대학은 사립학교라 직원이 국민연금과 고용보험 대신 사학연금에 듭니다(사립학교교직원 연금법 제3조).";
  return null;
}

const NON_TAXABLE = 200_000;
/** 세전 연봉(천원) → 세후 월급(만원). 계산기 처음 화면과 같은 조건: 본인 1명, 비과세 월 20만원. 기관 이름을 주면 그 기관의 연금으로 셈한다 */
export function netMonthlyManwon(thousandWon: number, name = ""): number | null {
  if (schoolPension(name)) return jobPayMonthlyNet(thousandWon / 10, { fund: "civil", mealIncluded: true }, NON_TAXABLE);
  const result = calculatePublicInstitutionSalary({ annualPay: thousandWon * 1000, additionalBonus: 0, nonTaxableMonthly: NON_TAXABLE, dependents: 1, children: 0, pensionSystem: "national" });
  return result.ok ? Math.round(result.monthlyBeforeBonus.netPay / 10_000) : null;
}

/** 신입 초봉이 높은 순(값이 없는 곳은 맨 뒤) — 첫 화면의 순서와 같다 */
export const publicPayRows: readonly PublicPayRow[] = PUBLIC_PAY_ALL.map(([apbaId, name, kind, place, entry, average, tenure, bonus, short]): PublicPayRow => {
  const row = [name, kind, place, entry && Math.round(entry / 10), entry && netMonthlyManwon(entry, name), Math.round(average / 10), tenure && tenureYears(tenure), pageByName.get(name) ?? pageByApba.get(apbaId) ?? null, bonus] as const;
  return short ? [...row, short] : row;
}).sort((a, b) => (b[3] ?? 0) - (a[3] ?? 0) || a[0].localeCompare(b[0], "ko"));

const mean = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

/** 유형마다 기관 수, 신입 초봉과 평균연봉의 단순 평균(만원) */
export const publicPayByKind = PUBLIC_PAY_KINDS.map((label, kind) => {
  const rows = publicPayRows.filter((row) => row[1] === kind);
  const entry = mean(rows.flatMap((row) => (row[3] === null ? [] : [row[3]])));
  return { label, count: rows.length, entry, net: netMonthlyManwon(entry * 10), average: mean(rows.map((row) => row[5])) };
});

const topByAverage = [...publicPayRows].sort((a, b) => b[5] - a[5])[0];
const shortName = (row: PublicPayRow) => row[0].replace(/\(.*\)/, "");
const entryText = (row: PublicPayRow) => `${shortName(row)} ${formatManwonKorean(row[3]!)}`;
/** 공기업만 — 신입 초봉이 높은 순 */
export const publicCorporations = publicPayRows.filter((row) => row[1] === 0);
const [corporation] = publicPayByKind;

export const PUBLIC_PAY_TITLE = `공기업 연봉 순위 ${CURRENT_RATES_YEAR} — 공공기관 ${publicPayRows.length}곳 신입 초봉`;
export const PUBLIC_PAY_LEAD = `신입 초봉 1위는 ${shortName(publicPayRows[0])}(${formatManwonKorean(publicPayRows[0][3]!)}), 평균연봉 1위는 ${shortName(topByAverage)}(${formatManwonKorean(topByAverage[5])})입니다. 공기업 ${corporation.count}곳의 신입 초봉은 평균 ${formatManwonKorean(corporation.entry)}, 세후로 월 ${corporation.net}만원쯤이에요.`;

/** 순위에 대한 질문 — 답의 숫자는 모두 위 자료에서 나온다 */
export const PUBLIC_PAY_FAQ = [
  {
    question: "신입 초봉이 가장 높은 공기업은 어디인가요?",
    answer: `${PUBLIC_PAY_ALL_YEAR}년 결산 공시 기준으로 공기업 ${corporation.count}곳 가운데는 ${publicCorporations.slice(0, 5).map(entryText).join(", ")} 순입니다. 준정부기관과 기타공공기관까지 넣으면 ${publicPayRows.slice(0, 3).map(entryText).join(", ")} 순입니다.`,
  },
  {
    question: "신입 초봉은 어떤 사람을 기준으로 한 금액인가요?",
    answer: "알리오의 신입사원 초임은 대졸, 사무직, 군 미필, 경력이 없는 사람이 대졸 최하위 직급으로 들어와 1년 동안 받는 세전 금액입니다. 군 경력이나 자격 수당이 있으면 더 받을 수 있고, 고졸·기술직 채용은 금액이 다를 수 있습니다.",
  },
  {
    question: "신입 초봉에 성과급이 들어 있나요?",
    answer: `*를 붙인 ${publicPayRows.filter((row) => row[8]).length}곳은 성과상여금이 들어 있고 나머지는 빠져 있습니다. 성과급이 있는 기관이라면 초봉에 더해 따로 받는 셈이라, *가 있는 기관과 없는 기관의 초봉은 그대로 견주기 어렵습니다. 평균연봉은 성과상여금까지 넣은 금액입니다.`,
  },
];
