// 회사별 성과급 한 표와 공공기관 경영평가 성과급 표(2026-12-26). 자료는 src/data/bonusSeason2027.ts, 세후는 여기서 셈한다.
import Link from "@/components/AppLink";
import { RowBar } from "@/components/motion/RowBar";
import {
  BONUS_SEASON_ANNUAL,
  BONUS_SEASON_GROUPS,
  BONUS_SEASON_NEWS,
  BONUS_SEASON_ROWS,
  BONUS_SEASON_UPDATED,
  PUBLIC_BONUS_ROWS,
  type BonusSeasonRow,
} from "@/data/bonusSeason2027";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import "@/components/guides/article.css";

const man = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만원`;
/** 연봉 6,000만원인 사람이 성과급(세전)을 받을 때 남는 돈 — 2027년 요율, 본인 1명 */
export const bonusNetAt60m = (gross: number) => calcBonusNet(BONUS_SEASON_ANNUAL, gross, 0, true, INSURANCE_RATES_2027).net;

/** 월 기본급 300만원일 때 지급률별 세후 — 표의 '환산표'가 여기로 온다 */
export const BONUS_CONVERT = [100, 200, 300, 400, 500, 700, 1000].map((percent) => ({ percent, net: man(bonusNetAt60m(30_000 * percent)) }));

const TH = "py-2.5 px-3 font-bold";
const TD = "py-2 px-3";
const LINK = "underline decoration-canvas-200 underline-offset-2 transition hover:text-electric";

/** 좁은 첫 칸에서 한 줄에 들어가지 않는 이름만 끊을 자리를 준다 */
const BREAKS: Readonly<Record<string, readonly [string, string]>> = {
  한화에어로스페이스: ["한화에어로", "스페이스"],
  HDC현대산업개발: ["HDC현대", "산업개발"],
};
const breakable = (name: string) => (BREAKS[name] ? <>{BREAKS[name][0]}<wbr />{BREAKS[name][1]}</> : name);

function NetCell({ net }: { net: BonusSeasonRow["net"] }) {
  if (net === "zero") return <>0원</>;
  if (net === "none") return <span className="font-normal text-faint-blue">기준 보도 없음</span>;
  if (net === "convert") return <a href="#bonus-convert" className={LINK}>환산표</a>;
  if ("calc" in net) return <Link href={net.calc} className={LINK}>계산기</Link>;
  return (
    <>
      {net.map(([label, gross]) => (
        <span key={gross} className="block">
          {man(bonusNetAt60m(gross))}
          {label && <span className="text-xs font-normal text-muted-blue"> ({label})</span>}
        </span>
      ))}
    </>
  );
}

export default function BonusSeasonTable() {
  const [y, m, d] = BONUS_SEASON_UPDATED.split("-").map(Number);
  return (
    <section className="mt-10" aria-labelledby="season-heading">
      <h2 id="season-heading" className="text-2xl sm:text-3xl font-black text-navy mb-2">
        회사별 성과급 — 가장 최근에 받은 비율과 날짜
      </h2>
      <p className="text-sm font-bold text-navy">마지막으로 바뀐 날: {y}년 {m}월 {d}일</p>
      <ul className="mb-4 mt-2 space-y-1 text-sm leading-6 text-muted-blue">
        {BONUS_SEASON_NEWS.map((item) => (
          <li key={item.url + item.date}>
            <strong className="text-navy">{item.date}</strong> — {item.text} (
            <a href={item.url} target="_blank" rel="nofollow noopener noreferrer" className={LINK}>{item.source}</a>)
          </li>
        ))}
      </ul>
      <div data-ms-copy="" className="ms-more-right overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
        {/* 휴대폰(폭 360~390)에서 옆으로 밀지 않고도 회사·비율·세후·받은 날까지 보이는 칸 너비 */}
        <table className="ms-tight-table w-full min-w-[520px] table-fixed text-xs [word-break:keep-all] sm:text-sm">
          <colgroup>
            <col className="w-[98px] sm:w-[24%]" />
            <col className="w-[116px] sm:w-[27%]" />
            <col className="w-[84px] sm:w-[18%]" />
            <col className="w-[62px] sm:w-[13%]" />
            <col />
          </colgroup>
          <thead>
            <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
              <th className={TH}>회사</th>
              <th className={TH}>받은 비율(무엇의 %)</th>
              <th className={TH}>세후 (연봉 6,000만원)</th>
              <th className={TH}>2026년 받은 날</th>
              <th className={TH}>2027년 발표</th>
            </tr>
          </thead>
          {BONUS_SEASON_GROUPS.map((group) => (
            <tbody key={group}>
              <tr>
                <th colSpan={5} scope="colgroup" className="bg-canvas-100 px-3 py-2 text-left text-xs font-black text-navy">{group}</th>
              </tr>
              {BONUS_SEASON_ROWS.filter((row) => row.group === group).map((row) => (
                <tr key={row.companies[0][0] + (row.scheme ?? "")} className="border-b border-canvas-200/60 align-top">
                  <td className={`${TD} font-bold`}>
                    {row.companies.map(([id, name], i) => (
                      <span key={id}>{i > 0 && "·"}<Link href={`/salary-db/${id}`} className={LINK}>{breakable(name)}</Link></span>
                    ))}
                    {row.scheme && ` ${row.scheme}`}
                  </td>
                  <td className={TD}>{row.rate}</td>
                  <td className={`${TD} font-black tabular-nums text-electric`}><NetCell net={row.net} /></td>
                  <td className={`${TD} tabular-nums`}>
                    <a href={row.sourceUrl} title={row.sourceLabel} target="_blank" rel="nofollow noopener noreferrer" className={LINK}>{row.paid}</a>
                  </td>
                  <td className={`${TD} text-xs text-muted-blue`}>{row.status}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-faint-blue">
        세후는 2027년 요율, 본인 1명, 다른 공제 없음으로 셈한 값입니다. 받은 날을 누르면 기사가 열립니다. &lsquo;보도&rsquo;라고 적힌 곳은 기사에 지급일이 없어 보도된 날을 적었습니다. 지급에 앞서 나온 기사의 날짜는 예정일입니다.
      </p>
      <p className="mt-2 text-xs leading-6 text-faint-blue">
        비율이 보도되지 않아 표에 없는 것은 우리은행(2025년 실적 몫), SK이노베이션 경영성과급, 삼성물산과 삼성E&amp;A의 OPI입니다. 세메스는 회사 발표 없이 노조가 OPI를 20%라고 밝혔습니다(2026년 12월 14일 보도). SK하이닉스 PS는 80%가 2월 5일, 남은 20%가 9월 22일에 나왔습니다(아이뉴스24 2026년 9월 29일).
      </p>
    </section>
  );
}

const PUBLIC_TOP = Math.max(...PUBLIC_BONUS_ROWS.map((row) => row.paid2025));
const GRADE: Readonly<Record<string, string>> = { S: "탁월(S)", A: "우수(A)", B: "양호(B)", C: "보통(C)", D: "미흡(D)", E: "아주 미흡(E)" };

export function PublicBonusTable() {
  return (
    <section className="mt-10" aria-labelledby="public-heading">
      <h2 id="public-heading" className="text-2xl sm:text-3xl font-black text-navy mb-2">공공기관은 6월 평가가 성과급을 정합니다</h2>
      <p className="text-sm text-muted-blue mb-4 leading-relaxed">
        공기업과 준정부기관의 경영평가는 법에 따라 해마다 6월 20일까지 끝나고, 보통(C) 이상만 성과급을 받습니다. 아래 등급은 2026년 6월 19일에 나온 2025년도 결과로 2026년에 받는 몫을 정합니다. 금액은 알리오에 공시된 1인당 결산 값입니다.
      </p>
      {/* 줄 뒤의 막대는 가장 많이 준 기관을 가득으로 본 2025년 1인당 금액 */}
      <div data-ms-copy="" className="ms-bars ms-more-right overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
        <table data-ms-still="" className="ms-tight-table w-full text-sm min-w-[560px]">
          <thead>
            <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
              <th className={TH}>기관</th>
              <th className={TH}>2025년 1인당 금액</th>
              <th className={TH}>2024년</th>
              <th className={TH}>세후(연봉 6,000만원)</th>
              <th className={TH}>2025년도 등급</th>
            </tr>
          </thead>
          <tbody>
            {PUBLIC_BONUS_ROWS.map((row) => (
              <tr key={row.id} data-ms-scene="" className="border-b border-canvas-200/60">
                <td className={`${TD} relative font-bold`}><RowBar value={row.paid2025 / PUBLIC_TOP} /><Link href={`/salary-db/${row.id}`} className={LINK}>{row.name}</Link></td>
                <td className={`${TD} font-black tabular-nums text-electric`}>{man(row.paid2025)}</td>
                <td className={`${TD} tabular-nums text-faint-blue`}>{row.paid2024 === 0 ? "0원" : man(row.paid2024)}</td>
                <td className={`${TD} tabular-nums`}>{man(bonusNetAt60m(row.paid2025))}</td>
                <td className={TD}>{GRADE[row.grade]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-faint-blue">
        산업은행 3,998만원, 수출입은행 3,831만원, 기업은행 1,744만원은 자체성과급까지 묶은 1인당 성과상여금(2025년 결산)이라 위 금액과 견줄 수 없습니다.
      </p>
    </section>
  );
}
