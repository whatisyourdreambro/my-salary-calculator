// 순경에서 총경까지 경찰의 월급 쪽 글. 규칙은 kit.ts 머리말.
// 소방(fire.ts)과 같은 별표 10 을 쓰지만 시보·승진시험·계급정년이 다르다. 문장을 옮길 때 섞지 않는다.
// 경정과 총경은 연봉제라 봉급표 금액이 월급이 아니다(annualGradePay.ts).
import { CIVIL_PAY_YEAR as Y } from "@/lib/civilServantNetPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { allowancesConfirmed, overtimeHour, stepPay } from "@/lib/rankPay";
import { PROMOTION_RAISE_2026, annualGradePay, performancePay, promotedSalary } from "@/lib/annualGradePay";
import { HAZARD_2027 } from "@/lib/publicPay2027";
import {
  BUDGET_PASSED, APPROVED_RELEASE, aboutRange, about, allowance, allowanceTable, annualLimit, annualTitle, bonusRows, card, fieldRow, isConfirmed, law, net, netGap, netRange, overtimeRow, pay, payGap, payRule, payTable, payWon, performanceRow, positionRow, raised, rule, stepTitle, table, won,
  type FactRow, type RankContent,
} from "./kit";

const POLICE = "경찰공무원법";
const HIRE = "경찰공무원 임용령";
const PROMOTE = "경찰공무원 승진임용 규정";
const PROMOTE_RULE = "경찰공무원 승진임용 규정 시행규칙";
const SENIORITY = "경찰공무원 근속승진 운영규칙";
const ACTING_GUIDE = rule("공무원보수 등의 업무지침", "제7장 별표 3");
const CONFIRMED = isConfirmed("police");
const DECREE = allowancesConfirmed("police");
const HAZARD = DECREE ? HAZARD_2027 : 80_000;
const hour = (name: Parameters<typeof overtimeHour>[0]) => ({ before: won(overtimeHour(name, 2026)), now: won(overtimeHour(name)) });
const acting = (amount: number, who: string): FactRow => ({ label: "대우공무원수당", value: `10호봉이면 월 ${won(amount)} (${who})`, source: [ACTING_GUIDE, allowance("제6조의2")], year: 2026 });
const patrol = (name: "순경" | "경장" | "경사" | "경위" | "경감", step: number) => fieldRow("파출소 근무 세후", name, step, `위험근무수당 ${won(HAZARD)}, 시간외 40시간`);

export function sungyeong(): RankContent {
  return {
    title: stepTitle("순경", 1),
    description: `순경 1호봉은 ${Y}년 봉급 ${payWon("순경", 1)}, 세후 ${net("순경", 1)}입니다. 군 복무와 교육 기간을 더해 3호봉이면 ${net("순경", 3)}. 31호봉까지의 세후, 파출소 수당, 경장 승진을 정리했습니다.`,
    lead: [
      `경력 없이 순경이 되면 ${Y}년 1호봉 봉급 ${payWon("순경", 1)}을 받고, 세후로는 ${net("순경", 1)}입니다.`,
      `군 복무와 임용 전 경찰 교육 기간을 더해 2년 이상이면 3호봉에서 시작합니다. 봉급이 ${payWon("순경", 3)}으로 늘고 통장에는 ${net("순경", 3)}이 들어옵니다.`,
    ],
    cards: [card("1호봉 세후", "순경", 1), card("3호봉 세후", "순경", 3), card("5호봉 세후", "순경", 5)],
    tableNotes: ["표는 사무실에서 일하는 순경의 금액입니다. 파출소나 기동대처럼 위험근무수당을 받고 초과근무가 많은 자리는 이보다 많습니다."],
    extras: {
      title: "파출소에서 일하면 얼마나 더 받나요?",
      facts: [
        { text: "112 신고를 받고 긴급 출동하면 한 건에 4,000원, 하루 40,000원까지 출동수당이 붙습니다(2026년). 낮에는 긴급성이 높은 범죄사건, 밤 10시부터 아침 6시까지는 주요 범죄사건 등이 대상입니다.", source: allowanceTable("11") },
        { text: "위험근무수당은 2026년 월 60,000원이고 파출소·기동대·검문소 소속과 수사·교통 외근 등은 가산금을 더 받을 수 있습니다.", source: [allowanceTable("8"), allowanceTable("9")] },
      ],
      rows: [
        patrol("순경", 1),
        positionRow("순경", "9급과 같음"),
        overtimeRow("순경", DECREE ? "10호봉 봉급의 60%로 계산" : "9호봉 봉급의 60%로 계산. 경장부터는 10호봉"),
        { label: "야간·휴일근무", value: "야간 1시간 3,725원, 휴일 하루 89,830원 (교대근무)", source: rule("공무원보수 등의 업무지침", "제7장 별표 2") },
        ...bonusRows("순경", 3, "3호봉, 근무 2년"),
        { label: "함정근무수당", value: "경비함정 월 92,000원, 특수함정 월 65,800원", source: allowanceTable("11") },
        performanceRow(2_590_200),
      ],
    },
    career: {
      title: "순경이 되는 길과 경장 승진",
      facts: [
        { text: "순경에서 경장으로 오르는 승진시험은 없습니다. 심사승진, 근속승진, 특별승진으로만 오릅니다.", source: law(PROMOTE, "제4조") },
        { text: "이 시험은 2023년 8월 개정으로 없어졌고, 2025년까지는 경과 규정으로 시험 몫이 남아 있었습니다.", source: { label: `${PROMOTE} 부칙 제2조`, href: "https://www.law.go.kr/법령/경찰공무원승진임용규정" } },
        { text: "순경 공채는 18세부터 40세까지 볼 수 있습니다. 1종 대형이나 1종 보통 운전면허가 있어야 합니다.", source: [law(POLICE, "제10조"), law(HIRE, "제39조"), table(HIRE, "1의3")] },
        { text: "임용되면 1년 동안 시보로 일합니다. 9급 공무원의 시보 6개월보다 깁니다.", source: law(POLICE, "제13조") },
        { text: "근속승진 기간 4년은 경찰 계급 가운데 가장 짧습니다. 경장은 5년, 경사는 6년 6개월, 경위는 8년입니다.", source: law(POLICE, "제16조") },
      ],
      rows: [
        { label: "경장 승진", value: "심사는 순경 1년 이상, 근속승진은 4년 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "군 복무 18개월", value: `2호봉에서 시작하고 6개월 뒤 3호봉 (2호봉 봉급 ${payWon("순경", 2)}, ${Y}년)`, source: payTable("15") },
        { label: "임용 전 교육 기간", value: `1호봉 봉급의 80%인 ${won(Math.round(stepPay("순경", 1).pay * 0.8))}을 받을 수 있음 (${Y}년)`, source: law(HIRE, "제21조") },
        { label: "정년", value: "60세. 6월 30일이나 12월 31일에 퇴직하고 계급정년은 없음", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경장이 되면 월급이 얼마나 오르나요?",
      text: [
        `1호봉에서 시작해 4년 뒤 근속승진하면 순경 5호봉에서 경장 4호봉이 됩니다. 호봉은 한 칸 낮아지지만 봉급은 ${payGap(["순경", 5], ["경장", 4])} 오릅니다.`,
        `호봉이 같다면 차이는 더 큽니다. 5호봉에서는 경장이 ${payGap(["순경", 5], ["경장", 5])} 많습니다.`,
      ],
      compare: { label: "같은 5호봉", columns: [["순경", 5], ["경장", 5], ["경사", 5]] },
    },
    next: {
      intro: CONFIRMED
        ? `순경 1호봉 봉급은 2027년에 ${raised("순경", 1)} 올라 월 ${payWon("순경", 1)}입니다. 5호봉에서는 ${raised("순경", 5)} 늘었습니다.`
        : "첫 호봉이 가장 많이 오릅니다. 12월 29일에 의결된 2027년 개정안에서 9급과 봉급이 같은 순경 1호봉은 5.9%, 나머지 호봉은 3.9%입니다. 새 봉급표가 아직 공포되지 않아 2026년 봉급에 이 비율을 넣어 예상했습니다.",
      sources: [APPROVED_RELEASE],
      steps: [["순경", 1], ["순경", 3], ["순경", 5], ["순경", 10]],
      items: [
        {
          kind: "allowance",
          draft: "순경만 9호봉으로 계산하던 시간외근무수당이 다른 계급처럼 10호봉 기준이 됩니다(개정안). 2026년 봉급에 넣으면 1시간에 370원 늘어난 11,545원입니다.",
          done: `시간외 단가의 기준 호봉이 9호봉에서 10호봉으로 바뀌어 1시간 ${hour("순경").before}에서 ${hour("순경").now}이 됐습니다.`,
        },
        { kind: "allowance", draft: "위험근무수당 가산금은 월 20,000원에서 30,000원으로 오릅니다(개정안).", done: "위험근무수당 가산금은 2027년부터 월 30,000원입니다." },
        { kind: "allowance", draft: "개정안은 수사부서에서 직접 수사하는 경찰의 범죄수사수당을 월 60,000원까지 주도록 넓힙니다. 지금은 민원사건 전담과 과학수사만 대상입니다.", done: "수사부서에서 직접 수사하는 경찰은 범죄수사수당을 월 60,000원까지 받습니다." },
      ],
    },
    faq: [
      { question: "순경 승진시험은 없어졌나요?", answer: "순경에서 경장으로 오르는 시험은 없어졌습니다. 2026년에는 심사승진, 4년 근속승진, 특별승진으로 경장이 됩니다. 경장에서 경사로 오를 때부터는 시험이 있습니다." },
      { question: "군대를 다녀오면 순경 몇 호봉에서 시작하나요?", answer: `2026년 기준 18개월을 복무했다면 2호봉이고 6개월이 남습니다. 임용 전 경찰 교육 기간도 호봉에 들어가므로 둘을 더해 2년 이상이면 3호봉에서 시작합니다. ${Y}년 3호봉 봉급은 ${payWon("순경", 3)}입니다.` },
      { question: "경장이 되려면 순경으로 몇 년 일해야 하나요?", answer: "2026년 기준 심사승진은 1년 이상, 근속승진은 4년 이상 재직해야 합니다. 근속승진 임용일은 매월 1일입니다." },
    ],
  };
}

export function gyeongjang(): RankContent {
  return {
    title: stepTitle("경장", 4),
    description: `${Y}년 경장 4호봉은 봉급 ${payWon("경장", 4)}, 세후 ${net("경장", 4)}입니다. 순경 4년 뒤 근속승진한 사람의 첫 호봉입니다. 31호봉까지의 세후, 경사 승진시험 과목과 비율을 확인하세요.`,
    lead: [
      `순경 1호봉에서 시작해 4년 만에 근속승진한 경장은 4호봉입니다. ${Y}년 봉급은 ${payWon("경장", 4)}, 세후는 ${net("경장", 4)}입니다.`,
      `경장 1호봉은 봉급 ${payWon("경장", 1)}에 세후 ${net("경장", 1)}, 31호봉은 ${payWon("경장", 31)}에 ${net("경장", 31)}입니다.`,
    ],
    cards: [card("4호봉 세후", "경장", 4, "순경 4년 뒤 승진"), card("10호봉 세후", "경장", 10), card("31호봉 세후", "경장", 31)],
    tableNotes: ["호봉은 승급 기간 1년을 채운 그달 1일에 하나 오릅니다. 순경에서 승진한 사람은 근무연수가 표보다 길어 정근수당이 조금 더 많습니다."],
    extras: {
      title: "경장에게 붙는 수당과 금액",
      facts: [
        { text: "직급보조비는 순경 때와 똑같습니다. 경사가 되어야 5,000원 늘어납니다(2026년).", source: allowanceTable("15") },
        { text: "경장으로 4년 이상 일하고 대우공무원으로 뽑히면 매달 수당을 더 받습니다. 금액은 호봉마다 다릅니다.", source: [ACTING_GUIDE, allowance("제6조의2")] },
      ],
      rows: [
        patrol("경장", 4),
        positionRow("경장", "순경과 같음"),
        overtimeRow("경장", "10호봉 봉급의 60%로 계산"),
        ...bonusRows("경장", 5, "5호봉, 근무 4년"),
        acting(119_810, "경장 4년 이상"),
        { label: "함정근무수당", value: "경비함정 월 112,000원, 특수함정 월 80,500원", source: allowanceTable("11") },
        performanceRow(2_994_700),
      ],
    },
    career: {
      title: "경사로 오를 때 승진시험을 처음 봅니다",
      facts: [
        { text: "경사부터 경정까지의 승진은 특별승진 몫을 뺀 인원의 70%를 심사로, 30%를 시험으로 뽑습니다. 경찰청장이 따로 정하는 특수분야는 비율이 다를 수 있습니다.", source: law(PROMOTE, "제4조") },
        { text: "경사 승진시험은 형법 35%, 형사소송법 35%, 실무종합 30%입니다(일반 분야).", source: table(PROMOTE_RULE, "7") },
        { text: "경장은 경력경쟁채용으로도 뽑습니다. 20세부터 40세까지 응시할 수 있습니다.", source: table(HIRE, "1의3") },
        { text: "경장·경사·경위 근속승진은 매월 1일에 임용합니다.", source: rule(SENIORITY, "제6조") },
      ],
      rows: [
        { label: "경장이 되려면", value: "심사는 순경 1년 이상, 근속승진은 4년 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "경사 승진", value: "심사와 시험은 경장 1년 이상, 근속승진은 5년 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "정년", value: "60세. 계급정년은 없음", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경사로 승진하면 얼마나 오르나요?",
      text: [
        `경장이 된 뒤 5년을 채워 근속승진하면 경장 9호봉 ${payWon("경장", 9)}이 경사 8호봉 ${payWon("경사", 8)}이 됩니다. ${payGap(["경장", 9], ["경사", 8])}이 오릅니다.`,
        `순경에서 경장이 될 때는 같은 방법으로 ${payGap(["순경", 5], ["경장", 4])}이 올랐습니다.${pay("경사", 8) - pay("경장", 9) > 3 * (pay("경장", 4) - pay("순경", 5)) ? " 경사 승진 때 오르는 금액이 그 세 배가 넘습니다." : ""}`,
      ],
      compare: { label: "같은 10호봉", columns: [["순경", 10], ["경장", 10], ["경사", 10]] },
    },
    next: {
      intro: CONFIRMED
        ? `경장 봉급은 2027년 1호봉 ${payWon("경장", 1)}에서 31호봉 ${payWon("경장", 31)}까지입니다.`
        : "2026년 12월 국회를 통과한 예산에는 공무원 보수 3.9% 인상이 들어 있습니다. 경장 봉급표에 이 비율을 그대로 넣으면 아래 금액이 됩니다. 새 봉급표가 공포되기 전의 예상입니다.",
      sources: [BUDGET_PASSED],
      steps: [["경장", 1], ["경장", 4], ["경장", 10]],
      items: [
        {
          kind: "allowance",
          draft: "경장의 시간외근무수당은 이미 10호봉의 60%로 계산하므로 개정안으로 기준이 바뀌지 않습니다.",
          done: `경장의 시간외 단가는 1시간 ${hour("경장").now}입니다. 계산 기준은 그대로이고 2026년에는 ${hour("경장").before}이었습니다.`,
        },
        { kind: "allowance", draft: "파출소나 기동대에서 일하는 경장은 위험근무수당 가산금을 10,000원 더 받게 됩니다. 20,000원을 30,000원으로 올리는 개정안입니다.", done: "파출소나 기동대에서 일하면 위험근무수당에 붙는 가산금이 2026년보다 10,000원 많습니다." },
      ],
    },
    faq: [
      { question: "경장에서 경사로 오를 때 승진시험이 있나요?", answer: "있습니다. 승진 예정 인원의 30%가 시험 몫이고, 과목은 2026년 기준 형법, 형사소송법, 실무종합입니다. 경찰에서 이보다 아래인 경장 승진에는 시험이 없습니다." },
      { question: "경사 승진까지 최소 몇 년이 필요한가요?", answer: "심사나 시험은 경장 1년 뒤부터 볼 수 있습니다. 뽑히지 않아도 5년을 채우면 근속승진 대상이 되고, 근속승진 임용일은 매월 1일입니다(2026년 기준)." },
      { question: "경장 5호봉은 월급이 얼마이고 언제 되나요?", answer: `${Y}년 봉급은 ${payWon("경장", 5)}, 세후 ${net("경장", 5)}입니다. 순경 1호봉에서 시작해 4년 만에 근속승진한 사람은 경장 4호봉에서 시작해 1년 뒤 5호봉이 됩니다.` },
    ],
  };
}

export function gyeongsa(): RankContent {
  return {
    title: stepTitle("경사", 8),
    description: `경사는 ${Y}년 1호봉 봉급이 ${payWon("경사", 1)}, 세후 ${net("경사", 1)}입니다. 9년을 근속승진으로 오른 8호봉은 ${net("경사", 8)}. 10호봉 세후, 경위 승진 6년 6개월과 시험 과목을 정리했습니다.`,
    lead: [
      `경사 월급은 ${Y}년 1호봉이 봉급 ${payWon("경사", 1)}, 세후 ${net("경사", 1)}입니다.`,
      `순경 4년과 경장 5년을 채우고 근속승진한 경사는 8호봉이라 봉급 ${payWon("경사", 8)}, 세후 ${net("경사", 8)}을 받습니다.`,
    ],
    cards: [card("8호봉 세후", "경사", 8, "순경에서 9년 뒤"), card("16호봉 세후", "경사", 16), card("31호봉 세후", "경사", 31)],
    tableNotes: [`10호봉은 봉급 ${payWon("경사", 10)}에 세후 ${net("경사", 10)}입니다. 9호봉보다 봉급이 ${payGap(["경사", 9], ["경사", 10])} 많습니다.`],
    extras: {
      title: "경사 수당은 경장과 무엇이 다른가요?",
      facts: [
        {
          text: DECREE
            ? "2026년까지 경사부터는 시간외 단가를 봉급의 55%로 계산해 경장과 차이가 작았습니다. 2027년부터는 모든 계급이 60%입니다."
            : `${Y}년 10호봉 봉급은 경사가 경장보다 ${payGap(["경사", 10], ["경장", 10])} 많은데 시간외 단가는 1시간에 ${won(overtimeHour("경사") - overtimeHour("경장"))}만 많습니다. 봉급에 곱하는 비율이 경장은 60%, 경사는 55%라서입니다.`,
          source: [allowance("제15조"), allowanceTable("12")],
        },
        { text: "대우공무원수당은 봉급과 합쳐 경위 봉급을 넘지 못합니다. 그래서 10호봉 금액이 경장보다 적습니다.", source: ACTING_GUIDE },
      ],
      rows: [
        patrol("경사", 8),
        positionRow("경사", "경장보다 5,000원 많음"),
        overtimeRow("경사", DECREE ? "10호봉 봉급의 60%로 계산" : "10호봉 봉급의 55%로 계산"),
        ...bonusRows("경사", 10, "10호봉, 근무 9년"),
        acting(96_700, "대우공무원으로 뽑힌 경사"),
        { label: "함정근무수당", value: "경비함정 월 122,000원, 특수함정 월 87,800원", source: allowanceTable("11") },
        { label: "항공수당", value: "조종사 월 323,400원, 정비사 월 196,000원 (경찰 헬기)", source: allowanceTable("11") },
        performanceRow(3_616_600, "기준액이 경장보다 621,900원 많음"),
      ],
    },
    career: {
      title: "경위까지 근속승진은 6년\u00a06개월, 시험은 1년부터",
      facts: [
        { text: "근속승진만으로 순경에서 경위까지 가려면 15년 6개월입니다. 순경 4년, 경장 5년에 경사 6년 6개월을 더한 기간입니다.", source: law(POLICE, "제16조") },
        { text: "경위로 근속승진하려면 최근 3년 근무성적평정 평균이 37.5점 이상이어야 합니다.", source: rule(SENIORITY, "제6조") },
        { text: "경위 시험에서도 경사 시험과 같은 세 과목을 봅니다. 형법과 형사소송법이 35%씩, 실무종합이 30%입니다(일반 분야).", source: table(PROMOTE_RULE, "7") },
        { text: "근속승진으로 경감까지 올라가도 호봉제는 그대로 이어집니다.", source: payTable("31") },
      ],
      rows: [
        { label: "경사가 되려면", value: "심사와 시험은 경장 1년 이상, 근속승진은 5년 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "경위 승진", value: "심사와 시험은 경사 1년 이상, 근속승진은 6년 6개월 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "정년", value: "60세. 계급정년은 없음", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경위가 될 때 오르는 봉급",
      text: [
        `경사 8호봉에서 6년 6개월을 더 일해 근속승진하면 경사 14호봉 ${payWon("경사", 14)}에서 경위 13호봉 ${payWon("경위", 13)}으로 바뀝니다.`,
        `한 호봉 낮아지고도 ${payGap(["경사", 14], ["경위", 13])}이 오르고, 직급보조비도 180,000원에서 185,000원이 됩니다(2026년).`,
      ],
      compare: { label: "같은 14호봉", columns: [["경장", 14], ["경사", 14], ["경위", 14]] },
    },
    next: {
      intro: CONFIRMED
        ? `경사 10호봉은 새 봉급표에서 ${payWon("경사", 10)}입니다. 2026년과 견주면 ${raised("경사", 10)} 많습니다.`
        : "봉급은 3.9% 오른다고 놓았습니다. 정부 예산에 적힌 총보수 인상률이고, 경사 봉급표의 실제 금액은 공포된 규정에서 확인해야 합니다.",
      steps: [["경사", 1], ["경사", 8], ["경사", 14]],
      items: [
        {
          kind: "allowance",
          draft: `개정안은 경사부터 55%로 낮아지던 비율을 60%로 맞춥니다. 2026년 봉급에 넣으면 경사 단가는 1시간 ${hour("경사").before}에서 14,110원이 되어 경장과의 차이가 350원에서 1,526원으로 벌어집니다.`,
          done: `경사의 시간외 단가는 2027년 1시간 ${hour("경사").now}입니다. 비율이 60%가 되면서 경장과의 차이가 350원에서 ${won(overtimeHour("경사") - overtimeHour("경장"))}으로 벌어졌습니다.`,
        },
      ],
    },
    faq: [
      { question: "경위로 승진하는 데 걸리는 기간은 얼마인가요?", answer: "승진시험이나 심사에 뽑히면 경사 1년 만에도 됩니다. 근속승진은 6년 6개월이 걸리고, 최근 3년 근무성적평정 평균이 37.5점 이상이어야 합니다(2026년 기준)." },
      { question: "경사 10호봉 월급은 얼마인가요?", answer: `${Y}년 봉급 ${payWon("경사", 10)}에 직급보조비 180,000원, 정액급식비 160,000원, 정근수당 가산금 50,000원, 시간외근무 10시간을 더하고 기여금과 보험료, 세금을 빼면 ${net("경사", 10)}입니다. 부양가족이 없고 근무 9년인 사람을 놓은 계산입니다.` },
      { question: "경사 승진시험은 어떻게 보나요?", answer: "경장이 경사로 오르는 시험입니다. 2026년 기준 형법 35%, 형사소송법 35%, 실무종합 30%이고, 시험으로 뽑는 인원은 승진 예정 인원의 30%입니다." },
    ],
  };
}

export function gyeongwi(): RankContent {
  return {
    title: stepTitle("경위", 1),
    description: `${Y}년 경위 1호봉은 봉급 ${payWon("경위", 1)}, 세후 ${net("경위", 1)}입니다. 경찰대를 졸업하면 3호봉, 순경에서 근속승진하면 13호봉(${net("경위", 13)})입니다. 호봉별 세후와 경감 승진 8년을 정리했습니다.`,
    lead: [
      `경위 1호봉은 ${Y}년 봉급이 ${payWon("경위", 1)}이고 세후로 ${net("경위", 1)}을 받습니다. 호봉에 들어갈 경력이 1년이 안 되는 사람의 금액입니다.`,
      `경찰대학을 졸업한 경위는 3호봉에서 시작해 봉급 ${payWon("경위", 3)}, 세후 ${net("경위", 3)}입니다.`,
      `순경에서 근속승진만으로 올라온 경위는 13호봉이고 세후 ${net("경위", 13)}입니다.`,
    ],
    cards: [card("1호봉 세후", "경위", 1), card("13호봉 세후", "경위", 13, "순경에서 15년 6개월"), card("31호봉 세후", "경위", 31)],
    tableNotes: ["경위 공채든 순경에서 올라왔든 같은 봉급표를 씁니다. 근속승진한 경위는 근무연수가 호봉보다 길어 정근수당과 그 가산금이 표보다 많습니다."],
    extras: {
      title: "교육받을 때와 임용된 뒤에 받는 돈",
      facts: [
        { text: `경위 공채 합격자는 교육 기간에 경위 1호봉 봉급의 80%를 받습니다. ${Y}년 금액으로 월 ${won(Math.round(stepPay("경위", 1).pay * 0.8))}입니다.`, source: payTable("10") },
        { text: "경찰대학생은 2026년 1학년 월 1,215,000원에서 4학년 1,650,000원까지 받습니다.", source: payTable("10") },
      ],
      rows: [
        patrol("경위", 13),
        positionRow("경위", "경감과 같음"),
        overtimeRow("경위", DECREE ? "10호봉 봉급의 60%로 계산" : "10호봉 봉급의 55%로 계산"),
        ...bonusRows("경위", 13, "13호봉, 근무 12년"),
        acting(143_110, "경위 4년 이상"),
        { label: "함정근무수당", value: "경비함정 월 133,000원, 특수함정 월 95,100원", source: allowanceTable("11") },
        performanceRow(4_032_600),
      ],
    },
    career: {
      title: "시보 없이 시작하고, 경감까지는 8년",
      facts: [
        { text: "경위는 순경을 거치지 않고 들어올 수 있습니다. 경찰대학 졸업자와, 경위 공개경쟁채용시험에 합격해 교육을 마친 사람입니다.", source: law(POLICE, "제10조") },
        { text: "이 두 경로로 들어온 사람은 1년 시보를 거치지 않고 바로 경위가 됩니다.", source: law(POLICE, "제13조") },
        { text: "경위 공채는 21세 이상 40세 이하가 볼 수 있고 1종 대형이나 1종 보통 운전면허가 필요합니다.", source: [table(HIRE, "1의3"), law(HIRE, "제39조")] },
        { text: "경감 근속승진은 한 해에 대상자의 50%까지만 하고, 임용일은 1월 1일과 7월 1일입니다.", source: [law(PROMOTE, "제26조"), rule(SENIORITY, "제6조")] },
        { text: "2026년 9월 8일부터는 재난이나 민원 업무를 2년 이상 하면 근속승진 기간을 1년 줄일 수 있습니다. 그날 이후 일한 기간부터 셉니다. 이렇게 줄인 사람은 50% 제한을 넘겨서도 임용할 수 있습니다.", source: law(PROMOTE, "제26조") },
      ],
      rows: [
        { label: "경사에서 경위로", value: "심사와 시험은 경사 1년 이상, 근속승진은 6년 6개월 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "경감 승진", value: "심사와 시험은 경위 1년 이상, 근속승진은 8년 이상", source: [law(PROMOTE, "제5조"), law(POLICE, "제16조")] },
        { label: "경찰대학 졸업", value: "교육 4년의 절반까지 경력으로 넣어 3호봉", source: [payTable("16"), payTable("15")] },
        { label: "정년", value: "60세. 계급정년은 없음", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경사·경감과 같은 호봉에서 견주면",
      text: [
        `13호봉에서 경위는 경사보다 봉급이 ${payGap(["경사", 13], ["경위", 13])}, 세후는 ${netGap(["경사", 13], ["경위", 13])} 많습니다.`,
        `1호봉에서는 경사와 ${payGap(["경사", 1], ["경위", 1])} 차이로 거의 같습니다. 호봉이 오를수록 벌어집니다.`,
      ],
      compare: { label: "같은 13호봉", columns: [["경사", 13], ["경위", 13], ["경감", 13]] },
    },
    next: {
      intro: CONFIRMED
        ? `경위 1호봉은 2027년에 ${payWon("경위", 1)}이 됐습니다.`
        : "경위가 받을 2027년 봉급은 봉급표가 공포되는 날 정해집니다. 그때까지는 총보수 인상률 3.9%로 어림한 금액을 참고하세요.",
      steps: [["경위", 1], ["경위", 3], ["경위", 13], ["경위", 31]],
      items: [
        {
          kind: "allowance",
          draft: `시간외 단가는 개정안을 2026년 봉급에 넣으면 1시간 ${hour("경위").before}에서 15,032원으로 1,253원 오릅니다. 비율이 55%에서 60%로 바뀌기 때문입니다.`,
          done: `시간외 단가는 1시간 ${hour("경위").now}으로 2026년보다 ${won(overtimeHour("경위") - overtimeHour("경위", 2026))} 많습니다. 봉급에 곱하는 비율이 55%에서 60%로 바뀌었습니다.`,
        },
      ],
    },
    faq: [
      { question: "경찰대 졸업자는 경위 몇 호봉부터 시작하나요?", answer: `경찰대학 4년의 절반인 2년까지 경력으로 넣을 수 있어 3호봉이 됩니다. ${Y}년 봉급은 3호봉이 ${payWon("경위", 3)}, 경력이 없는 1호봉이 ${payWon("경위", 1)}입니다.` },
      { question: "경위가 경감으로 오르는 기간은 어떻게 되나요?", answer: "경위 1년이면 심사나 시험을 볼 수 있고, 근속승진은 8년부터입니다. 근속승진은 1월 1일과 7월 1일에 하며 한 해에 대상자의 50%까지만 임용합니다(2026년 기준)." },
      { question: "경위는 계급정년 때문에 일찍 퇴직할 수 있나요?", answer: "아닙니다. 경찰의 계급정년은 경정에서 치안감까지만 있고, 경위는 60세까지 일할 수 있습니다(2026년 기준)." },
    ],
  };
}

export function gyeonggam(): RankContent {
  return {
    title: stepTitle("경감", 20),
    description: `경감은 ${Y}년 1호봉 봉급 ${payWon("경감", 1)}, 32호봉 ${payWon("경감", 32)}입니다. 순경에서 근속승진만으로 오르면 20호봉, 세후 ${net("경감", 20)}. 호봉별 세후와 경정 승진 조건을 정리했습니다.`,
    lead: [
      `${Y}년 경감 봉급은 1호봉 ${payWon("경감", 1)}에서 32호봉 ${payWon("경감", 32)}까지이고, 세후로는 ${netRange("경감", 1, 32)}입니다.`,
      `순경 1호봉에서 시작해 근속승진만으로 경감이 되면 23년 6개월 뒤 20호봉이고 세후 ${net("경감", 20)}입니다.`,
    ],
    cards: [card("1호봉 세후", "경감", 1), card("20호봉 세후", "경감", 20, "순경에서 23년 6개월"), card("32호봉 세후", "경감", 32)],
    tableNotes: ["경감 봉급표는 32호봉까지로 경찰 계급 가운데 칸이 가장 많습니다. 호봉으로 월급을 정하는 경찰은 경감까지입니다."],
    extras: {
      title: "경감이 받는 수당",
      facts: [
        { text: `시간외 단가는 호봉제 경찰 가운데 가장 높아 ${Y}년 1시간 ${hour("경감").now}입니다. 한 달에 57시간까지 인정하고 교대근무나 재난 비상근무는 예외입니다.`, source: [rule("공무원보수 등의 업무지침", "제7장 별표 2"), allowance("제15조")] },
      ],
      rows: [
        patrol("경감", 20),
        positionRow("경감", "경정이 되면 250,000원"),
        overtimeRow("경감", DECREE ? "10호봉 봉급의 60%로 계산" : "10호봉 봉급의 55%로 계산"),
        ...bonusRows("경감", 20, "20호봉, 근무 19년"),
        acting(156_650, "경감 4년 이상"),
        { label: "함정근무수당", value: "경비함정 월 141,000원, 특수함정 월 101,000원", source: allowanceTable("11") },
        { label: "항공수당", value: "월 505,300원 (경찰 헬기 조종사)", source: allowanceTable("11") },
        performanceRow(4_461_900),
      ],
    },
    career: {
      title: "근속승진은 경감이 끝, 경정부터는 다릅니다",
      facts: [
        { text: "근속승진으로 오를 수 있는 마지막 경찰 계급이 경감입니다. 경정이 되려면 심사나 시험, 특별승진을 거쳐야 합니다.", source: law(POLICE, "제16조") },
        { text: "경정은 심사 70%, 시험 30%로 뽑습니다. 시험은 헌법 30%, 경찰행정학 30%, 형사소송법 40%입니다(일반경찰).", source: [law(PROMOTE, "제4조"), table(PROMOTE_RULE, "6")] },
        { text: "경위가 경감으로 오르는 시험은 경찰실무(종합) 30%, 형법 30%, 경찰행정법 40%입니다(일반경찰).", source: table(PROMOTE_RULE, "6") },
        { text: "경력경쟁채용으로도 경감이 될 수 있습니다. 23세에서 40세까지, 정보통신과 항공 분야는 45세까지입니다.", source: table(HIRE, "1의3") },
        { text: "해 중간에 경정으로 승진하면 그해 말까지는 호봉제로 받고 다음 해 1월 1일부터 연봉제가 됩니다. 1월 1일에 승진하면 그해부터 연봉제입니다.", source: payRule("제33조") },
        { text: "경감에게는 계급정년이 없습니다. 다만 경정에서 강등된 경감은 경정의 계급정년을 따릅니다.", source: law(POLICE, "제30조") },
      ],
      rows: [
        { label: "경감 근속승진", value: "경위로 8년 이상, 한 해에 대상자의 50%까지", source: [law(POLICE, "제16조"), law(PROMOTE, "제26조")] },
        { label: "경정 승진", value: "경감으로 2년 이상 재직한 뒤 심사나 시험", source: law(PROMOTE, "제5조") },
        { label: "정년", value: "60세", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경정이 되면 보수 제도가 바뀝니다",
      text: [
        `20호봉 봉급은 경감이 경위보다 ${payGap(["경위", 20], ["경감", 20])} 많습니다.`,
        "경정의 봉급표 금액은 월급이 아니라 연봉을 처음 정할 때 쓰는 기준입니다. 정근수당과 명절휴가비까지 합쳐 열두 달로 나눠 받기 때문에, 아래에서는 한 해 세전으로 견주는 편이 정확합니다.",
      ],
      compare: { label: "같은 20호봉", columns: [["경위", 20], ["경감", 20], ["경정", 20]] },
    },
    next: {
      intro: CONFIRMED
        ? `경감 봉급표는 2027년 1호봉 ${payWon("경감", 1)}, 32호봉 ${payWon("경감", 32)}입니다.`
        : "공고된 개정안에는 봉급표를 3.9% 인상에 맞춰 바꾼다는 내용만 있고 경감 금액은 없습니다. 2026년 표의 1호봉, 20호봉, 32호봉에 3.9%를 넣어 어림했습니다.",
      steps: [["경감", 1], ["경감", 20], ["경감", 32]],
      items: [
        {
          kind: "allowance",
          draft: `개정안을 2026년 봉급에 넣으면 경감의 시간외 단가는 1시간 ${hour("경감").before}에서 16,453원이 됩니다. 한 달 상한인 57시간을 채우면 78,147원 차이입니다.`,
          done: `시간외 단가는 2026년 ${hour("경감").before}에서 2027년 ${hour("경감").now}이 됐습니다. 한 달 상한인 57시간을 채우면 ${won((overtimeHour("경감") - overtimeHour("경감", 2026)) * 57)} 많습니다.`,
        },
      ],
    },
    faq: [
      { question: "경감 30호봉과 마지막 호봉은 얼마인가요?", answer: `${Y}년 봉급은 30호봉이 월 ${payWon("경감", 30)}, 마지막 32호봉이 월 ${payWon("경감", 32)}입니다. 세후로는 ${net("경감", 30)}과 ${net("경감", 32)}입니다.` },
      { question: "경감에서 경정으로는 어떻게 승진하나요?", answer: "2026년 기준 경감으로 2년 이상 재직해야 하고, 심사 70%와 시험 30%로 뽑습니다. 근속승진은 없습니다." },
      { question: "경감은 계급정년 없이 60세까지 일하나요?", answer: "그렇습니다. 다만 경정으로 승진하면 그때부터 14년 계급정년이 적용되고, 징계로 경정에서 강등된 경감도 그 계급정년을 따릅니다(2026년 기준)." },
    ],
  };
}

const performance = (grade: "경정" | "총경"): FactRow => ({
  label: "성과연봉",
  value: `S등급 ${won(performancePay(grade, 0.08))}, A등급 ${won(performancePay(grade, 0.06))}, B등급 ${won(performancePay(grade, 0.04))}, C등급 없음`,
  source: payTable("34의2"),
  year: 2026,
});

export function gyeongjeong(): RankContent {
  const limit = annualLimit("경정");
  const [low, high] = [annualGradePay("경정", limit.min, limit.year), annualGradePay("경정", limit.max, limit.year)];
  const tenth = stepPay("경정", 10);
  return {
    title: annualTitle("경정 월급", "경정", 10, { year: limit.year, low: low.net, high: high.net }),
    description:
      limit.year === Y
        ? `경정은 연봉제입니다. ${Y}년 연봉은 ${won(limit.min)}에서 ${won(limit.max)}이고 세후로는 월 ${aboutRange(low.net, high.net)}입니다. 봉급표로 정한 연봉, 계급정년 14년을 정리했습니다.`
        : `경정은 연봉제입니다. ${Y}년 봉급표 10호봉으로 정한 연봉은 ${won(tenth.salary!)}이고 세후로는 월 ${about(tenth.net)}입니다. 호봉별 연봉, 계급정년 14년을 정리했습니다.`,
    lead:
      limit.year === Y
        ? [
            `경정은 월급이 아니라 연봉을 열두 달로 나눠 받습니다. ${Y}년 연봉은 ${won(limit.min)}에서 ${won(limit.max)} 사이이고, 세후로는 한 달에 ${aboutRange(low.net, high.net)}입니다.`,
            `봉급표 10호봉으로 연봉을 정하면 ${Y}년 ${won(tenth.salary!)}, 세후 월 ${about(tenth.net)}입니다.`,
          ]
        : [
            `경정은 월급이 아니라 연봉을 열두 달로 나눠 받습니다. ${Y}년 봉급표 10호봉으로 정한 연봉은 ${won(tenth.salary!)}이고, 세후로는 한 달에 ${about(tenth.net)}입니다.`,
            `연봉의 하한과 상한은 ${limit.year}년에 ${won(limit.min)}과 ${won(limit.max)}이었습니다.`,
          ],
    cards: [card("1호봉 세후", "경정", 1, `연봉 ${won(stepPay("경정", 1).salary!)}`), card("15호봉 세후", "경정", 15, `연봉 ${won(stepPay("경정", 15).salary!)}`), card("30호봉 세후", "경정", 30, `연봉 ${won(stepPay("경정", 30).salary!)}`)],
    tableNotes: ["봉급표의 금액은 월급이 아니라 연봉을 처음 정할 때 쓰는 기준입니다. 정해진 뒤의 연봉은 해마다 인상률과 성과연봉에 따라 달라집니다."],
    extras: {
      title: "연봉에 들어 있는 것과 따로 받는 것",
      facts: [
        { text: "경정의 기본연봉에는 봉급, 정근수당, 명절휴가비가 들어 있습니다. 여기에 성과연봉을 더해 열두 달로 나눕니다.", source: [payTable("31"), payRule("제36조")] },
        { text: "정근수당, 명절휴가비, 성과상여금은 따로 나오지 않습니다. 직급보조비, 정액급식비, 시간외근무수당은 연봉과 따로 받습니다.", source: allowance("제19조") },
      ],
      rows: [
        { label: "연봉 한계액", value: `하한 ${won(limit.min)}, 상한 ${won(limit.max)}`, source: payTable("33"), year: limit.year },
        performance("경정"),
        positionRow("경정", "5급과 같음"),
        overtimeRow("경정", "시간외근무수당을 받는 가장 높은 경찰 계급"),
        acting(176_150, "경정 7년 이상"),
        { label: "항공수당", value: "조종사 월 631,700원, 정비사 월 313,400원 (경찰 헬기)", source: allowanceTable("11") },
      ],
    },
    career: {
      title: "경정이 되면 14년 계급정년이 시작됩니다",
      facts: [
        { text: "경정에 오른 지 14년이 되면 60세 전이라도 퇴직합니다. 계급정년과 연령정년 가운데 먼저 닿는 쪽이 적용됩니다.", source: law(POLICE, "제30조") },
        { text: "수사, 정보, 외사, 안보 같은 특수 부문에서 지정을 받으면 계급정년을 4년까지 늘릴 수 있습니다. 늘린 사람은 승진할 수 없습니다.", source: law(POLICE, "제30조") },
        { text: "경정을 뽑는 공개경쟁시험도 있고 25세 이상 40세 이하가 볼 수 있습니다. 5급 공채 합격자는 경력경쟁채용으로 들어올 수 있습니다.", source: [law(POLICE, "제10조"), table(HIRE, "1의3")] },
        { text: "총경 승진시험은 없습니다. 경정으로 2년 이상 재직하고 심사를 통과해야 합니다.", source: [law(PROMOTE, "제5조"), law(POLICE, "제15조")] },
      ],
      rows: [
        { label: "경정이 되려면", value: "경감으로 2년 이상. 심사 70%, 시험 30%", source: [law(PROMOTE, "제5조"), law(PROMOTE, "제4조")] },
        { label: "경정 승진시험", value: "헌법 30%, 경찰행정학 30%, 형사소송법 40% (일반경찰)", source: table(PROMOTE_RULE, "6") },
        { label: "총경 승진", value: "경정으로 2년 이상, 승진심사", source: law(PROMOTE, "제5조") },
      ],
    },
    gap: {
      title: "경감과 총경 사이에서 연봉은 어디쯤인가요?",
      text: [
        `봉급표 20호봉으로 연봉을 정하면 경정은 ${formatManwonKorean(Math.round(stepPay("경정", 20).salary! / 10_000))}, 총경은 ${formatManwonKorean(Math.round(stepPay("총경", 20).salary! / 10_000))}입니다. 총경 연봉에는 관리업무수당 9%가 들어 있습니다.`,
        "경감까지는 호봉제라 정근수당과 명절휴가비를 받는 달에 월급이 늘지만, 경정은 열두 달이 같습니다. 그래서 한 해 세전으로 견줍니다.",
      ],
      compare: { label: "같은 20호봉", columns: [["경감", 20], ["경정", 20], ["총경", 20]] },
    },
    next: {
      intro: CONFIRMED
        ? `2027년 봉급표로 경정 10호봉의 연봉을 정하면 ${won(tenth.salary!)}입니다.`
        : "이미 경정인 사람의 연봉은 봉급표가 아니라 지금의 기본연봉에서 오릅니다. 아래는 봉급표에 3.9%를 넣어 새로 정한 연봉이 어떻게 달라지는지 본 예상입니다.",
      steps: [["경정", 1], ["경정", 10], ["경정", 20]],
      items: [
        {
          kind: "allowance",
          draft: "시간외근무수당은 연봉과 따로 받으므로 개정안의 비율 인상(60%)이 경정에게도 적용됩니다. 2026년 봉급표로 계산하면 1시간에 1,542원 많은 18,502원입니다.",
          done: `시간외근무 1시간은 ${hour("경정").now}입니다. 2026년 ${hour("경정").before}보다 ${won(overtimeHour("경정") - overtimeHour("경정", 2026))} 많습니다.`,
        },
        { kind: "pay", draft: "총경으로 승진할 때 기본연봉에 더하는 금액은 8,909,000원에서 9,257,000원으로 348,000원 오릅니다(개정안)." },
        { kind: "pay", draft: "연봉의 하한과 상한도 새 표로 바뀌지만 2026년 12월 22일 공고에는 금액이 없습니다." },
      ],
    },
    faq: [
      { question: "경정 계급정년은 폐지됐나요?", answer: "폐지되지 않았습니다. 2026년 12월에 시행 중인 경찰공무원법에 14년으로 적혀 있습니다. 특수 부문 지정을 받으면 4년까지 늘릴 수 있습니다." },
      { question: "경정 30호봉이면 봉급표 금액을 그대로 받나요?", answer: `받지 않습니다. 봉급표의 30호봉은 ${Y}년 ${payWon("경정", 30)}이지만 이 표는 연봉을 처음 정할 때 씁니다. 월급은 기본연봉과 성과연봉을 합쳐 열두 달로 나눈 금액입니다.` },
      { question: "경정 승진시험 과목은 무엇인가요?", answer: "2026년 기준 일반경찰은 1차 헌법과 경찰행정학, 2차 형사소송법입니다. 배점은 30%, 30%, 40%입니다." },
    ],
  };
}

export function chonggyeong(): RankContent {
  const limit = annualLimit("총경");
  const [low, high] = [annualGradePay("총경", limit.min, limit.year), annualGradePay("총경", limit.max, limit.year)];
  const from = 65_000_000;
  const promoted = promotedSalary(from, "총경");
  const tenth = stepPay("총경", 10);
  return {
    title: annualTitle("총경 월급", "총경", 10, { year: limit.year, low: low.net, high: high.net }),
    description:
      limit.year === Y
        ? `${Y}년 총경 연봉은 ${won(limit.min)}에서 ${won(limit.max)}입니다. 직급보조비를 더한 세후는 월 ${aboutRange(low.net, high.net)}. 승진할 때 오르는 연봉, 계급정년 11년을 정리했습니다.`
        : `총경 연봉은 ${Y}년 봉급표 10호봉으로 정하면 ${won(tenth.salary!)}, 직급보조비를 더한 세후는 월 ${about(tenth.net)}입니다. 승진할 때 오르는 연봉, 계급정년 11년을 정리했습니다.`,
    lead: [
      limit.year === Y
        ? `총경의 ${Y}년 연봉은 ${won(limit.min)}에서 ${won(limit.max)} 사이입니다. 달마다 직급보조비와 급식비를 더하고 기여금과 세금을 빼면 ${aboutRange(low.net, high.net)}이 들어옵니다.`
        : `${Y}년 봉급표 10호봉으로 정한 총경 연봉은 ${won(tenth.salary!)}입니다. 달마다 직급보조비와 급식비를 더하고 기여금과 세금을 빼면 ${about(tenth.net)}이 들어옵니다.`,
      `기본연봉 ${formatManwonKorean(from / 10_000)}인 경정이 2026년에 승진하면 총경 기본연봉은 ${won(promoted)}으로 계산합니다.`,
    ],
    cards: [
      card("1호봉 세후", "총경", 1, `연봉 ${won(stepPay("총경", 1).salary!)}`),
      card("14호봉 세후", "총경", 14, `연봉 ${won(stepPay("총경", 14).salary!)}`),
      card("28호봉 세후", "총경", 28, `연봉 ${won(stepPay("총경", 28).salary!)}`),
    ],
    tableNotes: [
      "총경은 대부분 연봉제인 경정에서 승진하므로 실제 연봉은 이 표가 아니라 승진 전 기본연봉에 정해진 금액을 더해 나옵니다. 표는 봉급표로 연봉을 새로 정할 때의 금액입니다.",
      limit.year === Y
        ? "낮은 호봉은 계산한 금액이 하한액보다 적어 하한액이 연봉이 됩니다."
        : `낮은 호봉은 계산한 금액이 하한액보다 적습니다. 표에는 2026년 하한액 ${won(limit.min)}을 적었고, ${Y}년 하한액은 이보다 높을 수 있습니다.`,
    ],
    extras: {
      title: "총경 연봉에는 관리업무수당이 들어 있습니다",
      facts: [
        { text: "총경은 관리업무수당(봉급의 9%)을 받는 계급이라 시간외·야간·휴일근무수당이 없습니다. 이 수당도 연봉에 합쳐 열두 달로 나눠 받습니다.", source: [allowance("제17조의2"), allowanceTable("13"), payTable("31")] },
        { text: "경정에서 총경이 될 때 기본연봉에 더하는 금액은 2026년 8,909,000원에 관리업무수당 몫입니다. 일반직 5급이 4급으로 오를 때와 같습니다.", source: payRule("제37조") },
      ],
      rows: [
        { label: "연봉 한계액", value: `하한 ${won(limit.min)}, 상한 ${won(limit.max)}`, source: payTable("33"), year: limit.year },
        performance("총경"),
        positionRow("총경", "전용 승용차를 제공받으면 140,000원을 뺌"),
        { label: "경무관 승진 때", value: `기본연봉에 ${won(PROMOTION_RAISE_2026.경무관)}을 더함`, source: payRule("제37조"), year: 2026 },
      ],
    },
    career: {
      title: "시험 없이 심사로, 계급정년은 11년",
      facts: [
        { text: "승진시험은 경정으로 오를 때까지만 있습니다. 총경부터는 승진심사로 오릅니다.", source: law(POLICE, "제15조") },
        { text: "한 해 승진 예정 인원은 총경 정원의 20%를 넘을 수 없습니다. 그 인원이 실제 결원과 예상 결원을 합한 것보다 적으면 부족한 만큼 더할 수 있습니다.", source: law(PROMOTE, "제4조") },
        { text: "2026년 11월 10일부터 현저한 공적을 세운 경정을 총경으로 특별승진시킬 수 있습니다. 인원은 원칙적으로 승진 예정 인원의 3% 이내입니다.", source: [law(PROMOTE, "제38조"), law(PROMOTE, "제4조")] },
        { text: "특수 부문에서 지정을 받은 총경은 계급정년을 4년까지 늘릴 수 있지만 경무관으로 승진할 수 없습니다.", source: law(POLICE, "제30조") },
      ],
      rows: [
        { label: "총경 승진", value: "경정으로 2년 이상, 승진심사", source: law(PROMOTE, "제5조") },
        { label: "경무관 승진", value: "총경으로 3년 이상. 예정 인원은 원칙적으로 경무관 정원의 25%까지", source: [law(PROMOTE, "제5조"), law(PROMOTE, "제4조")] },
        { label: "정년", value: "총경이 된 지 11년, 또는 60세 가운데 먼저 닿는 쪽", source: law(POLICE, "제30조") },
      ],
    },
    gap: {
      title: "경정에서 총경이 되면 달라지는 금액",
      text: [
        `기본연봉이 ${formatManwonKorean(from / 10_000)}에서 ${formatManwonKorean(Math.round(promoted / 10_000))}으로 오르고 직급보조비도 월 250,000원에서 400,000원이 됩니다(2026년). 대신 시간외근무수당은 없어집니다.`,
        "봉급표에서 같은 호봉을 놓고 보면 차이는 아래와 같습니다.",
      ],
      compare: { label: "같은 15호봉", columns: [["경정", 15], ["총경", 15]] },
    },
    next: {
      intro: CONFIRMED
        ? `2027년 봉급표 10호봉으로 정한 총경 연봉은 ${won(stepPay("총경", 10).salary!)}입니다.`
        : `연봉 상한 ${won(limit.max)}은 2026년 금액입니다. 2027년 상한과 하한은 2026년 12월 22일 공고에 없습니다. 봉급표가 3.9% 오른다고 놓으면 새로 정하는 연봉은 아래처럼 달라집니다.`,
      steps: [["총경", 10], ["총경", 20], ["총경", 28]],
      items: [
        { kind: "pay", draft: "총경이 될 때와 경무관이 될 때 더하는 기본연봉도 오릅니다. 개정안의 금액은 총경 9,257,000원, 경무관 10,153,000원입니다." },
      ],
    },
    faq: [
      { question: "총경 승진은 시험으로 하나요?", answer: "아닙니다. 2026년 기준 승진심사로 뽑습니다. 경정으로 2년 이상 재직해야 심사 대상이 됩니다. 2026년 11월 10일부터는 특별승진도 가능합니다." },
      { question: "총경은 한 해에 얼마나 승진하나요?", answer: "예정 인원은 총경 정원의 20%를 넘을 수 없습니다. 실제 결원과 예상 결원이 그보다 많으면 부족한 만큼 더할 수 있습니다(2026년 기준)." },
      { question: "총경의 계급정년은 언제 오나요?", answer: "총경이 된 지 11년입니다(2026년 기준). 60세 연령정년과 비교해 먼저 닿는 쪽이 적용됩니다. 특수 부문에서 일하도록 지정받은 총경은 최대 4년 더 일할 수 있습니다." },
    ],
  };
}
