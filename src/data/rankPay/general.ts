// 일반직 8급·6급·4급 공무원의 월급 쪽 글. 규칙은 kit.ts 머리말.
// 9급·7급·5급은 새 쪽을 만들지 않고 /job/civil-servant-9·7·5 의 마지막 광고 아래에 같은 표를 넣는다(JobStepPay.tsx).
import { CIVIL_PAY_YEAR as Y } from "@/lib/civilServantNetPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { allowancesConfirmed, overtimeHour, stepPay } from "@/lib/rankPay";
import { PROMOTION_RAISE_2026, annualGradePay, performancePay, promotedSalary } from "@/lib/annualGradePay";
import {
  BUDGET_PASSED, APPROVED_RELEASE, POSITION_TABLE, about, aboutRange, allowance, allowanceTable, annualLimit, annualTitle, bonusRows, card, isConfirmed, law, link, net, netGap, overtimeRow, payGap, payRule, payTable, payWon, performanceRow, positionRow, raised, rule, table, won,
  type FactRow, type RankContent,
} from "./kit";

const STATE = "국가공무원법";
const HIRE = "공무원임용령";
const LOCAL = "지방공무원 임용령";
const ACTING_GUIDE = rule("공무원보수 등의 업무지침", "제7장 별표 3");
const CONFIRMED = isConfirmed("general");
const DECREE = allowancesConfirmed("general");
const hour = (name: Parameters<typeof overtimeHour>[0]) => ({ before: won(overtimeHour(name, 2026)), now: won(overtimeHour(name)) });
const manwon = (name: Parameters<typeof stepPay>[0], step: number) => (stepPay(name, step).net / 10_000).toFixed(0);
const acting = (amount: number, who: string): FactRow => ({ label: "대우공무원수당", value: `10호봉이면 월 ${won(amount)} (${who})`, source: [ACTING_GUIDE, allowance("제6조의2")], year: 2026 });

export function grade8(): RankContent {
  return {
    title: `8급 공무원 월급 ${Y} — 1호봉 세후 ${manwon("8급", 1)}만원·호봉표`,
    description: `${Y}년 8급 공무원 1호봉은 봉급 ${payWon("8급", 1)}, 세후 ${net("8급", 1)}입니다. 9급에서 근속승진한 5호봉은 ${net("8급", 5)}. 31호봉까지의 세후 실수령액, 7급 승진 기간, 지방직 단축을 정리했습니다.`,
    lead: [
      `8급 공무원은 ${Y}년 1호봉 봉급이 ${payWon("8급", 1)}이고, 다달이 세후 ${net("8급", 1)}을 받습니다. 9급 1호봉보다 봉급이 ${payGap(["9급", 1], ["8급", 1])} 많습니다.`,
      `9급 1호봉에서 시작해 5년 6개월 만에 근속승진하면 8급 5호봉입니다. 봉급은 ${payWon("8급", 5)}, 세후는 ${net("8급", 5)}이 됩니다.`,
    ],
    cards: [card("1호봉 세후", "8급", 1), card("5호봉 세후", "8급", 5, "9급에서 근속승진"), card("31호봉 세후", "8급", 31)],
    tableNotes: ["국가직과 지방직이 같은 봉급표를 씁니다. 다만 교정·보호·출입국관리처럼 공안업무를 하는 공무원의 봉급표(별표 4)는 따로 있습니다. 호봉은 징계나 휴직 등으로 승급이 막히지 않으면 1년에 하나씩 오릅니다."],
    extras: {
      title: "8급 봉급에 더해지는 수당",
      facts: [
        { text: "간호 업무를 직접 하는 간호직은 의료업무수당 월 100,000원을 더 받습니다(2026년). 봉급표는 다른 8급과 같습니다.", source: allowanceTable("11") },
        { text: "한 달에 15일 이상 출근하면 시간외근무를 하지 않아도 10시간분이 나옵니다. 표의 세전과 세후에 이 금액이 들어 있습니다.", source: [allowance("제15조"), rule("공무원보수 등의 업무지침", "제7장")] },
      ],
      rows: [
        positionRow("8급", "9급과 같고 7급이 되면 5,000원 늘어남"),
        overtimeRow("8급", DECREE ? "봉급의 60%로 계산" : `봉급의 60%로 계산, 55%인 7급과 ${won(overtimeHour("7급") - overtimeHour("8급"))} 차이`),
        ...bonusRows("8급", 5, "5호봉, 근무 4년"),
        acting(115_330, "8급 4년 이상, 7급 대우"),
        performanceRow(2_889_200, "기준액이 9급보다 432,500원 많음"),
      ],
    },
    career: {
      title: "7급까지 근속승진 7년, 지방직 재난 업무는 5년",
      facts: [
        { text: "8급으로 7년을 재직하면 7급 근속승진 대상이 됩니다. 국가직과 지방직이 같습니다.", source: [law(HIRE, "제35조의5"), law(LOCAL, "제33조의2")] },
        { text: "지방직이 재난·안전관리 업무 가운데 규칙으로 정한 일을 2년 이상 했으면 이 기간을 2년 줄여야 합니다.", source: law(LOCAL, "제33조의2") },
        { text: "국가직은 재난·민원 업무 2년 이상이나 우수 실적, 표창이 있으면 1년을 줄일 수 있습니다.", source: law(HIRE, "제35조의5") },
        { text: "지방직에는 8급을 바로 뽑는 공개경쟁시험이 있습니다. 2027년부터는 한국사 과목 대신 한국사능력검정시험 3급 이상 성적을 냅니다.", source: link("지방공무원 임용령 제46조(2027. 1. 1. 시행)", "https://www.law.go.kr/법령/지방공무원임용령/(20270101,36487,20260630)/제46조") },
        { text: "8급으로 새로 임용된 사람의 시보 기간은 6개월입니다. 9급에서 승진한 사람에게는 시보가 없습니다.", source: law(STATE, "제29조") },
      ],
      rows: [
        { label: "8급이 되려면", value: "승진 심사는 9급 1년 이상, 근속승진은 5년 6개월 이상", source: [law(HIRE, "제31조"), law(HIRE, "제35조의5")] },
        { label: "7급 승진", value: "승진 심사는 8급 1년 이상, 근속승진은 7년 이상", source: [law(HIRE, "제31조"), law(HIRE, "제35조의5")] },
        { label: "정년", value: "60세", source: law(STATE, "제74조") },
      ],
    },
    gap: {
      title: "9급·7급과 월급 차이",
      text: [
        `9급 6호봉이 근속승진하면 8급 5호봉이 되어 봉급이 ${payGap(["9급", 6], ["8급", 5])} 오릅니다. 7년 뒤 7급이 될 때는 8급 12호봉 ${payWon("8급", 12)}에서 7급 11호봉 ${payWon("7급", 11)}으로 바뀝니다.`,
        `1호봉끼리는 9급과 ${payGap(["9급", 1], ["8급", 1])} 차이지만 12호봉에서는 ${payGap(["9급", 12], ["8급", 12])}으로 벌어집니다.`,
      ],
      compare: { label: "같은 12호봉", columns: [["9급", 12], ["8급", 12], ["7급", 12]] },
    },
    next: {
      intro: CONFIRMED
        ? `8급 1호봉 봉급은 ${raised("8급", 1)} 오른 ${payWon("8급", 1)}이고, 9급에서 올라온 5호봉은 ${raised("8급", 5)} 올랐습니다(2027년).`
        : "7~9급 1호봉은 공통 인상률 3.9%에 2.0%를 더해 5.9% 오릅니다(인사혁신처 2026년 12월 29일 발표). 8급 1호봉에는 5.9%를, 5호봉과 12호봉에는 3.9%를 넣었습니다. 봉급표가 공포되면 호봉마다의 금액이 정해집니다.",
      sources: [APPROVED_RELEASE],
      steps: [["8급", 1], ["8급", 5], ["8급", 12]],
      items: [
        {
          kind: "allowance",
          draft: "시간외근무수당 비율을 55%에서 60%로 올리는 개정안은 5~7급이 대상이라 8급은 그대로입니다.",
          done: `8급은 비율이 바뀐 5~7급과 달리 봉급이 오른 만큼만 늘어 시간외근무 1시간에 ${hour("8급").now}을 받습니다.`,
        },
      ],
    },
    faq: [
      { question: "8급에서 7급으로 가는 근속승진은 몇 년인가요?", answer: "7년입니다(2026년 기준). 재난 업무를 2년 이상 했다면 지방직은 2년을 줄여 주고, 국가직은 1년을 줄일 수 있습니다. 기다리지 않고 승진 심사로 오르려면 8급으로 1년 이상 재직하면 됩니다." },
      { question: "8급 1호봉이면 한 달에 얼마를 받나요?", answer: `${Y}년 봉급 ${payWon("8급", 1)}에 직급보조비 175,000원, 정액급식비 160,000원, 정근수당 가산금 30,000원, 시간외근무 10시간을 더하면 세전 ${about(stepPay("8급", 1).gross)}입니다. 기여금과 보험료, 세금을 빼면 ${net("8급", 1)}이 들어옵니다.` },
      { question: "8급 간호직은 월급이 더 많나요?", answer: "봉급표는 같습니다. 간호 업무를 직접 하면 2026년 의료업무수당 월 100,000원이 더 붙습니다. 지방직도 같은 금액입니다." },
    ],
  };
}

export function grade6(): RankContent {
  return {
    title: `6급 공무원 월급 ${Y} — 10호봉 세후 ${manwon("6급", 10)}만원·호봉표`,
    description: `6급 공무원은 ${Y}년 1호봉 봉급 ${payWon("6급", 1)}, 32호봉 ${payWon("6급", 32)}입니다. 9급에서 근속승진만으로 오르면 21호봉, 세후 ${net("6급", 21)}. 호봉별 세후와 5급 승진 방법을 정리했습니다.`,
    lead: [
      `6급 공무원은 ${Y}년 1호봉이 봉급 ${payWon("6급", 1)}, 마지막 32호봉이 ${payWon("6급", 32)}입니다. 수당을 더하고 세금과 기여금을 뺀 세후는 ${aboutRange(stepPay("6급", 1).net, stepPay("6급", 32).net)}입니다.`,
      `9급에서 근속승진만으로 6급이 되면 23년 6개월 뒤 21호봉이고, 세후 ${net("6급", 21)}입니다.`,
    ],
    cards: [card("10호봉 세후", "6급", 10), card("21호봉 세후", "6급", 21, "9급에서 23년 6개월"), card("32호봉 세후", "6급", 32)],
    tableNotes: ["일반직에서 봉급표의 금액을 그대로 월급으로 받는 것은 6급까지입니다. 32호봉까지 있어 일반직 급수 가운데 칸이 가장 많습니다."],
    extras: {
      title: "6급이 매달 더 받는 돈",
      facts: [
        { text: "6급 대우공무원 가운데 필수실무관으로 지정되면 월 100,000원을 더 받을 수 있습니다(2026년).", source: allowance("제6조의2") },
        { text: "6급으로 4년 이상 일하고 5급 대우공무원으로 뽑히면 대우공무원수당이 붙습니다. 호봉이 높을수록 많습니다.", source: ACTING_GUIDE },
      ],
      rows: [
        positionRow("6급", "5급이 되면 250,000원"),
        overtimeRow("6급", DECREE ? "10호봉 봉급의 60%로 계산" : "10호봉 봉급의 55%로 계산"),
        ...bonusRows("6급", 10, "10호봉, 근무 9년"),
        acting(142_210, "6급 4년 이상, 5급 대우"),
        performanceRow(4_090_900),
      ],
    },
    career: {
      title: "5급은 근속승진이 없습니다",
      facts: [
        { text: "근속승진은 9급, 8급, 7급에서만 됩니다. 6급은 오래 재직해도 시험이나 심사 없이 5급이 되지 못합니다.", source: law(HIRE, "제35조의5") },
        { text: "5급이 되려면 승진시험이나 보통승진심사위원회의 심사를 거쳐야 합니다. 어느 방법을 쓸지는 소속 장관이 정합니다.", source: law(HIRE, "제34조") },
        { text: "5급 결원이 1명이면 승진후보자 명부의 위에서 10명까지 심사합니다. 결원이 2명이면 1명당 8명입니다.", source: table(HIRE, "5") },
        { text: "7급에서 6급으로 오를 때는 승진 심사를 합니다. 소속 장관이 필기나 실기시험을 볼 수도 있습니다.", source: law(HIRE, "제33조") },
        { text: "5급으로 승진해도 그해에는 호봉제가 이어지고 연봉제는 다음 해에 시작합니다. 새해 첫날 승진한 사람만 바로 연봉제가 됩니다.", source: payRule("제33조") },
      ],
      rows: [
        { label: "6급이 되려면", value: "승진 심사는 7급 1년 이상, 근속승진은 11년 이상이고 한 해에 대상자의 50%까지", source: [law(HIRE, "제31조"), law(HIRE, "제35조의5")] },
        { label: "5급 승진", value: "6급으로 2년 이상 재직한 뒤 승진시험이나 심사", source: [law(HIRE, "제31조"), law(HIRE, "제34조")] },
        { label: "정년", value: "60세", source: law(STATE, "제74조") },
      ],
    },
    gap: {
      title: "7급과의 차이, 5급이 되면 달라지는 것",
      text: [
        `10호봉에서 6급은 7급보다 봉급이 ${payGap(["6급", 10], ["7급", 10])}, 세후는 ${netGap(["6급", 10], ["7급", 10])} 많습니다.`,
        "5급은 연봉제라 정근수당과 명절휴가비가 열두 달에 나뉘어 들어옵니다. 매달 받는 돈은 크게 늘어 보이지만 한 해로 견주면 차이가 줄어듭니다.",
      ],
      compare: { label: "같은 10호봉", columns: [["7급", 10], ["6급", 10], ["5급", 10]] },
    },
    next: {
      intro: CONFIRMED
        ? `6급 10호봉의 2027년 봉급은 ${payWon("6급", 10)}으로, 오른 금액은 ${raised("6급", 10)}입니다.`
        : "국회를 통과한 2027년 예산의 총보수 인상률은 3.9%입니다. 6급 봉급표에 이 비율을 넣은 예상입니다. 1호봉을 5.9% 올리는 추가 인상은 7~9급이 대상이라 6급에는 넣지 않았습니다.",
      sources: [BUDGET_PASSED, APPROVED_RELEASE],
      steps: [["6급", 1], ["6급", 10], ["6급", 21], ["6급", 32]],
      items: [
        {
          kind: "allowance",
          draft: `6급도 시간외근무수당 비율 인상 대상입니다. 2026년 10호봉 봉급으로 계산하면 1시간 ${hour("6급").before}에서 1,245원 오른 14,937원입니다(개정안).`,
          done: `5~7급의 비율이 60%로 오르면서 6급의 시간외근무 1시간은 ${hour("6급").now}이 됐습니다. 2026년 단가에 ${won(overtimeHour("6급") - overtimeHour("6급", 2026))}이 더해진 금액입니다.`,
        },
        { kind: "allowance", draft: "중요한 직무를 맡은 사람에게 주는 중요직무급의 대상이 정원의 27%에서 30%로 넓어집니다(개정안). 6급 이하의 상한은 월 100,000원입니다.", done: "중요직무급의 대상이 정원의 30%로 넓어졌습니다. 6급 이하의 상한은 월 100,000원입니다." },
      ],
    },
    faq: [
      { question: "6급이 5급이 되려면 얼마나 걸리나요?", answer: "2026년 기준 6급으로 2년 이상 재직해야 합니다. 근속승진이 없어서 결원이 있을 때 승진시험이나 심사로만 오릅니다." },
      { question: "6급 10호봉 공무원은 얼마를 받나요?", answer: `${Y}년 봉급은 ${payWon("6급", 10)}이고 세후로는 ${net("6급", 10)}입니다. 같은 호봉의 7급과 봉급이 ${payGap(["6급", 10], ["7급", 10])} 차이 납니다. 부양가족이 없고 시간외근무 10시간을 넣은 계산입니다.` },
      { question: "6급으로 승진할 때 시험을 보나요?", answer: "보통은 심사로 합니다. 2026년 기준 7급 이하 승진은 승진 심사를 거치고, 소속 장관이 필요하면 필기나 실기시험을 볼 수 있습니다. 승진시험이 승진 방법으로 법에 적혀 있는 것은 5급 승진입니다." },
    ],
  };
}

export function grade4(): RankContent {
  const limit = annualLimit("4급");
  const [low, high] = [annualGradePay("4급", limit.min, limit.year), annualGradePay("4급", limit.max, limit.year)];
  const example = promotedSalary(55_000_000, "4급");
  const after = annualGradePay("4급", example, 2026);
  const tenth = stepPay("4급", 10);
  const current = limit.year === Y;
  return {
    title: annualTitle("4급 공무원 월급", "4급", 10, { year: limit.year, low: low.net, high: high.net }).replace(", 연봉제", ""),
    description: current
      ? `4급 공무원(서기관)의 ${Y}년 연봉은 ${won(limit.min)}에서 ${won(limit.max)}, 세후 월 ${aboutRange(low.net, high.net)}입니다. 5급에서 승진할 때 오르는 연봉과 초과근무보전수당을 정리했습니다.`
      : `4급 공무원(서기관) 연봉은 ${Y}년 봉급표 10호봉으로 정하면 ${won(tenth.salary!)}, 세후 월 ${about(tenth.net)}입니다. 5급에서 승진할 때 오르는 연봉과 초과근무보전수당을 정리했습니다.`,
    lead: [
      current
        ? `4급 공무원의 ${Y}년 연봉은 ${won(limit.min)}에서 ${won(limit.max)}까지입니다. 직급보조비와 급식비를 더하고 세금과 기여금을 뺀 세후는 한 달 ${aboutRange(low.net, high.net)}입니다.`
        : `${Y}년 봉급표 10호봉으로 정한 4급 공무원의 연봉은 ${won(tenth.salary!)}입니다. 직급보조비와 급식비를 더하고 세금과 기여금을 뺀 세후는 한 달 ${about(tenth.net)}입니다.`,
      `기본연봉 5,500만원인 5급이 2026년에 승진하면 4급 기본연봉은 ${won(example)}, 세후 월 ${about(after.net)}으로 계산합니다.`,
    ],
    cards: current
      ? [
          ["하한액 세후", `${(low.net / 10_000).toFixed(1)}만원`, `연봉 ${won(limit.min)}`],
          ["승진 예시 세후", `${(after.net / 10_000).toFixed(1)}만원`, `연봉 ${won(example)}`],
          ["상한액 세후", `${(high.net / 10_000).toFixed(1)}만원`, `연봉 ${won(limit.max)}`],
        ]
      : [10, 19, 28].map((step) => card(`${step}호봉 세후`, "4급", step, `연봉 ${won(stepPay("4급", step).salary!)}`)),
    tableNotes: [
      "4급은 5급에서 승진해 오는 자리라 실제 연봉은 승진 전 기본연봉에서 이어집니다. 이 표는 봉급표로 연봉을 새로 정할 때의 금액입니다.",
      limit.year === Y
        ? `계산한 금액이 하한액 ${won(limit.min)}보다 적은 낮은 호봉은 하한액이 연봉이 됩니다.`
        : `계산한 금액이 2026년 하한액 ${won(limit.min)}보다 적은 낮은 호봉에는 그 하한액을 적었습니다. ${Y}년 하한액은 더 오를 수 있습니다.`,
    ],
    extras: {
      title: "시간외수당 대신 받는 돈",
      facts: [
        { text: "4급은 봉급의 9%인 관리업무수당을 받기 때문에 시간외·야간·휴일근무수당이 없습니다. 관리업무수당은 연봉에 들어 있어 따로 찍히지 않습니다.", source: [allowance("제17조의2"), payTable("31")] },
        { text: `4급이나 5급이 맡을 수 있는 자리에 있는 4급은 2026년 10월부터 초과근무보전수당을 받을 수 있습니다. 한 달 시간외근무에서 25시간을 뺀 시간마다 2026년 17,754원입니다.`, source: [allowance("제17조의2"), allowanceTable("13의2")] },
        { text: "한 달에 50시간을 초과근무했다면 25시간분인 443,850원입니다(2026년).", source: rule("공무원보수 등의 업무지침", "제7장 초과근무보전수당") },
      ],
      rows: [
        { label: "연봉 한계액", value: `하한 ${won(limit.min)}, 상한 ${won(limit.max)}. 4·5급 복수직 4급의 하한은 57,125,000원(2026년)`, source: payTable("33"), year: limit.year },
        { label: "성과연봉", value: `S등급 ${won(performancePay("4급", 0.08))}, A등급 ${won(performancePay("4급", 0.06))}, B등급 ${won(performancePay("4급", 0.04))} (과장급이 아닌 복수직 4급은 기준액이 더 낮음)`, source: payTable("34의2"), year: 2026 },
        { ...positionRow("4급", "지방의 4급 부단체장은 450,000원"), source: [POSITION_TABLE, table("지방공무원 수당 등에 관한 규정", "14")] },
        acting(184_400, "4급 7년 이상, 3급 대우"),
      ],
    },
    career: {
      title: "5급 3년 뒤 심사, 연봉은 이렇게 오릅니다",
      facts: [
        { text: `승진하면 2026년 기본연봉에 ${won(PROMOTION_RAISE_2026["4급"])}을 더하고, 관리업무수당 몫까지 얹습니다. 업무지침의 예에서는 55,000,000원이 68,741,000원이 됩니다.`, source: [payRule("제37조"), rule("공무원보수 등의 업무지침", "제4장")] },
        { text: "4급 승진에는 시험이 없습니다. 승진후보자 명부의 높은 순위부터 심사를 받습니다.", source: law(HIRE, "제33조") },
        { text: "4급에게는 계급정년이 없어 60세까지 일할 수 있습니다. 같은 급의 총경은 11년 계급정년이 있습니다.", source: [law(STATE, "제74조"), law("경찰공무원법", "제30조")] },
      ],
      rows: [
        { label: "4급 승진", value: "5급으로 3년 이상 재직한 뒤 승진 심사", source: law(HIRE, "제31조") },
        { label: "3급 승진", value: `4급으로 3년 이상. 기본연봉에 ${won(PROMOTION_RAISE_2026["3급"])}을 더함 (2026년)`, source: [law(HIRE, "제31조"), payRule("제37조")] },
      ],
    },
    gap: {
      title: "5급에서 4급이 되면 매달 얼마가 늘어나나요?",
      text: [
        `기본연봉 6,000만원인 5급이 4급이 되면 연봉은 ${formatManwonKorean(Math.round(promotedSalary(60_000_000, "4급") / 10_000))}, 7,000만원이면 ${formatManwonKorean(Math.round(promotedSalary(70_000_000, "4급") / 10_000))}이 됩니다(2026년 계산).`,
        `6,000만원의 경우 세후로는 한 달 ${about(annualGradePay("4급", promotedSalary(60_000_000, "4급"), 2026).net - annualGradePay("5급", 60_000_000, 2026).net)} 늘어납니다. 5급이 시간외근무 10시간을 하던 때와 견준 금액입니다.`,
      ],
      compare: { label: "같은 15호봉", columns: [["6급", 15], ["5급", 15], ["4급", 15]] },
    },
    next: {
      intro: CONFIRMED
        ? `2027년 봉급표 15호봉으로 연봉을 정하면 ${won(stepPay("4급", 15).salary!)}입니다.`
        : "개정안은 연봉 한계액 표를 새로 바꾸지만 4급의 2027년 금액은 공고 파일에 없습니다. 봉급표가 3.9% 오른다고 놓고, 새로 정하는 연봉이 어떻게 달라지는지 어림했습니다.",
      steps: [["4급", 10], ["4급", 15], ["4급", 28]],
      items: [
        {
          kind: "allowance",
          draft: "4급이 받는 초과근무보전수당도 60%로 계산하는 개정안입니다. 2026년 4급 10호봉 봉급으로는 1시간 17,754원이 19,368원이 되어 1,614원 오릅니다.",
          done: "초과근무보전수당의 비율도 2027년부터 60%입니다. 2026년 단가는 1시간 17,754원이었습니다.",
        },
        { kind: "pay", draft: "승진할 때 더하는 기본연봉은 4급 9,257,000원, 3급 10,153,000원으로 오릅니다(개정안)." },
      ],
    },
    faq: [
      { question: "4급 서기관 연봉은 얼마인가요?", answer: `${limit.year}년 연봉 한계액은 ${won(limit.min)}에서 ${won(limit.max)}입니다. 업무지침의 승진 예시에서는 기본연봉이 68,741,000원입니다(2026년). 직급보조비 월 400,000원은 연봉에 들어 있지 않습니다.` },
      { question: "5급에서 4급으로 승진하려면 몇 년이 필요한가요?", answer: "최저 기간은 5급 3년입니다(2026년 기준). 시험은 없고, 승진후보자 명부의 높은 순위부터 심사를 받습니다." },
      { question: "4급 공무원도 호봉으로 월급을 받나요?", answer: "받지 않습니다. 봉급표에 28호봉까지 있지만 4급은 연봉제입니다. 호봉 금액은 승진하거나 처음 임용될 때 연봉을 정하는 기준으로 씁니다(2026년 기준)." },
    ],
  };
}
