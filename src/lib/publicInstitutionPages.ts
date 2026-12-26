// 기관별 연봉 쪽(/public-institutions/[slug])의 값과 문장 — 모든 숫자는 src/data/publicInstitutions.ts(공시 원문)와 순위 자료에서 나온다.
// 추정은 없다. 공시에 없는 칸은 문장째 빠진다. 서버에서만 쓴다.
import { PUBLIC_INSTITUTIONS, type PublicInstitution } from "@/data/publicInstitutions";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";
import { tenureYears } from "@/data/publicPay";
import { formatManwonKorean } from "./manwonFormat";
import { netMonthlyManwon } from "./publicPayRows";
import { PUBLIC_PAY_KINDS } from "./publicPayRanking";

export const PUBLIC_INSTITUTION_YEAR = 2025;
const bySlug = new Map(PUBLIC_INSTITUTIONS.map((item) => [item.slug, item]));
export const getPublicInstitution = (slug: string) => bySlug.get(slug) ?? null;
export const publicInstitutionPath = (item: PublicInstitution) => `/public-institutions/${item.slug}`;

/** 천원 → "4,335만원" */
export const money = (thousandWon: number) => formatManwonKorean(Math.round(thousandWon / 10));
const percent = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10;
const people = (count: number) => `${Math.round(count).toLocaleString("ko-KR")}명`;
/** 괄호 안의 정식 이름·약칭을 뺀 이름 */
export const plainName = (item: PublicInstitution) => item.name.replace(/\(.*\)/, "");

const byEntry = PUBLIC_PAY_ALL.filter((row) => row[4] !== null).sort((a, b) => b[4]! - a[4]!);
const byAverage = [...PUBLIC_PAY_ALL].sort((a, b) => b[5] - a[5]);

export function publicInstitutionRanks(item: PublicInstitution) {
  return {
    entry: item.entry ? byEntry.findIndex((row) => row[1] === item.name) + 1 : null,
    entryTotal: byEntry.length,
    average: byAverage.findIndex((row) => row[1] === item.name) + 1,
    averageTotal: byAverage.length,
  };
}

/** 같은 부처(지방공기업은 지방공기업끼리)에서 신입 초봉이 가까운 기관 */
export function publicInstitutionPeers(item: PublicInstitution, count = 6): readonly PublicInstitution[] {
  const at = item.entry?.[0] ?? item.average[0] / 2;
  const near = (list: readonly PublicInstitution[]) => [...list].sort((a, b) => Math.abs(a.entry![0] - at) - Math.abs(b.entry![0] - at));
  const others = PUBLIC_INSTITUTIONS.filter((other) => other !== item && other.entry);
  const same = near(others.filter((other) => (item.ministry ? other.ministry === item.ministry : other.kind === 3)));
  const rest = near(others.filter((other) => !same.includes(other) && other.kind === item.kind));
  return [...same, ...rest].slice(0, count).sort((a, b) => b.entry![0] - a.entry![0]);
}

const change = (now: number, before: number) => {
  const rate = percent(now, before);
  return rate === 0 ? "그대로입니다" : `${Math.abs(rate)}% ${rate > 0 ? "올랐습니다" : "내렸습니다"}`;
};

export function publicInstitutionText(item: PublicInstitution) {
  const name = plainName(item);
  const entry = item.entry?.[0] ?? null;
  const net = entry ? netMonthlyManwon(entry) : null;
  const [average] = item.average;
  const bonusInEntry = item.entryParts ? item.entryParts[4] >= 10 : false;
  const bonus = item.averageBonus?.[0] ?? 0;
  const [contract, contractTenure] = item.contract ?? [null, null];

  const title = entry
    ? `${name} 연봉 — 신입 초봉 ${money(entry)}·평균 ${money(average)}`
    : `${name} 연봉 — 정규직 평균 ${money(average)}`;
  const lead = [
    entry && `${name}의 신입 초봉은 ${money(entry)}, 세후로 월 ${net}만원쯤입니다.`,
    `정규직 평균연봉은 ${money(average)}${item.tenure ? `(평균 근속 ${tenureYears(item.tenure)}년)` : ""}${contract ? `이고 공무직은 평균 ${money(contract)}입니다.` : "입니다."}`,
  ].filter(Boolean).join(" ");
  const description = `${lead} ${item.kind === 3 ? "남녀 평균과 5년 추이까지 클린아이" : "성과급, 신규채용 인원, 5년 추이까지 알리오"} 공시 그대로 정리했습니다.`;

  const entryNotes = [
    entry && bonusInEntry && item.entryParts && `신입 초봉에는 성과상여금 ${money(item.entryParts[4])}이 들어 있습니다.`,
    entry && !bonusInEntry && item.kind < 3 && `신입 초봉에는 성과상여금이 빠져 있습니다.${bonus >= 100 ? ` 정규직은 ${PUBLIC_INSTITUTION_YEAR}년에 1인당 평균 ${money(bonus)}을 성과상여금으로 받았습니다.` : ""}`,
    item.kind === 3 && "신입 초봉은 기본급에 수당과 급여성 복리후생비를 더한 금액이고 성과급은 빠져 있습니다.",
    item.entryBudget && entry && `${PUBLIC_INSTITUTION_YEAR + 1}년 예산으로 잡은 신입 초봉은 ${money(item.entryBudget)}입니다.`,
  ].filter((text): text is string => Boolean(text));

  const first = item.average.length - 1;
  const trend = [
    item.entry && item.entry[first] > 0 && `신입 초봉은 ${PUBLIC_INSTITUTION_YEAR - 4}년 ${money(item.entry[first])}에서 ${PUBLIC_INSTITUTION_YEAR}년 ${money(item.entry[0])}으로 ${change(item.entry[0], item.entry[first])}.`,
    item.average[first] > 0 && `같은 기간 정규직 평균은 ${change(average, item.average[first])}.`,
  ].filter((text): text is string => Boolean(text)).join(" ");

  const [men, women] = [item.men, item.women];
  const gender = men?.[0] && women?.[0]
    ? `정규직 평균은 남성 ${money(men[0])}, 여성 ${money(women[0])}입니다.${men[1] && women[1] ? ` 평균 근속은 남성 ${tenureYears(men[1])}년, 여성 ${tenureYears(women[1])}년입니다.` : ""}`
    : null;

  let hiring: string | null = null;
  if (item.hires && item.hires[0][0] !== null) {
    const [total, next, youth, female, highschool] = item.hires;
    const hired = total[0]!;
    const parts = hired > 0 ? [youth && `청년 ${people(youth)}`, female && `여성 ${people(female)}`, highschool && `고졸 ${people(highschool)}`].filter(Boolean) : [];
    hiring = `${PUBLIC_INSTITUTION_YEAR}년에 정규직 ${people(hired)}을 새로 뽑았습니다.${parts.length ? ` 이 가운데 ${parts.join(", ")}입니다.` : ""}${next !== null ? ` ${PUBLIC_INSTITUTION_YEAR + 1}년에는 9월까지 ${people(next)}을 뽑았습니다.` : ""}`;
  }

  const ranks = publicInstitutionRanks(item);
  const rank = `${ranks.entry ? `신입 초봉은 값이 있는 공공기관·지방공기업 ${ranks.entryTotal}곳 가운데 ${ranks.entry}위, ` : ""}평균연봉은 ${ranks.averageTotal}곳 가운데 ${ranks.average}위입니다.`;

  const faq = [
    contract !== null && {
      question: `${name} 공무직(무기계약직) 연봉은 얼마인가요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년 결산 기준 무기계약직 1인당 평균은 ${money(contract)}입니다.${contractTenure ? ` 평균 근속은 ${tenureYears(contractTenure)}년입니다.` : ""} 직무마다 임금표가 달라 채용 공고의 금액을 함께 확인하세요.`,
    },
    item.averageBonus && bonus >= 100 && {
      question: `${name} 성과급은 얼마나 되나요?`,
      answer: `정규직이 ${PUBLIC_INSTITUTION_YEAR}년에 받은 성과상여금은 1인당 평균 ${money(bonus)}으로 평균연봉의 ${Math.round((bonus / average) * 100)}%입니다.${item.averageBonus[1] >= 100 ? ` ${PUBLIC_INSTITUTION_YEAR - 1}년에는 ${money(item.averageBonus[1])}이었습니다.` : ""} 기관 평가 등급과 개인 평가에 따라 달라집니다.`,
    },
    item.head && {
      question: `${name} 기관장 연봉은 얼마인가요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년 결산 기준 ${money(item.head)}입니다. 기본급에 성과급을 더한 합계입니다.`,
    },
    item.leave && item.leave[0] + item.leave[1] > 0 && {
      question: `${name}에서 육아휴직을 쓰는 사람이 많나요?`,
      answer: `${PUBLIC_INSTITUTION_YEAR}년에 ${people(item.leave[0] + item.leave[1])}이 육아휴직을 썼습니다. 남성이 ${people(item.leave[0])}, 여성이 ${people(item.leave[1])}입니다.`,
    },
  ].filter((entryItem): entryItem is { question: string; answer: string } => Boolean(entryItem));

  const kindText = PUBLIC_PAY_KINDS[item.kind];
  return { name, kindText, title, lead, description, net, entryNotes, trend, gender, hiring, rank, faq };
}
