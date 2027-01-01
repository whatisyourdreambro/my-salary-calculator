// src/app/calc/samsung-sdi-bonus/page.tsx
//
// 삼성SDI 성과급 계산기 — 삼성 OPI + TAI 구조, 배터리 사이클 영향.
// 2024: 배터리 32% / 전자재료 18% / 본사 28%
// 2025년 초(2024 실적분): 배터리·본사 0%, 전자재료만 한 자릿수(보도상 3~5%, SBS Biz 2025-01 예측 지급률 보도)
// 2026년 1월(2025 실적분): 전 사업부 0% (뉴스핌·CEO스코어데일리 2026-01-28 보도)
// 2026 상반기 TAI: 전 사업부 공통 75% (뉴스핌·헤럴드경제 2026-07-06 보도 — 두 기사의 '8일 지급'은 삼성전자 문단이라 SDI 지급일로 쓰지 않음)
// OPI 재원: 2027년 초 지급분부터 EVA 20% → 영업이익 10% (이투데이 2026-09-10 보도, 참여 직원 93.4% 선택)
// 2026-11-18 R4 재착지(RL-16, 10월 a61342085·119902bed): 위 사실을 2026-11-18 보도 원문으로 다시 확인.
// 2026 하반기 TAI: 소형전지 75%, 나머지 사업부 100% (딜사이트경제TV 2026-12-22 https://news.dealsitetv.com/articles/180394)
// 계산기 TAI = 월 기본급 × (상반기 75% + 하반기 100%) — data.ts TAI_H1·TAI_H2. 소형전지 차이는 접힌 FAQ 에서 안내한다.

import Art from "@/components/art/Art";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { CURRENT_RATES_YEAR, CURRENT_RATE_LABELS } from "@/config/currentRates";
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
import { Battery, AlertTriangle, Info } from "lucide-react";
import SamsungSdiBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/samsung-sdi-bonus";
const PAGE_TITLE = "삼성SDI 성과급 계산기 2027";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "삼성SDI 성과급 계산기. OPI(연봉의 0~48%)와 2026년 TAI(월 기본급의 상반기 75%, 하반기 100%·소형전지 75% 보도)를 더해, 사업부 시나리오와 본인 연봉으로 세전·세후 성과급을 계산합니다.";

const FAQ_ITEMS = [
  {
    question: "삼성SDI 성과급은 어떻게 구성되나요?",
    answer:
      "삼성SDI 성과급은 삼성 계열사 공통 구조인 OPI(연봉의 0~50%, 사업부별 영업이익 연동)와 TAI(월 기본급 최대 100% × 연 2회)로 나뉩니다. OPI는 1월에 연 1회, TAI는 7·12월 전후 연 2회 지급되며, 2026년 상반기 TAI는 전 사업부 공통 월 기본급의 75%로 확정됐다고 보도됐습니다(뉴스핌·헤럴드경제 2026-07-06). 2026년 하반기 TAI는 소형전지 사업부 75%, 나머지 사업부 100%로 보도됐습니다(딜사이트경제TV 2026-12-22). 이 계산기는 사업부 시나리오와 본인 연봉으로 세전·세후 금액을 추정합니다.",
  },
  {
    question: "2024년 vs 2026년 삼성SDI OPI 차이는?",
    answer:
      "2024년 초 지급 OPI: 배터리 32% / 전자재료 18% / 본사 28% — 전기차 호황 마지막 시기. 2025년 초(2024년 실적분)에는 전자재료만 한 자릿수(보도상 3~5%)였고, 2026년 1월(2025년 실적분)에는 전기차 캐즘에 따른 영업손실로 전 사업부 0%였습니다(뉴스핌·CEO스코어데일리 2026-01-28 보도). 본 계산기 캐즘(0%) 시나리오가 2026년 1월 지급 기준입니다. OPI 재원은 2027년 초 지급분부터 EVA의 20%에서 영업이익의 10%로 바뀝니다(이투데이 2026-09-10 보도, 참여 직원의 93.4%가 선택).",
  },
  {
    question: "전기차 캐즘이 왜 성과급에 큰 영향?",
    answer:
      "삼성SDI 매출의 대부분은 중대형·소형 배터리에서 나옵니다. 전기차 수요가 둔화하면 (1) 매출 감소, (2) ESS 전환 비용, (3) 미국 IRA 정책 불확실성으로 영업이익이 줄고, OPI 재원도 함께 줄어듭니다. 2025년 1월에는 전자재료 사업부만 OPI 일부를 받았지만 2026년 1월에는 전 사업부가 0%였습니다. 회복 시 수준은 본 계산기의 회복기(18%)·평년(28%) 시나리오로 가늠해 볼 수 있습니다(전망치 아님).",
  },
  {
    question: "삼성전자 성과급과 비교하면?",
    answer:
      "동일한 OPI + TAI 구조이지만 (1) 삼성전자는 영업이익 풀을 부문·사업부로 분배, (2) 삼성SDI는 사업부별 영업이익 직접 연동입니다. 삼성전자는 사업부 적자 시에도 부문 균등 분배 일부 받지만, 삼성SDI는 사업부가 적자면 거의 0이라 변동성이 더 큽니다. 이 페이지 아래 '삼성전자 성과급 시뮬레이터'에서 비교할 수 있습니다.",
  },
  {
    question: "기본급은 어떻게 정의되나요?",
    answer:
      "삼성SDI는 삼성 표준 — TAI 기준 기본급은 통상 연봉의 1/20입니다. 예: 연봉 1억이면 기본급 500만/월, 2026년 TAI는 상반기 75%와 하반기 100%를 더해 875만원입니다. 소형전지 사업부는 하반기도 75%로 보도돼 750만원이며, 이때는 계산 결과보다 월 기본급의 25%만큼 적습니다. 본 계산기에서는 본인이 연봉을 입력하면 기본급·TAI 자동 산출됩니다.",
  },
  {
    question: "세금은 어떻게 떼나요?",
    answer:
      `성과급은 근로소득 합산 누진세율(6~45%) + 지방세 + 4대보험(국민연금 ${CURRENT_RATE_LABELS.pension}, 건강 ${CURRENT_RATE_LABELS.health}, 장기요양 등). 국민연금은 기준소득월액 상한(2026.7~2027.6 연 7,908만원) 적용. 본 계산기는 연봉만 있을 때와 성과급을 더했을 때의 세금 차이로 계산합니다.`,
  },
  {
    question: "LG에너지솔루션과 어떻게 다른가요?",
    answer:
      "두 회사 모두 배터리 사이클에 민감하지만 (1) LG엔솔은 단순 %(50~900%) 단일 풀, (2) 삼성SDI는 OPI + TAI 분리 구조. 캐즘기 LG엔솔은 2024년 실적분 50%·2025년 실적분 75%였고, 삼성SDI는 2025년 실적분 OPI가 전 사업부 0%였습니다. 'LG에너지솔루션 성과급 계산기'에서 비교할 수 있습니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "공개 보도(CEO스코어데일리·파이낸셜포스트·전자신문)와 삼성SDI 분기 실적을 바탕으로 한 추정 모델입니다. 실제 지급액은 사업부·평가·근속에 따라 다르므로 정확한 금액은 급여 명세서로 확인하세요.",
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
    "삼성SDI 성과급",
    "삼성SDI OPI",
    "삼성SDI TAI",
    "삼성SDI 성과급 계산기",
    "삼성SDI 보너스",
    "배터리 성과급",
    "삼성SDI 2026",
    "전자재료 OPI",
    "전기차 캐즘 성과급",
    "삼성 계열사 성과급",
  ],
};

export default function SamsungSdiBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "삼성SDI 성과급" }),
          softwareApplicationLd({ name: PAGE_TITLE, description: PAGE_DESC, url: `${SITE_URL}${PAGE_PATH}`, dateModified: staticRouteLastModified(PAGE_PATH) }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="w-full min-h-screen bg-canvas pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <header data-ms-enter="each" className="relative mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Battery className="w-3.5 h-3.5" />
              2024 배터리 32% / 2026 캐즘 0% (전자재료 포함 0%)
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              삼성SDI 성과급 계산기 2027
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              삼성 표준 OPI + TAI 구조. 사업부 시나리오와 본인 연봉만 입력하면 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="battery" big auto tap className="ms-art-head" />
          </header>

          <SamsungSdiBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="samsung-sdi-bonus" />
          </div>

          {/* 성과급 구조 · 지급 이력 — 본문 콘텐츠 (광고 사이 배치) */}
          <section
            className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="sdi-structure-heading"
          >
            <h2 id="sdi-structure-heading" className="text-2xl font-black mb-4">
              삼성SDI 성과급 구조 — OPI · TAI
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">OPI (초과이익성과급)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• <strong>연봉의 0~50%</strong>, 사업부 영업이익 연동</li>
                  <li>• 연 1회 지급 (보통 1월)</li>
                  <li>• 사업부별 차등 — 적자 사업부는 0%</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">TAI (목표달성장려금)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 월 기본급의 <strong>최대 100% × 연 2회</strong> (7·12월)</li>
                  <li>• 기본급 = 통상 연봉의 1/20</li>
                  <li>• OPI 대비 변동성이 낮은 안정 항목</li>
                </ul>
              </article>
            </div>
            <h3 className="font-bold text-lg mb-3">사업부별 OPI 지급 이력 (보도 기준)</h3>
            <div className="overflow-x-auto">
              <table className="ms-tight-table w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-canvas-deep text-left">
                    <th className="py-2 pr-4 font-bold">지급 시기</th>
                    <th className="py-2 pr-4 font-bold">배터리</th>
                    <th className="py-2 pr-4 font-bold">전자재료</th>
                    <th className="py-2 font-bold">본사</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">2024년 초 (전기차 호황기)</td>
                    <td className="py-2 pr-4">연봉의 32%</td>
                    <td className="py-2 pr-4">연봉의 18%</td>
                    <td className="py-2">연봉의 28%</td>
                  </tr>
                  <tr>
                    {/* 두 해를 한 줄에 — 줄을 더하면 아래 광고가 내려간다. 2026년 1월 지급분은 전 사업부 0% (뉴스핌·CEO스코어데일리 2026-01-28) */}
                    <td className="py-2 pr-4">2025·2026년 초 (캐즘)</td>
                    <td className="py-2 pr-4">0%</td>
                    <td className="py-2 pr-4">3~5%, 0%</td>
                    <td className="py-2">0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-faint mt-3">
              ※ CEOSCOREDAILY·파이낸셜포스트·전자신문 보도 기반. 실제 지급률은
              사업부·평가에 따라 달라질 수 있습니다.
            </p>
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
                  CEOSCOREDAILY·파이낸셜포스트·전자신문 보도 + 분기 실적 기반 추정.
                  실제 지급은 사업부·평가·근속에 따라 차이 가능.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/samsung-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">삼성전자 성과급 시뮬레이터 →</p>
              <p className="text-sm text-faint mt-1">반도체 OPI + TAI 사업부별 분배</p>
            </Link>
            <Link
              href="/salary-db/samsung-sdi"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">삼성SDI 평균 연봉·복지 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 워라밸 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="samsung-sdi-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: CEOSCOREDAILY·파이낸셜포스트·전자신문
                삼성 계열사 보도 (2026-01·12), 삼성SDI 분기 실적. {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
