// src/app/calc/kakao-bonus/page.tsx
//
// 카카오 RSU·인센티브 계산기.
// 2026-04 카카오 자사주 47만 7,900주(237억) 처분 → 3,540명 RSU 지급.
// 1인당 평균 약 670만원. 정기 PI 10~40%(계산기 가정) + 2026 임금협약 특별격려금 300만원.
// RSU 는 직급과 관계없이 같은 수다(2025년분 135주, 2026년분 101주 — DART 반기보고서 정정 20260819000055). 조건은 '지급일까지 재직 시 100%'(DART 2026-11-30, 20261130001358).
// 2026-12-25(CALC-06): 5월 회사 제시안(6.8%·100만원) → 8/7 타결(연봉총액 재원 6.3%·300만원).
//   https://www.inews24.com/view/1993056 , https://economist.co.kr/article/view/ecn202608070027 ,
//   서울경제 https://news.nate.com/view/20260807n20928 — 지급일은 보도에 없다.
// 평균 급여 1억 900만원·3,922명(2025년 사업보고서): https://www.newsis.com/view/NISX20260318_0003554180
//   급여 총액에 상여·스톡옵션 행사차익 포함(퇴직금 제외): DART 사업보고서 rcpNo 20260318001423 직원 현황 참고 3.

import Art from "@/components/art/Art";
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
import { GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import BonusNextLinks from "@/components/BonusNextLinks";
import CoupangBanner from "@/components/CoupangBanner";
import { MessageCircle, AlertTriangle, Info } from "lucide-react";
import KakaoBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/kakao-bonus";
const PAGE_TITLE = "카카오 성과급·RSU 계산기 2026";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "카카오 KAKAO 성과급·RSU 계산기. 정기 PI(10~40%) + 자사주 RSU + 2026 격려금 300만원을 더한 세전·세후 실수령액을 바로 계산합니다. 2026-04 자사주 47만 7,900주(237억) / 3,540명 = 1인당 평균 670만원 사례 반영.";

const FAQ_ITEMS = [
  {
    question: "카카오 성과급은 어떻게 구성되나요?",
    answer:
      "카카오는 (1) 정기 PI(Performance Incentive) — 연봉의 10~40%(계산기 가정값) 연 1회, (2) RSU(Restricted Stock Unit) — 약속한 자사주를 지급일까지 다닌 직원에게 지급, (3) 2026년 임금협약(8월 7일 타결)의 특별격려금 300만원입니다. 세 가지를 더한 금액이 그해 총보상이 됩니다.",
  },
  {
    question: "2026년 카카오 RSU는 얼마나 지급됐나요?",
    answer:
      "2026년 4월 카카오는 자사주 47만 7,900주(약 237억원)를 처분해 3,540명 직원에게 RSU로 지급했습니다. 2025년에 1인당 135주씩 약속한 몫으로, 주당 5만원으로 치면 약 675만원입니다. 2026년에는 101주씩 약속했고, 12월에 3,626명에게 36만 6,226주를 준다고 공시했습니다(DART 2026-11-30). 받는 조건은 주식 지급일까지 재직하는 것입니다.",
  },
  {
    question: "카카오 RSU 가득 조건은 무엇인가요?",
    answer:
      "주식 지급일까지 재직하면 약속한 수량을 모두 받습니다. 2025년에 계약한 몫은 2026년 4월 17일에 교부됐고, 2026년에 계약한 몫은 같은 해 12월에 교부한다고 공시됐습니다(DART 2026-11-30). 받는 날의 시가 기준으로 근로소득세를 내고, 매도는 본인이 정합니다.",
  },
  {
    question: "2026년 카카오 임금협상은 어떻게 됐나요?",
    answer:
      "보도에 따르면 카카오 노사는 조합원 찬반투표를 거쳐 2026년 8월 7일 임금협약을 타결했습니다(아이뉴스24·이코노미스트 2026-08-07). 연봉총액 인상률은 재원 기준 6.3%이고, 특별격려금 300만원이 따로 있습니다. 재원 기준이라 개인별 인상률은 다를 수 있고, 격려금 지급일은 보도에 나오지 않았습니다. 5월에 보도된 회사 제시안(6.8% 인상 + 격려금 100만원)과는 다른 최종 내용입니다.",
  },
  {
    question: "정확한 카카오 평균 연봉은?",
    answer:
      "2025년 사업보고서 기준 카카오 직원 1인 평균 급여는 1억 900만원입니다(직원 3,922명, 뉴시스 2026-03-18 보도). 사업보고서의 급여 총액에는 상여와 스톡옵션 행사차익이 들어 있어 기본 연봉은 이보다 낮을 수 있고, 직급·평가에 따라 차이가 큽니다. 이 계산기에는 평균 대신 본인 연봉을 넣어 주세요.",
  },
  {
    question: "RSU 세금은 어떻게 계산되나요?",
    answer:
      "RSU는 가득 시점(주식 지급 시점)의 시가가 근로소득으로 과세됩니다. 누진세율(6~45%) + 지방세 + 4대보험. 매도 시점에는 코스피 상장주식이므로 대주주가 아닌 일반 직원은 추가 양도세 비과세. 본 계산기는 가득 시점 세후 실수령 기준.",
  },
  {
    question: "네이버 RSU와 비교하면?",
    answer:
      "두 회사 모두 RSU + 정기 PI 구조. 차이는 (1) 네이버는 임원·핵심 집중(1,683명 / 1인 약 2,765만원), 카카오는 더 광범위(3,540명 / 1인 약 670만원), (2) 카카오는 2026년 임금협약 특별격려금 300만원 추가. 본 계산기는 카카오 기준이며 네이버는 '네이버 성과급·RSU 계산기' 페이지 참고.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "2026 카카오 자사주 처분 공시(데이터투자·DealSite경제TV·인베스팅닷컴)와 2026-08-07 임금협약 타결 보도(아이뉴스24·이코노미스트) 기반 추정이며, 정기 PI 10~40%는 계산기 가정값입니다. 실제 PI는 본인 직급·평가에 따라 편차가 큽니다. 정확한 본인 케이스는 사내 시스템 확인.",
  },
];

export const metadata: Metadata = {
  // canonical/OG/twitter/robots/hreflang은 buildPageMetadata(src/lib/seo.ts) 정본으로 생성 —
  // 수기 canonical 드리프트 방지. 기존 출력값은 유지되고 헬퍼 자동 필드만 추가된다.
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: PAGE_PATH,
  }),
  // 페이지 고유 키워드 — 헬퍼의 DEFAULT_KEYWORDS 병합으로 기존 keywords 출력이
  // 바뀌지 않도록 기존 값 그대로 override.
  keywords: [
    "카카오 성과급",
    "KAKAO 성과급",
    "카카오 RSU",
    "카카오 인센티브",
    "카카오 자사주",
    "카카오 보너스",
    "카카오 PI 계산기",
    "카카오 성과급 2026",
    "카카오 연봉",
    "IT 대기업 성과급",
  ],
};

export default function KakaoBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "카카오 성과급·RSU" }),
          softwareApplicationLd({
            name: PAGE_TITLE,
            description: PAGE_DESC,
            url: `${SITE_URL}${PAGE_PATH}`,
            dateModified: staticRouteLastModified(PAGE_PATH),
          }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="w-full min-h-screen bg-canvas pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <header data-ms-enter="each" className="relative mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <MessageCircle className="w-3.5 h-3.5" />
              2026-04 자사주 237억 · 3,540명 RSU 지급
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              카카오 성과급·RSU 계산기 2026
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              카카오는 정기 PI(10~40%) + 자사주 RSU + 2026 격려금 300만 구조. 본인 연봉·평가·RSU 주식 수만 입력하면 가득 시점 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="chat" big auto tap className="ms-art-head" />
          </header>

          <KakaoBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="kakao-bonus" />
          </div>

          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-4">카카오 성과급 구조</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-sm">📊 PI (정기 인센티브)</h3>
                <ul className="space-y-1 text-xs leading-relaxed">
                  <li>• 연봉의 10~40%</li>
                  <li>• 연 1회 지급</li>
                  <li>• 평가 + 사업부 성과</li>
                </ul>
              </article>
              <article className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5">
                <h3 className="font-bold mb-2 text-sm">🎁 RSU (2026 지급)</h3>
                <ul className="space-y-1 text-xs leading-relaxed">
                  <li>• 자사주 47만 7,900주</li>
                  <li>• 3,540명 / 1인당 ~670만</li>
                  <li>• 지급일 재직 조건</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-sm">💸 격려금 (2026)</h3>
                <ul className="space-y-1 text-xs leading-relaxed">
                  <li>• 연봉 6.3% 인상</li>
                  <li>• 특별격려금 300만원</li>
                  <li>• 8/7 노사 타결</li>
                </ul>
              </article>
            </div>
          </section>

          <div className="mt-10">
            <GuideMidAd />
          </div>

          <section className="mt-12">
            <h2 className="text-2xl sm:text-3xl font-black mb-6">자주 묻는 질문</h2>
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
                  <p className="mt-3 text-sm leading-relaxed text-faint pl-7">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <aside className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm">
            <p className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong className="block mb-1 text-amber-900">추정 시뮬레이터입니다</strong>
                <span className="text-amber-800">
                  2026 카카오 자사주 공시 + 보도 기반 추정. PI는 직급·평가에
                  따라 편차 큼. 정확한 본인 케이스는 사내 시스템 확인.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/naver-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">네이버 성과급·RSU →</p>
              <p className="text-sm text-faint mt-1">RSU 465억 · 1,683명 지급</p>
            </Link>
            <Link
              href="/salary-db/kakao"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">카카오 평균 연봉·워라밸 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 복지 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="kakao-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 2026 카카오 자사주 처분 공시 (데이터투자·DealSite경제TV·인베스팅닷컴),
                2026-08 보도(서울경제). {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
