// src/app/calc/kia-bonus/page.tsx
//
// 기아 임단협 성과급·격려금 계산기.
// 2026 타결(8/25 잠정합의·8/28 가결 64.1%, 운영자 승인 2026-09-03 반영): 기본급 +10만 /
//   경영성과금 300%+400만 / 품질향상 격려금 100%+470만 / 오토카 어워즈 기념 400만 /
//   자사주 47주 / 특별 포인트 50만 → 합산 400% + 1,270만 + 47주. 6년 연속 무분규.
//   출처 헤럴드경제 2026-08-25·ZDNet·워크투데이 2026-08-28.
// 2026년분 주식: 2026-11-30 직원 계좌·우리사주조합에 1,753,039주 처분, 그날 종가 99,000원
//   (DART 자기주식처분결과보고서 2026-12-01, https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261201000299).
// 평균 급여: 2025년 사업보고서(DART 2026-03-12, rcpNo 20260312001224) 약 1억 3,400만원.
// 2025 합의(전년): 기본급 +10만 / 성과금 450%+1,580만 / 무상주 53주 / 상품권 20만.
// ★갱신 슬롯: 매년 8~9월 임단협 타결 보도 → Client.tsx SCENARIOS·본문·FAQ·bonusData·허브 hook 동기화.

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
import { Car, AlertTriangle, Info } from "lucide-react";
import KiaBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/kia-bonus";
const PAGE_TITLE = "기아 성과급 계산기 2026";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "기아 2026 임단협 타결안 성과급 계산기. 본인 기본급(월)만 입력하면 성과금·격려금 400% + 정액 1,270만원 + 자사주 47주 + 특별 포인트 50만 합산 세전·세후 실수령액을 바로 계산합니다. 6년 연속 무분규 타결, 2025 합의(450%+1,580만) 시나리오와 비교.";

const FAQ_ITEMS = [
  {
    question: "기아 성과급은 어떻게 계산되나요?",
    answer:
      "기아 성과급은 매년 임단협 결과로 결정되는 정률(%) + 정액 + 자사주 + 포인트·상품권 구성입니다. 2026년 타결안(8월 25일 12차 본교섭 잠정합의, 8월 28일 찬반투표 가결)은 경영성과금 300% + 400만원 / 품질향상 격려금 100% + 470만원 / 2026 오토카 어워즈 기념 격려금 400만원 / 자사주 47주 / 최대 생산·판매 목표 달성 특별 포인트 50만 / 기본급 월 10만원 인상으로, 합산 정률 400% + 정액 1,270만원 + 자사주 47주입니다. 전년(2025) 합의는 450% + 1,580만원 + 무상주 53주였습니다.",
  },
  {
    question: "기아와 현대차 성과급 차이는?",
    answer:
      "두 회사는 같은 현대차그룹이라 임단협 결과가 비슷합니다. 2026년은 정률 400%와 정액 1,270만원이 양사 동일하고, 차이는 (1) 주식 — 기아 자사주 47주 vs 현대차 15주, (2) 포인트 — 기아 특별 포인트 50만 vs 현대차 복지포인트 50만, (3) 오토카 어워즈 기념 격려금 같은 회사 고유 항목 포함 여부입니다. 주식 수가 다른 데에는 두 회사 주가 차이가 있습니다. 2026년분 주식을 넘긴 날의 종가는 기아 9만 9,000원(11월 30일), 현대차 25만 5,000원(11월 20일)이었습니다(DART 자기주식처분결과보고서).",
  },
  {
    question: "6년 연속 무분규 임단협의 의미는?",
    answer:
      "기아 노사는 2021년부터 2026년까지 6년 연속 파업 없이 임단협을 타결했습니다. 2026년에는 교섭 결렬 위기도 있었지만 중동 전쟁·관세 장벽 같은 불확실한 환경에서 노사 상생을 우선시해 8월 25일 잠정합의, 8월 28일 찬성 64.1%(투표율 91.0%)로 가결됐습니다. 같은 시기 현대차가 총 60시간 파업 뒤 타결한 것과 대비되는 점이며, 안정적 성과급 지급의 배경입니다.",
  },
  {
    question: "자사주 47주는 얼마인가요?",
    answer:
      "2026년 타결안의 자사주 47주는 기아 보통주 47주 지급입니다(2025년은 무상주 53주). 기아는 2026년 11월 30일 직원 계좌와 우리사주조합에 주식을 넘겼고, 그날 종가는 9만 9,000원이었습니다(DART 자기주식처분결과보고서 2026-12-01). 이 종가로 47주는 약 465만원, 계산기 기본값 10만원으로는 470만원입니다. 주가 칸은 직접 바꿀 수 있습니다. 계산기의 세후 금액에는 주식과 포인트의 평가액이 들어 있어 통장에 들어오는 현금과는 다릅니다. 매도가 제한되는 기간이 있을 수 있으니 회사 안내를 확인하세요. 대주주가 아닌 직원이 코스피 시장에서 팔면 양도소득세는 없고 증권거래세와 농어촌특별세만 냅니다.",
  },
  {
    question: "기아 정확한 평균 연봉은?",
    answer:
      "2025년 기아 사업보고서(2026년 3월 공시) 기준 1인당 평균 급여는 약 1억 3,400만원(등기임원 제외)입니다. 사무·기술직과 생산직 평균이 합산된 수치라 직군별 편차는 큽니다. 자세한 직급별 평균은 '기아 연봉·복지 DB' 페이지를 참고하세요.",
  },
  {
    question: "성과금 세금은 어떻게 계산되나요?",
    answer:
      "성과금·격려금·정액 보너스 모두 근로소득에 합산되어 누진세율(6~45%) + 지방세(소득세의 10%) + 4대보험이 부과됩니다. 무상주는 시가 기준 근로소득으로 과세되며 매도 시점이 아닌 지급 시점에 과세됩니다. 본 계산기는 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 추정합니다. 이때 연봉은 입력한 월 기본급의 18배로 가정합니다.",
  },
  {
    question: "2026년 노조 요구안과 타결안은 어떻게 달랐나요?",
    answer:
      "2026년 5월 기아 노조는 현대차와 비슷하게 기본급 14만원대 인상·순이익 30% 성과급·상여 800%·정년 65세 연장 등을 요구했습니다. 최종 타결안은 기본급 월 10만원 인상과 정률 400% + 정액 1,270만원 + 자사주 47주 + 특별 포인트 50만으로, 요구안보다는 낮지만 파업 없이 8월 안에 마무리됐습니다. 여기에 사회공헌기금 40억원 출연도 합의에 포함됐습니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "본 계산기는 2026년 8월 기아 임단협 타결안(헤럴드경제·ZDNet·워크투데이 보도)과 2025년 합의안(녹색경제·전자신문·지피코리아·삼프로TV) 기반 추정 모델입니다. 실제 지급은 본인 직군(생산·기술·사무)·근속·평가에 따라 달라집니다. 정확한 금액은 본인 급여명세서로 확인하세요.",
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
    "기아 성과급",
    "기아자동차 성과급",
    "기아 임단협",
    "기아 성과금 계산기",
    "기아 격려금",
    "기아 무상주",
    "기아 성과급 2026",
    "기아 보너스",
    "기아 임단협 합의",
    "기아 상여금",
  ],
};

export default function KiaBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "기아 성과급" }),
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
              <Car className="w-3.5 h-3.5" />
              2026 임단협 타결안(8/28 가결·6년 연속 무분규) + 2025 합의 비교
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              기아 성과급 계산기 2026
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              2026 임단협 타결안 기준 본인 기본급만 입력하면 성과금·격려금 400% + 정액 1,270만 + 자사주 47주 + 특별 포인트 50만 합산 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="car" big auto tap className="ms-art-head" />
          </header>

          <KiaBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="kia-bonus" />
          </div>

          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-4">기아 임단협 합의 구조</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <article className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5">
                <h3 className="font-bold mb-2 text-lg">✅ 2026년 임단협 타결안 (8/28 가결 · 실제 지급)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 기본급 월 <strong>10만원 인상</strong></li>
                  <li>• 경영성과금 <strong>300% + 400만원</strong></li>
                  <li>• 품질향상 격려금 <strong>100% + 470만원</strong></li>
                  <li>• 2026 오토카 어워즈 기념 격려금 <strong>400만원</strong></li>
                  <li>• 자사주 <strong>47주</strong> (현대차 15주보다 많음)</li>
                  <li>• 최대 생산·판매 목표 달성 특별 포인트 <strong>50만</strong></li>
                </ul>
                <p className="text-xs text-faint mt-2">
                  합산: <strong>400% + 정액 1,270만 + 자사주 47주</strong> · 찬성 64.1%(투표율 91.0%) · 6년 연속 무분규
                </p>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">📋 2025년 합의 (전년 실제 지급)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 기본급 월 10만원 인상 (호봉승급 포함)</li>
                  <li>• 경영성과금 <strong>350% + 700만원</strong></li>
                  <li>• 생산판매 격려금 <strong>100% + 380만원</strong></li>
                  <li>• World Car 격려금 <strong>500만원</strong></li>
                  <li>• 무상주 <strong>53주</strong></li>
                  <li>• 전통시장 상품권 <strong>20만원</strong></li>
                </ul>
                <p className="text-xs text-faint mt-2">
                  합산: <strong>450% + 정액 1,580만 + 무상주 53주</strong> — 2026년은 정률·정액·주식 모두 축소
                </p>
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
                  2026 임단협 타결안(8/28 가결)·2025 합의안 공개 보도 기반 추정.
                  실제 지급은 직군·근속·평가에 따라 차이 가능, 지급 시기·세부 배분은 회사 공지 확인.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/hyundai-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">현대차 성과급 계산기 →</p>
              <p className="text-sm text-faint mt-1">2026 타결 400% + 1,270만 + 주식 15주</p>
            </Link>
            <Link
              href="/salary-db/kia"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">기아 연봉·복지 DB →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 워라밸 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="kia-bonus" />

          <RelatedCalculators
            currentPath={PAGE_PATH}
            limit={4}
            title="다음 계산기도 함께 보세요"
          />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 2026년 8월 기아 임단협 잠정합의(8/25)·찬반투표 가결(8/28)
                보도(헤럴드경제·ZDNet·워크투데이), 2025년 9월 합의안
                (녹색경제·전자신문·지피코리아·삼프로TV). {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
