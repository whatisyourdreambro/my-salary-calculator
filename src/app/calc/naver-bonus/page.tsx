// src/app/calc/naver-bonus/page.tsx
//
// 네이버 RSU·인센티브 계산기.
// 정기 성과급(이 계산기의 PI): 연봉 × 평가 등급별 지급률, 연 1회.
//   2025년분(2026년 설 연휴쯤 지급) 최소 지급률 A 16%·B 9.6%·Aa 20.8%·Ss 25.6%·Sss 40%
//     — 뉴스1 2026-03-10 https://v.daum.net/v/20260310060236913
//   2024년분(2025-01-24 지급) A 16%, Sss 40~50% — 조선비즈 2025-02-03 https://news.nate.com/view/20250203n30834
// RSU: 2025-03-26 공시, 자사주 22만 4,182주·465억원·1,683명 = 1인당 단순 평균 약 2,765만원
//     — https://www.digitaltoday.co.kr/news/articleView.html?idxno=558927
// 대표 보수(2025년)·평균 급여 1억 4,600만원: https://mobile.newsis.com/view/NISX20260313_0003547925
// ★갱신: 2026년분 성과급 보도(보통 1~3월)가 나오면 배지·구조 카드·FAQ·data.ts·bonusData.ts 를 함께 고친다.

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
import { Search, AlertTriangle, Info } from "lucide-react";
import NaverBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/naver-bonus";
const PAGE_TITLE = "네이버 성과급·RSU 계산기 2026";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "네이버 성과급·RSU 계산기. 2025년분 성과급은 평균 등급 A가 연봉의 16%, 최고 등급이 40% 수준으로 보도됐습니다. 연봉과 평가 등급, RSU 주식 수를 넣으면 세전·세후 금액을 바로 계산합니다.";

const FAQ_ITEMS = [
  {
    question: "네이버 성과급은 어떻게 구성되나요?",
    answer:
      "(1) 평가 등급에 따라 연봉의 몇 %로 주는 정기 성과급(이 계산기의 PI)과 (2) 임원·핵심 인재 위주로 자사주를 주는 RSU(양도제한조건부주식)로 나뉩니다. 뉴스1 2026년 3월 10일 보도에 따르면 2025년분 성과급은 2026년 설 연휴쯤 지급됐고, 평균 등급 A의 최소 지급률이 연봉의 16%, B 9.6%, Aa 20.8%, Ss 25.6%, 최고 등급 Sss 40% 수준이었습니다. 우수 조직에는 추가 성과급이 있었습니다. 2024년분도 A등급은 16%였고 Sss는 40~50%로 보도됐습니다(조선비즈 2025-02-03). 계산기 버튼은 이 가운데 B·A·Ss·Sss 비율을 정수로 반올림한 값입니다.",
  },
  {
    question: "RSU는 누가 얼마나 받나요?",
    answer:
      "네이버는 2025년 3월 26일 자사주 22만 4,182주(465억원)를 임직원 1,683명에게 RSU로 지급한다고 공시했습니다(디지털투데이 2025-03-26). 단순 평균은 1인당 약 2,765만원이지만 사람마다 계약 내용이 달라 실제 금액은 크게 다릅니다. 예를 들어 최수연 대표의 2025년 상여 20억 6,100만원에는 RSU로 받은 자사주 5,370주(주당 19만 1,000원)가 들어 있습니다(뉴시스 2026-03-13). 계산기에는 본인 계약서에 적힌 주식 수를 넣어 주세요.",
  },
  {
    question: "RSU와 스톡옵션 차이는?",
    answer:
      "RSU는 정해진 근속·성과 조건을 채우면 돈을 내지 않고 회사 주식을 받는 보상이고, 스톡옵션은 정해진 가격에 주식을 살 수 있는 권리입니다. 그래서 주가가 행사 가격보다 낮으면 스톡옵션은 가치가 없지만, RSU는 주가가 내려가도 그날 시가만큼의 가치가 남습니다. 네이버 2025년 사업보고서의 1인 평균 급여 1억 4,600만원에는 스톡옵션 행사차익이 들어 있고, 빼면 1억 4,300만원입니다.",
  },
  {
    question: "RSU 세금은 어떻게 계산되나요?",
    answer:
      "RSU는 주식을 받는 날의 시가가 근로소득으로 과세됩니다. 다른 급여와 합쳐 누진세율(6~45%)과 지방소득세, 4대보험이 붙습니다. 나중에 팔 때는 대주주가 아니고 증권시장에서 판다면 양도소득세가 없고, 증권거래세와 농어촌특별세만 냅니다. 이 계산기는 주식을 받는 날 기준으로 세후 금액을 계산합니다.",
  },
  {
    question: "네이버 주가가 RSU 가치에 미치는 영향은?",
    answer:
      "RSU 가치는 받을 주식 수 × 받는 날의 주가입니다. 네이버 주가는 2026년 12월 24일 15만 8,500원에 마감했고(재경일보), 이 계산기의 기본값은 이를 반올림한 16만원입니다. 주가에 따라 차이가 커서 50주라면 16만원일 때 800만원, 20만원일 때 1,000만원입니다. 받은 뒤의 가격 변동은 본인 몫이므로 지급일 주가로 바꿔 넣어 계산해 보세요.",
  },
  {
    question: "카카오와 비교하면?",
    answer:
      "카카오도 자사주를 RSU로 지급합니다. 2026년 4월에는 보통주 47만 7,900주(237억원)를 3,540명에게 지급해 1인당 약 670만원이었습니다. 네이버(2025년 1,683명, 1인당 약 2,765만원)보다 받은 사람은 많고 평균은 적습니다. 카카오 금액은 카카오 성과급·RSU 계산기에서 따로 계산할 수 있습니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "2025년 네이버 자사주 처분 공시와 디지털투데이·뉴스1·아시아경제 보도, 더벨 RSU 분석을 바탕으로 한 추정입니다. 보도된 성과급 비율은 등급별 최소 지급률이라 조직 성과에 따라 더 받을 수 있고, 2026년분 지급률은 2026년 12월 25일까지 보도가 확인되지 않았습니다. RSU는 직급·직무·계약에 따라 차이가 큽니다. 실제 금액은 급여명세서와 RSU 계약서로 확인하세요.",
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
    "네이버 성과급",
    "NAVER 성과급",
    "네이버 RSU",
    "네이버 인센티브",
    "네이버 자사주",
    "네이버 보너스",
    "네이버 PI 계산기",
    "네이버 성과급 2026",
    "네이버 연봉",
    "IT 대기업 성과급",
  ],
};

export default function NaverBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "네이버 성과급·RSU" }),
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
              <Search className="w-3.5 h-3.5" />
              2025년분 A등급 최소 연봉의 16% (보도)
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              네이버 성과급·RSU 계산기 2026
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              네이버는 정기 PI(10~40%) + 자사주 RSU 구조. 본인 연봉·평가·RSU 부여 주식 수만 입력하면 가득 시점 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="laptop" big auto tap className="ms-art-head" />
          </header>

          <NaverBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="naver-bonus" />
          </div>

          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-4">네이버 성과급 구조</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">📊 PI (Performance Incentive)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 정기 단기 성과급</li>
                  <li>• 연봉의 <strong>10~40%</strong> 연 1회</li>
                  <li>• 본인 평가 등급 + 사업부 성과 연동</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">🎁 RSU (Restricted Stock Unit)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 장기 보상 — 자사주로 지급</li>
                  <li>• <strong>가득(vesting) 1~3년</strong> 근속 조건</li>
                  <li>• 임원·핵심 인재 집중, 일부 일반 직원도 받음</li>
                  <li>• 2025년 465억 / 1,683명 사례</li>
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
                  2025 네이버 자사주 공시 + 보도 기반 추정. RSU 부여는 직급·직무·성과에
                  따라 큰 편차. 정확한 본인 케이스는 사내 시스템 확인.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/kakao-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">카카오 성과급·RSU →</p>
              <p className="text-sm text-faint mt-1">RSU 47만주 · 3,540명 지급</p>
            </Link>
            <Link
              href="/salary-db/naver"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">네이버 평균 연봉·워라밸 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 복지 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="naver-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 2025 네이버 자사주 처분 공시 + 디지털투데이·뉴스1·아시아경제 보도,
                더벨 RSU 분석. {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
