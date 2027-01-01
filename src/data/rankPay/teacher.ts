// 교감·교장의 월급 쪽 글. 규칙은 kit.ts 머리말.
// 봉급표는 교사와 같고 수당이 다르다 — 교장은 관리업무수당 7.8%, 교감은 시간외근무수당.
import { CIVIL_PAY_YEAR as Y } from "@/lib/civilServantNetPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { PAY_FULL_2027 } from "@/lib/payTablesFull2027";
import { HEAD_YEAR, allowancesConfirmed, lastStep, principalManagement, stepPay, viceOvertime } from "@/lib/rankPay";
import {
  allowance, allowanceTable, bonusRows, card, isConfirmed, law, net, netGap, payTable, payWon, raised, rule, table, won,
  type RankContent,
} from "./kit";

const EDU = "교육공무원법";
const SCHOOL = "초ㆍ중등교육법";
const CONFIRMED = isConfirmed("teacher");
const DECREE = allowancesConfirmed("teacher");

export function principal(): RankContent {
  const steps = Array.from({ length: lastStep("교장") }, (_, i) => i + 1);
  const over = steps.find((step) => stepPay("교장", step).annual >= 100_000_000)!;
  const yearly = (step: number) => won(stepPay("교장", step).annual);
  return {
    // '교장 연봉'을 찾는 사람도 이 쪽으로 온다(직업 쪽 '교장'은 만들지 않는다 — ANSWERED_ELSEWHERE)
    title: `교장 월급 ${HEAD_YEAR} — 교감과 차이, 연봉 1억원 넘는 호봉`,
    description: `${Y}년 40호봉 교장은 세후 ${net("교장", 40)}, 같은 호봉 교감은 ${net("교감", 40)}입니다. 봉급표는 교사와 같고 수당이 다릅니다. 관리업무수당 7.8%, 교장 임기 4년, 연봉 1억원이 넘는 호봉을 확인하세요.`,
    lead: [
      `교장은 ${Y}년 40호봉에서 봉급 ${payWon("교장", 40)}에 수당을 더해 세후 ${net("교장", 40)}을 받습니다. 같은 호봉의 교감은 세후 ${net("교감", 40)}입니다.`,
      `30호봉이면 교장이 ${net("교장", 30)}, 교감이 ${net("교감", 30)}입니다. 둘 다 교사와 같은 봉급표를 쓰고, 달라지는 것은 수당입니다.`,
    ],
    cards: [card("교감 30호봉 세후", "교감", 30), card("교장 30호봉 세후", "교장", 30), card("교장 40호봉 세후", "교장", 40)],
    tableNotes: [
      "교감이나 교장이 되어도 호봉은 교사 때에서 그대로 이어지고 연봉제로 바뀌지도 않습니다. 사범대를 나와 9호봉에서 시작한 교사를 놓고 근무연수를 셌습니다.",
      `40호봉이 지나면 1년마다 ${won(PAY_FULL_2027?.longServiceAdd ?? 81_000)}의 근속가봉을 10번까지 더 받을 수 있습니다${PAY_FULL_2027?.longServiceAdd ? "" : "(2026년)"}.`,
    ],
    extras: {
      title: "교장과 교감, 수당이 어떻게 다른가요?",
      facts: [
        { text: "교장은 월 봉급의 7.8%를 관리업무수당으로 받고 시간외근무수당은 받지 않습니다. 교감은 그 반대입니다.", source: allowance("제17조의2") },
        { text: "교육경력 30년 이상이고 55세 이상이면 받는 월 50,000원의 가산금은 교사와 수석교사만 대상이고 교감과 교장은 받지 않습니다(2026년).", source: allowanceTable("11") },
      ],
      rows: [
        { label: "직급보조비", value: "교장 월 450,000원, 교감 월 300,000원", source: allowanceTable("15") },
        { label: "교장 관리업무수당", value: `40호봉이면 월 ${won(principalManagement(40, Y))} (봉급의 7.8%)`, source: allowance("제17조의2"), year: Y },
        { label: "교감 시간외근무 1시간", value: `${won(viceOvertime(Y))} (25호봉 봉급의 ${DECREE ? 60 : 55}%로 계산)`, source: rule("공무원보수 등의 업무지침", "제7장 별표 2"), year: Y },
        { label: "교직수당", value: "월 250,000원 (교사와 같음)", source: allowanceTable("11") },
        { label: "보전수당", value: "교장 월 70,000원, 교감 월 10,000원", source: allowanceTable("11") },
        ...bonusRows("교장", 35, "35호봉, 근무 10년 이상"),
        { label: "겸임 수당", value: "겸임교장 월 100,000원, 겸임교감 월 50,000원 (병설유치원이나 통합운영학교)", source: allowanceTable("11") },
        { label: "교원연구비(국립)", value: "초등 교장 월 75,000원, 초등 교감 65,000원, 중등 교장·교감 60,000원", source: rule("교원연구비 지급에 관한 규정", "별표 1") },
        { label: "성과상여금 지급기준액", value: `교장 ${won(5_365_800)}, 교감 ${won(4_663_600)}`, source: [rule("공무원보수 등의 업무지침", "제8장 성과상여금 지급기준액"), allowanceTable("2의4")] },
      ],
    },
    career: {
      title: "자격, 임기, 그리고 62세 정년",
      facts: [
        { text: "교감 자격은 1급 정교사가 교육경력 3년, 2급 정교사가 6년을 채우고 정해진 재교육을 받으면 얻습니다.", source: table(SCHOOL, "1") },
        { text: "교장 자격은 교감 자격증이 있는 사람이 교육경력 3년 이상을 채우고 재교육을 받으면 얻습니다. 교육부장관의 인정을 받거나 공모 교장으로 뽑힌 뒤 연수를 마치는 길도 있습니다.", source: table(SCHOOL, "1") },
        { text: "승진은 승진후보자 명부의 높은 순서대로 정해진 인원의 3배수 안에서 합니다. 경력은 기본 15년과 그 앞의 5년, 모두 20년까지 봅니다.", source: [law(EDU, "제14조"), law("교육공무원 승진규정", "제8조")] },
        { text: "교장의 임기는 4년이고 한 번만 더 할 수 있습니다. 공모로 뽑힌 임기는 이 횟수에 넣지 않습니다. 교감에게는 임기가 없습니다.", source: law(EDU, "제29조의2") },
        { text: "자율학교와 자율형 공립고 가운데 교육감이 정해 공고한 학교에서는 교육경력 15년 이상인 교원이 교장 자격증 없이 공모에 지원할 수 있습니다.", source: law(EDU, "제29조의3") },
        { text: "임기를 마친 교장은 정년 전이면 교사로 일할 수 있고, 수업 시간 경감 같은 원로교사 우대를 받습니다.", source: law(EDU, "제29조의2") },
      ],
      rows: [
        { label: "교장 임용", value: "교육부장관의 제청으로 대통령이 임용", source: law(EDU, "제29조의2") },
        { label: "정년", value: "62세. 3~8월에 62세가 되면 8월 31일, 그 밖에는 2월 말일에 퇴직", source: law(EDU, "제47조") },
        { label: "교감이 없는 학교", value: "5학급 이하이고 교원 수도 최소 배치기준 이하면 두지 않을 수 있음", source: law(`${SCHOOL} 시행령`, "제36조의2") },
        { label: "봉급날", value: "매월 17일. 2027년 1월은 15일 금요일", source: payTable("30") },
      ],
    },
    gap: {
      title: "같은 호봉에서 교장이 교감보다 얼마나 더 받나요?",
      text: [
        `봉급은 똑같고 세후는 30호봉에서 ${netGap(["교감", 30], ["교장", 30])}, 40호봉에서 ${netGap(["교감", 40], ["교장", 40])} 차이입니다. 관리업무수당이 봉급에 비례해 호봉이 높을수록 벌어집니다.`,
        `교장은 ${over}호봉부터 한 해 세전이 1억원을 넘습니다. 성과상여금, 가족수당, 연구비는 뺀 금액입니다.`,
      ],
      compare: { label: "같은 35호봉", columns: [["교감", 35], ["교장", 35]] },
    },
    next: {
      intro: CONFIRMED
        ? `2027년 교원 봉급표의 40호봉은 ${raised("교장", 40)} 오른 ${payWon("교장", 40)}입니다. 교장과 교감도 이 표를 씁니다.`
        : "교원 봉급표도 새 표로 바뀝니다. 교장의 관리업무수당 비율 7.8%를 바꾸는 내용은 개정안에 없습니다. 봉급이 3.9% 오르면 관리업무수당도 같은 비율로 늘어난다고 놓은 예상입니다.",
      steps: [["교감", 30], ["교장", 30], ["교장", 40]],
      items: [
        {
          kind: "allowance",
          draft: `교감의 시간외 단가도 개정안에서 오릅니다. 25호봉 봉급에 곱하는 비율이 55%에서 60%가 되어, 2026년 봉급으로 치면 1시간 ${won(viceOvertime(2026))}이 17,782원입니다.`,
          done: `25호봉 봉급에 곱하는 비율이 60%로 오르면서 교감의 시간외근무 1시간은 ${won(viceOvertime(2026))}에서 ${won(viceOvertime(Y))}으로 올랐습니다.`,
        },
        { kind: "pay", draft: "40호봉 뒤에 붙는 근속가봉은 81,000원에서 84,200원으로 오릅니다(개정안)." },
      ],
    },
    faq: [
      { question: "교장은 몇 년 동안, 몇 번 할 수 있나요?", answer: "한 번에 4년이고 한 번 더 할 수 있어 모두 8년까지입니다. 공모 교장으로 일한 기간은 여기에 넣지 않습니다. 교감에게는 임기가 없습니다(2027년 기준)." },
      { question: "교장이 되면 연봉 1억원을 받나요?", answer: `호봉에 따라 다릅니다. ${Y}년 봉급과 매달 나오는 수당, 정근수당, 명절휴가비를 더하면 ${over}호봉부터 1억원을 넘고, 40호봉은 ${yearly(40)}입니다. 35호봉은 ${formatManwonKorean(Math.round(stepPay("교장", 35).annual / 10_000))}입니다. 성과상여금과 가족수당은 뺀 값입니다.` },
      { question: "교장이나 교감도 시간외근무수당을 받나요?", answer: `교감은 1시간에 ${won(viceOvertime(Y))}을 받습니다(${Y}년). 교장은 시간외근무수당 대신 봉급의 7.8%를 관리업무수당으로 받습니다.` },
    ],
  };
}
