// src/app/calc/lg-energy-bonus/page.tsx
//
// LG에너지솔루션 성과급 계산기.
// 배터리 사이클에 따른 성과급 변동이 매우 큰 회사 (50% ~ 900% 사이).
// 2022 870~900% / 2023 340~380% / 2024 50% / 2025 75% (연도는 모두 실적연도, 지급은 다음 해 초).
// 2024년 영업이익 5,754억원(전년 대비 -73.4%)·4분기 -2,255억원: https://www.lg.co.kr/media/release/28612
// 2025년 실적분 75%, 삼성SDI·SK온 미지급: SBS Biz 2026-02-22 https://biz.sbs.co.kr/amp/article/20000292681
// ★갱신: 2026년 실적분 지급률은 2027년 초 보도(2025년 실적분은 2026-02-04) 뒤 표·배지·FAQ·data.ts·bonusData.ts 를 함께 고친다.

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
import { Zap, AlertTriangle, Info } from "lucide-react";
import LgEnergyBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/lg-energy-bonus";
const PAGE_TITLE = "LG에너지솔루션 성과급 계산기 2027";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "LG에너지솔루션 성과급 계산기. 배터리 사이클별(적자/평년/호황) 시나리오와 본인 기본급만 입력하면 세전·세후 실수령액을 바로 계산합니다. 실적연도별 2022 870%·2023 340%·2024 50%·2025 75% 실제 지급 이력을 담았습니다.";

const FAQ_ITEMS = [
  {
    question: "LG에너지솔루션 성과급은 어떻게 계산되나요?",
    answer:
      "LG에너지솔루션 경영성과급은 연 1회 영업이익/실적 기반으로 결정되는 정률(%) 방식입니다. 본인 기본급(통상 연봉의 1/12 또는 1/13)에 회사 지급률을 곱해 산정됩니다. 배터리 사이클에 따라 변동이 매우 커서 2022년 실적분은 870~900%까지 나왔지만, 영업이익이 73% 줄고 4분기에는 적자를 낸 2024년 실적분은 50%로 떨어졌습니다. 본 계산기는 시나리오별 % 선택 + 본인 기본급으로 즉시 계산합니다.",
  },
  {
    question: "왜 성과급 변동이 이렇게 큰가요?",
    answer:
      "배터리 산업은 (1) 전기차 수요 사이클, (2) 미국 IRA(인플레이션감축법) 보조금 정책, (3) 중국 LFP 배터리 경쟁, (4) 원자재(리튬·니켈) 가격 같은 외부 변수에 매우 민감합니다. 2022~23년은 전기차 폭증 사이클 호황, 2024년부터는 캐즘(chasm, 수요 둔화)으로 영업이익이 크게 줄었습니다. 2026년 1분기에는 영업손실 2,078억원을 냈지만 2분기 1,133억원, 3분기 7,560억원(북미 생산 세액공제 4,169억원 포함, 11월 3일 실적 발표)의 영업이익으로 1~3분기 누적 6,616억원 흑자입니다(비즈니스워치 2026-11-03 보도).",
  },
  {
    question: "2026년 성과급은 어떻게 될 것 같나요?",
    answer:
      "2026년 2월 6일에는 2025년 실적분으로 기본급의 최대 75%가 지급됐습니다(뉴스웨이 2026-02-04 보도, 전년 50%). 2026년 실적분은 2027년 초 결정되며, 1~3분기 누적 영업이익은 6,616억원(1분기 -2,078억·2분기 1,133억·3분기 7,560억, 세액공제 포함, 비즈니스워치 2026-11-03 보도)입니다. 4분기 실적과 ESS·전기차 수요에 따라 달라지므로 본 계산기의 최근(75%)·회복기(200%) 시나리오로 범위를 비교해 보세요.",
  },
  {
    question: "다른 배터리 회사와 비교하면?",
    answer:
      "2025년 실적분은 LG에너지솔루션이 기본급의 최대 75%를 지급한 반면, 연간 적자를 낸 삼성SDI와 SK온은 성과급을 지급하지 않았다고 보도됐습니다(SBS Biz 2026-02-22). LG화학(모회사)은 2025년 실적분 전사 성과급을 지급하지 않았습니다(디지털타임스 2026-02-02 보도). 자세한 비교는 '회사별 연봉 DB' 페이지를 참고하세요.",
  },
  {
    question: "기본급은 어떻게 정의하나요?",
    answer:
      "LG에너지솔루션의 성과급 계산 기준 '기본급'은 보통 월 통상임금(매월 정기 지급되는 본봉)을 의미합니다. 본 계산기는 월 기본급을 직접 입력받고, 세율 추정용 연봉은 월 기본급 × 13으로 잡습니다(450만원이면 5,850만원). 실제 연봉이 이보다 높으면 세후 금액은 계산 결과보다 줄어듭니다. 정확한 통상임금은 급여명세서 '기본급' 또는 '통상임금' 항목 확인.",
  },
  {
    question: "성과급 세금은 어떻게 계산되나요?",
    answer:
      "성과급은 연간 근로소득에 합산되어 누진세율(6~45%) + 지방세(소득세의 10%) + 4대보험(국민연금·건강·고용)이 부과됩니다. 국민연금은 보수월액 상한(2026.7~2027.6 연 7,908만원) 적용. 본 계산기는 추정 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 계산합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "본 계산기는 공개 보도(뉴스웨이·디일렉·배터리인사이드·다올투자증권 리포트) + LG에너지솔루션 분기 실적발표 기반 추정 모델이며 회사 공식 자료가 아닙니다. 실제 지급은 사업본부·직군·평가 등에 따라 달라집니다. 정확한 금액은 본인 급여명세서로 확인하세요.",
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
    "LG에너지솔루션 성과급",
    "LG엔솔 성과급",
    "LG에너지솔루션 보너스",
    "LG엔솔 성과급 계산기",
    "배터리 성과급",
    "LG에너지솔루션 영업이익",
    "LG엔솔 2026 성과급",
    "전기차 배터리 성과급",
  ],
};

export default function LgEnergyBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "LG엔솔 성과급" }),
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
              <Zap className="w-3.5 h-3.5" />
              2022 870% · 2023 340% · 2024 50% · 2025 75% 실 지급 이력
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              LG에너지솔루션 성과급 계산기 2027
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              배터리 사이클별 시나리오와 본인 기본급만 입력하면 세전·세후 실수령액이 즉시 계산됩니다. 적자(50%)부터 호황(900%)까지 5가지 시나리오 비교.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="battery" big auto tap className="ms-art-head" />
          </header>

          <LgEnergyBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="lg-energy-bonus" />
          </div>

          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-4">LG에너지솔루션 성과급 지급 이력</h2>
            <div className="overflow-x-auto">
              <table className="ms-tight-table w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-canvas-deep">
                    <th scope="col" className="py-2 px-3 text-left font-bold">연도</th>
                    <th scope="col" className="py-2 px-3 text-right font-bold">성과급 (월 기본급 %)</th>
                    <th scope="col" className="py-2 px-3 text-left font-bold">시장 상황</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 px-3 font-bold">2022</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold text-primary">870 ~ 900%</td>
                    <td className="py-2 px-3 text-faint">전기차 폭증 사이클 호황</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 px-3 font-bold">2023</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold">340 ~ 380%</td>
                    <td className="py-2 px-3 text-faint">IRA 효과 부분 반영</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 px-3 font-bold">2024</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold text-amber-600">50%</td>
                    <td className="py-2 px-3 text-faint">전기차 캐즘·중국 경쟁 심화</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-bold">2025</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold">75%</td>
                    <td className="py-2 px-3 text-faint">전년比 소폭 확대</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-faint mt-3">
              ※ 실적연도 기준. 사업본부·직군·평가에 따라 편차.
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
                  <p className="mt-3 text-sm leading-relaxed text-faint pl-7">
                    {item.answer}
                  </p>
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
                  본 계산기는 공개 보도(뉴스웨이·디일렉·다올투자증권) + 분기 실적
                  기반 추정 모델로, 회사 공식 자료가 아닙니다. 실제 지급은
                  사업본부·직군·평가에 따라 차이 가능.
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
              <p className="text-sm text-faint mt-1">OPI + TAI 사업부별 분배</p>
            </Link>
            <Link
              href="/salary-db/lgensol"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">LG에너지솔루션 연봉·복지 DB →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 워라밸 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="lg-energy-bonus" />

          <RelatedCalculators
            currentPath={PAGE_PATH}
            limit={4}
            title="다음 계산기도 함께 보세요"
          />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: LG에너지솔루션 2025·2026 분기 실적발표
                (배터리인사이드·디일렉), 뉴스웨이 2026-02 성과급 보도, 다올투자증권
                리포트 2026-05. {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
