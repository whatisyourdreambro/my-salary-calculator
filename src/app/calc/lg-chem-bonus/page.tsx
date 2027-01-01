// src/app/calc/lg-chem-bonus/page.tsx
//
// LG화학 PS + PI 성과급 계산기.
// 사업부별 차등: 석유화학(850%) / 첨단소재·생명과학(600%) — 2022 호황 사례.
// PS 720~730% + PI 200% (계산기 가정값 — 공개 보도 없음) 구조.
// 2022년 초 850%·600%: 아시아경제 2022-01-31 https://www.asiae.co.kr/en/article/2022013112332659103
// 2024·2025년 초 지급: 더팩트 2025-02-18 https://news.tf.co.kr/read/economy/2179673.htm
// 2025년 실적분 전사 미지급: 디지털타임스 2026-02-02, SBS Biz 2026-02-22 https://biz.sbs.co.kr/amp/article/20000292681
// ★갱신: 2026년 실적분 결과는 2027년 1~2월 보도를 찾아 표·FAQ·data.ts·bonusData.ts 를 함께 고친다.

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
import { Beaker, AlertTriangle, Info } from "lucide-react";
import LgChemBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/lg-chem-bonus";
const PAGE_TITLE = "LG화학 성과급 계산기 2027";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "LG화학 PS + PI 성과급 계산기. 사업부별 시나리오(석유화학 850% / 첨단소재·생명과학 600% / 적자 0%)와 본인 기본급만 입력하면 세전·세후 실수령액을 바로 계산합니다. 2025년 실적분은 전사 미지급으로 보도됐습니다(2026년 2월).";

const FAQ_ITEMS = [
  {
    question: "LG화학 성과급은 어떻게 구성되나요?",
    answer:
      "LG화학은 (1) PS(Profit Sharing, 연 1회 영업이익 연동) + (2) PI(생산성격려금) 두 가지로 계산합니다. PS는 사업부 영업이익에 따라 변동이 크고(0~850%), PI는 본 계산기에서 기본급의 200%로 가정(적자 연도 지급은 보장되지 않음). 본 계산기는 사업부 시나리오를 선택하면 PS + PI 합산 자동 산출됩니다.",
  },
  {
    question: "사업부별 PS 차이가 큰가요?",
    answer:
      "2022년 호황 기준 (1) 석유화학본부 850% — 가장 높음, (2) 첨단소재 600%, (3) 생명과학 600%였습니다. 그 뒤 2024년 초에는 석유화학 46%·생명과학 230%, 2025년 초에는 석유화학 현금 150만원·생명과학 188%로 줄었다고 보도됐습니다(더팩트 2025-02-18). 2025년 실적분(2026년 초)은 석유화학 연간 영업손실(3,564억원) 등으로 흑자를 낸 첨단소재·생명과학까지 포함해 전사 성과급 0원, 위로금도 미지급으로 1월 30일 통합노사협의회에서 결정됐습니다(디지털타임스 2026-02-02 보도). 본 계산기에서는 적자(0%)부터 석유화학(850%)까지 다섯 가지 시나리오를 고르거나 지급률을 직접 입력할 수 있습니다.",
  },
  {
    question: "2022년 연봉 10~12% 인상 사례는?",
    answer:
      "2022년 초 LG화학은 직원 연봉을 10~12% 인상 + 성과급 720~730% 지급으로 화제가 됐습니다. 핀포인트뉴스 보도 기준입니다. 2021년에 사상 최대 실적을 낸 뒤 지급된 성과급이었습니다(아시아경제 2022-01-31). 계산기의 '직접 PS % 입력'에 720을 넣으면 이 수준을 계산해 볼 수 있습니다.",
  },
  {
    question: "PI 200%는 안정적인가요?",
    answer:
      "본 계산기는 PI를 기본급의 200%로 가정하지만, 지급 여부와 수준은 노사 합의로 정해지므로 적자 연도에도 보장된다고 단정할 수 없습니다. 2026년 초에는 2025년 실적분 성과급과 위로금이 전면 미지급됐다고 보도됐습니다(디지털타임스 2026-02-02). 계산기에서 PI 포함 여부를 체크박스로 켜고 끌 수 있습니다.",
  },
  {
    question: "LG에너지솔루션과 어떻게 다른가요?",
    answer:
      "LG에너지솔루션은 2020년 12월 1일 LG화학에서 분사해 출범한 자회사(2022년 1월 상장)입니다. 현재는 별도 임단협 + 별도 성과급 체계입니다. LG엔솔은 단일 풀(50~900%) 단순 구조, LG화학은 PS + PI 분리 구조. '/calc/lg-energy-bonus' 비교 가능.",
  },
  {
    question: "기본급은 어떻게 정의하나요?",
    answer:
      "LG화학의 '기본급'은 월 통상임금(매월 정기 지급 본봉)입니다. PS·PI 모두 월 기본급 기준 % 형태로 지급. 본인 기본급은 급여명세서 '기본급/통상임금' 항목 확인. 본 계산기는 본인 기본급 입력으로 추정 연봉(기본급 × 17)도 자동 산출됩니다.",
  },
  {
    question: "세금은 어떻게 떼나요?",
    answer:
      "성과급은 근로소득 합산 누진세율(6~45%) + 지방세 + 4대보험. 국민연금은 보수월액 상한(2026.7~ 연 7,908만원) 적용. 본 계산기는 추정 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 추정합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "공개 보도(서울경제·핀포인트뉴스)와 사업보고서 기반 추정이며, PI 200%는 계산기 가정값입니다. 실제 지급은 본인 사업부·평가·근속에 따라 달라집니다.",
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
    "LG화학 성과급",
    "LG화학 PS",
    "LG화학 PI",
    "LG화학 성과급 계산기",
    "석유화학 성과급",
    "LG화학 보너스",
    "LG화학 인센티브",
    "LG화학 2026",
    "첨단소재 성과급",
    "LG화학 임단협",
  ],
};

export default function LgChemBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "LG화학 성과급" }),
          softwareApplicationLd({ name: PAGE_TITLE, description: PAGE_DESC, url: `${SITE_URL}${PAGE_PATH}`, dateModified: staticRouteLastModified(PAGE_PATH) }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="w-full min-h-screen bg-canvas pt-24 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <header data-ms-enter="each" className="relative mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Beaker className="w-3.5 h-3.5" />
              2022 석유화학 850% / 첨단소재·생명과학 600% 사례
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              LG화학 성과급 계산기 2027
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              PS(연 1회) + PI(200% 가정) 구조. 사업부 시나리오와 본인 기본급만 입력하면 세전·세후 실수령액이 즉시 계산됩니다.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="flask" big auto tap className="ms-art-head" />
          </header>

          <LgChemBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="lg-chem-bonus" />
          </div>

          {/* 성과급 구조 · 지급 이력 — 본문 콘텐츠 (광고 사이 배치) */}
          <section
            className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="lgchem-structure-heading"
          >
            <h2 id="lgchem-structure-heading" className="text-2xl font-black mb-4">
              LG화학 성과급 구조 — PS · PI
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">PS (Profit Sharing)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 사업부 <strong>영업이익 연동</strong>, 변동 큼 (0~850%)</li>
                  <li>• 연 1회 지급, 월 기본급 기준 %</li>
                  <li>• 사업부별 차등</li>
                </ul>
              </article>
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">PI (생산성격려금)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 가정값 <strong>기본급의 200%</strong></li>
                  <li>• 적자 연도에도 지급된다는 보장은 없음</li>
                  <li>• 노사 합의로 변경 가능성은 있음</li>
                </ul>
              </article>
            </div>
            <h3 className="font-bold text-lg mb-3">사업부별 PS 지급 이력 (보도 기준)</h3>
            <div className="overflow-x-auto">
              <table className="ms-tight-table w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-canvas-deep text-left">
                    <th scope="col" className="py-2 pr-4 font-bold">시기</th>
                    <th scope="col" className="py-2 pr-4 font-bold">사업부</th>
                    <th scope="col" className="py-2 font-bold">PS (월 기본급 기준)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">2022 호황</td>
                    <td className="py-2 pr-4">석유화학본부</td>
                    <td className="py-2">850%</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 pr-4">2022 호황</td>
                    <td className="py-2 pr-4">첨단소재 · 생명과학</td>
                    <td className="py-2">600%</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4">2025 실적분</td>
                    <td className="py-2 pr-4">전사</td>
                    <td className="py-2">0% (미지급)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-faint mt-3">
              ※ 서울경제·디지털타임스 보도 기반. 2022년에는 연봉 10~12% 인상 +
              성과급 720~730% 지급 사례도 보도되었습니다.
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
                  서울경제·핀포인트뉴스 보도 기반 추정(PI는 가정값). 실제
                  지급은 사업부·평가·근속에 따라 차이 가능.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/lg-energy-bonus"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">LG에너지솔루션 성과급 →</p>
              <p className="text-sm text-faint mt-1">배터리 사이클 50~900% (LG화학에서 분사)</p>
            </Link>
            <Link
              href="/salary-db/lg-chem"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">LG화학 평균 연봉·복지 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 워라밸 전체</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="lg-chem-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 서울경제·핀포인트뉴스 2022,
                디지털타임스 2026-02-02 보도.{" "}
                {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
