// 용어 사전(/glossary)·Q&A(/qna) 공통 — 2026년과 2027년에 달라진 숫자를 한 표로.
// 두 layout 의 PageFooterAds(마지막 광고) 아래 {below} 자리(@below 병렬 라우트)에만 둔다. 광고 위로 옮기지 말 것.
// 목록 쪽은 전체 표, 용어·질문 쪽은 그 글이 다루는 주제(keyFigureTopics)의 줄만 보인다 — 상관있는 줄이 없으면 아무것도 그리지 않는다.
// 연도를 적은 사실만 담아 2027-01-01 전후 모두 맞다. 요율·금액은 정본 상수에서 만든다.
// 고용보험 1.0%: 대통령령 제37053호, 실업급여 상한 70,568원: 제37052호(모두 2026-12-31 공포, 2027-01-02 넣음).
//
// 상수가 아닌 두 줄의 근거 (2026-12-22 공포, 2027-01-01 시행):
// - 프리랜서 원천징수 2.2%(소득세 2% + 지방소득세 0.2%): 소득세법 제129조, 부칙 제16조 — 지급일 기준
//   https://www.law.go.kr/법령/소득세법/(22151,20261222)
// - 월세 세액공제 한도 1,400만원: 조세특례제한법 제95조의2, 부칙 제55조 — 지급일 기준
//   https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)
import Link from "@/components/AppLink";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import type { KeyFigureTopic } from "@/lib/keyFigureTopics";

const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`;
const percent = (rate: number, digits: number) => `${(rate * 100).toFixed(digits)}%`;

const EXAMPLE_MONTHLY_PAY = 3_000_000;
const HOURS_PER_DAY = 8;

const ROWS: { topic: KeyFigureTopic; label: string; y2026: string; y2027: string }[] = [
  {
    topic: "minimumWage",
    label: "최저임금 시급",
    y2026: won(MINIMUM_WAGE_2026.hourly),
    y2027: won(MINIMUM_WAGE_2027.hourly),
  },
  {
    topic: "minimumWage",
    label: "최저임금 월급 (209시간)",
    y2026: won(MINIMUM_WAGE_2026.monthly),
    y2027: won(MINIMUM_WAGE_2027.monthly),
  },
  {
    topic: "pension",
    label: "국민연금 본인 부담",
    y2026: percent(INSURANCE_RATES_2026.NATIONAL_PENSION, 2),
    y2027: percent(INSURANCE_RATES_2027.NATIONAL_PENSION, 1),
  },
  {
    topic: "pension",
    label: "월급 300만원의 국민연금",
    y2026: won(EXAMPLE_MONTHLY_PAY * INSURANCE_RATES_2026.NATIONAL_PENSION),
    y2027: won(EXAMPLE_MONTHLY_PAY * INSURANCE_RATES_2027.NATIONAL_PENSION),
  },
  {
    topic: "health",
    label: "건강보험 본인 부담",
    y2026: percent(INSURANCE_RATES_2026.HEALTH_INSURANCE, 3),
    y2027: `${percent(INSURANCE_RATES_2027.HEALTH_INSURANCE, 3)} (동결)`,
  },
  {
    topic: "health",
    label: "장기요양보험 (건강보험료의)",
    y2026: percent(INSURANCE_RATES_2026.LONG_TERM_CARE_RATIO, 2),
    y2027: percent(INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO, 2),
  },
  {
    topic: "unemployment",
    label: "고용보험 본인 부담",
    y2026: percent(INSURANCE_RATES_2026.EMPLOYMENT_INSURANCE, 1),
    y2027: percent(INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE, 1),
  },
  {
    topic: "unemployment",
    label: "실업급여 1일 하한액 (8시간)",
    y2026: won(unemploymentDailyLowerBound(HOURS_PER_DAY, MINIMUM_WAGE_2026)),
    y2027: won(unemploymentDailyLowerBound(HOURS_PER_DAY, MINIMUM_WAGE_2027)),
  },
  {
    topic: "unemployment",
    label: "실업급여 1일 상한액",
    y2026: won(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER),
    y2027: won(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER),
  },
  { topic: "freelance", label: "프리랜서 원천징수", y2026: "3.3%", y2027: "2.2%" },
  { topic: "rent", label: "월세 세액공제 대상 한도", y2026: "연 1,000만원", y2027: "연 1,400만원" },
];

const LINKS: { topics: readonly KeyFigureTopic[]; href: string; label: string }[] = [
  { topics: ["pension", "health"], href: "/social-insurance-rates-2027", label: "2027년 4대보험 요율" },
  { topics: ["minimumWage"], href: "/minimum-wage-2027", label: "2027년 최저임금과 월급" },
  { topics: ["pension", "health"], href: "/table/2027/monthly", label: "2027년 월급 실수령액 표" },
];

/** 표 아래 설명 — 그 줄이 있을 때만 */
const NOTES: { topic: KeyFigureTopic; text: string }[] = [
  { topic: "unemployment", text: "실업급여는 퇴사한 날이 기준입니다." },
  { topic: "freelance", text: "원천징수는 지급한 날이 기준이고, 의료보건 용역, 보험모집, 방문판매, 음료품 배달 소득은 2027년에도 3.3%를 뺍니다." },
  { topic: "rent", text: "월세 한도는 월세를 지급한 날이 기준입니다." },
];

/** topics 를 주지 않으면 전체 표(목록 쪽) */
export default function KeyFigures2027({ topics }: { topics?: readonly KeyFigureTopic[] }) {
  const has = (topic: KeyFigureTopic) => !topics || topics.includes(topic);
  const rows = ROWS.filter((row) => has(row.topic));
  if (rows.length === 0) return null;
  const notes = NOTES.filter((note) => has(note.topic)).map((note) => note.text);
  const links = LINKS.filter((link) => link.topics.some(has));
  return (
    <section
      aria-labelledby="key-figures-2027-title"
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-10"
    >
      <div className="rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900 p-5 sm:p-6">
        <h2
          id="key-figures-2027-title"
          className="text-lg font-black text-navy dark:text-canvas-50 mb-2"
        >
          2026년과 2027년, 달라지는 숫자
        </h2>
        <p className="text-sm leading-6 text-muted-blue dark:text-canvas-300 mb-4">
          2027년 1월 1일부터 달라진 금액과 요율입니다. 2026년에 일하거나 받은 돈은 2026년 칸을 보세요.
        </p>
        <div className="overflow-x-auto">
          <table className="ms-tight-table w-full tabular-nums">
            <caption className="sr-only">2026년과 2027년 기준 비교</caption>
            <thead>
              <tr>
                <th scope="col">항목</th>
                <th scope="col">2026년</th>
                <th scope="col">2027년</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{row.y2026}</td>
                  <td className="font-bold">{row.y2027}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {notes.length > 0 && (
          <p className="text-sm leading-6 text-muted-blue dark:text-canvas-300 mt-4">{notes.join(" ")}</p>
        )}
        {links.length > 0 && <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center font-bold text-electric underline underline-offset-4"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>}
      </div>
    </section>
  );
}
