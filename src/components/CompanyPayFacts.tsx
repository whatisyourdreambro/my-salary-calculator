// 회사 페이지(/salary-db/[id])의 마지막 광고 아래 첫 블록 — 회사마다 찾아 확인한 초봉·성과급·임금협상·평균 급여(src/data/companyPay/below.ts, 2026-12-27).
// ★ CompanyBelowAdsBlocks 에서만 쓴다(광고 위에 두지 말 것). 이름을 …Ads 로 끝내지 않는다 — 광고 인접 검사(adUnitAdjacency)가 광고로 센다.
// 바깥 태그가 aside 인 이유는 CompanyNextSteps 와 같다 — 형제 section·div 의 순번을 밀지 않는다.
// 성과급 한 줄(companyBonusLines.ts)이 있는 회사는 그 세후 금액을 마지막 소제목으로 함께 그린다 — CompanyBonusLine 을 따로 두면 같은 지급률을 두 번 말한다.
import Link from "@/components/AppLink";
import type { CompanyBonusLine } from "@/data/companyBonusLines";
import type { CompanyPayBelowNotes } from "@/data/companyPay/types";

interface Props {
  name: string;
  notes: CompanyPayBelowNotes;
  bonusLine?: CompanyBonusLine;
}

const TITLE = "text-base font-bold text-navy dark:text-canvas-50";
const TEXT = "mt-1 text-sm leading-7 text-muted-blue dark:text-canvas-300";

/** 휴대폰에서 '100%를'이 % 뒤에서 잘려 '를'만 다음 줄로 가지 않게 그 낱말을 붙여 둔다 */
const keepPercent = (text: string) =>
  text.split(/(\S*%[가-힣]\S*)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

export default function CompanyPayFacts({ name, notes, bonusLine }: Props) {
  // 좁은 화면에서는 쉼표 뒤에서 줄이 바뀌게 두 덩어리로 나눈다
  const [subject, basis] = [`${name} ${notes.topics.join("·")},`, "보도와 공시로 확인한 것"];
  const sources = [
    ...notes.sources,
    ...(bonusLine?.sources ?? []).filter(({ url }) => !notes.sources.some((source) => source.url === url)),
  ];
  return (
    <aside data-msy-module="company-pay-facts" aria-label={`${subject} ${basis}`} className="mx-auto my-10 max-w-5xl px-4 sm:px-6 lg:px-8">
      <h2 className="mb-4 text-lg font-black text-navy dark:text-canvas-50">
        <span className="inline-block">{subject}</span> <span className="inline-block">{basis}</span>
      </h2>
      <div className="grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
        {notes.points.map((point) => (
          <div key={point.title}>
            <h3 className={TITLE}>{point.title}</h3>
            <p className={TEXT}>{keepPercent(point.text)}</p>
          </div>
        ))}
        {bonusLine && (
          <div>
            <h3 className={TITLE}>{bonusLine.title}</h3>
            <p className={TEXT}>{keepPercent(bonusLine.text)}</p>
            <p className="mt-2 text-sm">
              <Link href={bonusLine.link.href} className="font-bold text-electric underline underline-offset-2">
                {bonusLine.link.label}
              </Link>
            </p>
          </div>
        )}
      </div>
      <p className="mt-4 text-xs leading-6 text-faint-blue">
        {bonusLine && bonusLine.examples.length > 0 && "세후 금액은 2027년 세율과 보험료율로 셈한 값입니다(본인 1명, 다른 공제 없음, 연말정산까지). "}
        확인 {notes.checkedOn} · 출처:{" "}
        {sources.map((source, i) => (
          <span key={source.url}>
            {i > 0 && " · "}
            <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </aside>
  );
}
