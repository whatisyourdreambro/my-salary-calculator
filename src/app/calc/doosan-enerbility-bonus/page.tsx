// src/app/calc/doosan-enerbility-bonus/page.tsx
//
// 두산에너빌리티 경영성과급 계산기.
// 제도: 임단협 기반, 영업이익 목표 달성률에 따라 지급. 상한 기본급 530% /
//   하한 100% (달성률 50% 미만이어도 100% 보장) — 서울경제 2026-05-21.
// 2025년 지급: 전체 직원 연봉의 약 27% 재원, 평가 차등 — 조선일보 2026-05-12.
// 2026 임단협: 노조 상한(530%) 폐지 + 기본급 월 14만9,600원 인상 요구,
//   사측은 하한 100% 폐지 맞대응 — 헤럴드경제 단독·브릿지경제 2026-05-20.
//   KBS 2026-06-27: 교섭 결렬, 노조 7/3 중노위 조정 신청·파업 찬반투표 예고.
//   경남도민일보 2026-12-03 https://www.idomin.com/news/articleView.html?idxno=2021332 : 교섭안이 조합원 투표에서
//   부결된 뒤 재교섭 중, 12/4 오후 4시간 부분파업 예정(부결된 안의 내용·투표일·찬반율은 기사에 없다).
//   2026-12-25 검색에서 그 뒤 타결 보도는 없었다 → 타결이 보도되면 배지·상자 제목·FAQ·시나리오를 함께 바꾼다.
//   광고 위 문구는 종전보다 넓지 않게만 고친다(bonusDealStatusR4.test.ts 5번).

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
import { InArticleAd, CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import BonusNextLinks from "@/components/BonusNextLinks";
import CoupangBanner from "@/components/CoupangBanner";
import { Zap, Coins, AlertTriangle, Info } from "lucide-react";
import DoosanEnerbilityBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/doosan-enerbility-bonus";
const PAGE_TITLE = "두산에너빌리티 성과급 계산기 2027";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "두산에너빌리티 경영성과급 계산기. 본인 연봉·월 기본급만 입력하면 상한 530%·하한 100%·2025년 지급 실적(연봉의 약 27% 재원) 시나리오별 세전·세후 실수령액이 즉시 계산됩니다. 2026 임단협 쟁점(노조 상한 폐지 요구 vs 사측 하한 폐지)까지 정리.";

const FAQ_ITEMS = [
  {
    question: "두산에너빌리티 성과급은 어떻게 결정되나요?",
    answer:
      "임단협(금속노조 경남지부 두산에너빌리티지회) 기반 경영성과급으로, 영업이익 기준 목표치 달성률에 따라 지급 규모가 결정됩니다. 상한은 기본급의 530%, 하한은 100%이며, 영업이익 목표 달성률이 50% 미만이어도 기본 100%는 보장됩니다 (서울경제 2026-05-21 보도). 여기에 회사 실적 + 개인·조직 평가로 개인별 차등이 붙습니다.",
  },
  {
    question: "2025년에는 실제로 얼마나 지급됐나요?",
    answer:
      "2025년에는 전체 직원 연봉의 약 27%를 재원으로 평가에 따라 성과급을 차등 지급했습니다 (조선일보 2026-05-12 보도). '연봉의 27%'는 전사 평균 개념이라 개인별 실수령은 평가에 따라 이보다 많거나 적을 수 있습니다. 본 계산기의 '2025 지급 실적' 시나리오는 본인 연봉 × 27%에 평가 차등 배율(70~130%, 보도된 값이 아닌 계산기 가정)을 곱해 추정합니다.",
  },
  {
    question: "상한 530% / 하한 100%는 무슨 뜻인가요?",
    answer:
      "영업이익 목표를 초과 달성하면 최대 월 기본급의 530%까지, 달성률 50% 미만이어도 최소 100%는 지급된다는 뜻입니다 (서울경제 2026-05-21 보도). 삼성 OPI처럼 사업부별 '연봉의 N%'가 매년 공개되는 방식이 아니라 총재원을 평가로 차등 배분하는 형태라, 본 계산기는 상한·하한·직전 실적 3개 구간 시뮬레이션으로 설계했습니다.",
  },
  {
    question: "2026년 임단협 쟁점은 무엇인가요?",
    answer:
      "노조는 성과급 지급 상한(530%) 개선(폐지)과 기본급 월 14만9,600원 인상(평균임금 약 5.1%)을 요구했고 (헤럴드경제 단독·브릿지경제 2026-05-20 보도), 사측은 하한 100% 폐지로 맞대응했습니다. 6월 27일에는 교섭 결렬과 함께 노조의 중앙노동위원회 조정 신청·파업 찬반투표 계획이 보도됐고(KBS 2026-06-27), 12월 3일에는 교섭안이 조합원 투표에서 부결된 뒤 재교섭 중이며 12월 4일 오후 4시간 부분파업을 할 계획이라고 보도됐습니다(경남도민일보 2026-12-03). 그 뒤 타결 보도는 2026년 12월 25일까지 확인하지 못했습니다. 결과에 따라 상·하한 제도가 바뀔 수 있습니다.",
  },
  {
    question: "두산에너빌리티 평균 연봉은 얼마인가요?",
    answer:
      "FY2025 사업보고서(DART, 2026-03-20 제출) 기준 직원 평균 연봉은 1억원입니다 (직원 6,233명, 남 1억400만원/여 5,700만원). 원전·SMR 호황으로 2022년 7,700만원 대비 크게 올라 처음 1억원에 도달했습니다. 직급별 상세는 '두산에너빌리티 연봉·복지 DB' 페이지를 참고하세요.",
  },
  {
    question: "삼성전자 OPI처럼 매년 지급률이 공표되지 않나요?",
    answer:
      "네, 공표 방식이 다릅니다. 삼성 OPI는 사업부별 '연봉의 N%'가 매년 언론에 일괄 공개되지만, 두산에너빌리티는 임단협으로 정한 상·하한(100~530%) 안에서 총재원을 평가에 따라 차등 배분하는 구조라 개인별 지급률이 제각각입니다. 언론에 확인되는 수치는 '2025년 연봉의 약 27% 재원'(조선일보 2026-05-12)과 상·하한(서울경제 2026-05-21)이며, 본 계산기는 이 보도값에 평가 배율(70~130%, 계산기 가정)을 곱합니다.",
  },
  {
    question: "성과급 세금은 어떻게 계산되나요?",
    answer:
      "성과급은 별도 분리과세가 아니라 연간 근로소득에 합산되어 누진세율(6~45%) + 지방소득세(소득세의 10%) + 4대보험이 부과됩니다. 국민연금은 보수월액 상한(2026.7~2027.6 기준 연 7,908만원) 이상이면 추가 부과가 없습니다. 본 계산기는 '연봉+성과급 합산 세금 − 연봉만 기준 세금'의 차이를 성과급에 귀속시키는 marginal 방식으로 계산합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "본 계산기는 공개 언론 보도(서울경제 2026-05-21, 조선일보 2026-05-12, 헤럴드경제·브릿지경제 2026-05-20)와 DART 사업보고서 기반 추정 시뮬레이터이며 회사 공식 자료가 아닙니다. 실제 지급은 개인·조직 평가, 직군, 근속에 따라 차이가 크고 2026년분은 임단협 미타결(2026-12-03 보도 기준)로 미확정입니다. 정확한 본인 케이스는 사내 급여 명세서를 확인하세요.",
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
    "두산에너빌리티 성과급",
    "두산에너빌리티 성과급 계산기",
    "두산에너빌리티 경영성과급",
    "두산에너빌리티 임단협",
    "두산에너빌리티 성과급 530",
    "두산에너빌리티 연봉",
    "두산 성과급",
    "두산에너빌리티 상여금",
    "두산에너빌리티 보너스",
    "두산에너빌리티 성과급 2026",
  ],
};

export default function DoosanEnerbilityBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "두산에너빌리티 성과급" }),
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
          {/* Hero */}
          <header data-ms-enter="each" className="relative mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Zap className="w-3.5 h-3.5" />
              2026 임단협 교섭안 부결 · 노조 상한 폐지 요구
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              두산에너빌리티 성과급 계산기 2027
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              본인 연봉·월 기본급만 입력하면 상한 530% · 하한 100% · 2025 지급 실적(연봉의 약 27% 재원) 시나리오별 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="atom" big auto tap className="ms-art-head" />
          </header>

          {/* Calculator */}
          <DoosanEnerbilityBonusClient />

          {/* 결과 직후 광고 */}
          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="doosan-enerbility-bonus" />
          </div>

          {/* 제도 구조 */}
          <section
            className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="policy-heading"
          >
            <h2
              id="policy-heading"
              className="text-2xl font-black mb-4 flex items-center gap-2"
            >
              <Coins className="w-6 h-6 text-primary" />
              두산에너빌리티 경영성과급 구조
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <article className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5">
                <h3 className="font-bold mb-2 text-lg">📋 현행 제도 (임단협 기반)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>
                    • <strong>영업이익 목표 달성률</strong> 기준으로 지급 규모 결정
                  </li>
                  <li>
                    • 상한 <strong>기본급의 530%</strong> / 하한 <strong>100%</strong>
                  </li>
                  <li>• 달성률 50% 미만이어도 기본 100% 보장</li>
                  <li>• 회사 실적 + 개인·조직 평가로 개인별 차등</li>
                  <li>
                    • 2025년: 전 직원 <strong>연봉의 약 27%</strong> 재원 차등 지급
                  </li>
                </ul>
                <p className="text-xs text-faint mt-2">
                  출처: 서울경제 2026-05-21 · 조선일보 2026-05-12
                </p>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">📢 2026 임단협, 교섭안 부결</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>
                    • 노조: 성과급 <strong>상한(530%) 폐지</strong> 요구
                  </li>
                  <li>
                    • 노조: 기본급 <strong>월 14만9,600원 인상</strong> (평균임금 약
                    5.1%) 요구
                  </li>
                  <li>
                    • 사측: <strong>하한 100% 폐지</strong>로 맞대응
                  </li>
                  <li>• 2026년분 지급률 미확정</li>
                </ul>
                <p className="text-xs text-faint mt-2">
                  출처: 헤럴드경제·브릿지경제 2026-05-20, 경남도민일보
                  2026-12-03
                </p>
              </article>
            </div>
          </section>

          {/* 본문 중간 광고 */}
          <div className="mt-8">
            <GuideMidAd />
          </div>

          {/* 연봉 컨텍스트 */}
          <section
            className="mt-8 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="salary-heading"
          >
            <h2 id="salary-heading" className="text-xl sm:text-2xl font-black mb-3">
              평균 연봉 첫 1억원 — 성과급이 포함된 금액
            </h2>
            <p className="text-sm leading-relaxed text-navy">
              FY2025 사업보고서(DART, 2026-03-20 제출) 기준 두산에너빌리티 직원 평균
              연봉은 <strong>1억원</strong>입니다 (직원 6,233명, 남 1억400만원·근속
              14년 / 여 5,700만원·근속 6년). 원전 생태계 복원과 SMR(소형모듈원전)
              호황으로 2022년 7,700만원 대비 크게 올라 처음 1억원에 도달했으며,
              2025년에는 연봉의 약 27%를 재원으로 성과급을 줬습니다(조선일보
              2026-05-12).
            </p>
            <p className="text-sm leading-relaxed text-navy mt-3">
              평균 연봉에는 성과급이 포함되므로, 계산기에 입력하는 &lsquo;연 기본
              연봉&rsquo;은 성과급을 뺀 본인 계약 연봉 기준으로 넣는 것이 더
              정확합니다.
            </p>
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
                  <p className="mt-3 text-sm leading-relaxed text-faint pl-7">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* 면책 */}
          <aside className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed">
            <p className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong className="block mb-1 text-amber-900">
                  추정 시뮬레이터입니다
                </strong>
                <span className="text-amber-800">
                  본 계산기는 공개 언론 보도(서울경제 2026-05-21 상·하한, 조선일보
                  2026-05-12 연봉 27% 재원, 헤럴드경제·브릿지경제 2026-05-20 임단협
                  요구안)와 DART 사업보고서 기반 추정 모델이며 회사 공식 자료가
                  아닙니다. 실제 지급은 개인·조직 평가와 직군·근속에 따라 차이가
                  크고, 2026년분은 임단협 타결까지 미확정입니다.
                </span>
              </span>
            </p>
          </aside>

          {/* 관련 링크 카드 */}
          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/hd-hyundai-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">HD현대 성과급 계산기 →</p>
              <p className="text-sm text-faint mt-1">
                같은 중공업·에너지 섹터 성과급 비교
              </p>
            </Link>
            <Link
              href="/salary-db/doosan-enerbility"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">두산에너빌리티 연봉·복지 DB →</p>
              <p className="text-sm text-faint mt-1">
                직급별 평균 연봉, 워라밸, 복지 전체
              </p>
            </Link>
          </section>

          {/* 쿠팡 + 관련 계산기 */}
          <div className="mt-10">
            <CoupangBanner
              responsive={{ mobile: "square", desktop: "rectangle" }}
            />
          </div>

          <BonusClusterLinks currentSlug="doosan-enerbility-bonus" />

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
                <strong>데이터 출처</strong>: 서울경제 2026-05-21 (상·하한),
                조선일보 2026-05-12 (2025년 연봉 27% 재원), 경남도민일보
                2026-12-03 (부결), 헤럴드경제·브릿지경제 2026-05-20 (2026 임단협
                노조 요구안), DART 두산에너빌리티 사업보고서 2026-03-20 제출 (FY2025
                평균 연봉 1억원). {CURRENT_RATES_YEAR}년 세법(소득세율·4대보험 요율) 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
