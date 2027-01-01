// src/app/calc/s-oil-bonus/page.tsx
//
// S-OIL(에쓰오일) 경영성과급 계산기.
// 연 1회 경영성과급 — 전년도 영업이익 기반, 매년 초(통상 2월) 월 기본급의 % 일괄 지급.
// 최근 지급 실적: 2022 실적분 1,500%(2023년 초) → 2023 실적분 800%(2024년 초)
//   → 2024 실적분 250%(2025-02 확정, 데일리한국 2025-02-20).
// 2025 실적분(2026년 지급)은 지급률 보도 없음 — SBS Biz 2026-02-22 https://biz.sbs.co.kr/amp/article/20000292681
//   "3월 지급을 목표로 격려금 규모를 검토 중" 뒤로 보도를 찾지 못했다(2026-12-25 재검색).
// 2021 실적분 1,470%: 시사오늘 2022-03-02 https://www.sisaon.co.kr/news/articleView.html?idxno=136772
//   (종전 '2022 실적분을 시사오늘은 1,470% 로 보도'는 연도를 잘못 읽은 것 — 2026-12-25 정정).
// 2022 실적분 1,500%(기지급 300%·샤힌 격려금 200% 포함): 이데일리 2023-03-12
//   https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=01941766635542664
// 2026-11-30 현금 400%·주식 50주(이사회 승인 전)와 임금안 부결: https://www.ajunews.com/view/20261202165643139
//   정기 경영성과급과 따로 주는 돈이라 시나리오에 넣지 않는다. 2025년 영업이익 2,882억원: https://news.bizwatch.co.kr/article/industry/2026/01/26/0024
// ★갱신: 2026 실적분(2027년 초 지급) 지급률이 보도되면 시나리오·안내 상자·이력·bonusData.ts 를 함께 고친다.
// 2026-11-01(DATA-04): 접힌 FAQ 의 '미확정입니다 … 즉시 반영할 예정' 답을 날짜가 붙은 보도 이력 문장으로 바꿨다
//   (새 사실 없음 — 같은 SBS Biz 보도. 기본 접힘 details 안의 답이라 광고 위 높이 0).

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
import { Fuel, AlertTriangle, Info } from "lucide-react";
import SOilBonusClient from "./Client";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { staticRouteLastModified } from "@/app/sitemap";

const SITE_URL = "https://www.moneysalary.com";
const SITE_NAME = "머니샐러리";
const PAGE_PATH = "/calc/s-oil-bonus";
const PAGE_TITLE = "S-OIL 성과급 계산기 2027";
const PAGE_TITLE_FULL = `${PAGE_TITLE} | ${SITE_NAME}`;
const PAGE_DESC =
  "S-OIL(에쓰오일) 경영성과급 계산기. 월 기본급만 입력하면 최근 지급 실적 시나리오(2024 실적분 250%·2023 실적분 800%·2022 실적분 1,500%)별 세전·세후 실수령액이 즉시 계산됩니다. 2025년 실적분(2026년 지급)은 지급률 보도가 없고, 2026년 11월 지급된 현금 400%는 이와 별개입니다.";

const FAQ_ITEMS = [
  {
    question: "S-OIL 성과급은 어떻게 계산되나요?",
    answer:
      "S-OIL은 정식 명칭이 따로 없는 연 1회 경영성과급을 운영합니다. 전년도 영업이익 실적을 기반으로 매년 초(통상 2월) '월 기본급의 %' 형태로 전 직원에게 일괄 지급됩니다. 보도로 확인된 지급률은 2024년 실적분 250%(2025년 2월 지급, 데일리한국·네이트뉴스 2025-02-20 보도), 2023년 실적분 800%, 2022년 실적분 1,500%(파이낸셜뉴스 2024-02-05 기사 내 인용), 2021년 실적분 1,470%(시사오늘 2022-03-02)입니다. 본 계산기는 월 기본급 × 지급률(%)로 세전 성과급을 계산합니다.",
  },
  {
    question: "2026년(2025년 실적분) 성과급은 확정됐나요?",
    answer:
      "2026년 2월 22일 SBS Biz 보도에서 3월 지급을 목표로 격려금 규모를 검토 중이라고 알려졌으나, 2026년 12월 25일까지 지급률 보도는 확인되지 않았습니다. 2025년 연결 영업이익은 2,882억원으로 전년보다 31.7% 줄었습니다(비즈워치 2026-01-26). 2026년 11월 30일에는 정기 성과급과 별도로 현금 400%(타결금 200%, 창립 50주년 100%, 샤힌 프로젝트 준공 100%)가 지급됐다고 보도됐습니다(아주경제 2026-12-02). 회사 주식 50주는 이사회 승인 절차가 남은 것으로 보도됐습니다. 400%를 어떤 금액에 곱하는지는 기사에 없어 이 계산기에는 넣지 않았습니다.",
  },
  {
    question: "왜 지급률이 해마다 크게 달라지나요?",
    answer:
      "정유업 특성상 국제유가·정제마진에 따라 영업이익이 급변하기 때문입니다. 2024년 영업이익은 4,606억원으로 전년 대비 66% 감소했고, 그 결과 성과급도 전년 800%에서 550%p 줄어든 250%로 확정됐습니다(데일리한국 2025-02-20). 반대로 정제마진 호황이던 2022년 실적분은 기본급의 1,500%에 달했습니다(파이낸셜뉴스 2024-02-05). 즉 250%~1,500% 사이 큰 변동 폭이 이 회사 성과급의 특징입니다.",
  },
  {
    question: "상여금 800%와 경영성과급은 다른 건가요?",
    answer:
      "다릅니다. S-OIL 생산직 채용공고 기준으로 별도 상여금 800%가 존재하며, 이는 경영성과급과 별개로 지급되는 고정 상여입니다. 본 계산기가 계산하는 것은 실적 연동 경영성과급이며, 세금 추정 시 연봉 근사(월 기본급 × 20 = 12개월 + 상여 800%)에 고정 상여를 반영합니다.",
  },
  {
    question: "성과급 지급 기준이 명문화되어 있나요?",
    answer:
      "아니요. S-OIL 성과급은 지급 기준이 명문화되어 있지 않아 노조가 성과급 명문화를 요구하고 있습니다. 더팩트 2025-03-07 보도에 따르면 노사는 비재무 평가 기반 중간 성과급 제도(SK이노베이션 LTI 벤치마킹)를 이사회에 보고하기로 합의했습니다. 제도가 확정되면 지급 방식이 달라질 수 있습니다.",
  },
  {
    question: "다른 정유사와 비교하면 어떤가요?",
    answer:
      "2024년 실적분 기준 정유 4사 성과급은 SK이노베이션 660%(PS+LTI+STI 등 합산), HD현대오일뱅크 265%, GS칼텍스 250%, S-OIL 250%였습니다(더팩트 2025-03-07 업계 비교). 업황 부진으로 4사 모두 전년 대비 큰 폭으로 줄었습니다. 2025년 실적분은 HD현대오일뱅크가 기본급의 472%로 보도됐고, S-OIL 지급률 보도는 없습니다(SBS Biz 2026-02-22).",
  },
  {
    question: "2022년 실적분은 1,500%인가요, 1,470%인가요?",
    answer:
      "1,500%입니다. 1,470%는 한 해 앞선 2021년 실적분의 지급률입니다(시사오늘 2022-03-02). 2022년 실적분 1,500%에는 먼저 지급된 300%와 샤힌 프로젝트 격려금 200%가 들어 있다고 보도됐습니다(이데일리 2023-03-12). 1,470%로 계산하려면 '직접 입력'에서 1470을 넣으면 됩니다.",
  },
  {
    question: "S-OIL 평균 연봉은 얼마인가요?",
    answer:
      "2025년 사업보고서 기준 1인 평균 급여는 약 1억 3,865만원입니다(직원 3,537명, DART 2026-03-20 제출). 2023년 1억 7,293만원, 2024년 1억 5,404만원(디지털타임스 2025-03-19)에서 2년 연속 줄었습니다. 이 금액에는 성과급이 들어 있어 지급률에 따라 해마다 달라집니다. 직급별 내용은 'S-OIL 연봉·복지 DB' 페이지를 참고하세요.",
  },
  {
    question: "성과급 세금은 어떻게 계산되나요?",
    answer:
      "성과급은 별도 분리과세가 아니라 연간 근로소득에 합산되어 누진세율(6~45%)이 적용됩니다. 여기에 지방소득세(소득세의 10%)와 4대보험(국민연금·건강·고용)이 추가 부과됩니다. 단 국민연금은 보수월액 상한(2026.7~2027.6 기준 연 7,908만원) 이상이면 추가 부과가 없습니다. 이 계산기는 추정 연봉과 성과급을 합친 세금에서 연봉만 있을 때의 세금을 뺀 차이로 계산합니다.",
  },
  {
    question: "이 계산기 결과를 어디까지 신뢰할 수 있나요?",
    answer:
      "본 계산기는 공개 언론 보도(데일리한국·네이트뉴스 2025-02-20, 파이낸셜뉴스 2024-02-05, 더팩트 2025-03-07, SBS Biz 2026-02-22)와 사업보고서 기반 추정 시뮬레이터이며 회사 공식 자료가 아닙니다. 실제 지급은 본인 직군·근속·기본급 구성에 따라 차이가 날 수 있습니다. 결과는 참고용으로만 사용하시고, 정확한 본인 케이스는 사내 급여 명세서를 확인하세요.",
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
    "에쓰오일 성과급",
    "S-OIL 성과급",
    "에쓰오일 성과급 계산기",
    "에쓰오일 경영성과급",
    "에쓰오일 성과급 250%",
    "에쓰오일 보너스",
    "에쓰오일 상여금",
    "정유사 성과급",
    "에쓰오일 연봉",
    "에쓰오일 성과급 2026",
  ],
};

export default function SOilBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "S-OIL 성과급" }),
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
              <Fuel className="w-3.5 h-3.5" />
              연 1회 경영성과급 · 1,500% → 800% → 250% 변동
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">
              S-OIL 성과급 계산기 2027
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-base sm:text-lg text-faint-blue leading-relaxed max-w-3xl">
              본인 월 기본급만 입력하면 최근 지급 실적 250% · 800% · 1,500% 시나리오별 세전·세후 실수령액이 즉시 계산됩니다. 2025년 실적분(2026년 지급)은 지급률 보도 없음.
            </p>
            <div className="mt-5 flex items-start gap-3 max-[359px]:gap-1 max-[359px]:[&_.flex]:gap-1">
              <ShareButtons title={PAGE_TITLE_FULL} description={PAGE_DESC} />
              <FavoritesButton variant="icon" className="border border-canvas bg-white shadow" />
            </div>
            {/* 회사가 하는 일의 그림 — 공유 줄의 오른쪽 빈자리(넓은 화면은 제목 오른쪽)에 떠 있어 높이와 줄바꿈은 그대로다(2027-01-02) */}
            <Art name="barrel" big auto tap className="ms-art-head" />
          </header>

          {/* 2025년 실적분(2026년 지급) 지급률 보도 없음 안내 — 지급률이 보도되면 이 상자를 그 값으로 교체 */}
          <aside
            className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5 sm:p-6"
            aria-label="2025년 실적분 성과급 안내"
          >
            <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">
              ⏰ 2025년 실적분(2026년) 지급률 보도 없음
            </p>
            <p className="text-sm leading-relaxed text-navy">
              SBS Biz 2026-02-22 보도에 따르면 S-OIL은{" "}
              <strong>3월 지급을 목표로 격려금 규모를 검토 중</strong>인 것으로
              알려졌으나, 확정 지급률 보도는 확인되지 않았습니다.
            </p>
            <p className="text-xs text-faint mt-2 leading-relaxed">
              2026년 11월 30일 지급된 현금 400%는 별개입니다. 아래
              계산기에서 실적 시나리오(250%·800%·1,500%)나 직접
              입력으로 계산해 보세요.
            </p>
          </aside>

          {/* Calculator */}
          <SOilBonusClient />

          {/* 결과 직후 광고 */}
          <div className="mt-8">
            <CalcResultAd />
            <BonusNextLinks slug="s-oil-bonus" />
          </div>

          {/* 제도 개요 */}
          <section
            className="mt-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="policy-heading"
          >
            <h2 id="policy-heading" className="text-2xl font-black mb-4">
              S-OIL 경영성과급 구조
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <article className="rounded-xl border border-canvas-deep p-5 bg-canvas/30">
                <h3 className="font-bold mb-2 text-lg">제도 특징</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>• 정식 명칭 없는 <strong>연 1회 경영성과급</strong></li>
                  <li>• 전년도 <strong>영업이익 실적</strong> 기반</li>
                  <li>• 매년 초(통상 2월) <strong>월 기본급의 %</strong>로 일괄 지급</li>
                  <li>• 지급 기준 미명문화 — 노조가 명문화 요구 중</li>
                  <li>• 생산직 채용공고 기준 <strong>별도 상여금 800%</strong>가 성과급과 별개로 존재</li>
                </ul>
              </article>
              <article className="rounded-xl border-2 border-primary/30 bg-primary/5 p-5">
                <h3 className="font-bold mb-2 text-lg">📊 최근 지급 실적 (보도 기준)</h3>
                <ul className="space-y-1 text-sm leading-relaxed">
                  <li>
                    • 2022년 실적분(2023년 초): <strong>기본급 1,500%</strong>{" "}
                    <span className="text-xs text-faint">(파이낸셜뉴스 2024-02-05)</span>
                  </li>
                  <li>
                    • 2023년 실적분(2024년 초): <strong>기본급 800%</strong>{" "}
                    <span className="text-xs text-faint">(데일리한국 2025-02-20 기사 내 인용)</span>
                  </li>
                  <li>
                    • 2024년 실적분(2025-02): <strong>기본급 250% 확정</strong>{" "}
                    <span className="text-xs text-faint">(데일리한국·네이트뉴스 2025-02-20 — 영업이익 4,606억원·전년비 -66%)</span>
                  </li>
                  <li>
                    • 2025년 실적분(2026년): <strong className="text-primary">보도 없음</strong>{" "}
                    <span className="text-xs text-faint">(SBS Biz 2026-02-22 — 3월 목표 검토)</span>
                  </li>
                </ul>
              </article>
            </div>
          </section>

          {/* 본문 중간 광고 */}
          <div className="mt-8">
            <GuideMidAd />
          </div>

          {/* 제도 개편 논의 + 업계 비교 */}
          <section
            className="mt-8 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
            aria-labelledby="reform-heading"
          >
            <h2
              id="reform-heading"
              className="text-xl sm:text-2xl font-black mb-3 flex items-center gap-2"
            >
              <Info className="w-5 h-5 text-primary" />
              성과급 명문화 논의 &amp; 정유 4사 비교
            </h2>
            <p className="text-sm leading-relaxed text-navy">
              S-OIL 성과급은 지급 기준이 명문화되어 있지 않아{" "}
              <strong>노조가 성과급 명문화를 요구</strong>하고 있습니다. 더팩트
              2025-03-07 보도에 따르면 노사는{" "}
              <strong>
                비재무 평가 기반 중간 성과급 제도(SK이노베이션 LTI 벤치마킹)를
                이사회에 보고
              </strong>
              하기로 합의했습니다. 제도가 확정되면 지급 구조가 달라질 수
              있습니다.
            </p>
            <p className="text-sm leading-relaxed text-navy mt-3">
              같은 보도의 업계 비교 기준, 2024년 실적분 정유 4사 성과급은{" "}
              <strong>SK이노베이션 660% · HD현대오일뱅크 265% · GS칼텍스
              250% · S-OIL 250%</strong>로, 업황 부진에 4사 모두 전년 대비 크게
              줄었습니다.
            </p>
          </section>

          {/* FAQ 앞 광고 */}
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
                  본 계산기는 공개 언론 보도(데일리한국·네이트뉴스 2025-02-20,
                  파이낸셜뉴스 2024-02-05, 더팩트 2025-03-07, SBS Biz
                  2026-02-22)와 사업보고서 기반 추정 모델이며 회사 공식 자료가
                  아닙니다. 2025년 실적분은 지급률 보도가 없고, 실제
                  지급은 본인 직군·근속·기본급 구성에 따라 차이가 날 수
                  있습니다.
                </span>
              </span>
            </p>
          </aside>

          {/* 관련 링크 카드 */}
          <section className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link
              href="/calc/incentive-tax"
              className="block rounded-xl border-2 border-primary/30 bg-primary/5 p-5 hover:bg-primary/10 transition"
            >
              <p className="text-xs font-bold text-primary mb-1">📊 함께 보기</p>
              <p className="font-black text-lg">성과급 세금 계산기 →</p>
              <p className="text-sm text-faint mt-1">
                성과급 실수령액·세금만 따로 정밀 계산
              </p>
            </Link>
            <Link
              href="/salary-db/s-oil"
              className="block rounded-xl border border-canvas-deep p-5 hover:bg-canvas/40 transition"
            >
              <p className="text-xs font-bold text-faint mb-1">📋 회사 정보</p>
              <p className="font-black text-lg">S-OIL 연봉·복지 DB →</p>
              <p className="text-sm text-faint mt-1">
                평균연봉 1억 3,865만원(2025 공시) · 직급별 연봉·복지 전체
              </p>
            </Link>
          </section>

          {/* 쿠팡 + 관련 계산기 */}
          <div className="mt-10">
            <CoupangBanner
              responsive={{ mobile: "square", desktop: "rectangle" }}
            />
          </div>

          <BonusClusterLinks currentSlug="s-oil-bonus" />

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
                <strong>데이터 출처</strong>: 데일리한국·네이트뉴스
                2025-02-20(2024 실적분 250% 확정·영업이익 4,606억원·전년
                800%), 파이낸셜뉴스 2024-02-05(2022 실적분 1,500%), 더팩트 2025-03-07(성과급 명문화 논의·정유
                4사 비교), SBS Biz 2026-02-22(2026년 3월 지급 목표 검토 중),
                디지털타임스 2025-03-19(2024 사업보고서 평균연봉 1억
                5,404만원). {CURRENT_RATES_YEAR}년 세법(소득세율·4대보험 요율) 반영.
              </span>
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
