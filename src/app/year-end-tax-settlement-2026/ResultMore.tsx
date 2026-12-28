// src/app/year-end-tax-settlement-2026/ResultMore.tsx
//
// '연말정산 결과 보는 법'의 긴 글 — 마지막 광고(MultiplexAd) 아래에만 렌더한다 (2026-12-27).
// 안 했을 때, 퇴사·이직·신입·아르바이트, 5월 신고와 경정청구, 성과급, 영수증의 나머지 칸, 셈한 방법과 출처. 금액은 yearEndResult2026.ts.
//
// 출처 원문 (모두 2026-12-27 에 열어 봄)
//   소득세법 [시행 2027. 1. 1.] 법률 제22151호 — §14③2(일용 분리과세)·§61②(기부금 10년 이월)·§70①(5월 1~31일)·§73②④(신고해야 하는 사람)·
//     §86(1천원 미만)·§134③·§136①2(상여)·§137①③④·§138·§139·§140①·§143. 같은 조문의 종전 판(시행 2026. 7. 1.)과 견줘 이 쪽에서 쓰는 항은 같다.
//     자녀세액공제 나이는 법률 제21548호 부칙 제2조(2026년 9세 이상, 2017년생은 경과 규정에서 빠져 13세부터)
//   같은 법 시행령 [시행 2026. 12. 3.] §20①3(일용 = 한 곳 3개월 미만, 건설 1년)·§194①③④(80·120% 선택)·별표 2 <개정 2026. 2. 27.>(간이세액표), 시행규칙 [시행 2026. 7. 1.] §92, 별지 제24호서식(1)·제37호서식(1)
//   국세기본법 [시행 2027. 1. 1.] 법률 제22143호 — §45의2①③⑤(납부기한부터 5년, 2개월 안에 답)·§47의2①2(20%)·§47의3①(10%·40%)·§47의4, 시행령 §27의4(하루 10만분의 22)
//   지방세법 [시행 2026. 7. 1.] §103의13④(소득세법 준용)·§103의15①(결정세액의 10%)
//   국세청 「2026년 귀속 근로자를 위한 연말정산 안내」 — 3쪽(80·100·120%), 4쪽(서류를 안 낸 사람), 16쪽(세액명세 보기, 분납), 17쪽(경정청구, 가산세), 19쪽(중도 입사)
//   국세청 「2026년 연말정산 신고안내」 책자 쪽수 — 7(자녀 원천징수), 27(분납), 75(일용), 76(성과급 귀속), 84·86(합산·미제출), 236~239(서식 개정안)
//   국세청 「2026년 귀속 연말정산 세법 문답」 — 연말정산 방법 2·4·5·6번, 신용카드 12번(입사 전 지출), 「키워드 연말정산」 41번(성과급 귀속 보기)
//   국세청 상담센터 '연말정산 분납' 문답, 보도자료 2026-05-14(공제 실수는 5월 신고로), 2026-12-16(일정, 자녀세액공제 나이)
//   국세청 일용근로소득 안내(cntntsId=7863) — 1,000원 기준은 한 번에 주는 돈으로 본다(여러 날 치면 더한다), 3개월 이상 일하기로 했으면 먼저 그만둬도 일반근로자
//   퇴사할 때 한 정산의 경정청구 기한 = 국세기본법 §45의2⑤(연말정산세액의 납부기한부터 5년) + 소득세법 §128①(뗀 달의 다음 달 10일)
//   소득세법 §129①3(인적용역 3% → 2%, 법률 제22151호 부칙 §16: 2027년 1월 1일 뒤에 주는 돈부터. 보험모집·방문판매·음료 배달·의료보건은 3% 그대로), §164①(지급명세서 3월 10일)
import Link from "@/components/AppLink";
import {
  BASE_PERSON,
  BASE_WITHOUT_PAPERS,
  BONUS_TAX,
  FORMER_DETERMINED,
  FORMER_WITHHELD,
  MORE_EXAMPLE,
  MORE_WHOLE_YEAR,
  REFUND_EXAMPLE,
  ZERO_TAX_SALARY_MANWON,
  bonusWithheld,
  num,
  won,
} from "@/lib/yearEndResult2026";

const H2 = "text-xl font-black text-navy mb-3 scroll-mt-28";
const H3 = "text-base font-bold text-navy mt-6 mb-1";
const P = "mt-2 text-sm leading-7 text-muted-blue";
const LINK = "font-bold text-electric hover:underline";

function TextTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
      <table className="ms-tight-table w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-canvas-100 text-navy">
            {head.map((cell, i) => (
              <th key={i} scope="col" className="px-4 py-2 text-left font-bold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-canvas-200 align-top">
              <th scope="row" className="border-0 bg-transparent px-4 py-2 text-left text-sm font-bold text-navy sm:whitespace-nowrap">
                {row[0]}
              </th>
              {row.slice(1).map((cell, i) => (
                <td key={i} className="break-keep border-0 px-4 py-2 text-sm text-muted-blue tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TOC = [
  ["skip", "안 하면"],
  ["leave", "퇴사·이직"],
  ["new-hire", "신입사원"],
  ["part-time", "아르바이트"],
  ["fix", "5월 신고와 경정청구"],
  ["split", "나눠 내기"],
  ["bonus", "성과급"],
  ["receipt", "영수증 받는 곳"],
  ["lines", "나머지 칸"],
] as const;

const SOURCES: [string, string][] = [
  ["소득세법(법률 제22151호)", "https://www.law.go.kr/법령/소득세법/(22151,20261222)"],
  ["소득세법 시행령 별표 2(근로소득 간이세액표)", "https://www.law.go.kr/법령별표서식/(소득세법시행령,별표2)"],
  ["소득세법 시행규칙 별지 제24호서식", "https://www.law.go.kr/법령별표서식/(소득세법시행규칙,서식24)"],
  ["국세기본법(법률 제22143호)", "https://www.law.go.kr/법령/국세기본법/(22143,20261222)"],
  ["지방세법", "https://www.law.go.kr/법령/지방세법"],
  ["국세청 2026년 귀속 근로자용 안내문(PDF)", "https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=82e64c44b16dc190b1b013be62e93791"],
  ["국세청 2026년 연말정산 신고안내(압축 파일)", "https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=b90a370fd43876bc1cd981fcc66f2928"],
  ["국세청 연말정산 세법 문답(한글 파일)", "https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=6a4931731680cc5acb4cc633989fa686"],
  ["국세청 연말정산 용어 풀이(한글 파일)", "https://www.nts.go.kr/comm/nttFileDownload.do?fileKey=83e513cfc409857b504d37f6740e4102"],
  ["국세청 분납 문답", "https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=1441&ctgId=CTG12055"],
  ["국세청 일용근로소득 안내", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7863"],
  ["국세청 2026년 5월 14일 안내", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1351098"],
  ["국세청 2026년 12월 16일 안내", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780"],
];

const A = BASE_PERSON;
const B = BASE_WITHOUT_PAPERS;

export default function ResultMore() {
  return (
    <div className="mt-10 max-w-4xl">
      <nav aria-label="바로 찾기" className="text-sm leading-7 text-muted-blue">
        <span className="font-bold text-navy">바로 찾기</span>{" "}
        {TOC.map(([id, label], i) => (
          <span key={id}>
            {i > 0 ? " · " : ""}
            <a href={`#${id}`} className={`whitespace-nowrap ${LINK}`}>
              {label}
            </a>
          </span>
        ))}
      </nav>

      <section className="mt-8" aria-labelledby="skip">
        <h2 id="skip" className={H2}>연말정산을 안 하면</h2>
        <p className={P}>
          벌금은 없지만 공제가 빠져 세금이 늘어납니다. 직원이 소득·세액 공제신고서를 내지 않아도 회사는 2월분 월급을 줄 때 정산하고, 본인
          기본공제 150만원과 표준세액공제 13만원만 넣습니다(소득세법 제137조 제3항). 부양가족이 없고 총급여 5,000만원, 카드 2,000만원인
          사람이라면 이만큼 달라집니다.
        </p>
        <TextTable
          caption="공제신고서를 낸 사람과 안 낸 사람의 2026년 귀속 결과"
          head={["", "서류를 낸 사람", "안 낸 사람"]}
          rows={[
            ["결정세액", won(A.determined), won(B.determined)],
            ["기납부세액", won(A.current), won(B.current)],
            ["결과(지방소득세 포함)", `${won(-A.total)} 환급`, `${won(B.total)} 추가 납부`],
          ]}
        />
        <p className={P}>
          근로소득공제와 근로소득세액공제는 서류를 안 내도 들어갑니다. 안 낸 사람의 금액은 국세청 안내대로 국민연금과 건강보험료 공제까지 뺀
          값이라, 회사가 이 보험료를 넣어 정산하면 차이가 줄어듭니다. 빠진 공제는 아래의 5월 신고나 경정청구로 돌려받습니다.
        </p>
        <h3 className={H3}>회사가 연말정산을 안 했다면</h3>
        <p className={P}>
          세무서가 대신 정산하고 그 세금을 회사에서 걷습니다(소득세법 시행규칙 제92조). 이때는 직원도 5월에 종합소득세를 직접 신고해야
          합니다(소득세법 제73조 제4항).
        </p>
      </section>

      <section className="mt-10" aria-labelledby="leave">
        <h2 id="leave" className={H2}>퇴사했거나 이직했다면</h2>
        <p className={P}>
          <strong className="text-navy">재취업하지 않은 사람</strong>은 퇴사한 달의 월급에서 정산이 끝났습니다(소득세법 제137조 제1항).
          그때 서류를 안 냈다면 다음 해 5월에 나머지 공제를 넣어 신고합니다. 2026년에 퇴사했다면 2027년 5월 1~31일입니다.
          카드·의료비·보험료·교육비는 회사에 다니는 동안 쓴 돈만 됩니다. 영수증의 결정세액이 0원이면 더 돌려받을 세금이 없어 신고하지 않아도 됩니다(국세청 문답).
        </p>
        <p className={P}>
          <strong className="text-navy">이직한 사람</strong>은 전 직장 원천징수영수증을 새 회사에 내서 합칩니다(제138조). 회사마다 따로
          정산하고 끝냈다면 5월에 두 급여를 합쳐 신고해야 합니다. 신고하지 않으면 덜 낸 세금에 무신고가산세 20%와 하루 0.022%의
          납부지연가산세가 붙습니다(국세기본법 제47조의2·제47조의4). 서류와 순서는{" "}
          <Link href="/year-end-tax-mid-resign" className={LINK}>
            중도퇴사자 연말정산
          </Link>
          에 있습니다.
        </p>
        <h3 className={H3}>이직한 해의 72번과 추가 납부</h3>
        <p className={P}>
          72번에는 전 직장이 뗀 세금이 아니라 전 직장의 결정세액이 적힙니다. 위 예시라면 {won(FORMER_WITHHELD)}이 아니라{" "}
          {won(FORMER_DETERMINED)}입니다. 나머지는 퇴사할 때 돌려받았기 때문입니다. 두 회사가 한 해 동안 뗀 세금은 모두{" "}
          {won(MORE_EXAMPLE.determined - MORE_WHOLE_YEAR)}으로 결정세액 {won(MORE_EXAMPLE.determined)}보다 {won(-MORE_WHOLE_YEAR)} 많습니다.
          2월에 내는 돈은 먼저 돌려받은 돈의 일부라, 한 해로 보면 손해가 아닙니다.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="new-hire">
        <h2 id="new-hire" className={H2}>신입사원의 첫 연말정산</h2>
        <p className={P}>
          입사한 날부터 12월 31일까지 받은 급여만 정산합니다. 카드·의료비·보험료·교육비·주택자금 공제는 입사한 뒤에 쓴 돈만 됩니다.
          국민연금보험료·연금저축·기부금은 입사 전에 낸 것도 됩니다(국세청 문답). 그해에 다른 회사에서 받은 급여가 있으면 이직한 사람과
          같습니다.
        </p>
        <p className={P}>
          부양가족이 없는 사람은 서류를 하나도 안 내도 한 해 총급여 {num(ZERO_TAX_SALARY_MANWON)}만원까지 결정세액이 0원입니다. 월급 250만원이면 8월,
          300만원이면 9월 이후에 입사한 사람이 여기에 듭니다. 매달 뗀 세금을 모두 돌려받습니다.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="part-time">
        <h2 id="part-time" className={H2}>아르바이트는 세 가지로 갈립니다</h2>
        <TextTable
          caption="아르바이트의 연말정산"
          head={["근무 형태", "연말정산"]}
          rows={[
            [
              "일용근로자",
              "일한 날이나 시간으로 받고 한 곳에서 3개월(건설업은 1년) 미만으로 일하는 사람입니다. 받을 때 뗀 세금으로 끝나 연말정산이 없습니다. 일당 15만원까지는 떼는 세금이 없습니다. 하루치씩 받으면 187,000원까지 없지만, 여러 날 치를 한 번에 받으면 그 세금을 더해 1,000원 이상일 때 빠집니다.",
            ],
            ["한 곳에서 3개월 이상", "직원과 똑같이 회사가 정산합니다. 3개월 이상 일하기로 하고 먼저 그만둔 사람도 같습니다."],
            ["3.3%를 떼고 받음", "사업소득이라 연말정산이 없습니다. 5월에 종합소득세로 신고합니다. 2027년 1월부터 받는 돈은 대부분 2.2%로 낮아집니다(소득세법 제129조)."],
          ]}
        />
        <p className={P}>
          근거: 소득세법 제14조 제3항 제2호, 같은 법 시행령 제20조, 국세청 2026년 연말정산 신고안내 75쪽과 일용근로소득 안내.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="fix">
        <h2 id="fix" className={H2}>5월 신고와 경정청구</h2>
        <p className={P}>
          5월에는 홈택스의 &lsquo;세금신고 → 종합소득세 신고 → 근로소득 신고 → 정기신고&rsquo;에서 빠진 공제를 넣습니다. 국세청은
          2026년에 신고기한부터 30일 안에 본인 계좌로 환급하고, 지방소득세는 그 뒤 4주 안에 지방자치단체가 준다고 안내했습니다. 공제를
          잘못 받은 사람도 이때 고치면 가산세가 없습니다. 그냥 두면 덜 낸 세금의 10%(부정한 방법이면 40%)와 하루 0.022%가 붙을 수
          있습니다.
        </p>
        <p className={P}>
          5월을 놓쳤다면 같은 화면의 &lsquo;경정청구&rsquo;를 씁니다. 세무서는 2개월 안에 결과를 알려 줍니다(국세기본법 제45조의2).
        </p>
        <TextTable
          caption="경정청구의 마지막 날"
          head={["누구", "마지막 날"]}
          rows={[
            ["2026년 귀속, 2027년 2월에 정산한 사람", "2032년 3월 10일. 회사가 그 세금을 내는 기한(보통 2027년 3월 10일)부터 5년입니다."],
            ["2026년에 퇴사하고 재취업하지 않은 사람", "마지막 월급을 받은 달의 다음 달 10일부터 5년이라 더 빨리 끝납니다. 2026년 8월에 받았다면 2031년 9월 10일입니다."],
            ["2026년 귀속, 5월에 신고한 사람", "2032년 5월 31일. 신고기한부터 5년입니다."],
            ["2021년 귀속, 2022년 2월에 정산한 사람", "2027년 3월 10일"],
          ]}
        />
        <p className={P}>
          빠진 공제가 얼마인지는 공제별 계산기로 봅니다:{" "}
          <Link href="/credit-card-deduction-2026" className={LINK}>신용카드</Link> ·{" "}
          <Link href="/medical-tax-credit-2026" className={LINK}>의료비</Link> ·{" "}
          <Link href="/rent-tax-credit-2026" className={LINK}>월세</Link> ·{" "}
          <Link href="/donation-tax-credit-2026" className={LINK}>기부금</Link> ·{" "}
          <Link href="/calc/dependent-check" className={LINK}>부양가족</Link>
        </p>
      </section>

      <section className="mt-10" aria-labelledby="split">
        <h2 id="split" className={H2}>분납: 추가 납부를 나눠 내기</h2>
        <p className={P}>
          더 낼 소득세가 10만원을 넘으면 2월분부터 4월분 월급까지 나눠 낼 수 있습니다(소득세법 제137조 제4항). 위 예시의{" "}
          {won(MORE_EXAMPLE.due)}이면 한 달에 27만 5천원쯤입니다. 신청은 회사에 합니다. 공제신고서에 &lsquo;분납신청 여부&rsquo; 칸이 있고,
          이미 냈다면 급여 담당자에게 말하세요. 지방소득세를 떼는 방법도 소득세법을 따릅니다(지방세법 제103조의13 제4항).
        </p>
        <p className={P}>
          나눠 내는 동안 퇴사하면 남은 금액이 퇴사할 때 한 번에 빠집니다(국세청 문답). 더 낼 세금이 그달 월급보다 많으면 넘는 만큼은 다음 달
          월급에서 빠집니다(소득세법 제139조).
        </p>
        <p className={P}>
          4월분 월급에서는 건강보험료도 정산합니다. 연말정산에서 더 내는 세금과는 다른 돈입니다. 얼마가 왜 빠지는지는{" "}
          <Link href="/health-insurance-2026" className={LINK}>건강보험료 정산 안내</Link>에 있습니다.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="bonus">
        <h2 id="bonus" className={H2}>성과급은 연말정산에서 어떻게 되나</h2>
        <p className={P}>
          성과급도 근로소득이라 월급과 합쳐 한 번에 정산합니다. 영수증에서는 14번 &lsquo;상여&rsquo;에 금액이, 73번 기납부세액에 받을 때 뗀
          세금이 들어 있습니다. 같은 해의 소득이면 한 해 세금은 같고, 받은 달에 따라 먼저 떼는 세금만 다릅니다. 부양가족이 없고 총급여
          5,000만원인 사람이 성과급 1,000만원을 더 받았을 때의 소득세입니다.
        </p>
        <TextTable
          caption="성과급 1,000만원을 1월과 12월에 받았을 때의 소득세"
          head={["", "1월에 받음", "12월에 받음"]}
          rows={[
            ["받을 때 뗀 세금", won(bonusWithheld(1)), won(bonusWithheld(12))],
            ["성과급에 붙는 한 해 세금", won(BONUS_TAX), won(BONUS_TAX)],
            ["정산에서 돌아오는 돈", won(bonusWithheld(1) - BONUS_TAX), won(bonusWithheld(12) - BONUS_TAX)],
          ]}
        />
        <p className={P}>
          지급대상기간이 정해지지 않은 성과급으로 계산했습니다(소득세법 제136조 제1항 제2호). 1월에 받으면 그만큼을 매달 받는 것처럼 세금을
          떼기 때문에 많이 빠졌다가 돌아옵니다.
        </p>
        <h3 className={H3}>1~2월에 받은 성과급은 어느 해 소득인가</h3>
        <p className={P}>
          입금한 날이 아니라 금액을 정하는 방식으로 가릅니다. 이익이나 매출 같은 숫자로 정하면 그 숫자가 확정된 해, 평가를 섞으면 개인별
          금액이 확정된 해입니다. 국세청이 든 예시에서는 2026년 이익이 목표를 넘은 몫을 2027년 2월 10일에 줬다면 2026년 소득이라, 2027년
          2월 연말정산에 들어갑니다. 내 성과급이 들어갔는지는 14번 &lsquo;상여&rsquo;로 확인하고, 없으면 회사에 어느 해 소득인지
          물어보세요.
        </p>
        <p className={P}>
          <Link href="/guides/bonus-payout-timing-2026" className={LINK}>성과급 귀속연도와 원천징수</Link> ·{" "}
          <Link href="/calc/year-end-bonus-tax" className={LINK}>연말보너스 세금 계산기</Link> ·{" "}
          <Link href="/tools/finance/bonus" className={LINK}>성과급 세금 계산기</Link>
        </p>
      </section>

      <section className="mt-10" aria-labelledby="receipt">
        <h2 id="receipt" className={H2}>원천징수영수증은 어디서 받나</h2>
        <p className={P}>
          회사가 2027년 2월 말까지 줘야 합니다. 퇴사한 사람에게는 마지막 월급을 준 달의 다음 달 말일까지 줍니다(소득세법 제143조). 회사에서
          못 받았다면 홈택스의 &lsquo;나의 홈택스 → 나의 소득·연말정산 → 지급명세서 등 조회&rsquo;에서 봅니다. 회사가 국세청에 낸 다음 날부터
          보이고, 내는 기한은 2027년 3월 10일입니다(소득세법 제164조, 국세청 근로자용 안내문 16쪽).
        </p>
      </section>

      <section className="mt-10" aria-labelledby="lines">
        <h2 id="lines" className={H2}>영수증의 나머지 칸</h2>
        <TextTable
          caption="원천징수영수증에서 가끔 보는 칸"
          head={["칸", "뜻"]}
          rows={[
            ["53 세액감면 계", "중소기업 취업자 소득세 감면(51번)이 여기에 들어가고, 결정세액을 계산할 때 함께 뺍니다. 한 해 200만원까지입니다."],
            ["65 표준세액공제", "건강보험료·주택자금 공제와 보험료·의료비·교육비·기부금·월세 공제를 신청하지 않은 사람의 13만원입니다."],
            ["74 납부특례세액", "벤처기업 스톡옵션의 세금을 나중에 내기로 한 사람만 적습니다."],
            ["79 농어촌특별세", "1995년 11월~1997년 12월에 산 주택의 대출이자를 세액공제 받은 사람처럼 드문 경우에 붙습니다."],
            ["80 실효세율", `결정세액을 총급여로 나눈 값입니다. 위 예시는 ${((REFUND_EXAMPLE.determined / REFUND_EXAMPLE.grossSalary) * 100).toFixed(1)}%입니다.`],
          ]}
        />
        <p className={P}>
          차감징수세액이 0이면 돌려받을 돈도 더 낼 돈도 없습니다. 매달 뗀 세금과 결정세액이 모두 0원이거나, 더 낼 세금이 1,000원보다 적어
          걷지 않는 경우입니다(소득세법 제86조). 마이너스를 &lsquo;-&rsquo; 대신 &lsquo;△&rsquo;로 적는 영수증도 있습니다. 지방소득세는
          결정세액의 10%에서 이미 뗀 지방소득세를 뺀 값입니다(지방세법 제103조의15).
        </p>
        <p className={P}>
          15~34세에 중소기업에 입사해 5년이 안 됐는데 53번이 비어 있으면 감면을 빠뜨렸을 수 있습니다. 대상 업종과 금액, 이미 지나간 해의
          몫을 돌려받는 방법은{" "}
          <Link href="/calc/smb-income-tax-break" className={LINK}>중소기업 취업자 소득세 감면</Link>에 있습니다.
        </p>
        <p className={P}>
          번호는 서식이 바뀌면 밀립니다. 국세청 신고안내에 실린 2027년 서식 개정안은 국민성장펀드 공제 칸이 새로 생겨 45번부터 번호가
          다릅니다. 이름은 그대로이니 이름으로 찾으세요.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="source">
        <h2 id="source" className={H2}>계산 방법과 출처</h2>
        <p className={P}>
          예시는 2026년 귀속 세율과 공제, 근로소득 간이세액표(부양가족 없음, 100%)로 계산했습니다. 환급과 추가 납부 예시에는 카드
          2,000만원(신용카드 1,500만원, 체크카드 500만원)과 총급여에 요율을 곱한 4대보험료가 들어 있고, 결정세액 0원 예시는 낸 서류가
          없습니다. 실제 영수증은 끝자리가 조금 다를 수 있습니다. 내 숫자는{" "}
          <Link href="/year-end-tax" className={LINK}>연말정산 계산기</Link>에 넣어 보세요. 일정은{" "}
          <Link href="/year-end-tax-2027" className={LINK}>연말정산 2027 총정리</Link>에 있습니다.
        </p>
        <p className="mt-3 text-xs leading-6 text-muted-blue">
          출처(<time dateTime="2026-12-27">2026년 12월 27일</time> 확인):{" "}
          {SOURCES.map(([label, href], i) => (
            <span key={href}>
              {i > 0 ? " · " : ""}
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-electric hover:underline">
                {label}
              </a>
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
