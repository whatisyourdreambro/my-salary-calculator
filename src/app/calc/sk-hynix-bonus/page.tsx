// src/app/calc/sk-hynix-bonus/page.tsx
//
// SK하이닉스 PS·PI 성과급 계산기.
// PS(Profit Sharing): 영업이익의 10% 재원, 연 1회 지급. 2025-09 노사합의로
//   기본급 1,000% 상한 폐지.
// PI(생산성 격려금): 반기별 영업이익률 기반, 기본급의 최대 150% × 2회.
// 기본급 = 통상 연봉 / 20.
//
// 2026-09-16 가결된 임단협 수정안(당해 현금 50% + 자사주 30%, 1·2년 후 자사주 10%p씩,
// 기준가 3시점 최저가, 지급 첫날 하방 보전, 주식 전환 선택권) 기준.
// 수치·합의 조항은 ./psData.ts 단일 소스 — 총투표 결과는 psData 의
// AGREEMENT_2026.status 만 바꾸면 배너·FAQ 문구가 일괄 전환된다.

import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import Link from "@/components/AppLink";
import {
  softwareApplicationLd,
  autoBreadcrumbLd,
  faqLd,
} from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import BonusClusterLinks from "@/components/BonusClusterLinks";
import { InArticleAd, CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import BonusNextLinks from "@/components/BonusNextLinks";
import CoupangBanner from "@/components/CoupangBanner";
import { Sparkles, Coins, Info, ShieldCheck } from "lucide-react";
import SkHynixBonusClient from "./Client";
import StockScenarioSection from "./StockScenarioSection";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { withBonusAnnouncement } from "@/data/bonusAnnouncements";
import {
  AGREEMENT_2026,
  DEFAULT_PROFIT_TRILLION,
  EMPLOYEES,
  LAST_UPDATED,
  PROFIT_SCENARIOS,
  PS_HISTORY,
  Q1_Q3_2026_PROFIT_TRIL,
  SOURCES,
} from "./psData";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/sk-hynix-bonus";
const PAGE_TITLE = "SK하이닉스 성과급 2026 — PS 예상액 계산기(현금·자사주)";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;

// 잠정합의 상태별 문구 (psData.AGREEMENT_2026.status 로 일괄 분기)
const STATUS = AGREEMENT_2026.status;
// 1~2월 지급률 확정 공지 꼬리 구절(승인 6) — src/data/bonusAnnouncements.ts 가 휴면이면 종전 문자열 그대로
// 2026-11-01(CTR-5): 가결 분기 설명과 제목을 뉴스형 검색 의도(재원·지급 구성)에 먼저 답하도록 교체 — psData 의
// poolRate 0.1·newSplit 50/30/10/10·appliesFrom 2026년분과 같은 사실. 제목·설명은 head·JSON-LD·공유에만 쓰여 화면 문장은 그대로다.
const PAGE_DESC = withBonusAnnouncement(
  "sk-hynix-bonus",
  STATUS === "ratified"
    ? "SK하이닉스 성과급(PS)은 영업이익 10%가 재원이고 2026년분부터 현금 50%·자사주 50%로 지급됩니다(9/16 가결). 영업이익·연봉을 넣으면 PS·PI 세후 예상액을 계산합니다. 직전 PS는 2026년 2월 5일 지급."
    : STATUS === "rejected"
      ? "SK하이닉스 PS·PI 성과급 계산기. 잠정합의안(현금 40%+자사주 60%) 8/25 총투표 부결·재협상 중 — 신·구 체계 모두 영업이익·연봉만 입력하면 주식 지급분·세후 실수령까지 무료 시뮬레이션. 2026 상반기 PI 150% 확정."
      : "SK하이닉스 PS·PI 성과급 계산기. 2026 임단협 잠정합의(현금 40%+자사주 60%) 반영 — 영업이익·연봉만 입력하면 주식 지급분·하방 보전·세후 실수령까지 무료 시뮬레이션. 2026 상반기 PI 150% 확정."
);
const STATUS_BADGE =
  STATUS === "ratified"
    ? "🔔 2026 임단협 최종 타결(9/16 가결) · 현금 50% + 자사주 50%"
    : STATUS === "rejected"
      ? "🔔 2026 임단협 잠정합의 부결 — 재협상 중"
      : "🔔 2026-08-20 임단협 잠정합의 · 현금 40% + 자사주 60%";
// 2026-11-01 B27 DATA-03: 3분기 실적(10/28 SK하이닉스 뉴스룸) 반영 시나리오 값 — psData PROFIT_SCENARIOS 단일 소스.
// 아래 FAQ(접힌 <details>, 기본 높이 0)·HowTo(JSON-LD 전용)에만 긴 문장을 쓴다. 광고 위 화면 문구는 Client.tsx 칩·문단(더 짧게).
const SCENARIO_CONSERVATIVE = PROFIT_SCENARIOS[1];
const SCENARIO_RUNRATE = PROFIT_SCENARIOS[2];
const STATUS_SENTENCE =
  STATUS === "ratified"
    ? "9월 9일 수정안(현금 50%+자사주 50%)이 9월 16일 조합원 총투표에서 가결(찬성 57.08%)돼 최종 타결됐습니다."
    : STATUS === "rejected"
      ? "조합원 총투표(8/24~25)에서 부결되어 재협상 중입니다 — 이 페이지의 신 체계 설명은 부결된 잠정합의안 기준이며, 새 합의가 나오면 즉시 갱신합니다."
      : `아직 최종 확정이 아닙니다 — ${AGREEMENT_2026.voteNote}이며, 투표 결과에 따라 내용이 바뀔 수 있습니다.`;

const FAQ_ITEMS = [
  {
    question: "SK하이닉스 성과급을 주식으로 준다는 게 확정인가요?",
    answer:
      `네. 2026년 8월 20일 첫 잠정합의안(현금 40%+자사주 60%)이 8월 25일 총투표에서 부결된 뒤, 9월 9일 마련한 수정안 — PS 재원(연간 영업이익의 10%)과 상한 폐지는 유지하되 지급 방식을 '당해 현금 50% + 자사주 30%, 1·2년 후 자사주 10%씩'으로 바꾸는 내용 — 이 최종안입니다(복수 언론 보도). ${STATUS_SENTENCE} ${
        STATUS === "rejected"
          ? `부결된 안 기준 적용 시점은 ${AGREEMENT_2026.appliesFrom}였으며, 재협상 결과에 따라 달라질 수 있습니다.`
          : `적용은 ${AGREEMENT_2026.appliesFrom}입니다.`
      } 다만 PS 지급률이 기본급의 1,000% 미만이면 주식 없이 전액 현금으로 지급하기로 했다고 보도됐습니다(MTN 2026-09-16). 자사주를 임직원 보상에 쓰려면 개정 상법에 따라 주주총회 승인도 받아야 합니다(매일경제 2026-08-21). 본 계산기는 신·구 체계를 모두 계산해 비교하며, 1,000% 미만일 때의 전액 현금 조건은 넣지 않았습니다.`,
  },
  {
    question: "자사주 50%는 언제 팔 수 있나요?",
    answer:
      "가결안 보도 기준으로 자사주 50%p 중 30%p는 당해(4월경) 지급 즉시 매도할 수 있고, 나머지 20%p는 1년 후 10%p·2년 후 10%p씩 주식으로 이연 지급되며 수령 즉시 처분할 수 있습니다. 즉 '팔 수 없는 기간'이 있는 게 아니라, 일부가 늦게 지급되는 구조입니다.",
  },
  {
    question: "주식 수는 어떤 가격으로 계산하나요?",
    answer:
      "①1월 경영성과 발표일 ②2월 PS 현금 지급일 ③4월 주식 지급일 — 세 시점의 SK하이닉스 종가 중 가장 낮은 가격을 기준가로 주식 수를 산정하는 것으로 보도됐습니다. 최저가 기준이므로 지급 시점 주가가 기준가보다 높으면 그 차익은 직원 몫이 됩니다.",
  },
  {
    question: "주가가 떨어지면 성과급이 줄어드나요?",
    answer:
      "하방 보전 장치가 포함된 것으로 보도됐습니다 — 주식이 실제 지급된 첫날 종가 기준으로 지급 주식의 가치 총액이 당초 성과급 금액에 못 미치면, 부족분을 회사가 현금으로 추가 지급합니다. 단 보전은 지급 첫날 기준 1회이며, 지급 이후의 주가 하락분은 보전되지 않습니다. 따라서 지급 시점 기준 가치는 산정액 이상이 보장되고, 리스크는 '지급 후 보유 구간'에만 있습니다.",
  },
  {
    question: "성과급을 주식 100%로 받을 수도 있나요?",
    answer:
      "가결안 보도 기준으로 현금 50% 중 일부를 본인 요청 시 10% 단위로 주식으로 전환할 수 있어, 주가 상승을 기대하는 직원은 주식 비중을 최대 100%까지 높일 수 있는 구조입니다. 다만 전환분의 이연 구조가 어떻게 되는지는 보도되지 않아, 본 계산기는 '이연 20%p 동일' 가정으로 계산합니다. 반대로 8월 첫 합의안에는 2027년 초 지급분에 한해 주식 대신 현금을 고를 수 있는 예외가 있었는데(헤럴드경제 2026-08-20), 9월 수정안을 전한 보도에는 이 예외가 남았는지 나오지 않습니다.",
  },
  {
    question: "주식으로 받으면 세금은 어떻게 되나요?",
    answer:
      "본 계산기는 자사주 지급분도 지급 시점 시가 기준 근로소득으로 합산 과세되는 것으로 가정합니다(자사주 성과급의 일반적 처리 방식). 수령 후 매도할 때의 차익은 상장주식 장내 매도 기준 대주주 요건에 해당하지 않으면 양도소득세 없이 증권거래세만 부과됩니다. 확정 세무 처리는 회사 안내와 세무 전문가 확인이 필요합니다.",
  },
  {
    question: "2026년 SK하이닉스 PS는 1인당 얼마나 될까요?",
    answer:
      `2026년 11월 보도에 쓰인 증권가의 2026년 영업이익 전망 약 ${DEFAULT_PROFIT_TRILLION}조원이 실현되면 PS 재원은 그 10%인 약 28조원, 임직원 약 3만 5천 명 기준 1인 평균 세전 약 8억원입니다(헤럴드경제 2026-11-11). 8월 보도에서는 250조원, 약 7억원이었습니다. 전망치는 집계 시점에 따라 달라지므로 최신 전망이나 실적을 직접 입력해 보세요. 회사가 2026년 10월 28일 발표한 1~3분기 누적 영업이익은 ${Q1_Q3_2026_PROFIT_TRIL}조원(3분기 83조 3,338억원, SK하이닉스 뉴스룸)입니다. 계산기의 '${SCENARIO_CONSERVATIVE.label}' 시나리오(${SCENARIO_CONSERVATIVE.trillion}조원)는 4분기 영업이익을 0으로 둔 값이고, '${SCENARIO_RUNRATE.label}'(${SCENARIO_RUNRATE.trillion}조원)은 1~3분기 흐름이 4분기에도 이어진다고 가정한 값입니다. 같은 발표에서 회사는 자사주 20조원 매입을 결의했고, 그중 약 10조원은 임직원 보상용이라고 밝혔습니다. 계산기의 기본값은 현금 50% + 자사주 50%(이연분 포함) 지급 방식입니다. 실제 실적·개인 평가에 따라 크게 달라지는 추정치입니다.`,
  },
  {
    question: "2026년 상반기 PI는 확정됐나요?",
    answer:
      "네. 2026년 상반기 PI는 최대치인 월 기본급의 150%로, 7월 30일 지급 예정으로 보도됐습니다(파이낸셜뉴스 2026-07-26 등). 상반기 영업이익 98.2조원으로 영업이익률이 150% 구간(30% 이상)을 크게 웃돈 결과입니다. 2025년 하반기 PI가 2026년 1월 30일 지급된 전례로 보면 2026년 하반기 PI도 2027년 1월 무렵 나올 것으로 예상되며, 산정 기준은 반기 영업이익률 30% 이상 150% / 15~30% 125% / 0~15% 100% / -10~0% 50% / -10% 미만 0%로 보도됐습니다.",
  },
  {
    question: "하반기 PI와 2026년분 PS는 언제 나오나요?",
    answer:
      "2026년에는 PI가 1월 30일, PS가 2월 5일에 지급됐습니다(보도 기준). 2026년 하반기 PI와 2026년분 PS의 지급일·지급률은 2026년 12월 25일까지 발표되지 않았습니다. 직전 지급률은 2025년분 PS가 기본급의 2,964%(상한 1,000% 폐지 후 첫 적용), 2025년 하반기 PI가 150%였습니다. 2025년분 PS 가운데 뒤로 미뤘던 20%는 2026년 9월 22일에 앞당겨 지급됐습니다(아이뉴스24 2026-09-29). 2025년분은 PS+PI 합계 3,264%로, 연봉 1억원 직원 기준 약 1억 6천만원 수준입니다. 2025년 연간 영업이익 47조 2,063억원이 근거였습니다.",
  },
  {
    question: "SK하이닉스 PS는 어떻게 계산되나요?",
    answer:
      `PS(Profit Sharing, 초과이익분배금)는 회사 연간 영업이익의 10%를 재원으로 전 직원에게 분배하는 제도입니다. 2025년 9월 노사 합의로 '기본급 1,000% 상한'이 폐지되어 영업이익이 클수록 지급액이 비례 증가합니다. 본 계산기는 영업이익 × 10% ÷ 직원 수(사업보고서 기준 ${EMPLOYEES.toLocaleString()}명)로 1인당 평균을 구하고, 본인 연봉 비례 보정으로 개인 PS를 추정합니다. 같은 방식에 2025년 영업이익 47.2조원을 넣으면 연봉 1억원 기준 약 1억 3,700만원으로, 실제 지급률 2,964%로 셈한 1억 4,820만원보다 8%쯤 적습니다. 직원 평균 연봉을 1억원으로 놓은 단순 계산이라 이런 차이가 납니다. 2025년분까지는 솔리다임 영업이익을 빼고 재원을 정했습니다(SBS Biz 2026-02-04). 직원 수를 2026년 6월 말 3만 6,150명(반기보고서)으로 바꾸면 1인당 평균은 약 4% 줄어듭니다.`,
  },
  {
    question: "SK하이닉스 PI는 PS와 어떻게 다른가요?",
    answer:
      "PI(Productivity Incentive, 생산성 격려금)는 반기별 영업이익률을 평가해 지급하는 격려금으로, 기본급의 최대 150% × 연 2회(최대 300%)입니다. PS는 회사 전체 이익 기반·연 1회, PI는 반기마다 지급되는 차이가 있습니다. 이번 개편(2026-09-16 가결)의 주식 지급 대상은 PS이며, 본 계산기는 PI를 현금 지급 유지로 가정합니다.",
  },
  {
    question: "기본급은 어떻게 정의되나요?",
    answer:
      "PI 계산의 기준이 되는 '기본급'은 통상 연봉의 1/20로 산정됩니다. 연봉 1억원이면 기본급 500만원, PI 150% 한 번에 750만원입니다. 본 계산기는 입력한 연봉 ÷ 20으로 자동 산출합니다. 참고로 이번 합의에는 기본급(직무급+경력급) 6.3% 인상도 포함됐습니다.",
  },
  {
    question: "성과급 세금은 어떻게 떼나요?",
    answer:
      "성과급은 분리과세가 아니라 연간 근로소득에 합산되어 누진세율(6~45%)이 적용되고, 지방소득세(소득세의 10%)와 4대보험이 추가 부과됩니다. 국민연금은 기준소득월액 상한(2026.7~2027.6 기준 연 7,908만원) 이상이면 추가 부과가 없습니다. 본 계산기는 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차액으로 계산합니다.",
  },
  {
    question: "삼성전자 성과급과 비교하면?",
    answer:
      "삼성전자는 OPI(영업이익 일부를 부문·사업부로 분배) + TAI(월 기본급 최대 100% × 연 2회) 구조이고, 2026년분부터 반도체(DS) 부문에는 DS 영업이익의 10.5%를 재원으로 세금을 뗀 뒤 자사주로 주는 특별경영성과급이 더해집니다. SK하이닉스는 PS(영업이익 10% 전사 분배) + PI(반기 기본급 최대 150% × 2회) 구조이고, 사업부 구분 없이 나눕니다. 자세한 삼성 계산은 '삼성전자 성과급 계산기' 페이지를 참고하세요.",
  },
  {
    question: "성과급 받고 절세할 방법은?",
    answer:
      "(1) IRP·연금저축 연 900만원 한도(세액공제 13.2~16.5%), (2) 우리사주조합 출연 연 400만원 소득공제, (3) 의료비·교육비·기부금 세액공제, (4) 고향사랑기부 10만원까지 100% 세액공제. PS 입금 직후 IRP 한도를 우선 채우는 게 효과가 큽니다. 자사주로 받는 분량이 커지는 만큼, 매도 시점 분산도 함께 고려하세요.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      `본 계산기는 2026-09-16 가결된 임단협 수정안 등 공개 보도·사업보고서 기반 추정 시뮬레이터이며 회사 공식 자료가 아닙니다. 실제 PS·PI는 본인 평가·근속·직급 등에 따라 차이가 날 수 있고, ${
        STATUS === "rejected"
          ? "잠정합의안은 2026-08-25 총투표에서 부결되어 재협상 결과에 따라 내용이 바뀔 수 있습니다"
          : "세부 시행 기준(기준가·이연·전환 절차)은 회사 공식 공지에 따라 달라질 수 있습니다"
      }. 결과는 참고용으로만 사용하시고, 정확한 본인 케이스는 사내 시스템 명세서를 확인하세요.`,
  },
];

export const metadata: Metadata = {
  // canonical/OG/twitter/robots/hreflang은 buildPageMetadata(src/lib/seo.ts) 정본으로 생성 —
  // 수기 canonical 드리프트 방지. 기존 출력값은 유지되고 헬퍼 자동 필드만 추가된다.
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: PAGE_PATH,
    ogImage: `${SITE_URL}/api/og?type=tool&name=${encodeURIComponent("SK하이닉스 성과급 계산기")}`,
  }),
  // 페이지 고유 키워드 — 헬퍼의 DEFAULT_KEYWORDS 병합으로 기존 keywords 출력이
  // 바뀌지 않도록 기존 값 그대로 override.
  keywords: [
    // 핵심
    "SK하이닉스 성과급 계산기",
    "하이닉스 성과급 계산기",
    "SK하이닉스 성과급",
    "하이닉스 성과급",
    "SK하이닉스 성과급 계산",
    "SK하이닉스 성과급 시뮬레이터",
    // 2026 잠정합의 (뉴스 대응)
    "SK하이닉스 성과급 주식",
    "SK하이닉스 자사주 성과급",
    "SK하이닉스 성과급 현금 50 주식 50",
    "SK하이닉스 임단협 2026",
    "SK하이닉스 임단협 가결",
    "SK하이닉스 잠정합의",
    "SK하이닉스 성과급 1인당",
    "SK하이닉스 성과급 8억",
    // PS
    "SK하이닉스 PS",
    "하이닉스 PS 계산",
    "SK하이닉스 PS 지급일",
    "하이닉스 PS 2964",
    "초과이익분배금",
    // PI
    "SK하이닉스 PI",
    "SK하이닉스 PI 150",
    "SK하이닉스 PI 지급일",
    "SK하이닉스 생산성격려금",
    // 세금
    "성과급 주식 지급 세금",
    "하이닉스 성과급 세후",
    "성과급 실수령액",
    // 기타
    "반도체 성과급",
    "HBM 성과급",
    "SK하이닉스 영업이익",
    "SK하이닉스 연봉",
  ].join(", "),
  other: {
    "article:modified_time": LAST_UPDATED,
  },
};

export default function SkHynixBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "SK하이닉스 성과급" }),
          {
            ...softwareApplicationLd({
              name: PAGE_TITLE,
              description: PAGE_DESC,
              url: `${SITE_URL}${PAGE_PATH}`,
            }),
            dateModified: LAST_UPDATED,
          },
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="w-full min-h-screen bg-canvas pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Hero */}
          <header className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {STATUS_BADGE}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              SK하이닉스 성과급 계산기 2026
            </h1>
            {/* 머리글·안내 상자: 값·굵은 글씨로 글 조각을 나누지 않는다 — 웹 글꼴이 도착할 때 조각이 줄 사이를 건너뛰면 화면 밀림(CLS)이 몇 배로 계산된다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              PS(영업이익 10% 풀) + PI(반기 기본급 최대 150% × 2회) 합산
              시뮬레이터. 2026 임단협 타결(9/16 가결)의
              현금 50% + 자사주 50% 지급 방식과 구 체계를
              나란히 비교하고, 세전·세후 실수령액까지 즉시 계산합니다.
            </p>
            <div className="mt-5">
              <ShareButtons
                title={PAGE_TITLE_FULL}
                description={PAGE_DESC}
              />
            </div>
            <div className="mt-4 flex"><FavoritesButton /></div>
          </header>

          {/* 시즌 노티스 — CalcResultAd 위라 종전보다 짧게만 바꾼다. 2026-12-25: 투표율 대신 지급일(뉴시스 NISX20260204_0003502924).
              2027년 PI·PS 날짜나 지급률이 보도되면 첫 두 문장과 FAQ '언제 나오나요?'를 함께 고친다 */}
          <aside
            className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 sm:p-6"
            aria-label={STATUS === "ratified" ? "2026 임단협 타결 안내" : "2026 임단협 잠정합의 안내"}
          >
            <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">
              {STATUS === "ratified"
                ? "✅ 2026 임단협 최종 타결"
                : STATUS === "rejected"
                  ? "⚠️ 잠정합의 부결 — 재협상 중"
                  : "⏰ 2026 임단협 잠정합의 — 총투표 전"}
            </p>
            <p className="text-sm leading-relaxed text-navy">
              2026년 초에는 PI가 1월 30일, PS가
              2월 5일에 지급됐습니다. 2027년 지급일은 2026년
              12월 25일까지 발표되지 않았습니다. 2026년분 PS는 당해 80%를
              현금 50% + 자사주 30%(즉시 매도 가능)로, 나머지
              20%는 1·2년 후 자사주 10%p씩 이연 지급합니다(9월 16일 가결, 복수
              언론 보도). 임금은 6.3% 인상됐고, 현금 일부는
              본인 요청 시 10% 단위로 주식 전환이 가능합니다.
            </p>
            <p className="text-xs text-faint mt-2 leading-relaxed">
              한편 2026 상반기 PI는 최대치 150%로 확정되어 7월
              30일 지급됐습니다(상반기 영업이익 98.2조원). 아래 계산기는 두
              내용을 모두 반영했으며,{" "}
              {STATUS === "rejected"
                ? "재협상 결과가 나오면 즉시 갱신합니다."
                : "회사 공식 시행 기준이 공지되면 갱신합니다."}
            </p>
          </aside>

          {/* Calculator */}
          <SkHynixBonusClient />

          {/* 결과 직후 광고 */}
          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="sk-hynix-bonus" />
          </div>

          {/* 정책 개요 */}
          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8" aria-labelledby="policy-heading">
            <h2 id="policy-heading" className="text-2xl font-black mb-4 flex items-center gap-2">
              <Coins className="w-6 h-6 text-primary" />
              SK하이닉스 성과급 구조 — PS · PI
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">PS (Profit Sharing)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 회사 연간 <strong>영업이익의 10%</strong> 재원</li>
                  <li>• 전 직원 분배 (사업부 구분 없음), 연 1회 (1~2월)</li>
                  <li>• <strong>2025-09 합의로 기본급 1,000% 상한 폐지</strong></li>
                  <li>
                    • 2025년분까지: 현금 80% 당해 + 20% 2년 이연 (10%/년)
                  </li>
                  <li>
                    • <strong className="text-primary">2026년분부터({STATUS === "rejected"
                      ? "잠정합의안 부결 — 재협상 중"
                      : STATUS === "ratified"
                        ? "2026-09-16 가결"
                        : "잠정합의"}): 현금
                    50% + 자사주 50%</strong>
                  </li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">PI (Productivity Incentive)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 반기 <strong>영업이익률</strong> 연동</li>
                  <li>• 기본급의 <strong>최대 150%</strong> × 연 2회 (7월·1월)</li>
                  <li>
                    • <strong className="text-primary">2026 상반기 150% 확정</strong>{" "}
                    (7/30 지급)
                  </li>
                  <li>• 기본급 = 통상 연봉의 1/20</li>
                  <li>• 이번 주식 지급 개편의 대상 아님 (현금 유지 가정)</li>
                </ul>
              </article>
            </div>

            {/* 연도별 PS·PI 이력 표 — psData.PS_HISTORY 서버 렌더 */}
            <div className="mt-6 overflow-x-auto">
              <table className="ms-tight-table w-full text-sm border-collapse min-w-[560px]">
                <caption className="text-left text-base font-black mb-3">
                  연도별 PS·PI 실지급 이력 (보도 기준)
                </caption>
                <thead>
                  <tr className="border-b-2 border-canvas-deep text-left">
                    <th className="py-2 pr-3 font-bold">실적 연도</th>
                    <th className="py-2 pr-3 font-bold">PS (기본급 대비)</th>
                    <th className="py-2 pr-3 font-bold">연간 PI 합계</th>
                    <th className="py-2 pr-3 font-bold">영업이익</th>
                    <th className="py-2 font-bold">비고</th>
                  </tr>
                </thead>
                <tbody>
                  {PS_HISTORY.map((row) => (
                    <tr key={row.year} className="border-b border-canvas-deep/60">
                      <td className="py-2 pr-3 font-bold">{row.year}년</td>
                      <td className="py-2 pr-3 tabular-nums">
                        {row.psRatePct === null
                          ? "—"
                          : row.psRatePct === 0
                            ? "0% (미지급)"
                            : `${row.psRatePct.toLocaleString()}%`}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {row.piTotalPct === null ? "—" : `${row.piTotalPct}%`}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {row.opTril < 0 ? `−${Math.abs(row.opTril)}조` : `${row.opTril}조`}
                      </td>
                      <td className="py-2 text-faint">{row.note ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-faint">
                * 2026년분 PS는 2027년 초 확정·지급 예정 —{" "}
                {STATUS === "rejected"
                  ? "잠정합의안(현금 40%+자사주 60%)이 총투표에서 부결되어 지급 방식은 재협상 결과에 따라 확정됩니다."
                  : "2026-09-16 가결된 신 체계(현금 50%+자사주 50%)가 첫 적용됩니다."}
              </p>
            </div>
          </section>

          {/* 정책 개요 ↔ 잠정합의 정리 섹션 사이 광고 */}
          <div className="mt-8">
            <GuideMidAd />
          </div>

          {/* 2026-08-20 잠정합의 전면 정리 (구 "자사주 검토" 섹션 자리) */}
          <section
            className="mt-8 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="agreement-heading"
          >
            <h2
              id="agreement-heading"
              className="text-xl sm:text-2xl font-black mb-3 flex items-center gap-2"
            >
              <Info className="w-5 h-5 text-primary" />
              2026 임단협 타결 정리 — 현금 50% + 자사주 50%
            </h2>
            <p className="text-sm leading-relaxed text-navy">
              2026년 9월 9일 노사가 마련한 수정 잠정합의안의 핵심은 PS 지급
              방식의 개편입니다. <strong>재원(영업이익의 10%)과 상한 폐지는
              그대로 유지</strong>하되, 지급 형태가 바뀝니다(첫 잠정합의안
              현금 40%+자사주 60%는 8월 25일 부결).{" "}
              {STATUS_SENTENCE}
            </p>

            {/* 지급 스케줄 타임라인 */}
            <div className="mt-5 overflow-x-auto">
              <table className="ms-tight-table w-full text-sm border-collapse min-w-[560px]">
                <caption className="text-left font-bold mb-2 text-base">
                  신 체계 지급 스케줄 (2026년 성과급 기준)
                </caption>
                <thead>
                  <tr className="border-b-2 border-canvas-deep text-left">
                    <th className="py-2 pr-3 font-bold">시점</th>
                    <th className="py-2 pr-3 font-bold">형태</th>
                    <th className="py-2 pr-3 font-bold">비중</th>
                    <th className="py-2 font-bold">비고</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep/60">
                    <td className="py-2 pr-3">2027년 2월경</td>
                    <td className="py-2 pr-3 font-bold">현금</td>
                    <td className="py-2 pr-3 tabular-nums font-black text-primary">50%</td>
                    <td className="py-2 text-faint">당해 일시 지급 (일부 10% 단위 주식 전환 가능)</td>
                  </tr>
                  <tr className="border-b border-canvas-deep/60">
                    <td className="py-2 pr-3">2027년 4월경</td>
                    <td className="py-2 pr-3 font-bold">자사주</td>
                    <td className="py-2 pr-3 tabular-nums font-black text-primary">30%</td>
                    <td className="py-2 text-faint">지급 즉시 매도 가능</td>
                  </tr>
                  <tr className="border-b border-canvas-deep/60">
                    <td className="py-2 pr-3">2028년</td>
                    <td className="py-2 pr-3 font-bold">자사주</td>
                    <td className="py-2 pr-3 tabular-nums font-black text-primary">10%</td>
                    <td className="py-2 text-faint">수령 즉시 처분 가능</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3">2029년</td>
                    <td className="py-2 pr-3 font-bold">자사주</td>
                    <td className="py-2 pr-3 tabular-nums font-black text-primary">10%</td>
                    <td className="py-2 text-faint">수령 즉시 처분 가능</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 핵심 조항 카드 */}
            <div className="mt-5 grid sm:grid-cols-2 gap-4 text-sm leading-relaxed">
              <div className="rounded-xl border border-canvas-deep p-4 bg-canvas/30">
                <p className="font-bold mb-1">📐 기준가 — 3개 시점 최저가</p>
                <p className="text-faint">
                  {AGREEMENT_2026.basePriceRule}. 최저가 기준이므로 지급 시점
                  주가가 더 높으면 차익은 직원 몫입니다.
                </p>
              </div>
              <div className="rounded-xl border border-canvas-deep p-4 bg-canvas/30">
                <p className="font-bold mb-1">🛡️ 하방 보전 — 지급 첫날 1회</p>
                <p className="text-faint">{AGREEMENT_2026.downsideProtection}.</p>
              </div>
              <div className="rounded-xl border border-canvas-deep p-4 bg-canvas/30">
                <p className="font-bold mb-1">🔁 주식 전환 선택권</p>
                <p className="text-faint">
                  현금 50% 중 일부를 본인 요청 시 10% 단위로 주식으로 전환할 수
                  있습니다(최대 주식 100%). 전환분의 이연 구조는 미보도 — 본
                  계산기는 이연 20%p 동일로 가정합니다.
                </p>
              </div>
              <div className="rounded-xl border border-canvas-deep p-4 bg-canvas/30">
                <p className="font-bold mb-1">⚖️ 구 체계와 비교</p>
                <p className="text-faint">
                  구 체계(2025년분까지)는 현금 80% 당해 + 현금 10%p×2년
                  이연이었습니다. 당해 수령 비율(80%)은 같고, 그중 30%p가
                  주식으로 바뀌는 것이 핵심 차이입니다.
                </p>
              </div>
            </div>

            <StockScenarioSection />
          </section>

          <div className="mt-10">
            <InArticleAd />
          </div>

          {/* FAQ */}
          <section className="mt-12" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-black mb-6">
              자주 묻는 질문
            </h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-xl border border-canvas-deep bg-white p-5 open:bg-canvas/30"
                >
                  <summary className="cursor-pointer font-bold text-base list-none flex items-start gap-3">
                    <span className="text-primary mt-0.5">Q.</span>
                    <span className="flex-1">{item.question}</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-faint pl-7 faq-answer">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* 근거 · 한계 · 면책 */}
          <section
            className="mt-10 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="basis-heading"
          >
            <h2
              id="basis-heading"
              className="text-xl font-black mb-4 inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-primary" aria-hidden />
              근거 · 한계 · 면책
            </h2>
            <div className="space-y-4 text-sm leading-relaxed">
              <div>
                <p className="font-bold mb-1">근거</p>
                <p className="text-faint">
                  지급 방식(당해 현금 50%+자사주 30%, 이연 주식 10%p×2)·임금
                  6.3% 인상·적자 시 임금 이연은{" "}
                  <strong>2026-09-16 가결된 임단협 수정안에 대한 복수 언론
                  보도(헤럴드경제·파이낸셜뉴스)</strong>를, 기준가 3시점
                  최저가·하방 보전·주식 전환 선택권은 2026-08-20 잠정합의 보도
                  {STATUS === "ratified"
                    ? "(수정안 보도에 변경 언급 없음)"
                    : STATUS === "rejected"
                      ? "(이후 2026-08-25 총투표 부결 — 재협상 중)"
                      : ""}
                  를, PS 재원(영업이익 10%)·상한 폐지는 2025-09 노사 합의
                  보도를, 직원 수({EMPLOYEES.toLocaleString()}명)·실적은
                  사업보고서·실적 공시를 근거로 합니다. {CURRENT_RATES_YEAR}년 세법(소득세율·
                  4대보험 요율)을 반영했습니다.
                </p>
              </div>
              <div>
                <p className="font-bold mb-1">한계</p>
                <ul className="text-faint space-y-1 list-disc pl-5">
                  {STATUS === "tentative" && (
                    <li>
                      <strong>잠정합의는 총투표 전 미확정</strong> — 부결 시 지급
                      방식 내용이 바뀔 수 있습니다.
                    </li>
                  )}
                  <li>
                    개인 PS는 &lsquo;평균 × 연봉 비례&rsquo; 추정 모델 — 실제는
                    평가·근속·직급에 따라 다름.
                  </li>
                  <li>
                    주식 100% 선택 시 이연 구조, 하방 보전의 이연 트랜치 적용
                    여부는 보도되지 않아 가정을 사용했습니다(각 지급 시점별 적용
                    가정).
                  </li>
                  <li>
                    자사주 지급분 세금은 &lsquo;지급 시점 시가 근로소득 합산
                    과세&rsquo; 가정 — 확정 세무 처리는 회사 안내 기준.
                  </li>
                  <li>
                    직원 수는 사업보고서 {EMPLOYEES.toLocaleString()}명 기준 —
                    보도의 &lsquo;약 3만 5천 명&rsquo;과 미세한 차이가 있을 수
                    있습니다.
                  </li>
                  <li>
                    영업이익 컨센서스({DEFAULT_PROFIT_TRILLION}조)는 증권가 전망치이며 실적이
                    아닙니다.
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold mb-1">면책</p>
                <p className="text-faint">
                  본 계산기는 의사결정 참고용 시뮬레이터이며 회사 공식 자료가
                  아닙니다. 자사주 지급분은 지급 이후 주가 변동에 따라{" "}
                  <strong>원금 손실이 발생할 수 있으며</strong>, 본 페이지의
                  어떤 내용도 투자 조언이 아닙니다. 재무·법무·세무 의사결정은
                  전문가 자문을 받으시고, 정확한 본인 케이스는 사내 시스템
                  명세서를 확인하세요.
                </p>
              </div>
            </div>
          </section>

          {/* 관련 회사 계산기 */}
          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/samsung-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">삼성전자 성과급 계산기 →</p>
              <p className="text-sm text-faint mt-1">
                OPI·TAI — 영업이익 → 부문·사업부 분배
              </p>
            </Link>
            <Link
              href="/salary-db/sk-hynix"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">SK하이닉스 연봉·복지 DB →</p>
              <p className="text-sm text-faint mt-1">
                CL 직급별 평균 연봉, 워라밸, 복지 전체
              </p>
            </Link>
          </section>

          {/* 쿠팡 + 관련 계산기 */}
          <div className="mt-10">
            <CoupangBanner
              responsive={{ mobile: "square", desktop: "rectangle" }}
            />
          </div>

          <BonusClusterLinks currentSlug="sk-hynix-bonus" />

          <RelatedCalculators
            currentPath={PAGE_PATH}
            limit={4}
            title="다음 계산기도 함께 보세요"
          />

          {/* 출처 */}
          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>:{" "}
                {SOURCES.map((s) => `${s.outlet}(${s.date}) — ${s.fact}`).join(
                  " · "
                )}
                . 기사 본문을 인용하지 않으며 보도된 사실 수치만 사용합니다.
                마지막 갱신 {LAST_UPDATED}.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
