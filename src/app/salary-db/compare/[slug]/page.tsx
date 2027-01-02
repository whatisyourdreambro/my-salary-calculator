import Art from "@/components/art/Art";
import { companyArt } from "@/lib/art/pick";
import type { CSSProperties } from "react";
import { Metadata } from "next";
import Link from "@/components/AppLink";
import { permanentRedirect } from "next/navigation";
import type { CompanyProfile, JobLevel } from "@/types/company";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import {
  getComparePairs,
  getComparePairBySlug,
} from "@/lib/salary-data/companyComparePairs";
import {
  formatSalaryKorean,
  industryLabelKo,
  getIndustryBenchmark,
  getIndustryRanking,
  getOverallRank,
  getRealHourlyWage,
  getCumulativeIncome,
} from "@/lib/companyContentBuilder";
import type {
  RealHourlyWage,
} from "@/lib/companyContentBuilder";
import { buildPageMetadata } from "@/lib/seo";
import { josa, josaParticle } from "@/lib/josa";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { getPublicPay, publicEntryWon } from "@/data/publicPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { breadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import CompareViewTracker from "@/components/CompareViewTracker";
import { CalcResultAd, HomeTopAd, InArticleAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import ShareButtons from "@/components/ShareButtons";
import RelatedCalculators from "@/components/RelatedCalculators";
import { Duel, PairLines, vars } from "@/components/motion/RowBar";
import { ArrowLeftRight, Crown } from "lucide-react";

export const dynamic = "force-static";
// 화이트리스트 외 슬러그는 생성하지 않는다 (도어웨이 페이지 방지).
export const dynamicParams = false;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getComparePairs().map((p) => ({ slug: p.slug }));
}

const LEVELS: { key: JobLevel; label: string }[] = [
  { key: "entry", label: "신입" },
  { key: "junior", label: "주니어 (3~5년)" },
  { key: "senior", label: "시니어 (6~10년)" },
  { key: "lead", label: "리드·팀장" },
  { key: "executive", label: "임원" },
];

const TIER_LABEL: Record<CompanyProfile["tier"], string> = {
  conglomerate: "대기업",
  unicorn: "유니콘 스타트업",
  startup: "스타트업",
  foreign: "외국계",
  public: "공기업",
};

/** 도입문 분류 라벨 — 보정 라벨(금융기관·상장사 등)은 원래 라벨보다 넓지 않다(HomeTopAd 위) */
function tierLabel(c: CompanyProfile): string {
  return displayTierBadge(c) ?? TIER_LABEL[c.tier];
}

const REMOTE_LABEL: Record<
  CompanyProfile["workLife"]["remoteWork"]["policy"],
  string
> = {
  remote: "전면 재택",
  hybrid: "하이브리드",
  office: "출근 중심",
};

function levelTotal(c: CompanyProfile, key: JobLevel): number {
  return c.salary[key].base + (c.salary[key].incentive.avgAmount || 0);
}

function pct(hi: number, lo: number): number {
  if (lo <= 0) return 0;
  return Math.round(((hi - lo) / lo) * 100);
}

/** 두 금액 비교 문구: "{회사}가 N% 높습니다" 또는 "두 회사가 비슷한 수준입니다"(마침표는 부르는 쪽). 조사는 회사명 받침으로 선택(josa). */
function compareText(aName: string, aVal: number, bName: string, bVal: number): string {
  const diff = pct(Math.max(aVal, bVal), Math.min(aVal, bVal));
  if (diff < 3) return "두 회사가 비슷한 수준입니다";
  const higher = aVal >= bVal ? aName : bName;
  return `${josa(higher, "이/가")} ${diff}% 높습니다`;
}

/**
 * "전반적으로 어느 쪽이 우세인가" 한 줄 — 신입~리드 네 직급 금액의 평균끼리 견준다.
 * 종전에는 직급마다 낸 차이(%)를 평균해, 표의 평균이 6.7% 다른데 '거의 같습니다', 방향이 반대인데 '9% 높습니다'가 나왔다(2026-12-25).
 * 임원은 뺀다 — 공시된 미등기임원 평균을 쓰는 회사와 자체 추정인 회사가 섞여 있고, 금액이 커서 혼자 결과를 바꾼다.
 */
function overallGapText(a: CompanyProfile, b: CompanyProfile): string {
  const mean = (c: CompanyProfile) => LEVELS.filter(({ key }) => key !== "executive").reduce((sum, { key }) => sum + levelTotal(c, key), 0);
  const [av, bv] = [mean(a), mean(b)];
  if (av === 0 || bv === 0) return "직급별 격차가 제한적입니다";
  const avg = ((av - bv) / bv) * 100;
  const abs = Math.abs(Math.round(avg));
  // 2026-12-25: "…보상 수준."처럼 끊기던 문장을 맺었다. 모두 종전보다 짧다(광고 위)
  if (abs === 0) return "임원을 뺀 평균은 거의 같습니다";
  if (abs < 3) return `임원을 뺀 평균 격차는 ${abs}% 이내로 거의 같습니다`;
  return `임원을 뺀 평균은 ${josa(a.name.ko, "이/가")} ${abs}% ${avg > 0 ? "높습니다" : "낮습니다"}`;
}

/** 신입~리드 네 직급의 합이 더 큰 회사 — overallGapText 와 같은 잣대(임원 제외). 3% 안쪽이면 '거의 같습니다'라 왕관도 없다 */
function leader(a: CompanyProfile, b: CompanyProfile): CompanyProfile | null {
  const sum = (c: CompanyProfile) => LEVELS.filter(({ key }) => key !== "executive").reduce((total, { key }) => total + levelTotal(c, key), 0);
  const [av, bv] = [sum(a), sum(b)];
  if (av === 0 || bv === 0 || Math.abs(Math.round(((av - bv) / bv) * 100)) < 3) return null;
  return av > bv ? a : b;
}

/**
 * 직급 한 줄의 한쪽 칸 — 두 회사의 막대가 가운데에서 바깥으로 달리고, 앞선 쪽 금액 아래에 차이가 붙는다 (2026-12-27).
 * 칸 높이는 종전 그대로 44px 이다(위아래 5px + 금액 20px + 차이 14px) — 아래에 광고가 있다.
 */
function RaceCell({ own, other, left }: { own: number; other: number; left?: boolean }) {
  return (
    <div
      role="cell"
      className={`relative isolate flex flex-col justify-center whitespace-nowrap px-1 py-[5px] text-center font-bold leading-5 tabular-nums sm:px-3 ${
        own >= other ? "text-electric" : "text-muted-blue dark:text-canvas-300"
      }`}
    >
      <span className={`ms-race ${left ? "right-px" : "left-px"}${own < other ? " ms-quiet" : ""}`} style={vars(own / Math.max(own, other))}>
        <i data-ms-run={left ? "left" : ""} />
      </span>
      {formatSalaryKorean(own)}
      {own > other && (
        <span data-ms-late="" className="block text-xs leading-[14px]">
          <span className="sr-only">상대보다 </span>
          <span data-ms-tally="760">{`+${formatSalaryKorean(own - other)}`}</span>
        </span>
      )}
    </div>
  );
}

/** 인센티브 비중 차이 분석. */
function incentiveAnalysis(c: CompanyProfile): {
  ratio: number;
  text: string;
} {
  const base = c.salary.entry.base;
  const avg = c.salary.entry.incentive.avgAmount || 0;
  const ratio = base > 0 ? Math.round((avg / base) * 100) : 0;
  let text: string;
  if (ratio === 0) text = "고정급 중심 (인센티브 비중이 미미)";
  else if (ratio < 10) text = "고정급 중심 (인센티브 보조)";
  else if (ratio < 25) text = "기본급 + 성과급 균형형";
  else if (ratio < 50) text = "성과급 비중 높음";
  else text = "성과급 압도형 (성과에 따라 변동성 큼)";
  return { ratio, text };
}

/** 인센티브 상한 — 상한이 없는 회사는 회사 카드와 같은 말로 적는다(incentiveCard.value, 현재 SK하이닉스 '상한 없음'. 종전 '최대 150%', 2026-12-25) */
function incentiveMaxText(c: CompanyProfile): string {
  return c.incentiveCard?.value ?? `최대 ${c.salary.entry.incentive.max}%`;
}

/** 문장 속의 'N%·최대 M%'. 상한이 없는 회사는 목표 비율도 없으므로 '상한 없음'만 — 종전 SK하이닉스 '연봉 50%'는 2025년 9월에 없앤 옛 상한이었다(2026-12-25) */
function incentiveTargetText(c: CompanyProfile): string {
  return c.incentiveCard?.value ?? `${c.salary.entry.incentive.target}%·${incentiveMaxText(c)}`;
}

/** 앞 회사 이름 뒤에 붙는 말 */
function incentiveSubject(c: CompanyProfile): string {
  if (c.incentiveCard?.value) return "의 인센티브는 ";
  return c.incentiveBasis ? `의 인센티브 타깃은 ${c.incentiveBasis} ` : "의 인센티브 타깃은 기본급의 ";
}

/** 급여 공시를 옮긴 공공기관은 목표·상한 % 대신 공시된 1인 평균 성과상여금을 쓴다('1,056만원'). 아니면 null */
function officialBonus(c: CompanyProfile): string | null {
  const pay = getPublicPay(c.id);
  return pay && formatManwonKorean(Math.round(pay.years[0][3] / 10));
}

/** 표의 성과급 칸 — 공공기관은 '1인 평균 1,056만원', 상대 회사는 '타깃 10%·최대 20%'. 공공기관이 없는 짝은 종전 글자 그대로 */
function bonusCell(c: CompanyProfile, other: CompanyProfile): string {
  const own = officialBonus(c);
  if (own) return `1인 평균 ${own}`;
  if (c.incentiveCard?.value) return c.incentiveCard.value;
  const { target, max } = c.salary.entry.incentive;
  return officialBonus(other) ? `타깃 ${target}%·최대 ${max}%` : `${target}% / ${max}%`;
}

/** 앞이나 뒤가 급여 공시를 옮긴 공공기관인 짝의 '인센티브 구조' 뒤 문장 — 그 기관은 공시된 1인 평균 성과상여금, 상대 회사는 종전 식 그대로 */
function officialBonusText(a: CompanyProfile, b: CompanyProfile): string {
  const target = incentiveTargetText;
  const first = officialBonus(a)
    ? `의 성과급은 2025년 1인 평균 ${officialBonus(a)}이며,`
    : `${incentiveSubject(a)}${target(a)}이며,`;
  const second = officialBonus(b)
    ? `성과급이 2025년 1인 평균 ${officialBonus(b)}입니다.`
    : b.incentiveCard?.value ? `${target(b)}으로 봅니다.` : `${b.incentiveBasis ?? "인센티브 타깃"} ${target(b)} 수준으로 봅니다.`;
  return `${first} ${josa(b.name.ko, "은/는")} ${second}`;
}

/** 공공기관이 낀 짝 — 표의 '신입'은 성과급까지 받는 2년차 추정이라, 회사 쪽 제목에 있는 첫해 초임(알리오 공시)을 함께 적는다('한국철도공사 3,917만원'). 없으면 빈 문자열 */
function officialEntryPairs(a: CompanyProfile, b: CompanyProfile): string {
  const parts = [a, b].flatMap((c) => {
    const won = publicEntryWon(c.id);
    return won ? [`${c.name.ko} ${formatManwonKorean(Math.round(won / 10_000))}`] : [];
  });
  return parts.join(", ");
}

/** 두 회사의 인센티브 구조 비교 한 줄. */
function incentiveCompareText(a: CompanyProfile, b: CompanyProfile): string {
  // 지급률 보도가 없어 평균을 0 으로 비워 둔 회사(SK바이오사이언스)가 끼면 비중을 견주지 않는다 — '0%'나 '비중이 미미'는 사실이 아니다
  if ([a, b].some((c) => c.salary.entry.incentive.target > 0 && c.salary.entry.incentive.avgAmount === 0)) return "";
  const ai = incentiveAnalysis(a);
  const bi = incentiveAnalysis(b);
  if (ai.ratio === bi.ratio) {
    return `${josa(a.name.ko, "과/와")} ${b.name.ko} 모두 ${ai.text}으로 인센티브 구조가 유사합니다.`;
  }
  if (Math.abs(ai.ratio - bi.ratio) < 5) {
    return `두 회사 모두 비슷한 인센티브 비중(${ai.ratio}% vs ${bi.ratio}%)으로 보상 구조가 유사합니다.`;
  }
  const higher = ai.ratio > bi.ratio ? a : b;
  const lower = ai.ratio > bi.ratio ? b : a;
  const hRatio = ai.ratio > bi.ratio ? ai.ratio : bi.ratio;
  const lRatio = ai.ratio > bi.ratio ? bi.ratio : ai.ratio;
  return `${josa(higher.name.ko, "은/는")} 기본급 대비 인센티브 비중이 ${hRatio}%로 ${lower.name.ko}(${lRatio}%)보다 변동성이 큰 구조입니다. 성과에 따라 보상 격차가 벌어질 수 있습니다.`;
}

/** 워라밸 비교 문구. 근무시간·연차 사용률은 출처 없는 DB 입력값이라 '추정'을 붙인다(2026-12-25, 종전 '평균·실제'와 글자 수가 같아 줄 수는 그대로). */
function workLifeText(a: CompanyProfile, b: CompanyProfile): string {
  const ah = a.workLife.weeklyHours.real;
  const bh = b.workLife.weeklyHours.real;
  if (Math.abs(ah - bh) < 2) {
    return `추정 주당 실근무시간이 ${a.name.ko} ${ah}시간, ${b.name.ko} ${bh}시간으로 거의 비슷합니다.`;
  }
  const shorter = ah <= bh ? a : b;
  const longer = ah <= bh ? b : a;
  const diff = Math.abs(ah - bh);
  return `${shorter.name.ko}의 추정 실근무시간이 약 ${diff}시간 짧아 워라밸이 상대적으로 양호한 편이며, ${josa(longer.name.ko, "은/는")} 업무 강도가 높을 수 있습니다.`;
}

/** 재택 문장 끝 — '하이브리드로 운영됩니다'. '출근 중심·전면 재택'은 '으로'가 붙어 한 글자 길어지므로
 *  '… 방식입니다'로 끝내 문단 폭을 늘리지 않는다(광고 위 높이 증가 금지, 2026-09-25 실측). */
function remoteSentenceTail(label: string): string {
  return josaParticle(label, "으로/로") === "로" ? `${label}로 운영됩니다.` : `${label} 방식입니다.`;
}

/** 가장 가치 있는 복지 1~2개 추출 (value 기준). */
function topBenefits(c: CompanyProfile, n = 2): string[] {
  return [...c.benefits]
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .slice(0, n)
    .map((b) => b.title);
}

/** 원 단위 금액 표기 — 만원 미만 단위가 의미 있는 실질 시급 전용. */
function formatWon(amount: number): string {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}

/** 데이터 심층 비교에 쓰는 페어별 지표 묶음. 없는 지표는 null (추정 금지). */
interface DeepStats {
  aEntry: number;
  bEntry: number;
  aSenior: number;
  bSenior: number;
  aHourly: RealHourlyWage | null;
  bHourly: RealHourlyWage | null;
  /** 15년차 누적 세전 소득 (원). 직급 데이터 미비 시 null */
  aCum15: number | null;
  bCum15: number | null;
}

/**
 * 종합 판정문 — 회사 쌍마다 실제 데이터 조건에 따라 다른 결론이 나오도록 분기.
 * ① 연봉-실질시급 역전형 ② 초봉-시니어 교차형 ③ 신입동급-장기격차형
 * ④ 완전 동급형 ⑥ 전 구간 우세형 ⑦ 누적 동일형 ⑧ 누적 제한형.
 * 판정 근거 데이터가 없으면 null (추정 금지).
 */
function deepVerdictText(
  a: CompanyProfile,
  b: CompanyProfile,
  s: DeepStats
): string | null {
  const entryDiffPct = pct(
    Math.max(s.aEntry, s.bEntry),
    Math.min(s.aEntry, s.bEntry)
  );
  const salaryWinner = s.aEntry >= s.bEntry ? a : b;
  const seniorWinner = s.aSenior >= s.bSenior ? a : b;

  // ① 역전형 — 연봉 우위와 실질 시급 우위가 다른 회사
  if (s.aHourly && s.bHourly && entryDiffPct >= 3) {
    const hourlyWinner = s.aHourly.hourly >= s.bHourly.hourly ? a : b;
    if (hourlyWinner.id !== salaryWinner.id) {
      return `신입 영끌 연봉은 ${josa(salaryWinner.name.ko, "이/가")} 높지만, 주 실근무시간을 반영한 실질 시급은 ${josa(hourlyWinner.name.ko, "이/가")} 더 높습니다. 근무 강도까지 계산에 넣으면 단순 연봉 비교가 뒤집히는 조합입니다.`;
    }
  }

  // ② 교차형 — 초봉 우위와 시니어 연봉 우위가 갈림 (초봉 동률이면 제외)
  if (s.aEntry !== s.bEntry && seniorWinner.id !== salaryWinner.id) {
    let cumTail = "";
    if (s.aCum15 !== null && s.bCum15 !== null && s.aCum15 !== s.bCum15) {
      const cumWinner = s.aCum15 >= s.bCum15 ? a : b;
      cumTail = ` 15년 누적 세전 소득 기준으로는 ${josa(cumWinner.name.ko, "이/가")} 약 ${formatSalaryKorean(Math.abs(s.aCum15 - s.bCum15))} 앞섭니다.`;
    }
    return `초봉은 ${salaryWinner.name.ko}, 시니어 연봉은 ${josa(seniorWinner.name.ko, "이/가")} 앞서는 교차형 조합입니다. 초기 보상과 장기 상승 곡선 중 무엇을 우선할지에 따라 유불리가 갈립니다.${cumTail}`;
  }

  // ③ 신입동급-장기격차형 — 초봉은 3% 미만 격차인데 15년 누적은 1억 이상 벌어짐
  if (
    entryDiffPct < 3 &&
    s.aCum15 !== null &&
    s.bCum15 !== null &&
    Math.abs(s.aCum15 - s.bCum15) >= 100000000
  ) {
    const cumWinner = s.aCum15 >= s.bCum15 ? a : b;
    return `신입 시점 영끌 연봉은 사실상 동일하지만, 직급별 상승 곡선 차이로 15년 누적 세전 소득은 ${josa(cumWinner.name.ko, "이/가")} 약 ${formatSalaryKorean(Math.abs(s.aCum15 - s.bCum15))} 앞섭니다. 장기 근속을 전제할수록 격차가 커지는 조합입니다.`;
  }

  // ④ 동급형 — 연봉·실질 시급 격차 모두 3% 미만
  if (s.aHourly && s.bHourly && entryDiffPct < 3) {
    const hourlyDiffPct = pct(
      Math.max(s.aHourly.hourly, s.bHourly.hourly),
      Math.min(s.aHourly.hourly, s.bHourly.hourly)
    );
    if (hourlyDiffPct < 3) {
      return `${josa(a.name.ko, "과/와")} ${josa(b.name.ko, "은/는")} 신입 영끌 연봉과 실질 시급 격차가 모두 3% 미만으로 사실상 동급입니다. 이 조합에서는 연봉표보다 복지·재택 정책 같은 근무 조건이 실질적인 결정 변수가 됩니다.`;
    }
  }

  // ⑥·⑦·⑧ 누적 기반 판정
  if (s.aCum15 !== null && s.bCum15 !== null) {
    const diff = Math.abs(s.aCum15 - s.bCum15);
    const cumWinner = s.aCum15 >= s.bCum15 ? a : b;
    if (cumWinner.id === salaryWinner.id && diff >= 100000000) {
      const ahead = s.aSenior === s.bSenior ? "신입 연봉과 15년 누적에서" : "신입·시니어·15년 누적 전 구간에서";
      return `${ahead} ${josa(cumWinner.name.ko, "이/가")} 앞서는 조합으로, 세전 누적 격차가 약 ${formatSalaryKorean(diff)}까지 벌어집니다.`;
    }
    if (diff < 10000000) {
      return `15년 누적 세전 소득 격차가 1,000만원 미만으로, 장기 보상 총량은 사실상 동일한 조합입니다. 연봉 이외의 근무 조건이 결정 변수가 됩니다.`;
    }
    return `15년 누적 세전 소득은 ${josa(cumWinner.name.ko, "이/가")} 약 ${formatSalaryKorean(diff)} 앞서지만, 연 단위로 나누면 격차가 크지 않아 복지·워라밸 조건에 따라 체감 우위가 바뀔 수 있는 조합입니다.`;
  }

  return null;
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const pair = getComparePairBySlug(params.slug);
  if (!pair) return { title: "회사 비교를 찾을 수 없습니다" };
  const a = companyRepository.getById(pair.aId);
  const b = companyRepository.getById(pair.bId);
  if (!a || !b) return { title: "회사 비교를 찾을 수 없습니다" };

  // 1억 이상은 "1억 8,700만원" 억 단위 표기(formatSalaryKorean) — "18,700만원"은 SERP 가독성이 나쁘다 (META-06).
  // 1억 미만은 기존 "5,600만원" 문자열 그대로.
  const entryText = (won: number) =>
    won >= 100_000_000
      ? formatSalaryKorean(won)
      : `${Math.round(won / 10000).toLocaleString("ko-KR")}만원`;
  const aEntry = entryText(levelTotal(a, "entry"));
  const bEntry = entryText(levelTotal(b, "entry"));
  // 병기 사명(예: 마이크로소프트 (Microsoft)·삼성E&A (삼성엔지니어링)) 조합 5건은 ' | 머니샐러리' 포함 60자를 넘어 SERP에서 잘림 —
  // 핵심 키워드("A vs B 연봉 비교 2026")는 유지하고 뒤쪽 수식 구절만 생략. 60자 이내 페이지는 기존 타이틀 그대로.
  // 전면 최적화 (운영자 지시 2026-09-02)
  // 2027년에 처음 내는 짝(사람들이 찾는 짝 144개)은 해를 적지 않는다 — 새 쪽의 제목이 지난해로 시작하지 않게. 자료의 해는 설명에 있다(2027-01-02)
  const baseTitle = `${a.name.ko} vs ${b.name.ko} 연봉 비교${pair.demand ? "" : " 2026"}`;
  const hookTitle = `${baseTitle} — 초봉·직급별 어디가 높을까`;
  const title = `${hookTitle} | 머니샐러리`.length <= 60 ? hookTitle : baseTitle;

  return buildPageMetadata({
    title,
    description: `${a.name.ko} 신입 영끌 약 ${aEntry}, ${b.name.ko} 약 ${bEntry}. ${josa(a.name.ko, "과/와")} ${b.name.ko}의 신입·주니어·시니어 직급별 추정 연봉, 인센티브 구조, 워라밸, 복지를 2026년 기준으로 나란히 비교했습니다.`,
    path: `/salary-db/compare/${params.slug}`,
    keywords: [
      `${a.name.ko} ${b.name.ko}`,
      `${a.name.ko} vs ${b.name.ko}`,
      `${a.name.ko} ${b.name.ko} 연봉 비교`,
      `${b.name.ko} ${a.name.ko} 연봉`,
      `${a.name.ko} ${b.name.ko} 비교`,
      `${a.name.ko} 워라밸`,
      `${b.name.ko} 워라밸`,
    ],
  });
}

export default async function ComparePage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const pair = getComparePairBySlug(params.slug);
  // GSC 404 출혈 차단(7차): 화이트리스트 외 비교 슬러그 → /salary-db 메인 308
  if (!pair) permanentRedirect("/salary-db");
  const a = companyRepository.getById(pair.aId);
  const b = companyRepository.getById(pair.bId);
  if (!a || !b) permanentRedirect("/salary-db");

  const aEntry = levelTotal(a, "entry");
  const bEntry = levelTotal(b, "entry");
  const aSenior = levelTotal(a, "senior");
  const bSenior = levelTotal(b, "senior");
  const entryWinner = aEntry >= bEntry ? a : b;
  const seniorWinner = aSenior >= bSenior ? a : b;
  /** 신입과 시니어 모두 같은 회사가 높은가(동률 없음) */
  const sameWinner = aEntry !== bEntry && aSenior !== bSenior && entryWinner.id === seniorWinner.id;
  const aIndustry = industryLabelKo(a.industry);
  const bIndustry = industryLabelKo(b.industry);
  // 원문이 달라도('건설'·'엔지니어링') 화면 라벨이 같으면 같은 업종 — '건설·부동산과 건설·부동산 업종에 속한'이 되지 않게
  const sameIndustry = aIndustry === bIndustry;

  const aBench = getIndustryBenchmark(a);
  const bBench = getIndustryBenchmark(b);

  const aTopBenefits = topBenefits(a);
  const bTopBenefits = topBenefits(b);

  // ── 데이터 심층 비교 지표 — 페어마다 실제 값이 달라지는 고유 데이터 주입 ──
  // (413페이지 동일 템플릿 → thin content 판정 대응. 없는 지표는 행 자체를 생략)
  const aRank = getOverallRank(a);
  const bRank = getOverallRank(b);
  const aHourly = getRealHourlyWage(a);
  const bHourly = getRealHourlyWage(b);
  const aCum15 =
    getCumulativeIncome(a)?.find((p) => p.years === 15) ?? null;
  const bCum15 =
    getCumulativeIncome(b)?.find((p) => p.years === 15) ?? null;

  const entryDiffPct = pct(Math.max(aEntry, bEntry), Math.min(aEntry, bEntry));
  const hourlyWinner =
    aHourly && bHourly ? (aHourly.hourly >= bHourly.hourly ? a : b) : null;
  const hourlyReversal = !!(
    hourlyWinner &&
    entryDiffPct >= 3 &&
    hourlyWinner.id !== entryWinner.id
  );

  // 두 회사 모두 값이 없는 줄은 그리지 않는다
  const hasStock = [a, b].some((c) => (c.salary.entry.stock?.amount ?? 0) > 0);
  const hasSignOn = [a, b].some((c) => (c.salary.entry.signOn ?? 0) > 0);

  const ahead = leader(a, b);

  const verdict = deepVerdictText(a, b, {
    aEntry,
    bEntry,
    aSenior,
    bSenior,
    aHourly,
    bHourly,
    aCum15: aCum15?.cumulative ?? null,
    bCum15: bCum15?.cumulative ?? null,
  });

  const hasDeepSection = !!(
    (aRank && bRank) ||
    (aHourly && bHourly) ||
    (aCum15 && bCum15)
  );

  const officialEntries = officialEntryPairs(a, b);
  // 2026-12-25: 위 표·본문과 같은 값을 다시 묻던 다섯 문항(인센티브·재택·문화·업종 평균·전국 순위)을 뺐다.
  const faqItems = [
    {
      question: `${josa(a.name.ko, "과/와")} ${b.name.ko} 중 신입 연봉이 더 높은 곳은?`,
      answer: `신입 영끌 연봉(기본급+인센티브)은 ${a.name.ko} 약 ${formatSalaryKorean(
        aEntry
      )}, ${b.name.ko} 약 ${formatSalaryKorean(bEntry)}입니다. ${compareText(
        a.name.ko,
        aEntry,
        b.name.ko,
        bEntry
      )}.${officialEntries && ` 알리오에 공시된 첫해 초임은 ${officialEntries}입니다.`}`,
    },
    {
      question: `${josa(a.name.ko, "과/와")} ${b.name.ko} 시니어 연봉은 어디가 높나요?`,
      answer: `시니어(6~10년) 영끌 연봉은 ${a.name.ko} ${formatSalaryKorean(
        aSenior
      )}, ${b.name.ko} ${formatSalaryKorean(bSenior)} 수준으로 ${compareText(
        a.name.ko,
        aSenior,
        b.name.ko,
        bSenior
      )}.`,
    },
    {
      question: `${josa(a.name.ko, "과/와")} ${b.name.ko} 워라밸 비교는?`,
      answer: `추정 주당 실근무시간은 ${a.name.ko} ${a.workLife.weeklyHours.real}시간, ${b.name.ko} ${b.workLife.weeklyHours.real}시간입니다. 추정 연차 사용률은 ${a.workLife.vacation.usageRate}% vs ${b.workLife.vacation.usageRate}%입니다.`,
    },
  ];

  // 추정치가 같은 쪽(초봉 72쌍·시니어만 18쌍)까지 한 회사가 유리하다고 단정하지 않는다 — 도입문과 같은 규칙. 둘 다 같은 회사가 높으면 이름을 한 번만 적는다(2027-01-02, 문장은 짧아지기만 한다).
  const joinAdvice =
    aEntry === bEntry && aSenior === bSenior
      ? "초봉과 시니어 연봉 추정은 두 회사가 같습니다."
      : aSenior === bSenior
        ? `초봉을 우선시한다면 ${josa(entryWinner.name.ko, "이/가")} 유리하고, 시니어 연봉은 두 회사가 같습니다.`
        : sameWinner
          ? `초봉과 시니어 연봉 추정 모두 ${josa(entryWinner.name.ko, "이/가")} 더 높습니다.`
          : `${aEntry === bEntry ? "초봉은 두 회사가 같고" : `초봉을 우선시한다면 ${entryWinner.name.ko}`}, 장기 커리어와 시니어 연봉 상승을 본다면 ${josa(seniorWinner.name.ko, "이/가")} 유리할 수 있습니다.`;

  // 둘 다 대기업·공공기관이면 안정성으로 한쪽을 권하지 않는다 — 종전에는 근거 없이 늘 앞 회사를 가리켰다(2026-12-25). 문장은 짧아지기만 한다(광고 위)
  const isStable = (c: CompanyProfile) => c.tier === "conglomerate" || c.tier === "public";
  const stabilityAdvice =
    isStable(a) && isStable(b)
      ? ""
      : `, 안정성은 ${isStable(a) ? josa(a.name.ko, "을/를") : isStable(b) ? josa(b.name.ko, "을/를") : "두 회사 재무 상태를"}`;
  faqItems.push({
    question: `${a.name.ko} vs ${b.name.ko} 어디로 입사하는 게 좋을까요?`,
    answer: `${joinAdvice} 워라밸은 주당 실근무시간이 짧은 회사를${stabilityAdvice} 고려하세요.`,
  });

  // autoBreadcrumbLd는 중간 세그먼트 /salary-db/compare(인덱스 없음 → 308)를
  // 크럼으로 만들어 413페이지가 리다이렉트 URL을 가리켰음 — /salary/[amount]와
  // 동일하게 명시 items로 교체 (2026-07-06 감사)
  const breadcrumbItems = [
    { name: "홈", path: "/" },
    { name: "기업 연봉 DB", path: "/salary-db" },
    {
      name: `${a.name.ko} vs ${b.name.ko} 연봉 비교`,
      path: `/salary-db/compare/${params.slug}`,
    },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbLd(breadcrumbItems), faqLd(faqItems)]} />
      <CompareViewTracker companyIds={[a.id, b.id]} source="compare-page" />
      <div className="page-width pt-24 pb-3">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 이 두 곳이 내 회사가 아닐 때 — 고른 채로 고르는 쪽에 가서 하나만 바꾼다. 이동 경로와 제목 사이의 빈 띠(44px)에 얹혀 높이는 그대로다.
            표 제목 줄에 두면 위 광고와 24px 밖에 떨어지지 않아 광고를 잘못 누르기 쉽다 → 첫 화면 맨 위로 옮겼다(2026-12-29) */}
        <Link href={`/company/compare#${a.id}-vs-${b.id}`} className="absolute right-2 -top-3 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-[13px] font-semibold leading-5 text-link sm:right-4 lg:right-6">
          <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />회사 바꾸기
        </Link>
        {/* 두 회사가 하는 일의 그림 — 같은 띠의 왼쪽 빈자리. 둘의 그림이 같으면 하나만 */}
        <span aria-hidden="true" className="absolute left-4 -top-3 flex gap-2 sm:left-6 lg:left-8">
          {[...new Set([companyArt(a), companyArt(b)])].map((name) => <Art key={name} name={name} className="h-9 w-9" />)}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-navy dark:text-canvas-50 mb-3">
          {`${a.name.ko} vs ${b.name.ko} 연봉 비교`}
        </h1>
        <p className="text-[15px] leading-7 text-muted-blue dark:text-canvas-300 mb-6">
          {/* 머리글은 한 덩어리 글로 둔다. 값·굵은 글씨로 글 조각을 나누지 않는다 — 웹 글꼴이 도착할 때 조각이 줄 사이를 건너뛰면 화면 밀림(CLS)이 몇 배로 계산된다(2026-12-25).
              종전에는 동률일 때도 한쪽을 "더 높으며"로 단정해, 표에 같은 숫자가
              찍힌 비교 페이지 72곳이 본문과 모순됐다 (2026-09-06 전수검사). */}
          {[
            `${sameIndustry ? `${aIndustry} 업종 내` : `${josa(aIndustry, "과/와")} ${bIndustry} 업종에 속한`} ${a.name.ko}(${tierLabel(a)})${josaParticle(a.name.ko, "과/와")} ${b.name.ko}(${tierLabel(b)})의 직급별 추정 연봉·인센티브 구조·워라밸·복지를 나란히 비교합니다.`,
            // 둘 다 같은 회사가 높으면 한 문장으로 — 회사 이름을 두 번 되풀이하던 문장보다 늘 짧다(2026-12-25)
            ...(sameWinner
              ? [`신입·시니어 영끌 연봉 모두 ${entryWinner.name.ko}${josaParticle(entryWinner.name.ko, "이/가")} 높습니다.`]
              : [
                  aEntry === bEntry
                    ? aSenior === bSenior ? "신입 영끌 연봉이 같고" : "신입 영끌 연봉은 두 회사가 같고,"
                    : `신입 영끌 연봉 기준 ${entryWinner.name.ko}${josaParticle(entryWinner.name.ko, "이/가")} 더 높으며,`,
                  aSenior === bSenior
                    ? "시니어 기준도 동일합니다."
                    : `시니어 기준으로는 ${seniorWinner.name.ko}${josaParticle(seniorWinner.name.ko, "이/가")} 앞섭니다.`,
                ]),
            `${overallGapText(a, b)}.`,
          ].join(" ")}
        </p>

        <HomeTopAd />

        {/* 직급별 비교 표 */}
        <section className="my-6">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
            직급별 영끌 연봉 비교
          </h2>
          {/* 금액은 한 줄 — 금액 자릿수가 바뀌어도 줄이 늘어 아래 광고가 내려가지 않는다(2026-12-25) */}
          {/* 줄마다 두 회사의 막대가 가운데에서 바깥으로 달린다. 첫 화면에 걸치는 표라 처음 그림부터 움직이고("load"), 아래에서 올라오면 그때 한 번 */}
          <div role="table" aria-label="직급별 영끌 연봉 비교표" data-ms-still="" className="ms-big-cells overflow-hidden rounded-2xl border border-canvas-200 dark:border-canvas-700">
            <div role="row" data-ms-scene="load" className="grid grid-cols-3 bg-canvas-50 dark:bg-canvas-800 text-xs font-bold text-muted-blue dark:text-canvas-300">
              <div role="columnheader" className="px-3 py-3">직급</div>
              {[a, b].map((c) => (
                <div key={c.id} role="columnheader" className="relative px-3 py-3 text-center">
                  {/* 임원을 뺀 평균이 높은 쪽 — 위 문단의 마지막 문장과 같은 판정. 글자 위 여백에 얹혀 줄 높이는 그대로다 */}
                  {ahead === c && (
                    <span data-ms-late="" style={{ "--ms-late": "1500ms" } as CSSProperties} className="absolute inset-x-0 top-0 flex justify-center text-amber-500">
                      <Crown className="h-[13px] w-[17px]" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  )}
                  {c.name.ko}
                </div>
              ))}
            </div>
            {LEVELS.map(({ key, label }, i) => {
              const av = levelTotal(a, key);
              const bv = levelTotal(b, key);
              return (
                <div
                  key={key}
                  role="row"
                  data-ms-scene="load"
                  style={{ "--ms-i": i + 1, "--ms-late": "760ms" } as CSSProperties}
                  className="grid grid-cols-3 border-t border-canvas-100 dark:border-canvas-700 text-sm"
                >
                  {/* 좁은 화면에서 '(3~5/년)'처럼 갈라지지 않게 — 줄 수는 그대로다 */}
                  <div role="rowheader" className="break-keep px-3 py-3 font-medium text-navy dark:text-canvas-100">
                    {label}
                  </div>
                  <RaceCell own={av} other={bv} left />
                  <RaceCell own={bv} other={av} />
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-faint-blue">
            {/* 공공기관 짝의 문구는 52쪽 모두 320~1442px 전 폭에서 종전 문장보다 줄이 늘지 않는다(실측, 2026-12-25) — 길게 쓰면 GuideMidAd 가 16px 내려간다 */}
            {officialEntries
              ? `※ 성과급 포함 추정치. 알리오 공시 초임: ${officialEntries}`
              : "※ 영끌 연봉 = 기본급 + 평균 인센티브. 자체 추정치이며 부서·성과에 따라 다를 수 있습니다."}
          </p>
        </section>

        <GuideMidAd />

        {/* 상세 분석 (확장). 2027-01-02: 금액이 바뀌어 글자 폭이 달라져도 줄이 늘지 않도록(아래 광고가 내려가지 않게) 겹치는 낱말을 뺐다 — '신입 비교'의 '신입',
            '순위 격차'의 '순위', '15년 재직 가정 시' 등. 이 쪽의 문장을 다시 길게 쓸 때는 320~1442px 를 다시 잰다 */}
        <section className="my-8 prose prose-slate dark:prose-invert max-w-none text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50">
            상세 분석: {josa(a.name.ko, "과/와")} {b.name.ko}의 보상 격차는 어디서 오는가
          </h2>
          <p>
            <strong>신입 비교</strong> — 영끌 연봉은 {a.name.ko}{" "}
            {formatSalaryKorean(aEntry)}, {b.name.ko} {formatSalaryKorean(bEntry)},{" "}
            {compareText(a.name.ko, aEntry, b.name.ko, bEntry)}.
          </p>
          <p>
            <strong>시니어 비교</strong> — 6~10년 시니어급은 {a.name.ko}{" "}
            {formatSalaryKorean(aSenior)}, {b.name.ko} {formatSalaryKorean(bSenior)},{" "}
            {compareText(a.name.ko, aSenior, b.name.ko, bSenior)}. 신입 대비 상승률은{" "}
            {a.name.ko} {pct(aSenior, aEntry)}%, {b.name.ko} {pct(bSenior, bEntry)}% 수준입니다.
          </p>
          {/* incentiveBasis(현재 SK하이닉스만, 운영자 2026-11-22)가 없으면 세 식은 종전 글자('의 인센티브 타깃은 기본급의 '·' 타깃 '·
              '% 수준으로 봅니다.' — 회사가 밝힌 값이 아닌 추정이라 2026-12-25 '책정되어 있습니다'에서 줄였다)를 돌려준다.
              있으면 그 회사 숫자 앞에 '연봉'을 쓴다. 상한이 없는 회사는 '최대 N%' 대신 '상한 없음'이고 꼬리는 '으로 봅니다.'라 광고 위 폭이 종전보다 좁다. */}
          <p>
            <strong>인센티브 구조</strong> — {incentiveCompareText(a, b)} {a.name.ko}
            {officialBonus(a) || officialBonus(b) ? officialBonusText(a, b) : (
            <>
            {incentiveSubject(a)}{incentiveTargetText(a)}이며, {josa(b.name.ko, "은/는")}
            {b.incentiveCard?.value ? " " : b.incentiveBasis ? ` ${b.incentiveBasis} ` : " 타깃 "}
            {incentiveTargetText(b)}
            {b.incentiveCard?.value ? "으로 봅니다." : " 수준으로 봅니다."}
            </>
            )}
          </p>
          <p>
            {/* 연차 일수는 견주지 않는다(2026-12-25) — 회사가 밝힌 값이 아니라 DB 입력값이고, 법정 15일은 모든 회사에 같다 */}
            <strong>워라밸·근무 환경</strong> — {workLifeText(a, b)} 추정 연차 사용률은{" "}
            {a.workLife.vacation.usageRate}% vs {b.workLife.vacation.usageRate}%입니다.
            재택근무 정책은 {josa(a.name.ko, "이/가")} {REMOTE_LABEL[a.workLife.remoteWork.policy]}, {josa(b.name.ko, "은/는")}{" "}
            {remoteSentenceTail(REMOTE_LABEL[b.workLife.remoteWork.policy])}
          </p>
          <p>
            <strong>문화 참고 지표</strong> — DB에 입력된 값은 {a.name.ko}{" "}
            {a.culture.score}점, {b.name.ko} {b.culture.score}점(10점 만점)입니다. {a.name.ko}의
            핵심 키워드는 &apos;{a.culture.keywords.join(", ")}&apos;이며, {josa(b.name.ko, "은/는")} &apos;
            {b.culture.keywords.join(", ")}&apos;{josaParticle(b.culture.keywords.join(", "), "을/를")} 강조합니다. 본인 성향과 일치하는 문화 키워드를
            살펴보되 조사 출처·기간·표본이 확인되지 않은 참고값으로 보세요.
          </p>
        </section>

        <InArticleAd />

        {/* 데이터 심층 비교 — 페어마다 실제 값이 달라지는 고유 지표 4종.
            두 회사 모두 데이터가 있는 지표만 렌더 (없으면 행 생략, 추정 금지) */}
        {hasDeepSection && (
          <section className="my-8">
            <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
              데이터 심층 비교: 숫자로 보는 {a.name.ko} vs {b.name.ko}
            </h2>
            <div className="space-y-3">
              {aRank && bRank && (
                <div data-ms-scene="" className="relative p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700">
                  <Duel left={aRank.total + 1 - aRank.rank} right={bRank.total + 1 - bRank.rank} />
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    전국 연봉 순위
                  </p>
                  <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
                    {a.name.ko}{" "}
                    <strong className="text-electric">{aRank.rank}위</strong>
                    (상위 {aRank.topPercent}%) vs {b.name.ko}{" "}
                    <strong className="text-electric">{bRank.rank}위</strong>
                    (상위 {bRank.topPercent}%)
                    {aRank.rank !== bRank.rank
                      ? ` — 격차 ${Math.abs(aRank.rank - bRank.rank)}계단입니다.`
                      : " — 전국 순위가 나란히 붙어 있습니다."}
                  </p>
                  <p className="mt-1 text-xs text-faint-blue">
                    ※ 연봉 DB 보유 {aRank.total}개사를 신입 영끌 연봉(기본급+평균
                    인센티브) 기준으로 정렬한 순위입니다.
                  </p>
                </div>
              )}
              {aHourly && bHourly && (
                <div data-ms-scene="" className="relative p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700">
                  <Duel left={aHourly.hourly} right={bHourly.hourly} />
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    실질 시급 (실근무시간 반영)
                  </p>
                  <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
                    {a.name.ko}{" "}
                    <strong className="text-electric">
                      {formatWon(aHourly.hourly)}
                    </strong>
                    (주 {aHourly.weeklyRealHours}시간) vs {b.name.ko}{" "}
                    <strong className="text-electric">
                      {formatWon(bHourly.hourly)}
                    </strong>
                    (주 {bHourly.weeklyRealHours}시간).{" "}
                    {hourlyReversal && hourlyWinner
                      ? `연봉은 ${josa(entryWinner.name.ko, "이/가")} 높지만, 실근무시간을 반영한 시간당 보상은 ${josa(hourlyWinner.name.ko, "이/가")} 앞서는 역전 사례입니다.`
                      : `${compareText(a.name.ko, aHourly.hourly, b.name.ko, bHourly.hourly)}.`}
                  </p>
                  <p className="mt-1 text-xs text-faint-blue">
                    ※ 신입 영끌 연봉을 연간 실근무시간(주 실근무시간 × 52주)으로
                    나눈 값입니다.
                  </p>
                </div>
              )}
              {aCum15 && bCum15 && (
                <div data-ms-scene="" className="relative p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700">
                  <Duel left={aCum15.cumulative} right={bCum15.cumulative} />
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    15년 누적 세전 소득
                  </p>
                  <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
                    {a.name.ko} 약{" "}
                    <strong className="text-electric">
                      {formatSalaryKorean(aCum15.cumulative)}
                    </strong>{" "}
                    vs {b.name.ko} 약{" "}
                    <strong className="text-electric">
                      {formatSalaryKorean(bCum15.cumulative)}
                    </strong>
                    .{" "}
                    {Math.abs(aCum15.cumulative - bCum15.cumulative) < 10000000
                      ? "누적 격차가 1,000만원 미만으로 사실상 동일한 수준입니다."
                      : `${josa((aCum15.cumulative >= bCum15.cumulative ? a : b).name.ko, "이/가")} ${formatSalaryKorean(Math.abs(aCum15.cumulative - bCum15.cumulative))} 더 모읍니다.`}
                  </p>
                  <p className="mt-1 text-xs text-faint-blue">
                    ※ 직급별 평균 영끌 연봉을 연차 구간(신입 1~2년·주니어
                    3~5년·시니어 6~10년·리드 11~15년차)에 대입해 단순 합산한 세전
                    추정치입니다.
                  </p>
                </div>
              )}
              {verdict && (
                <div className="p-4 rounded-2xl bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700">
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    종합 판정
                  </p>
                  <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
                    {verdict}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 인센티브·주식 보상 구조 */}
        <section className="my-8">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
            인센티브{hasStock ? "·주식" : ""}{hasSignOn ? "·사인온" : ""} 구조 비교
          </h2>
          <div role="table" aria-label="인센티브 구조 비교표" className="overflow-hidden rounded-2xl border border-canvas-200 dark:border-canvas-700">
            <div role="row" className="grid grid-cols-3 bg-canvas-50 dark:bg-canvas-800 text-xs font-bold text-muted-blue dark:text-canvas-300">
              <div role="columnheader" className="px-3 py-3">항목</div>
              <div role="columnheader" className="px-3 py-3 text-center">{a.name.ko}</div>
              <div role="columnheader" className="px-3 py-3 text-center">{b.name.ko}</div>
            </div>
            <div role="row" className="grid grid-cols-3 border-t border-canvas-100 dark:border-canvas-700 text-sm">
              <div role="rowheader" className="break-keep px-3 py-3 font-medium text-navy dark:text-canvas-100">
                {officialBonus(a) || officialBonus(b) ? "성과급 수준" : "인센티브 타깃·최대"}
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {bonusCell(a, b)}
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {bonusCell(b, a)}
              </div>
            </div>
            <div role="row" className="grid grid-cols-3 border-t border-canvas-100 dark:border-canvas-700 text-sm">
              <div role="rowheader" className="px-3 py-3 font-medium text-navy dark:text-canvas-100">
                추정 인센티브 (신입)
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {a.salary.entry.incentive.avgAmount
                  ? formatSalaryKorean(a.salary.entry.incentive.avgAmount)
                  : "—"}
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {b.salary.entry.incentive.avgAmount
                  ? formatSalaryKorean(b.salary.entry.incentive.avgAmount)
                  : "—"}
              </div>
            </div>
            {hasStock && (
            <div role="row" className="grid grid-cols-3 border-t border-canvas-100 dark:border-canvas-700 text-sm">
              <div role="rowheader" className="px-3 py-3 font-medium text-navy dark:text-canvas-100">
                주식 보상
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {a.salary.entry.stock && a.salary.entry.stock.amount > 0
                  ? `${a.salary.entry.stock.type} ${formatSalaryKorean(a.salary.entry.stock.amount)} (${a.salary.entry.stock.vesting.replace(" years", "년")})`
                  : "—"}
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {b.salary.entry.stock && b.salary.entry.stock.amount > 0
                  ? `${b.salary.entry.stock.type} ${formatSalaryKorean(b.salary.entry.stock.amount)} (${b.salary.entry.stock.vesting.replace(" years", "년")})`
                  : "—"}
              </div>
            </div>
            )}
            {hasSignOn && (
            <div role="row" className="grid grid-cols-3 border-t border-canvas-100 dark:border-canvas-700 text-sm">
              <div role="rowheader" className="px-3 py-3 font-medium text-navy dark:text-canvas-100">
                사인온 보너스
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {a.salary.entry.signOn ? formatSalaryKorean(a.salary.entry.signOn) : "—"}
              </div>
              <div role="cell" className="px-3 py-3 text-center text-muted-blue dark:text-canvas-300">
                {b.salary.entry.signOn ? formatSalaryKorean(b.salary.entry.signOn) : "—"}
              </div>
            </div>
            )}
          </div>
        </section>

        {/* 업종 평균 대비 위치 */}
        {(aBench || bBench) && (
          <section className="my-8">
            <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
              업종 평균 대비 어디에 위치하나
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {aBench && (
                <div data-ms-scene="" className="relative p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700">
                  {/* 파란 줄이 이 회사, 회색 줄이 같은 업종의 다른 회사 평균 */}
                  <PairLines own={aEntry} average={aBench.averageEntry} className="inset-x-4 bottom-[4px]" />
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    {a.name.ko}
                  </p>
                  <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6">
                    {aIndustry} 업종 {aBench.sampleSize}개사 중 신입 영끌{" "}
                    <strong className="text-electric">{getIndustryRanking(a)?.myRank}위</strong>
                    <br />
                    {/* 자기 회사를 뺀 평균이라 두 회사의 값이 다르다 — '업종 평균'이면 같은 업종인데 숫자가 둘로 보인다 */}
                    타사 평균: {formatSalaryKorean(aBench.averageEntry)}
                  </p>
                </div>
              )}
              {bBench && (
                <div data-ms-scene="" className="relative p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700">
                  <PairLines own={bEntry} average={bBench.averageEntry} className="inset-x-4 bottom-[4px]" />
                  <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">
                    {b.name.ko}
                  </p>
                  <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6">
                    {bIndustry} 업종 {bBench.sampleSize}개사 중 신입 영끌{" "}
                    <strong className="text-electric">{getIndustryRanking(b)?.myRank}위</strong>
                    <br />
                    타사 평균: {formatSalaryKorean(bBench.averageEntry)}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 기업 문화·복지 비교 */}
        <section className="my-8">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
            기업 문화·복지 비교
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[a, b].map((c) => {
              const benefits = c === a ? aTopBenefits : bTopBenefits;
              return (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700"
                >
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-navy dark:text-canvas-50">
                    <Art name={companyArt(c)} lazy className="-my-1 -ml-2.5 -mr-1 h-7 w-7" />{c.name.ko}
                  </p>
                  <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6 mb-2">
                    문화 점수: <strong className="text-electric">{c.culture.score}/10</strong>{" "}
                    · {REMOTE_LABEL[c.workLife.remoteWork.policy]}
                  </p>
                  {c.culture.pros.length > 0 && (
                    <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6 mb-1">
                      <strong className="text-emerald-700 dark:text-emerald-400">장점</strong>:{" "}
                      {c.culture.pros.slice(0, 2).join(" · ")}
                    </p>
                  )}
                  {c.culture.cons.length > 0 && (
                    <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6 mb-1">
                      <strong className="text-rose-600 dark:text-rose-400">단점</strong>:{" "}
                      {c.culture.cons.slice(0, 2).join(" · ")}
                    </p>
                  )}
                  {benefits.length > 0 && (
                    <p className="text-xs text-muted-blue dark:text-canvas-300 leading-6 mt-2">
                      <strong>대표 복지</strong>: {benefits.join(" · ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <CalcResultAd />

        {/* 개별 회사 상세 링크 */}
        <section className="my-8">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
            각 회사 상세 연봉 보기
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[a, b].map((c) => (
              <Link
                key={c.id}
                href={`/salary-db/${c.id}`}
                className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors"
              >
                <Art name={companyArt(c)} lazy className="-my-1 -ml-2 -mr-1 h-10 w-10" />
                <span>
                  <span className="block text-sm font-bold text-navy dark:text-canvas-50">
                    {c.name.ko} 연봉 상세
                  </span>
                  <span className="block text-xs text-faint-blue">
                    직급별 실수령액·복지·워라밸
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-4 flex items-center justify-between gap-x-2 whitespace-nowrap text-sm">
            <Link href="/salary-db" className="text-electric font-bold hover:underline">
              ← 회사별 연봉 DB 전체 보기
            </Link>
            {/* 가장 좁은 화면에서는 뺀다 — 맨 위의 '회사 바꾸기'가 같은 곳으로 간다(줄이 늘면 아래 광고가 20px 내려간다) */}
            <Link href="/company/compare" className="text-electric font-bold hover:underline max-[343px]:hidden">
              다른 회사 비교 →
            </Link>
          </p>
        </section>

        {/* FAQ */}
        <section className="my-8">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">
            자주 묻는 질문
          </h2>
          <div className="space-y-4">
            {faqItems.map((faq, i) => (
              <div
                key={i}
                className="bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-5"
              >
                <h3 className="font-bold text-navy dark:text-canvas-50 text-sm mb-2">
                  Q. {faq.question}
                </h3>
                <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />

        {/* 관련 계산기 — 비교 페이지 방문자의 다음 액션 동선 (세션당 PV ↑) */}
        <RelatedCalculators
          currentPath={`/salary-db/compare/${params.slug}`}
          limit={4}
          title="비교한 연봉으로 시뮬레이션해보세요"
        />

        {/* 본문 끝·관련 계산기 직후 관련콘텐츠형 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <MultiplexAd />

        <div className="my-8">
          <ShareButtons
            title={`${a.name.ko} vs ${b.name.ko} 연봉 비교`}
            description={`${josa(a.name.ko, "과/와")} ${b.name.ko}의 직급별 영끌 연봉·복지·문화를 한눈에 비교`}
          />
        </div>
      </div>
    </>
  );
}
