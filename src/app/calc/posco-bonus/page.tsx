// src/app/calc/posco-bonus/page.tsx
//
// 포스코 성과급 계산기 — 상여금(업적급) + 경영성과급 + PI 구조.
// 2026-12-25 사실 확인(종전 '2025-04 직고용 발표'·'2022 영업이익 7조'는 틀린 값이었다):
//   직고용 로드맵(2026-04): 업적급 400% + 흑자 때 경영성과급 최소 800%, '포스코 정규직 수준의 성과 보상 체계' — 부산일보 2026-04-21
//     https://www.busan.com/view/busan/view.php?code=2026042111264238743 , 국민일보 2026-04-22 https://v.daum.net/v/20260422020932445
//   정규직 상여금 400% + 성과급 800%, 2021-12 추가 160%·2022-01 추가 약 10% — 아시아경제 2022-01-04 https://view.asiae.co.kr/article/2022010409382441674
//   2024년 노사 협상 때 회사가 흑자 때 800% → 600% 를 제안 — 뉴스저널리즘 2024-09-02 https://www.ngetnews.com/news/articleView.html?idxno=511382
//   2025 임단협 PI 신설 — 이투데이 2025-09-17 https://www.etoday.co.kr/news/view/2507631 , 업적급 전 직원 400% — https://www.meconomynews.com/news/articleView.html?idxno=119604
//   연결 영업이익 2021년 9.2조 https://www.newsis.com/view/NISX20220112_0001722346 , 2022년 4.9조 https://www.dailian.co.kr/news/view/1196357/ ,
//     2024년 2.17조·2025년 1.83조 https://news.tf.co.kr/read/economy/2287470.htm , 2025년 별도 약 1.78조 https://newsway.co.kr/news/view?ud=2026100815522948001
//   2026 임금협상 가결(11/28) — https://www.fnnews.com/news/202611282044100922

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
import { Factory, AlertTriangle, Info } from "lucide-react";
import PoscoBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/posco-bonus";
const PAGE_TITLE = "포스코 성과급 계산기 2026";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "포스코 성과급 계산기. 영업이익 흑자 때 경영성과급 최소 800%라는 보도값과 본인 기본급으로 세전·세후 금액을 바로 계산합니다. 2026년 임금협상은 11월 28일 가결돼 일시금 620만원(특별조정분 60만원 별도)이 정해졌습니다.";

const FAQ_ITEMS = [
  {
    question: "포스코 성과급은 어떻게 구성되나요?",
    answer:
      "보도에 따르면 (1) 기본급 400%의 상여금(업적급)과 (2) 영업이익에 따라 정하는 경영성과급이 기본이고, (3) 2025년 임단협에서 회사 성과와 보상을 잇는 PI 제도가 새로 생겼습니다(이투데이 2025-09-17). 경영성과급은 영업이익이 나면 800%를 1년에 나눠 지급해 온 것으로 알려졌고(아시아경제 2022-01-04), 이 계산기는 그 경영성과급을 계산합니다. PI의 산식은 공개되지 않았고, 2025년 실적으로 받은 금액은 1인당 평균 70만원 수준으로 보도됐습니다(시사저널 2026-02-05).",
  },
  {
    question: "왜 철강 성과급은 사이클이 큰가요?",
    answer:
      "철강업은 중국 부동산·인프라 수요, 원료(철광석·코크스) 가격, 환율, 미국·유럽 관세에 따라 이익이 크게 바뀝니다. 연결 영업이익은 2021년 9조 2,000억원으로 가장 많았고 2022년 4조 9,000억원, 2024년 2조 1,740억원, 2025년 1조 8,270억원으로 줄었습니다(2022년부터는 포스코홀딩스 기준). 이익이 가장 많았던 2021년에는 12월 말에 160%, 이듬해 1월에 약 10%가 경영성과급으로 지급됐다고 보도됐습니다(아시아경제 2022-01-04). 이를 1년에 나눠 주는 800%와 따로 받은 돈으로 보면 모두 970% 정도입니다. 계산기의 1,000%는 여기에 맞춘 어림값이고, 100%와 400%는 보도가 없는 가정값입니다.",
  },
  {
    question: "2026년 4월 직고용 대상 성과급 사례는?",
    answer:
      "2026년 4월 21일 보도된 협력사 직고용 로드맵에는 새로 만드는 S직군에 업적급(상여금) 400%를 매달 나눠 지급하고, 영업이익이 흑자면 경영성과급을 최소 800% 보장한다는 내용이 담겼습니다(부산일보·국민일보). 부산일보는 이를 포스코 정규직 수준의 성과 보상 체계라고 전했습니다. 다만 전체 연봉은 협력사에서 받던 수준을 유지하는 것이 원칙으로 보도됐습니다. 이 계산기의 '흑자 (800%)'가 이 값입니다.",
  },
  {
    question: "기본급은 어떻게 정의되나요?",
    answer:
      "성과급 %는 월 기본급에 곱합니다. 기본급은 급여명세서의 '기본급' 항목에서 확인할 수 있고, 수당이 포함된 통상임금이나 월급 총액과는 다를 수 있습니다. 계산기는 세금을 구하기 위해 연봉을 기본급 × 18로 어림잡습니다. 실제 연봉과 차이가 크면 세후 금액도 달라집니다.",
  },
  {
    question: "성과급 세금은 어떻게 떼나요?",
    answer:
      `성과급은 근로소득에 합산되어 누진세율(6~45%) + 지방세(소득세의 10%) + 4대보험(국민연금 ${CURRENT_RATE_LABELS.pension}, 건강 ${CURRENT_RATE_LABELS.health}, 장기요양·고용) 부과. 국민연금은 보수월액 상한(2026.7~2027.6 연 7,908만원) 적용. 이 계산기는 추정 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 계산합니다.`,
  },
  {
    question: "포스코홀딩스와 포스코의 차이는?",
    answer:
      "포스코홀딩스는 지주회사(이차전지·수소 등 신사업 + 자회사 관리), 포스코는 철강 사업회사입니다. 본 계산기는 철강 사업회사인 '포스코' 기준이며, 포스코홀딩스 임직원은 별도 보상체계입니다. 상장사인 포스코홀딩스의 2025년 사업보고서 평균 급여 1억 4,700만원은 지주사 직원 524명 기준이라 제철소 직원의 급여와 다릅니다. 포스코퓨처엠·포스코인터내셔널·포스코이앤씨 등 자회사도 임금 교섭을 따로 합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "국민일보·부산일보의 2026년 4월 직고용 보도와 아시아경제 2022년 1월 보도에 나온 지급률을 바탕으로 한 추정이며 회사 공식 자료가 아닙니다. 2026년 임금협상에서 정해진 일시금 620만원(목표달성 격려금 350만원, 타결 축하·노사화합 장려금 220만원, 지역사랑상품권 50만원)과 특별조정분 60만원은 계산에 들어 있지 않습니다(파이낸셜뉴스 2026-11-28). 실제 금액은 급여명세서로 확인하세요.",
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
    "포스코 성과급",
    "POSCO 성과급",
    "포스코 PI",
    "포스코 PS",
    "포스코 성과급 계산기",
    "철강 성과급",
    "포스코 보너스",
    "포스코 격려금",
    "포스코 성과급 2026",
    "포스코 임단협",
  ],
};

export default function PoscoBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "포스코 성과급" }),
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
              <Factory className="w-3.5 h-3.5" />
              흑자 때 최소 800% 보도 · 2026-11 임금협상 가결
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              포스코 성과급 계산기 2026
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              철강 사이클별 시나리오와 본인 기본급만 입력하면 세전·세후 실수령액이 즉시 계산됩니다. 적자(100%)부터 슈퍼사이클(1,000%)까지 4가지 시나리오 비교.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="steel" big auto tap className="ms-art-head" />
          </header>

          <PoscoBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="posco-bonus" />
          </div>

          {/* 성과급 구조 · 지급 이력 — 본문 콘텐츠 (광고 사이 배치) */}
          <section
            className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="posco-structure-heading"
          >
            <h2 id="posco-structure-heading" className="text-2xl font-black mb-4">
              포스코 성과급 구조 — 상여금 · PS · PI
            </h2>
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">상여금</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 연 정기 지급, 보통 <strong>400%</strong> 수준</li>
                  <li>• 업황 영향이 작은 안정 항목</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">경영성과급 (PS)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• <strong>영업이익 연동</strong></li>
                  <li>• 철강 사이클에 따라 변동 큼</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">PI</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• <strong>2025년</strong> 임단협 신설</li>
                  <li>• 2026년 평균 70만원</li>
                </ul>
              </article>
            </div>
            <h3 className="font-bold text-lg mb-3">철강 사이클별 성과급 시나리오 (기본급 기준)</h3>
            <div className="overflow-x-auto">
              <table className="ms-tight-table w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-canvas-deep text-left">
                    <th scope="col" className="py-2 pr-4 font-bold">사이클</th>
                    <th scope="col" className="py-2 pr-4 font-bold">성과급 (월 기본급 기준)</th>
                    <th scope="col" className="py-2 font-bold">참고</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">적자</td>
                    <td className="py-2 pr-4">100%</td>
                    <td className="py-2">가정값 (보도된 지급률 없음)</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">중간</td>
                    <td className="py-2 pr-4">400%</td>
                    <td className="py-2">가정값</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">흑자</td>
                    <td className="py-2 pr-4">800%</td>
                    <td className="py-2">2026-04 보도 &apos;흑자 시 최소 800%&apos;</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">슈퍼사이클</td>
                    <td className="py-2 pr-4">1,000%</td>
                    <td className="py-2">2021 영업이익 9.2조 때 수준</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-faint mt-3">
              ※ 국민일보·부산일보 2026-04 보도 기반. 실제 지급률은
              사업장·직군·평가에 따라 달라질 수 있습니다.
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
                  보도(국민일보·부산일보 2026-04) 기반 추정.
                  실제 지급은 사업장(포항·광양)·직군·근속·평가에 따라 차이 가능.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/salary-db/posco"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">포스코 평균 연봉·워라밸 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 복지 전체</p>
            </Link>
            <Link
              href="/calc/hd-hyundai-bonus"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">HD현대중공업 성과급 →</p>
              <p className="text-sm text-faint mt-1">조선업 슈퍼사이클 600~1,400%</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="posco-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 2026-04 포스코 직고용 보도(국민일보·부산일보),
                아시아경제 2022-01-04, 포스코 사업보고서. {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
