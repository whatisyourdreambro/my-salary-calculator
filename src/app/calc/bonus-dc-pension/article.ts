// /calc/bonus-dc-pension 의 글과 자주 묻는 질문 — 서버에서만 읽는다(page.tsx).
// 표와 문장의 금액은 모두 계산기와 같은 함수(src/lib/bonusDcPension.ts)로 빌드할 때 셈한다. 숫자를 손으로 고치지 않는다.
// 표는 fitPhoneTables 가 휴대폰용 클래스를 단다(360px 화면에서 옆으로 밀지 않는 폭 — bonusDcPensionPage.test.ts 가 본다).
//
// 고칠 때:
//  - SK하이닉스가 2027년 적립 비율을 바꾸면 '누가, 언제 고를 수 있나'의 둘째 줄과 첫 질문의 답을 함께 고친다.
//  - 현대차그룹의 비율과 시작일이 보도되면 같은 절의 넷째 줄을 고친다.
//  - 국민건강보험공단이 성과급 적립을 직접 안내하면 '넣기 전에 따져 볼 것'의 셋째 줄, 계산기의 셋째 안내 문장,
//    bonusDcPension.ts 의 healthSensitivity 를 함께 고친다.
import { calculateBonusDcPension, formatWonKorean as won, type BonusDcPensionInput } from "@/lib/bonusDcPension";
import { fitPhoneTables } from "@/lib/phoneTables";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

/** 화면 폭에서 글이 놓이는 칸 폭을 뺀 값 — main 의 px-4 두 쪽 */
const PAGE_INSET_PX = 32;

const pct = (value: number) => `${value.toFixed(1).replace(/\.0$/, "")}%`;

/** '30%를'처럼 % 뒤에 조사가 붙은 말을 한 줄에 둔다 — word-break: keep-all 이어도 % 뒤에서는 줄이 갈라진다 */
const keepPercentWords = (html: string) => html.replace(/[\d.,~]+%[가-힣]+/g, '<span class="whitespace-nowrap">$&</span>');

/**
 * 첫 칸이 줄 이름인 표. 모양은 severance-vs-pension 표와 같다(머리 줄 바탕은 globals.css 의 th 기본값).
 * tight = fitPhoneTables 의 어림보다 실제로는 좁아 320px 화면에서도 낱말을 지킬 수 있는 표(2026-12-26 실측 286px 안)
 */
function table(head: readonly string[], rows: readonly (readonly string[])[], tight = false): string {
  const headCells = head.map((cell) => `<th scope="col" class="px-4 py-3 text-left font-black">${cell}</th>`).join("");
  const body = rows
    .map(
      ([name, ...cells]) =>
        `<tr><th scope="row" class="bg-transparent px-4 py-3 text-left font-bold text-navy dark:text-canvas-50">${name}</th>${cells
          .map((cell) => `<td class="px-4 py-3 tabular-nums">${cell}</td>`)
          .join("")}</tr>`,
    )
    .join("\n");
  return `<div class="not-prose my-5 overflow-hidden rounded-2xl border border-canvas-200 dark:border-canvas-800">
<table class="${tight ? "ms-tight-table " : ""}w-full text-sm">
<thead><tr>${headCells}</tr></thead>
<tbody class="divide-y divide-canvas-200 bg-white align-top text-navy dark:divide-canvas-800 dark:bg-canvas-900 dark:text-canvas-50">
${body}
</tbody>
</table>
</div>`;
}

// ── 보기 ────────────────────────────────────────────────────────────────
const BASE: BonusDcPensionInput = { salary: 100_000_000, bonus: 100_000_000, ratio: 20, times: 1, tenure: 25 };
const base = calculateBonusDcPension(BASE);
const baseAnnuity = calculateBonusDcPension({ ...BASE, receive: "annuity10" });
/** 적립한 2,000만원을 현금으로 받았다면 더 냈을 세금과 보험료 */
const cashTax =
  base.allCash.incomeTaxDelta + base.allCash.localTaxDelta - base.afterDeposit.incomeTaxDelta - base.afterDeposit.localTaxDelta;
const cashInsurance =
  base.allCash.pensionDelta + base.allCash.healthDelta + base.allCash.empInsDelta -
  (base.afterDeposit.pensionDelta + base.afterDeposit.healthDelta + base.afterDeposit.empInsDelta);

const TEN_YEARS: BonusDcPensionInput = { ...BASE, times: 10 };
const FIVE_YEARS: BonusDcPensionInput = { salary: 60_000_000, bonus: 15_000_000, ratio: 50, times: 5, tenure: 10, returnRate: 3 };
const SHORT_TENURE: BonusDcPensionInput = { salary: 100_000_000, bonus: 148_200_000, ratio: 50, times: 1, tenure: 3 };
const cases = [TEN_YEARS, FIVE_YEARS, SHORT_TENURE].map((input) => ({ input, result: calculateBonusDcPension(input) }));
const caseRow = (name: string, pick: (item: (typeof cases)[number]) => string) => [name, ...cases.map(pick)];
const tenYears = cases[0].result;
const fiveYears = cases[1].result;

const SALARIES = [60_000_000, 80_000_000, 100_000_000, 150_000_000].map((salary) =>
  calculateBonusDcPension({ salary, bonus: 10_000_000, ratio: 50, times: 1, tenure: 20 }),
);

/** 첫 문단(제목 아래 답) */
const LEAD = `성과급을 퇴직연금(DC)에 넣으면 그해의 소득세와 보험료를 떼지 않고, 퇴직할 때 퇴직소득세를 냅니다. 연봉 1억원인 사람이 성과급 1억원의 20%인 ${won(base.deposit)}을 현금으로 받으면 약 ${won(base.lessNow)}이 남고, 넣어 두면 근속 25년에 퇴직할 때 약 ${won(base.atRetirement)}을 받습니다(2027년 요율, 수익률 0%). 대신 그 돈은 퇴직할 때까지 거의 꺼낼 수 없습니다.`;

/** 본문 중간 광고 위 — 금액 비교 */
const beforeMidAd = `
<p>${LEAD}</p>

<h2>같은 ${won(base.deposit)}을 현금과 퇴직연금으로 견주면</h2>
<p>연봉 1억원, 성과급 1억원인 사람이 20%를 한 번 넣고 근속 25년에 퇴직하는 경우입니다. 수익률은 0%로 두었습니다. 이 글의 금액은 만원으로 반올림한 값이라, 더하면 1만원쯤 다를 수 있습니다.</p>
${table(
  ["항목", "현금으로 받으면", "퇴직연금에 넣으면"],
  [
    ["지금 떼는 소득세·지방소득세", won(cashTax), "0원"],
    ["지금 떼는 건강·요양·고용보험료", won(cashInsurance), "0원 (아래 설명)"],
    ["퇴직할 때 늘어나는 퇴직소득세", "없음", won(base.extraTax)],
    ["손에 남는 돈", won(base.lessNow), won(base.atRetirement)],
    ["연금으로 나눠 받으면 (10년째까지)", "-", won(baseAnnuity.atRetirement)],
    ["쓸 수 있는 때", "받은 날", "퇴직한 뒤"],
  ],
)}
<p>이 사람의 성과급 끝부분에는 소득세율 35~38%가 붙지만, 퇴직소득세는 받는 돈을 근속연수로 나눠 셈하므로 훨씬 낮습니다. 그래도 적립금이 ${pct(base.breakEvenLossPct!)}보다 더 줄면 현금으로 받은 것보다 적게 남습니다.</p>

<h2>해마다 넣거나 근속이 짧으면</h2>
<p>퇴직소득세는 퇴직할 때 받는 돈을 합쳐 셈합니다. 넣은 해가 쌓이거나 근속이 짧을수록 적립금에서 빠지는 비율이 올라갑니다.</p>
${table(
  ["보기", "10해 넣기", "5해, 수익률 3%", "근속 3년"],
  [
    caseRow("연봉", ({ input }) => won(input.salary)),
    caseRow("한 해 성과급", ({ input }) => won(input.bonus)),
    caseRow("적립 비율", ({ input }) => `${input.ratio}%`),
    caseRow("넣는 해", ({ input }) => `${input.times}해`),
    caseRow("근속", ({ input }) => `${input.tenure}년`),
    caseRow("넣은 돈", ({ result }) => won(result.depositTotal)),
    caseRow("현금이면 세후", ({ result }) => won(result.cashKept)),
    caseRow("늘어나는 퇴직소득세", ({ result }) => `${won(result.extraTax)} (${pct(result.extraTaxPct)})`),
    caseRow("퇴직할 때 한 번에", ({ result }) => won(result.atRetirement)),
  ],
  true,
)}
<p>수익률은 가운데 칸만 연 ${FIVE_YEARS.returnRate}%이고 나머지는 0%입니다. 가운데 칸은 적립금이 ${won(fiveYears.accumulated)}으로 불어난 뒤의 값이고, 현금도 세금 15.4%를 뗀 같은 수익률로 굴렸다고 보았습니다. 다른 퇴직금은 연봉을 12로 나눠 근속연수를 곱했습니다.</p>

<h2>연봉이 달라지면</h2>
<p>성과급 1,000만원 가운데 500만원을 한 번 넣고 근속 20년에 퇴직하는 경우입니다. 연봉이 높을수록 현금에서 빠지는 비율도, 퇴직소득세 비율도 커집니다. 현대차는 직원 안내에서 퇴직소득세를 약 3~7%로 설명했다고 보도됐습니다(SBS Biz 2026년 8월 27일).</p>
${table(
  ["연봉", "현금이면 세후", "현금에서 빠지는 비율", "퇴직할 때 한 번에", "퇴직소득세 비율"],
  SALARIES.map((r) => [won(r.input.salary), won(r.lessNow), pct(r.cashDeductedPct), won(r.atRetirement), pct(r.extraTaxPct)]),
)}
<p>연봉 ${won(SALARIES[0].input.salary)}은 국민연금 상한(연 ${won(PENSION_BASE_2026.MAX_ANNUAL)})보다 낮아, 현금에서 빠지는 비율에 국민연금 보험료 ${pct(INSURANCE_RATES_2027.NATIONAL_PENSION * 100)}(2027년 본인 몫)가 들어 있습니다. 적립하면 이 보험료를 덜 내는 대신 나중에 받을 국민연금도 조금 줄어듭니다.</p>
`;

/** 본문 중간 광고 아래 — 명세서와 규칙 */
const afterMidAd = `
<h2>성과급이 나온 해의 명세서</h2>
${table(
  ["항목", "모두 현금", `${won(base.deposit)} 적립`],
  [
    ["세전 성과급", won(base.allCash.gross), won(base.allCash.gross)],
    ["퇴직연금 계좌로 바로 가는 돈", "0원", won(base.deposit)],
    [
      "소득세·지방소득세",
      won(base.allCash.incomeTaxDelta + base.allCash.localTaxDelta),
      won(base.afterDeposit.incomeTaxDelta + base.afterDeposit.localTaxDelta),
    ],
    ["건강·요양보험료", won(base.allCash.healthDelta), won(base.afterDeposit.healthDelta)],
    ["고용보험료", won(base.allCash.empInsDelta), won(base.afterDeposit.empInsDelta)],
    ["통장에 들어오는 돈", won(base.allCash.net), won(base.afterDeposit.net)],
  ],
)}
<p>연봉 1억원에 성과급을 더했을 때 늘어나는 금액으로, 연말정산까지 마친 값입니다. 국민연금은 연봉이 상한(연 ${won(PENSION_BASE_2026.MAX_ANNUAL)})을 넘어 더 늘지 않습니다.</p>

<h2>누가, 언제 고를 수 있나</h2>
<ul>
<li><strong>회사 규약이 먼저입니다.</strong> 퇴직연금규약에 적립 방법이 있고 회사가 계좌에 바로 넣어야 근로소득에서 빠집니다(소득세법 시행령 제38조 제2항, 시행규칙 제15조의4). 통장으로 받은 뒤 넣는 돈은 해당하지 않습니다.</li>
<li><strong>비율은 개인이 바꿀 수 없습니다.</strong> SK하이닉스는 2026년 1월 첫 시행 때 근속 10년 이하 10%, 20년 이하 20%, 30년 이하 30%, 30년 초과 50%로 정했고 직원 약 80%가 신청했습니다(SBS Biz 2026년 1월 27일). KT는 희망하는 직원에 한해 근속에 따라 성과배분금의 5~30%를 넣게 했고, 2026년 11월에 준 1차분에서 4,027명이 골랐습니다(시사저널e 2026년 12월 15일).</li>
<li><strong>안 넣겠다고 할 수 있는 날은 셋뿐입니다.</strong> 규정은 대상자 모두가 넣는 것을 기본으로 하고, 적립 방법이 처음 정해지는 날, 처음 가입 대상이 되는 날, 방법이 바뀌는 날에만 빠질 수 있게 했습니다. SK하이닉스는 처음에 빠지면 나중에 다시 들어오는 것도 제한된다고 보도됐습니다(뉴데일리 2026년 1월 22일).</li>
<li><strong>2026년 말까지 나온 소식입니다.</strong> 현대차 노사는 8월에 적립에 합의했고 12월에 직원 선택을 조사했습니다(파이낸셜뉴스 2026년 12월 9일). 삼성전자 반도체의 특별경영성과급은 자사주로 주기 때문에 넣을 수 없다고 보도됐습니다(인베스트조선 2026년 11월 24일).</li>
</ul>

<h2>회사 안내문에서 찾을 네 가지</h2>
<ul>
<li>적립 대상이 성과급 전체인지, 그해 바로 주는 몫인지, 주식으로 받는 몫은 빠지는지</li>
<li>비율이 근속연수에 따라 올라가는지</li>
<li>기한까지 고르지 않으면 넣는 것으로 처리되는지</li>
<li>계좌를 둘 금융회사를 고를 수 있는지, 수수료는 누가 내는지</li>
</ul>

<h2>넣기 전에 따져 볼 것</h2>
<ul>
<li><strong>중간에 꺼내기</strong> — 무주택자의 집 구입과 전세금, 연 임금총액의 12.5%를 넘는 의료비, 5년 안의 파산·개인회생, 재난 피해 같은 사유가 있어야 합니다(근로자퇴직급여 보장법 시행령 제14조).</li>
<li><strong>운용</strong> — 본인이 상품을 고르고 손실도 본인이 집니다. 한두 해 안에 쓸 전세금이나 갚을 대출이 있다면 그 돈부터 따져 보세요.</li>
<li><strong>건강보험료</strong> — 공단은 급여 합계(근로소득 원천징수영수증)를 기준으로 정산하고, 적립한 성과급은 그 합계에 들어가지 않아 0원으로 셈했습니다. 성과급 적립을 직접 다룬 공단 안내는 찾지 못했습니다. 만약 붙는다면 ${won(base.deposit)}에 약 ${won(base.atRetirement - base.healthSensitivity)}입니다.</li>
</ul>
<p>퇴직하면 적립금은 IRP 계좌로 옮겨집니다(55세 이후 퇴직은 예외). 연금으로 나눠 받으면 10년째까지 퇴직소득세의 70%, 20년째까지 60%, 그 뒤로는 50%만 냅니다. 퇴직금까지 함께 보려면 <a href="/calc/severance-vs-pension">퇴직금·퇴직연금 비교 계산기</a>, 회사별 성과급은 <a href="/insights/bonus-payout-history-2026">회사별 지급일 표</a>, SK하이닉스 PS는 <a href="/calc/sk-hynix-bonus">PS·PI 계산기</a>에서 볼 수 있습니다.</p>
`;

export const ARTICLE_BEFORE_MID_AD = fitPhoneTables(keepPercentWords(beforeMidAd.trim()), PAGE_INSET_PX);
export const ARTICLE_AFTER_MID_AD = fitPhoneTables(keepPercentWords(afterMidAd.trim()), PAGE_INSET_PX);

export const FAQ_ITEMS = [
  {
    question: "성과급을 전부 퇴직연금에 넣을 수 있나요?",
    answer:
      "회사가 규약에 정한 비율까지만 됩니다. SK하이닉스의 첫 시행에서는 그해 바로 주는 몫(전체의 80%)에 근속에 따라 10~50%를 곱한 금액이었습니다. 2027년에 줄 몫부터 현금이 절반으로 줄어 비율을 조정하는 방안을 두고 직원 설문을 한다고 2026년 10월 보도됐습니다.",
  },
  {
    question: "DB형 퇴직연금에 가입한 사람도 되나요?",
    answer:
      "회사 규약에 따라 가능합니다. SK하이닉스는 DB형 가입자도 성과급만 DC 계좌에 넣을 수 있다고 2025년 12월 설명했습니다. 원래 퇴직금은 DB형으로 두고 성과급 몫만 DC 계좌에 쌓이는 방식입니다.",
  },
  {
    question: "한 번 넣기로 하면 그만둘 수 없나요?",
    answer:
      "법령이 정한 세 날(적립 방법이 처음 정해지는 날, 처음 가입 대상이 되는 날, 방법이 바뀌는 날)에만 앞으로 적립하지 않겠다고 고를 수 있습니다(소득세법 시행규칙 제15조의4). 해마다 넣고 빼는 선택은 할 수 없습니다.",
  },
  {
    question: "내 통장에 받은 성과급을 IRP에 넣는 것과 무엇이 다른가요?",
    answer:
      "회사가 DC 계좌에 바로 넣으면 그 돈은 처음부터 근로소득이 아닙니다. 통장으로 받은 뒤 IRP에 넣는 돈은 세금을 뗀 뒤의 돈이고, 연금저축과 합쳐 연 900만원까지 13.2%를 낸 소득세 안에서 돌려받습니다. 총급여 5,500만원 이하이거나, 2027년에 넣는 돈부터는 시행령이 정하는 청년이면 16.5%입니다(소득세법 제59조의3).",
  },
  {
    question: "퇴직소득세가 얼마나 늘어나는지 미리 알 수 있나요?",
    answer: `계산기의 '늘어나는 퇴직소득세'가 그 금액입니다. 적립금이 있을 때와 없을 때의 퇴직소득세를 각각 셈해 뺍니다. 연봉 1억원, 근속 25년이면 ${won(base.deposit)}을 한 번 넣을 때 ${pct(base.extraTaxPct)}, 10해 넣어 ${won(tenYears.depositTotal)}이 되면 ${pct(tenYears.extraTaxPct)}입니다.`,
  },
];

/** 근거 — 법령은 국가법령정보센터, 회사 소식은 언론 보도만 쓴다 */
export const LAW_SOURCES = [
  { label: "소득세법 시행령 제38조", url: "https://www.law.go.kr/법령/소득세법시행령/제38조" },
  { label: "소득세법 시행규칙 제15조의4", url: "https://www.law.go.kr/법령/소득세법시행규칙/제15조의4" },
  { label: "소득세법 제48조·제55조·제59조의3·제129조", url: "https://www.law.go.kr/법령/소득세법" },
  { label: "근로자퇴직급여 보장법 시행령 제14조", url: "https://www.law.go.kr/법령/근로자퇴직급여보장법시행령/제14조" },
  { label: "국민건강보험법 시행령 제33조", url: "https://www.law.go.kr/법령/국민건강보험법시행령/제33조" },
] as const;

export const NEWS_SOURCES = [
  { label: "SBS Biz 2025년 12월 16일", url: "https://biz.sbs.co.kr/amp/article/20000278893" },
  { label: "뉴데일리 2026년 1월 22일", url: "https://biz.newdaily.co.kr/site/data/html/2026/01/22/2026012200255.amp.html" },
  { label: "SBS Biz 2026년 1월 27일", url: "https://v.daum.net/v/20260127115406203" },
  { label: "SBS Biz 2026년 8월 27일", url: "https://biz.sbs.co.kr/amp/article/20000331171" },
  { label: "SBS Biz 2026년 10월 12일", url: "https://biz.sbs.co.kr/amp/article/20000339425" },
  { label: "인베스트조선 2026년 11월 24일", url: "https://www.investchosun.com/site/data/html_dir/2026/11/23/2026112380135.html" },
  { label: "파이낸셜뉴스 2026년 12월 9일", url: "https://www.fnnews.com/news/202612091019319900" },
  { label: "뉴스1 2026년 12월 11일", url: "https://v.daum.net/v/20261211174203736" },
  { label: "시사저널e 2026년 12월 15일", url: "https://v.daum.net/v/20261215150532956" },
] as const;
