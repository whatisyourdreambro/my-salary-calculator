// src/app/calc/hd-hyundai-bonus/page.tsx
//
// HD현대중공업 성과급 계산기 — 조선업 슈퍼사이클.
// 2025년분: 통합 HD현대중공업 600%대(합병 전 HD현대중공업 소속 638%·HD현대미포 소속 559%) / HD현대삼호 837%
//   — 파이낸셜뉴스 2025-12-30 https://www.fnnews.com/news/202512301745275677
//   추가분을 더한 최종 수준(삼호 상한 1,000%·중공업 600~800%): 대한경제 2026-02-09 https://www.dnews.co.kr/uhtml/view.jsp?idxno=202602091543476930292
// 2026년분 연말 성과급(비연봉제) 12월 31일 지급 예정: 전자신문 2026-12-17 https://www.etnews.com/20261217000225
// 2026 임단협: 10/27 2차 합의안 가결(기본급 월 12만원, 일시금 1,150만원+200%) — 경향신문 https://khan.co.kr/article/202610271807001 ,
//   https://www.news2day.co.kr/article/20261027500331 . 노조의 영업이익 30% 요구는 채택되지 않았다(시나리오 버튼만 남김).
// 영업이익: 2025년 2조 375억원(전년 대비 188% 증가) — 비즈워치 2026-02-09 https://news.bizwatch.co.kr/article/industry/2026/02/09/0036
// ★갱신: 2026년분 지급률은 2025년에 12월 30일 보도됐다 — 연말·연초에 다시 찾아 data.ts·FAQ 를 고친다.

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
import { Ship, AlertTriangle, Info } from "lucide-react";
import HdHyundaiBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/hd-hyundai-bonus";
const PAGE_TITLE = "HD현대중공업 성과급 계산기 2026";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "HD현대중공업 성과급 계산기. 월 기본급만 입력하면 세전·세후 실수령액을 바로 계산합니다. 2025년 연말 600%대, HD현대삼호 837% 지급률과 2026 임단협 타결 내용(10월 27일 가결, 일시금 1,150만원+200%)을 함께 정리했습니다.";

const FAQ_ITEMS = [
  {
    question: "HD현대중공업 성과급은 어떻게 결정되나요?",
    answer:
      "HD현대중공업 성과급은 매년 임단협 결과와 사업부 영업이익 연동으로 결정됩니다. 2025년 연말에는 통합 HD현대중공업이 600%대(합병 전 HD현대중공업 소속 638%, HD현대미포 소속 559%), HD현대삼호가 837%로 보도됐습니다(파이낸셜뉴스 2025-12-30). 2026년 임단협은 10월 27일 조합원 찬반투표(찬성 55.06%)로 가결됐습니다. 기본급 월 12만원 인상(호봉승급분 5만5천원 포함), 격려금 등 일시금 1,150만원+200%, 복지포인트 30만원이 담겼고(경향신문·서울파이낸스 2026-10-27~28 보도), 2026년분 연말 성과급(비연봉제)은 2026년 12월 31일 지급 예정으로 보도됐고(전자신문 2026-12-17), 지급률 보도는 2026년 12월 25일까지 확인하지 못했습니다.",
  },
  {
    question: "왜 조선업 성과급이 갑자기 폭증한 건가요?",
    answer:
      "2022~2024년 글로벌 LNG·VLCC·컨테이너선 발주 폭증으로 조선업이 슈퍼사이클에 진입했습니다. HD현대중공업의 2025년 영업이익은 2조 375억원으로 2024년보다 188% 늘었습니다(비즈워치 2026-02-09 보도, 2025년 12월 HD현대미포 합병 포함). SK하이닉스가 쏘아 올린 성과급 논쟁이 조선·정유·중공업으로 확산되며 노조 요구도 강해졌습니다.",
  },
  {
    question: "HD현대삼호와 HD현대중공업 성과급 차이는?",
    answer:
      "두 회사는 같은 HD현대 그룹 산하지만 별도 법인입니다. 2025년 연말 지급률은 HD현대삼호가 837%로 통합 HD현대중공업(600%대)보다 높았습니다. 그 뒤 추가 성과급이 생겨 HD현대삼호는 상한인 1,000%, HD현대중공업은 600~800% 수준이 됐다고 모회사 HD한국조선해양이 2026년 2월 9일 밝혔습니다(대한경제). 본 계산기는 HD현대중공업 기준이지만 HD현대삼호 시나리오(추가분까지 더한 1,000%)도 고를 수 있습니다.",
  },
  {
    question: "2026년 노조 요구안 영업이익 30%는 얼마인가요?",
    answer:
      "2025년 영업이익 약 2조원 기준 30% = 6,000억원이 성과급 풀이 됩니다. 조합원 8,000여명에 단순 분배하면 1인당 약 7,500만원이지만, 이 영업이익 30% 연동 요구는 9월 30일 1차 잠정합의안에서 빠졌고(뉴스토마토 2026-09-30 보도), 10월 27일 가결된 최종안은 기본급·일시금 위주로 타결됐습니다. 요구안과 견주려면 '직접 % 입력'에 1,400%를 넣으세요.",
  },
  {
    question: "기본급은 어떻게 정의하나요?",
    answer:
      "성과급 보도는 지급률의 기준을 기본급 또는 기준임금으로 적고 있어, 급여명세서의 기본급이나 통상임금과 꼭 같다고 볼 수 없습니다. 이 계산기는 입력한 월 금액에 지급률을 곱하므로, 회사 지급 안내에 나온 기준 금액을 넣으면 가장 정확합니다. 2026년 임단협은 기본급 월 12만원 인상(호봉승급분 5만5천원 포함)으로 타결됐습니다(10/27 가결).",
  },
  {
    question: "세금은 어떻게 계산되나요?",
    answer:
      "성과급은 근로소득에 합산되어 누진세율(6~45%) + 지방세(소득세의 10%) + 4대보험이 부과됩니다. 본 계산기는 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 추정합니다. 이때 연봉은 입력한 월 기본급의 18배로 가정합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "본 계산기는 2025년 연말 실 지급 사례(아주경제·ZDNet) + 2026년 노조 요구안 공개 보도(이투데이·뉴스핌·국민일보) 기반 추정 모델입니다. 실제 지급은 직군·근속·평가에 따라 달라집니다. 2026년 임단협은 10/27 가결됐고, 2026년분 연말 성과급률은 이 계산기에 아직 반영하지 않았습니다.",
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
    "HD현대중공업 성과급",
    "현대중공업 성과급",
    "HD현대 성과급 계산기",
    "HD현대중공업 임단협",
    "조선업 성과급",
    "HD현대중공업 보너스",
    "HD현대삼호 성과급",
    "현대중공업 격려금",
    "HD현대중공업 2026",
    "조선 슈퍼사이클 성과급",
  ],
};

export default function HdHyundaiBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "HD현대중공업 성과급" }),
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
          <header className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
              <Ship className="w-3.5 h-3.5" />
              조선 슈퍼사이클 · 2025 638% + HD삼호 837% 실 지급
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              HD현대중공업 성과급 계산기 <span className="text-primary">2026</span>
            </h1>
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              조선업 슈퍼사이클 호황 시나리오와 본인 기본급만 입력하면{" "}
              <strong>세전·세후 실수령액</strong>이 즉시 계산됩니다. 2025
              연말 실제 지급 + 2026 임단협 타결 비교.
            </p>
            <div className="mt-5">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
            </div>
            <div className="mt-4 flex justify-center"><FavoritesButton /></div>
          </header>

          <HdHyundaiBonusClient />

          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="hd-hyundai-bonus" />
          </div>

          <section className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-4">HD현대중공업 성과급 지급 이력</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-canvas-deep">
                    <th className="py-2 px-3 text-left font-bold">시점</th>
                    <th className="py-2 px-3 text-right font-bold">지급 (월 기본급 %)</th>
                    <th className="py-2 px-3 text-left font-bold">맥락</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 px-3 font-bold">2025년 연말 (통합 HD중공업)</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold text-primary">600%대</td>
                    <td className="py-2 px-3 text-faint">슈퍼사이클 영업이익 회복</td>
                  </tr>
                  <tr className="border-b border-canvas-deep">
                    <td className="py-2 px-3 font-bold">2025년 연말 (HD현대삼호)</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold text-primary">837%</td>
                    <td className="py-2 px-3 text-faint">사업부별 영업이익 차등</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-bold">2026 격려금</td>
                    <td className="py-2 px-3 text-right tabular-nums font-bold text-primary">200%</td>
                    <td className="py-2 px-3 text-faint">+ 1,150만원 (10월 27일 투표 가결)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-faint mt-3">
              ※ 보도 기준. 실제 지급은 직군·근속·평가에 따라 편차.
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
                <strong className="block mb-1 text-amber-900">⚠️ 추정 시뮬레이터입니다</strong>
                <span className="text-amber-800">
                  2025 실 지급 보도 + 2026 교섭 보도 기반 추정. 실제 지급은
                  직군·근속·평가에 따라 차이 가능. 2026년분 지급률 미반영.
                </span>
              </span>
            </p>
          </aside>

          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/salary-db/hd-hyundai-heavy"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">HD현대중공업 평균 연봉·워라밸 →</p>
              <p className="text-sm text-faint mt-1">직급별 평균 연봉, 복지 전체</p>
            </Link>
            <Link
              href="/calc/samsung-bonus"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📊 비교 계산기</p>
              <p className="font-black text-lg">삼성전자 성과급 →</p>
              <p className="text-sm text-faint mt-1">반도체 OPI + TAI 분배</p>
            </Link>
          </section>

          <div className="mt-10">
            <CoupangBanner responsive={{ mobile: "square", desktop: "rectangle" }} />
          </div>

          <BonusClusterLinks currentSlug="hd-hyundai-bonus" />

          <RelatedCalculators currentPath={PAGE_PATH} limit={4} title="다음 계산기도 함께 보세요" />

          <footer className="mt-10 text-xs text-faint border-t border-canvas-deep pt-5">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>데이터 출처</strong>: 2025년 12월 연말 성과급 보도(아주경제·ZDNet),
                2026년 5월 노조 요구안 (이투데이·뉴스핌·국민일보·머니데이). {CURRENT_RATES_YEAR} 세법 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
