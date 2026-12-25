// src/app/tax-reform-2026/page.tsx
// 2026 세법개정안(정부 공식 명칭: 2026년 세제개편안) — 2026.8.3 확정 발표 반영.
// 포지셔닝: /tax-changes-2026 = "2026년에 달라진 세금"(작년 개정 시행분),
//           /tax-reform-2026  = "2026년 세법개정"(8/3 정부안 → 12/2 국회 통과 → 12/22 공포, 2027년부터 적용).
// 2026-12-25: 국회 통과·공포본으로 전면 갱신. 근거(국가법령정보센터 조문·부칙 직접 확인) — 소득세법 법률 제22151호,
//       조세특례제한법 제22152호, 종합부동산세법 제22153호(모두 2026.12.22 공포), 국회예산정책처
//       「2026년 개정세법 심의 결과 및 주요 내용」(2026.12.8, nabo.go.kr releasesView idx=9605).
//       정부안과 달라진 것: 월세 한도 1,200만 → 1,400만원, 청년 17% 는 총급여 8,000만원 이하에서만.
//       지방 이주수당 비과세는 공포된 소득세법 본문에서 근거를 찾지 못해 카드를 뺐다.
//       공정시장가액비율은 법에 70~100% 범위만 있고 수치는 시행령 몫이라 '시행령 대기'로 표시한다.
//       광고 위 문구는 종전보다 짧게만 바꿨고, 새로 더한 항목은 모두 마지막 광고(HomeTopAd) 아래에 있다.
// 아래는 정부안 단계 기록.
// 출처: 재정경제부 보도자료 「2026년 세제개편안 발표」(2026.8.3) +
//       뉴스핌·서울경제·파이낸셜뉴스 2026.8.3 보도.
// 2026-09-29: 재정경제부 「2026년 세제개편안 정부안 확정」(2026.9.1 국무회의, 첨부 '주요 수정사항')
//       반영 — 비거주 1주택 기본공제 12억 현행 유지·비거주 부부 공동명의 1인당 6억·세부담상한 150% 유지·
//       ISA 계약기간·납입한도 현행 유지·청년형 생산적금융 ISA 중복가입 허용. 11개 법안 9.3 국회 제출.
//       광고 위 카드는 어절 폭을 원문과 같게 맞춘 제자리 표기만, 상세는 맨 아래(마지막 광고 아래) 섹션.
// 2026-11-01 (YE-06, 운영자 승인 8번 — B43): 정부안 중 공제가 없어지거나 재정지원으로 바뀌는 항목
//       (출산·입양·혼인 세액공제 → 직접 재정지원, 신용카드 대중교통 추가공제 폐지)을 마지막 광고(HomeTopAd)
//       아래 PHASEOUT_ITEMS 섹션에만 추가. 출처: 대한민국 정책브리핑 「청년·서민 세 부담 낮추고 지방 지원 늘린다…
//       세제개편안 살펴보니」(2026.8.13, newsId 148969870) + 재정경제부 「2026년 세제개편안」 상세본(2026.8.3)
//       【재정전환】(1) 출산·입양 세액공제 적용 종료·(2) 혼인세액공제 적용기한 종료(둘 다 적용시기 표기 없음 — 화면에도
//       시기를 적지 않는다)·(10) 신용카드등 소득공제 대중교통 추가공제 적용 종료·추가공제 한도 200/100만원·도서공연 총급여
//       요건 삭제('27.1.1. 이후 개시하는 과세기간 분부터). 현행 수치는 정본 상수 BIRTH_CREDIT_2026·MARRIAGE_CREDIT_2026·
//       CARD_RATES_2026·CARD_EXTRA_LIMIT_2026 와 같다(taxReformPhaseout.test.ts).

import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, ArrowRight, Calculator, FileText, TrendingUp } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareButtons from "@/components/ShareButtons";
import { YEAR_END_REFORM_2027 } from "@/data/yearEndTaxHub";

export const metadata: Metadata = buildPageMetadata({
  title: "2026 세법개정안 국회 통과 — 2027년 달라지는 세금·직장인 영향 총정리",
  description:
    "2026년 세법개정안이 12월 2일 국회를 통과해 12월 22일 공포됐습니다. 2027년부터 부양가족 소득요건 300만원, 월세 세액공제 한도 1,400만원, 종부세 실거주 1주택 공제 14억원이 적용됩니다. 소득세 과표·세율은 그대로입니다. 없어지는 공제와 적용 시기까지 정리했습니다.",
  path: "/tax-reform-2026",
  ogType: "article",
  publishedTime: "2026-07-16",
  modifiedTime: "2026-12-25",
  keywords: [
    "2026 세법개정안",
    "2026 세제개편안",
    "세법개정안",
    "세제개편안 내용",
    "2026년 세법개정안 발표",
    "세법개정안 내용",
    "종부세 개편",
    "공정시장가액비율",
    "장기보유특별공제 개편",
    "인적공제 소득요건 300만원",
    "2027년 세금",
    "2027년 달라지는 세금",
  ],
});

const FAQ_ITEMS = [
  {
    question: "2026 세법개정안(세제개편안)은 언제 발표됐나요?",
    answer:
      "재정경제부(옛 기획재정부)가 2026년 8월 3일 「2026년 세제개편안」을 발표했고, 9월 1일 국무회의를 거쳐 9월 3일 정기국회에 제출됐으며, 12월 2일 국회 본회의를 통과했습니다. 소득세법·조세특례제한법·종합부동산세법 개정법은 12월 22일 공포됐고 대부분 2027년 1월 1일부터 적용됩니다.",
  },
  {
    question: "직장인 소득세 과표나 근로소득공제도 바뀌나요?",
    answer:
      "아닙니다. 소득세 과세표준 구간과 세율(6~45%), 근로소득공제는 그대로입니다. 대신 연말정산 공제가 바뀝니다. 2027년 귀속부터 부양가족 인적공제 소득요건이 연 100만원에서 300만원으로 완화되고, 2027년에 내는 월세부터 세액공제 한도가 연 1,000만원에서 1,400만원으로 늘어납니다. 반대로 대중교통 40% 공제와 출산·입양 세액공제는 없어집니다.",
  },
  {
    question: "세법개정안이 제 연말정산에는 언제 영향을 주나요?",
    answer:
      "2027년에 번 소득부터 적용되어 2028년 초 연말정산에 처음 반영됩니다. 2026년 귀속 연말정산(2027년 1~2월)은 종전 기준이며, 2025년 개정으로 2026년부터 시행된 항목(신용카드 자녀 추가 한도, 보육수당 비과세 자녀 1인당 월 20만원 등)이 적용됩니다.",
  },
  {
    question: "종합부동산세는 어떻게 바뀌나요?",
    answer:
      "2027년분(과세기준일 6월 1일)부터 1세대 1주택 기본공제가 실거주 14억원으로 오르고, 거주하지 않는 1주택은 12억원이 유지됩니다(9억원으로 낮추는 안은 9월 1일 정부안 확정 때 철회돼 현행 12억원 유지로 정리됐습니다). 다만 공시가격이 14억원 이하인 1세대 1주택자는 거주하지 않아도 종부세를 내지 않습니다(종합부동산세법 제7조). 부부 공동명의 1주택은 거주하면 각 9억원, 거주하지 않으면 각 6억원입니다. 그 밖의 경우 9억원이던 기본공제는 4억원에 거주주택 비중만큼(최대 5억원)을 더한 금액으로 바뀝니다. 과세표준 6~12억원 구간 세율은 1.0%에서 1.3%로, 2주택 이하의 12억원 초과 구간은 1.3~2.7%에서 1.5~3.5%로 오릅니다. 주택 수에 따라 나뉜 세율표는 2028년분부터 하나로 합쳐집니다(12억원 초과 2.0~5.0%). 공정시장가액비율은 법에서 70~100% 범위로 정해졌고 실제 비율은 시행령에서 정합니다. 세부담상한은 현행 150%가 유지됩니다. 2026년분은 기본공제 9억원(1세대 1주택 12억원)과 공정시장가액비율 60%로 이미 고지됐습니다.",
  },
  {
    question: "유산취득세(상속세 개편)는 시행되나요?",
    answer:
      "아직 시행되지 않았습니다. 정부가 2028년 시행을 목표로 추진했으나 관련 법안은 국회 계류 중입니다. 현행 상속·증여세는 일괄공제 5억원, 최고세율 50% 체계가 그대로 유지되고 있습니다.",
  },
];

/** 광고 위 카드의 상태 표시 — 법에 숫자가 없는 항목만 '시행령 대기' */
const PASSED = "국회 통과 완료";
const DECREE_PENDING = "시행령 대기";

// 2부-1 — 직장인·연말정산 관련 (조세특례제한법 제22152호·소득세법 제22151호)
const WORKER_ITEMS = [
  {
    title: "부양가족 인적공제 소득요건 100만 → 300만원 완화",
    detail:
      "배우자·부양가족 기본공제(1인당 150만원)의 소득금액 요건이 2027년 귀속부터 연 100만원 이하에서 300만원 이하로 오릅니다. 근로소득만 있는 가족은 총급여 500만원 이하 → 750만원 이하입니다. 파트타임으로 일하는 배우자·부모님이 공제 대상에 새로 들어올 수 있습니다.",
    tag: "연말정산",
  },
  {
    title: "월세 세액공제 한도 연 1,000만 → 1,400만원",
    detail:
      "2027년에 내는 월세부터 연 1,400만원까지 공제합니다. 총급여 8,000만원 이하 청년은 2029년 월세까지 17%입니다(나이는 시행령).",
    tag: "주거",
  },
  {
    title: "전세대출 원리금 소득공제 — 무주택 부부 각각 적용",
    detail:
      "주소가 다른 배우자도 요건을 갖추면 2027년 상환분부터 공제받습니다. 부부합산 한도는 연 400만원입니다.",
    tag: "주거",
  },
  {
    title: "출산·보육 비과세 확대",
    detail:
      "2027년 지급분부터 임신 기간에 받는 출산지원금과 위탁아동 보육수당(월 20만원까지)도 비과세가 적용됩니다.",
    tag: "가족",
  },
  {
    title: "근로장려금(EITC) 최대 360만원으로 확대",
    detail:
      "2027년 소득부터 최대지급액이 단독 165→180만원, 홑벌이 285→310만원, 맞벌이 330→360만원으로 오르고, 소득요건도 단독 2,200→2,600만원, 홑벌이 3,200→3,700만원, 맞벌이 4,400→5,200만원으로 완화됩니다. 첫 신청은 2027년 9월입니다.",
    tag: "근로소득",
  },
];

// 2부-2 — 부동산 세제 (종합부동산세법 제22153호 §8·§9, 소득세법 제22151호 §95·부칙 §1)
const REALESTATE_ITEMS: { title: string; detail: string; tag: string; status?: string }[] = [
  {
    title: "종부세 1주택 기본공제 — 실거주 14억·비거주 12억",
    detail:
      "1세대 1주택 기본공제 12억원이 2027년분부터 실제 거주하면 14억원으로 오릅니다. 거주하지 않는 1주택은 12억원 그대로입니다.",
    tag: "종부세",
  },
  {
    title: "종부세 과세체계 — 주택 수 → 주택가액 기준 일원화",
    detail:
      "과세표준 6~12억원 세율이 2027년분부터 1.0%에서 1.3%로 오르고, 주택 수별 세율표는 2028년분부터 하나가 됩니다. 세부담상한은 150% 그대로입니다.",
    tag: "종부세",
  },
  {
    title: "공정시장가액비율 60% → 70% 이상",
    detail:
      "종부세 과세표준에 곱하는 비율의 범위를 법에서 70~100%로 정했습니다. 정부안은 1세대 1주택·지방 2주택 이하 70%, 3주택 이상 2027년 70%·2028년 80%였고, 확정 비율은 시행령에서 정합니다.",
    tag: "종부세",
    status: DECREE_PENDING,
  },
  {
    title: "양도세 장기보유특별공제 — 실거주 중심 재편",
    detail:
      "2028년 양도분부터 주택 공제를 거주 기간 중심의 장기거주 소득공제로 바꿉니다. 2027년까지 파는 집은 종전 기준입니다.",
    tag: "양도세",
  },
];

// 맨 아래(마지막 광고 HomeTopAd 아래) — 공포된 법에서 없어지거나 줄어드는 공제 (YE-06 섹션을 2026-12-25 공포본으로 갱신).
/** 공포본 조문을 확인한 날 (YYYY-MM-DD, 화면에 날짜로 표기) */
const PHASEOUT_CHECKED_ON = "2026-12-25";
const PHASEOUT_ITEMS = [
  {
    title: "출산·입양, 혼인 세액공제 종료",
    detail:
      "출산·입양 세액공제(첫째 30만원, 둘째 50만원, 셋째 이상 70만원)는 2027년 출산·입양분부터 없어지고, 혼인세액공제(혼인신고한 해에 1명당 50만원, 생애 1회)는 2026년 12월 31일 혼인신고분까지로 끝납니다. 2026년에 출산·입양하거나 혼인신고했다면 2027년 1~2월 연말정산(2026년 귀속)에서 그대로 공제받습니다. 정부는 세액공제 대신 직접 재정지원으로 바꾼다고 설명했으며, 지원 금액과 신청 방법은 별도 발표를 확인해야 합니다.",
    tag: "가족",
  },
  {
    title: "신용카드 대중교통 추가공제(40%) 폐지",
    detail:
      "대중교통 사용분에 주던 40% 공제율이 2027년 사용분부터 없어지고 결제수단별 기본공제율(신용카드 15%, 체크카드·현금영수증 30%)로 공제합니다. 전통시장 40%는 그대로입니다. 추가공제 한도는 총급여 7천만원 이하 300만→200만원, 초과 200만→100만원으로 낮아지고, 도서·공연·체육시설 등 30% 공제의 총급여 7천만원 이하 요건은 없어집니다. 2026년 사용분에는 40%가 그대로 적용됩니다.",
    tag: "연말정산",
  },
];

/** 위 카드에 없는 개정 항목. 연말정산 네 줄은 허브(/year-end-tax-2027)와 같은 자료를 그대로 쓴다. */
const MORE_YEAR_END_ITEMS = [
  "취학 전 아동 학원비",
  "주택담보대출 이자 소득공제",
  "청년 퇴직연금(IRP) 세액공제율",
  "고향사랑기부금 10만원 초과 20만원 이하",
];
const MORE_REFORM_ROWS: { item: string; after: string }[] = [
  {
    item: "프리랜서(인적용역) 원천징수",
    after: "2027년 1월 1일 지급분부터 3.3%에서 2.2%로 낮아짐. 의료보건 용역·보험모집·방문판매·음료품 배달은 3.3% 유지",
  },
  ...YEAR_END_REFORM_2027.rows.filter((row) => MORE_YEAR_END_ITEMS.includes(row.item)),
  {
    item: "생산적금융 ISA",
    after: "2027년 신설. 3년 이상, 연 2,000만원·총 2억원까지 국내 주식 등에 투자하며 이자·배당 비과세. 일반 ISA 한도는 그대로",
  },
  {
    item: "가상자산 과세",
    after: "2027년 1월 1일에서 2029년 1월 1일로 2년 미뤄짐",
  },
  {
    item: "조정대상지역 다주택 양도세 중과",
    after:
      "2주택 가산세율이 2027년 5%p·2028년 10%p, 3주택 이상은 10%p·15%p로 한시 완화(대상 주택은 시행령에서 정함). 2026년 5월 10일~12월 31일에 판 대상 주택도 2027년 이후 신고하면 5%p·10%p를 적용",
  },
  {
    item: "장기거주 1주택 양도소득 기본공제",
    after: "2027년 양도분부터 10년 이상 거주한 30억원 이하 1주택은 기본공제 250만원이 2,500만원으로 늘어남",
  },
];

/** 법에 범위·원칙만 있고 숫자나 대상은 시행령에서 정하는 것 */
const DECREE_ITEMS = [
  "종부세 공정시장가액비율(법은 70~100% 범위)",
  "양도세 중과가 완화되는 다주택자의 대상 주택",
  "월세·퇴직연금 우대를 받는 청년의 나이",
  "취학 전 학원비 공제 대상 학원·체육시설의 범위",
  "고향사랑기부금 50% 구간이 적용되는 지역",
];

const LAW_LINKS = [
  ...YEAR_END_REFORM_2027.sources,
  { label: "종합부동산세법(법률 제22153호)", href: "https://www.law.go.kr/법령/종합부동산세법/(22153,20261222)" },
];

export default function TaxReform2026Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2026 세법개정안", path: "/tax-reform-2026" },
          ]),
          faqLd(FAQ_ITEMS),
          articleLd({
            title: "2026 세법개정안(세제개편안) 국회 통과 — 2027년 달라지는 세금 총정리",
            description:
              "2026년 12월 2일 국회를 통과해 12월 22일 공포된 2026년 세법 개정(대부분 2027년부터 적용)의 직장인·연말정산·부동산 세제 내용과 적용 시기, 2026년부터 시행된 항목과의 구분 정리",
            slug: "tax-reform-2026",
            url: "/tax-reform-2026",
            publishedDate: "2026-07-16",
            modifiedDate: "2026-12-25",
          }),
          speakableLd({
            url: "/tax-reform-2026",
            cssSelectors: [".faq-answer"],
          }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-12">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Calendar className="w-4 h-4" />
            2026년 12월 22일 공포 · 2027년부터 적용
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2026 세법개정안 <span className="text-electric">통과 내용 총정리</span>
          </h1>
          <PublishedMeta publishedDate="2026-07-16" updatedDate="2026-12-25" className="mb-2" />
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            2026년 세법개정안(정부 공식 명칭: <strong>2026년 세제개편안</strong>)이
            12월 2일 국회를 통과해 12월 22일 공포됐습니다. 직장인 월급 세금과
            연말정산에 미치는 영향을 공포된 법 기준으로 정리했습니다. 대부분{" "}
            <strong>2027년부터 적용</strong>됩니다.
          </p>
          <p className="mt-6 inline-block text-xs text-canvas-700 px-4 py-2 bg-canvas-100 rounded-xl border border-canvas-200">
            🔎 <strong>2026년에 시행된</strong> 세법 변경이 궁금하다면{" "}
            <Link
              href="/tax-changes-2026"
              className="text-electric font-bold hover:underline"
            >
              2026 세법 변경사항 페이지
            </Link>
            를 확인하세요.
          </p>
        </div>

        {/* 1부 — 언제 발표됐나 */}
        <section className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-black text-navy mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-electric" />
            언제 통과됐나 — 12월 2일 본회의
          </h2>
          <p className="text-sm leading-7 text-muted-blue">
            재정경제부(옛 기획재정부)는 <strong>2026년 8월 3일</strong>{" "}
            「2026년 세제개편안」을 발표했고, 9월 1일 국무회의를 거쳐 9월 3일
            11개 세법 개정안을 국회에 제출했습니다.
          </p>
          <p className="text-sm leading-7 text-muted-blue mt-4">
            국회는 <strong>12월 2일 본회의</strong>에서 심사 과정에서 고친 내용을 담아
            의결했고, 소득세법·조세특례제한법·종합부동산세법은{" "}
            <strong>12월 22일 공포</strong>됐습니다. 대부분 2027년 1월 1일부터
            적용되며, 일부 세부 기준은 시행령에서 정합니다.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                step: "1단계 · 정부 발표",
                desc: "8월 3일 발표",
                highlight: false,
              },
              {
                step: "2단계 · 국회 통과",
                desc: "12월 2일 본회의 의결",
                highlight: false,
              },
              {
                step: "3단계 · 시행",
                desc: "대부분 2027년 1월 1일",
                highlight: true,
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`p-4 rounded-2xl border ${
                  item.highlight
                    ? "bg-electric-10 border-electric"
                    : "bg-white border-canvas-200"
                }`}
              >
                <p className="text-xs font-bold text-electric mb-1">{item.step}</p>
                <p className="text-sm font-bold text-navy">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <CalcResultAd />

        {/* 2부 — 무엇이 바뀌나 (공포본 기준) */}
        <section className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-black text-navy mb-2 flex items-center gap-2">
            <FileText className="w-5 h-5 text-electric" />
            무엇이 바뀌나 — 국회 통과 내용
          </h2>
          <p className="text-xs text-faint-blue mb-4">
            <strong>2026년 12월 22일 공포된 법</strong> 기준입니다. 2026년 귀속
            연말정산(2027년 1~2월)은 종전 기준이며, 시행령에서 정할 항목은 따로
            표시했습니다.
          </p>

          <h3 className="text-base font-black text-navy mb-3 mt-6">
            직장인·연말정산 관련
          </h3>
          <div className="space-y-3">
            {WORKER_ITEMS.map((item) => (
              <div
                key={item.title}
                className="p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-navy text-base mb-2">{item.title}</h4>
                    <p className="text-sm text-muted-blue leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                  <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-canvas text-faint-blue text-xs font-bold">
                    {item.tag} · {PASSED}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h3 className="text-base font-black text-navy mb-3 mt-8">
            부동산 세제 — 실거주 중심 개편
          </h3>
          <div className="space-y-3">
            {REALESTATE_ITEMS.map((item) => (
              <div
                key={item.title}
                className="p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-navy text-base mb-2">{item.title}</h4>
                    <p className="text-sm text-muted-blue leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                  <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-canvas text-faint-blue text-xs font-bold">
                    {item.tag} · {item.status ?? PASSED}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 검색 의도 핵심 답변 — 직장인 월급 세금 */}
          <div className="mt-6 p-6 bg-electric-5 rounded-3xl border-2 border-electric">
            <p className="text-xs font-bold text-electric mb-2">
              가장 많이 묻는 질문
            </p>
            <h3 className="text-lg sm:text-xl font-black text-navy mb-3">
              그래서 직장인 월급 세금은? — 과표·세율 조정 없음
            </h3>
            <p className="text-sm leading-7 text-muted-blue">
              이번 세법 개정에는 <strong>소득세 과세표준 구간·세율 조정이
              담기지 않았습니다.</strong> 월급에 붙는 소득세율은 그대로입니다. 대신
              부양가족 인적공제 소득요건 완화, 월세 세액공제 확대처럼{" "}
              <strong>연말정산 공제를 넓히는 항목</strong>이 2027년 귀속부터
              적용됩니다. 대중교통 추가공제처럼 없어지는 항목은 페이지 맨 아래에
              정리했습니다.
            </p>
          </div>

          <p className="mt-6 inline-block text-xs text-canvas-700 px-4 py-2 bg-canvas-100 rounded-xl border border-canvas-200">
            📚 출처:{" "}
            <a
              href="https://mofe.go.kr/nw/nes/detailNesDtaView.do?searchBbsId1=MOSFBBS_000000000028&searchNttId1=MOSF_000000000078809&menuNo=4010100"
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric font-bold hover:underline"
            >
              재정경제부 「2026년 세제개편안 발표」 보도자료 (2026.8.3)
            </a>{" "}
            · 공포된 법령은 페이지 맨 아래 링크
          </p>
        </section>

        <InArticleAd />

        {/* 3부 — 이미 2026년에 시행 중인 것들 */}
        <section className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-black text-navy mb-2 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-electric" />
            혼동 주의 — 2026년에 이미 시행된 것들
          </h2>
          <p className="text-sm leading-7 text-muted-blue mb-4">
            아래는 <strong>2025년 개정으로 2026년부터 시행된</strong> 내용입니다.
            2027년부터 바뀌는 항목과 헷갈리기 쉬우니 구분해서 보세요. 2026년 귀속
            연말정산에는 아래 항목이 적용됩니다.
          </p>
          <div className="space-y-3">
            {[
              {
                title: "신용카드 소득공제 자녀 추가 한도",
                detail:
                  "자녀 1명이면 +50만원, 2명 이상이면 +100만원의 공제 한도가 추가됩니다 (총급여 7천만원 초과자는 절반).",
              },
              {
                title: "보육수당 비과세",
                detail: "자녀 1인당 월 20만원까지 비과세 적용됩니다.",
              },
              {
                title: "교육비 세액공제 확대",
                detail:
                  "자녀의 소득요건이 폐지됐고, 9세 미만 자녀의 예체능 학원비도 공제 대상에 포함됩니다.",
              },
              {
                title: "월세 세액공제 — 주말부부 각자 신청",
                detail:
                  "주말부부는 각자 월세 세액공제를 신청할 수 있습니다 (부부합산 한도 연 1,000만원).",
              },
              {
                title: "배당소득 분리과세 신설 (2026~2028 한시)",
                detail:
                  "배당성향 40% 이상 고배당 상장사의 현금배당 직접투자분이 대상입니다 (ETF·펀드 제외). 세율은 2천만원 이하 14%, 2천만~3억원 20%, 3억~50억원 25%, 50억원 초과 30%.",
              },
              {
                title: "증권거래세 인상",
                detail:
                  "코스피 0% → 0.05%(농어촌특별세 포함 실질 0.20%), 코스닥 0.15% → 0.20%로 인상됐습니다.",
              },
              {
                title: "상장주식 대주주 기준 — 종목당 50억원 유지",
                detail:
                  "종목당 50억원 기준이 유지됩니다. 10억원으로 강화하는 안은 2025년 9월 철회됐습니다.",
              },
              {
                title: "상속·증여세 — 현행 유지",
                detail:
                  "일괄공제 5억원·최고세율 50%의 현행 체계가 유지됩니다. 유산취득세는 정부가 2028년 시행을 목표로 추진했으나 국회 계류 중으로, 아직 시행되지 않았습니다.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <h3 className="font-bold text-navy text-base mb-2">{item.title}</h3>
                <p className="text-sm text-muted-blue leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-faint-blue mt-4">
            ※ 2026년 시행분 목록과 결혼·출산 공제 상세는{" "}
            <Link
              href="/tax-changes-2026"
              className="text-electric font-bold hover:underline"
            >
              2026 세법 변경사항
            </Link>
            에서 확인하세요.
          </p>
        </section>

        {/* CTA */}
        <Link
          href="/year-end-tax"
          className="block mb-12 p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold opacity-90 mb-2">
                2026년 귀속은 종전 세법
              </p>
              <h3 className="text-xl sm:text-2xl font-black mb-2">
                내 연말정산 환급금 미리 계산하기
              </h3>
              <p className="text-sm opacity-90">
                2026년 귀속 공제 기준으로 환급·추납 예상액 확인
              </p>
            </div>
            <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
          </div>
        </Link>

        <GuideMidAd />

        {/* FAQ */}
        <section className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl font-black text-navy mb-6">
            2026 세법개정안 자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
                  {item.question}
                  <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
                </summary>
                <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />

        <RelatedCalculators currentPath="/tax-reform-2026" />
        {/* 관련 링크 직후 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
        <MultiplexAd />

        <div className="mt-8 max-w-3xl mx-auto">
          <ShareButtons
            title="2026 세법개정안 국회 통과 — 2027년 달라지는 세금 총정리"
            description="12월 22일 공포. 소득세 과표는 그대로, 인적공제·월세공제 확대, 종부세 실거주 중심 개편"
          />
        </div>

        <div className="mt-8">
          <HomeTopAd />
        </div>

        {/* 없어지는 공제·그 밖의 개정 항목 (YE-06, 2026-12-25 공포본으로 갱신).
            마지막 광고(HomeTopAd)보다 아래, page-width 컨테이너 맨 끝에만 둔다 (광고 위 UI 금지 규칙). */}
        <section className="mt-12 max-w-3xl mx-auto" aria-labelledby="reform-phaseout-heading">
          <h2 id="reform-phaseout-heading" className="text-xl sm:text-2xl font-black text-navy mb-2">
            2027년부터 없어지거나 줄어드는 공제
          </h2>
          <p className="text-sm leading-7 text-muted-blue mb-4">
            2026년 12월 22일 공포된 법으로 2027년부터 적용됩니다. 2027년 1~2월에 하는
            2026년 귀속 연말정산은 종전 기준이고, 바뀐 공제는 2028년 초 연말정산에 처음
            반영됩니다.
          </p>
          <div className="space-y-3">
            {PHASEOUT_ITEMS.map((item) => (
              <div
                key={item.title}
                className="p-5 bg-white rounded-2xl border border-canvas-200"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-navy text-base mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-blue leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                  <div className="flex-shrink-0 px-3 py-1.5 rounded-full bg-canvas text-faint-blue text-xs font-bold">
                    {item.tag} · {PASSED}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h3 className="text-base font-black text-navy mb-3 mt-8">그 밖에 바뀌는 항목</h3>
          <dl className="rounded-2xl border border-canvas-200 bg-white divide-y divide-canvas-200">
            {MORE_REFORM_ROWS.map((row) => (
              <div key={row.item} className="px-5 py-4">
                <dt className="text-sm font-bold text-navy">{row.item}</dt>
                <dd className="mt-1 text-sm text-muted-blue leading-relaxed">{row.after}</dd>
              </div>
            ))}
          </dl>

          <h3 className="text-base font-black text-navy mb-3 mt-8">시행령에서 정하는 것</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-blue leading-relaxed">
            {DECREE_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="mt-6 text-sm text-muted-blue leading-relaxed">
            종전 기준과 나란히 비교한 표는{" "}
            <Link href="/year-end-tax-2027" className="text-electric font-bold hover:underline">
              연말정산 2027 페이지
            </Link>
            에 있습니다.
          </p>
          <p className="mt-4 text-xs text-faint-blue leading-relaxed">
            <time dateTime={PHASEOUT_CHECKED_ON}>2026년 12월 25일</time> 법령 조문 확인. 출처:{" "}
            {LAW_LINKS.map((law) => (
              <Fragment key={law.href}>
                <a
                  href={law.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-electric font-bold hover:underline"
                >
                  {law.label}
                </a>{" "}
                ·{" "}
              </Fragment>
            ))}
            <a
              href="https://nabo.go.kr/ko/notice/releasesView.do?idx=9605"
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric font-bold hover:underline"
            >
              국회예산정책처 개정세법 심의 결과 (2026.12.8)
            </a>{" "}
            ·{" "}
            <a
              href="https://www.korea.kr/news/policyNewsView.do?newsId=148969870"
              target="_blank"
              rel="noopener noreferrer"
              className="text-electric font-bold hover:underline"
            >
              대한민국 정책브리핑 (2026.8.13, 재정지원 전환 설명)
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
