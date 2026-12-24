// src/app/year-end-tax-preview/page.tsx
//
// 홈택스 "연말정산 미리보기" 이용법 — "연말정산 미리보기"·"홈택스 연말정산
// 미리보기" 검색 의도 대응 (2026-08-23 예비 신설 — 색인 숙성 목적).
// 2026-12-25: 2026년 귀속 운영(10/28~12/18)이 끝나 첫 문단·확인 포인트를 과거형으로, 다음 단계는
// 간소화 1월 15일(금) 개통(국세청 보도자료 2026-12-16, nttSn=1356780)으로 안내한다.
// ★갱신 체크포인트(매년 10월 말): 국세청 개통 안내가 나오면 운영 기간·메뉴 경로를 다시 확인.
// 차별점: 오픈 전에도 가능한 자가 시뮬레이션(/year-end-tax) CTA.

import type { Metadata } from "next";
import ShareSection from "@/components/ShareSection";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import YearEndTaxCluster from "@/components/YearEndTaxCluster";
import { buildPageMetadata } from "@/lib/seo";
import { autoBreadcrumbLd, faqLd, speakableLd } from "@/lib/structuredData";
import { ArrowRight, Calculator, MonitorSmartphone, ListChecks } from "lucide-react";
import { HomeTopAd, GuideMidAd, InArticleAd, CalcResultAd } from "@/components/AdPlacement";
// 부활 팩 ④ (운영자 승인 2026-08-31) — CPA 오퍼 슬롯
import { OfferSlot } from "@/components/affiliate/AffiliateSlot";
import EditorialTrustNote from "@/components/EditorialTrustNote";

export const dynamic = "force-static";

const PAGE_PATH = "/year-end-tax-preview";

export const metadata: Metadata = buildPageMetadata({
  title: "홈택스 연말정산 미리보기 이용법 — 오픈 시점·절차·확인 포인트",
  description:
    "국세청 홈택스 '연말정산 미리보기'는 1~9월 신용카드 사용액으로 예상 세액을 미리 보여주는 서비스입니다. 2026년 귀속분은 12월 18일에 끝났고 간소화는 2027년 1월 15일에 열립니다. 메뉴 경로와 이용 절차, 확인할 3가지, 예상 환급액 계산 방법을 정리했습니다.",
  path: PAGE_PATH,
  keywords: [
    "연말정산 미리보기",
    "홈택스 연말정산 미리보기",
    "연말정산 미리보기 오픈",
    "연말정산 예상 환급액",
  ],
});

const STEPS = [
  {
    title: "홈택스 로그인",
    body: "hometax.go.kr 접속 후 공동·금융인증서 또는 간편인증(카카오·네이버 등)으로 로그인합니다.",
  },
  {
    title: "연말정산 미리보기 메뉴 진입",
    body: "'장려금·연말정산·기부금 → 편리한 연말정산 → 연말정산 미리보기' 경로로 들어갑니다(2026년 국세청 안내 기준).",
  },
  {
    title: "1~9월 신용카드 자료 확인",
    body: "국세청이 수집한 1~9월 결제수단별 사용액이 자동으로 채워집니다. 10~12월 예상 사용액을 입력하면 카드 소득공제 예상액이 계산됩니다.",
  },
  {
    title: "총급여·기납부세액 입력 후 예상 세액 확인",
    body: "전년 연말정산 값이 기본으로 들어가 있으므로 그해 총급여로 수정해야 정확합니다. 항목별 공제를 조정하며 예상 환급·추가납부를 확인합니다.",
  },
];

const CHECKS = [
  {
    title: "카드 공제 문턱(총급여 25%)을 넘겼는가",
    body: "못 넘겼다면 연말까지 지출을 한 카드로 몰고, 넘겼다면 공제율 높은 체크카드(30%)·전통시장(40%) 위주로 쓰는 것이 유리합니다.",
    href: "/credit-card-deduction-2026",
    cta: "신용카드 공제 계산기",
  },
  {
    title: "연금계좌 세액공제 한도가 남았는가",
    body: "연금저축·IRP는 12월 31일 입금분까지 그해 공제 대상입니다. 한도(합산 900만원)가 남았다면 가장 확실한 연말 절세 수단입니다.",
    href: "/year-end-tax",
    cta: "절세 시뮬레이터로 확인",
  },
  {
    title: "월세·의료비 등 자동 수집 안 되는 항목",
    body: "월세 세액공제, 안경·렌즈 구입비 일부 등은 간소화에 빠질 수 있습니다. 계약서·영수증을 미리 모아두면 1월에 허둥대지 않습니다.",
    href: "/rent-tax-credit-2026",
    cta: "월세 세액공제 계산기",
  },
];

const FAQS = [
  {
    question: "연말정산 미리보기는 언제 열리나요?",
    answer:
      "2026년 귀속분은 2026년 10월 28일(수)에 열려 12월 18일(금)까지 운영됐습니다(국세청 안내, 대한민국 정책브리핑 2026년 10월 23일). 최근 3년은 2023년 10월 31일, 2024년 11월 15일, 2025년 11월 5일에 열렸습니다(국세청 발표). 운영 기간이 아니어도 머니샐러리 연말정산 계산기로 예상 환급액을 계산할 수 있습니다.",
  },
  {
    question: "미리보기 숫자는 왜 실제 정산 결과와 다른가요?",
    answer:
      "미리보기는 1~9월 카드 자료와 전년 공제 내역을 바탕으로 한 추정치입니다. 10~12월 지출, 그해 급여 변동, 부양가족 변화가 반영되지 않았으므로 '방향을 잡는 도구'로 쓰고, 최종 수치는 1월 15일 열리는 간소화 자료로 다시 계산해야 합니다.",
  },
  {
    question: "미리보기에서 추가 납부가 나왔는데 어떻게 줄이나요?",
    answer:
      "그해 12월 31일까지 할 수 있는 일은 연금저축·IRP 추가 납입, 공제율 높은 결제수단으로 전환, 기부금, 월세 서류 준비 등입니다. 해가 바뀐 뒤에는 간소화 자료에서 빠진 영수증과 부양가족 공제를 확인하세요. 연말정산 계산기의 절세 시뮬레이터에서 항목별로 넣어보면 환급 변화를 바로 확인할 수 있습니다.",
  },
];

// 국세청 발표 기준 미리보기 개통일 — 세 행 모두 대한민국 정책브리핑(korea.kr)의 국세청 발표 기사로 확인(2026-11-01):
//   2023: newsId=148922048(2023-10-31, 31일 개통) · 2024: newsId=148936216(2024-11-13 발표, 15일 개통) ·
//   2025: newsId=148954010(2025-11-05, 5일 개통). 아래 2025년 메뉴 경로: newsId=148954467(2025-11-10).
//   2026: newsId=148974171(국세청 정책뉴스 2026-10-23, 이용 기간 2026.10.28.(수)~12.18.(금), 이용 경로
//   홈택스 → 장려금·연말정산·기부금 → 편리한 연말정산 → 연말정산 미리보기) — 2026-11-13 원문 재확인.
// ★행은 국세청이 낸 공식 안내(nts.go.kr 보도자료 또는 정책브리핑의 국세청 글)로 개통일을 확인한 뒤에만 넣는다.
//   블로그 등 비공식 날짜는 쓰지 않는다. 제목의 'N년'은 행 수에서 만든다.
const PREVIEW_OPEN_HISTORY = [
  { year: "2023년 귀속", opened: "2023년 10월 31일", source: "국세청 발표(대한민국 정책브리핑)" },
  { year: "2024년 귀속", opened: "2024년 11월 15일", source: "국세청 발표(대한민국 정책브리핑)" },
  { year: "2025년 귀속", opened: "2025년 11월 5일", source: "국세청 발표(대한민국 정책브리핑)" },
  { year: "2026년 귀속", opened: "2026년 10월 28일", source: "국세청 발표(대한민국 정책브리핑)" },
];

export default function YearEndTaxPreviewPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "홈택스 연말정산 미리보기" }),
          faqLd(FAQS),
          speakableLd({ url: PAGE_PATH, cssSelectors: [".speakable-summary", ".faq-answer"] }),
        ]}
      />
      <main className="min-h-screen bg-canvas pb-20 pt-28">
        <div className="page-width">
          <Breadcrumbs path={PAGE_PATH} leafName="홈택스 연말정산 미리보기" className="mb-4" />

          <div className="max-w-3xl mx-auto">
            {/* 히어로 */}
            <header className="mb-8">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy leading-tight mb-3">
                홈택스 연말정산 미리보기
                <span className="block text-lg sm:text-xl mt-2 text-electric">
                  운영 기간·이용 절차·꼭 확인할 3가지
                </span>
              </h1>
              <p className="speakable-summary text-sm sm:text-[15px] leading-7 text-muted-blue">
                &lsquo;연말정산 미리보기&rsquo;는 국세청이 수집한 1~9월 신용카드 사용액으로
                그해 예상 세액을 미리 보여주는 홈택스 서비스입니다. 2026년 귀속분은{" "}
                <strong className="text-navy">10월 28일~12월 18일</strong>에 운영됐고, 확정
                자료는 1월 15일(금) 열리는 간소화 서비스에서 확인합니다. 국세청 안내 기준.
              </p>
            </header>

            <HomeTopAd />

            {/* 오픈 전 CTA — 차별점 */}
            <section className="my-8 rounded-2xl border border-electric/30 bg-electric/5 p-6" aria-labelledby="cta-heading">
              <h2 id="cta-heading" className="text-lg font-black text-navy mb-2 inline-flex items-center gap-2">
                <Calculator size={18} className="text-electric" aria-hidden="true" />
                지금 바로 계산해 보세요
              </h2>
              <p className="text-sm leading-7 text-muted-blue mb-4">
                총급여와 지금까지의 지출만 있으면 머니샐러리 연말정산 계산기로 예상
                환급·추가납부를 지금 바로 계산할 수 있습니다. 절세 시뮬레이터로
                &lsquo;연금저축을 100만원 더 넣으면?&rsquo; 같은 가정도 즉시 확인됩니다.
              </p>
              <Link
                href="/year-end-tax"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:opacity-90 transition"
              >
                예상 환급액 지금 계산하기
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>

            {/* 절차 */}
            <section className="mb-10" aria-labelledby="steps-heading">
              <h2 id="steps-heading" className="text-2xl font-black text-navy mb-4 inline-flex items-center gap-2">
                <MonitorSmartphone size={20} className="text-electric" aria-hidden="true" />
                이용 절차 (2026년 기준)
              </h2>
              <ol className="space-y-3">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="rounded-xl border border-canvas-200 bg-white p-5">
                    <p className="font-bold text-navy text-sm mb-1">
                      <span className="text-electric font-black mr-1.5">{i + 1}.</span>
                      {s.title}
                    </p>
                    <p className="text-sm leading-7 text-muted-blue">{s.body}</p>
                  </li>
                ))}
              </ol>
            </section>

            <GuideMidAd />

            {/* 확인 포인트 3 */}
            <section className="my-10" aria-labelledby="checks-heading">
              <h2 id="checks-heading" className="text-2xl font-black text-navy mb-4 inline-flex items-center gap-2">
                <ListChecks size={20} className="text-electric" aria-hidden="true" />
                미리보기에서 꼭 확인할 3가지
              </h2>
              <div className="space-y-3">
                {CHECKS.map((c) => (
                  <div key={c.title} className="rounded-xl border border-canvas-200 bg-white p-5">
                    <p className="font-bold text-navy text-sm mb-1">{c.title}</p>
                    <p className="text-sm leading-7 text-muted-blue mb-3">{c.body}</p>
                    <Link href={c.href} className="text-sm font-bold text-electric hover:underline">
                      {c.cta} →
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* 시즌 보강 광고(운영자 승인 2026-08-30, 제안 C) — 체크포인트와 FAQ 사이 */}
            <InArticleAd />

            {/* 부활 팩 ④ (운영자 승인 2026-08-31): 광고 직후 CPA 오퍼.
                mt-8 래퍼: 오퍼 카드(my-6, 카드 전체가 링크)가 광고 아래 24px 에 붙던 것을 병합 32px 로(2026-10-05 운영자 승인 #5, 광고 아래만) */}
            <div className="mt-8">
              <OfferSlot vertical="loan" />
            </div>

            {/* FAQ */}
            <section className="mb-8" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="text-2xl font-black text-navy mb-4">자주 묻는 질문</h2>
              <div className="space-y-3">
                {FAQS.map((f) => (
                  <details key={f.question} className="group rounded-xl border border-canvas-200 bg-white p-5">
                    <summary className="cursor-pointer text-sm font-bold text-navy">{f.question}</summary>
                    <p className="faq-answer mt-3 text-sm leading-7 text-muted-blue">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* FAQ 직후 보강 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
            <CalcResultAd />
            {/* 공유 버튼 — 광고 아래(하이드레이션 뒤 나타나도 광고가 밀리지 않게). 광고 위로 되돌리지 말 것. */}
            <ShareSection contentType="guide" className="mt-8 mb-8" />
            {/* 클러스터 칩 — 광고 아래 배치 준수 */}
            <YearEndTaxCluster />

            {/* 최근 개통일·메뉴 경로 — 페이지 마지막 광고(CalcResultAd)·공유·클러스터 칩 아래 맨 끝
                (TS-06 2026-09-29 작성, 2026-11-01 B30 이식). 광고 위 형제 요소는 그대로라 광고 위 높이 불변.
                2026-11-13: 2026년 귀속 행·운영 기간 추가(국세청 2026-10-23 안내, 동결기 허용 데이터 갱신). */}
            <section className="mt-10" aria-labelledby="open-history-heading">
              <h2 id="open-history-heading" className="text-2xl font-black text-navy mb-4">
                {`최근 ${PREVIEW_OPEN_HISTORY.length}년 연말정산 미리보기 개통일`}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-canvas-200 bg-white">
                <table className="w-full text-sm">
                  <caption className="sr-only">국세청 발표 기준 연말정산 미리보기 개통일</caption>
                  <thead>
                    <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
                      <th scope="col" className="py-2.5 px-3 font-bold">귀속 연도</th>
                      <th scope="col" className="py-2.5 px-3 font-bold">개통일</th>
                      <th scope="col" className="py-2.5 px-3 font-bold">근거</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PREVIEW_OPEN_HISTORY.map((row) => (
                      <tr key={row.year} className="border-b border-canvas-200/60 last:border-0">
                        <td className="py-2 px-3 font-bold text-navy whitespace-nowrap">{row.year}</td>
                        <td className="py-2 px-3 font-bold text-electric whitespace-nowrap">{row.opened}</td>
                        <td className="py-2 px-3 text-muted-blue">{row.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-blue">
                2026년 귀속분 운영 기간은 2026년 10월 28일(수)~12월 18일(금)이었습니다(국세청 안내, 대한민국
                정책브리핑 2026년 10월 23일). 메뉴 경로는 홈택스 로그인 → 장려금·연말정산·기부금 → 편리한
                연말정산 → 연말정산 미리보기입니다. 1~9월 카드 사용금액이 채워져 있고, 10~12월 예상 지출과
                공제 항목을 넣으면 예상세액과 최근 3년 추이를 볼 수 있습니다. 12월 18일은 서비스 종료일이고
                공제 대상 지출·납입 마감은 12월 31일입니다.
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-blue">
                다음 단계는 연말정산 간소화 서비스입니다. 2027년 1월 15일(금)에 열리고, 조회되지 않는 의료비는
                1월 15~17일 신고센터에 신고할 수 있습니다(
                <a
                  href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-electric hover:underline"
                >
                  국세청 2026년 12월 16일 안내
                </a>
                ). 전체 일정은{" "}
                <Link href="/year-end-tax-2027" className="font-bold text-electric hover:underline">
                  연말정산 2027 총정리
                </Link>
                에 있습니다.
              </p>
              <p className="mt-3 text-sm">
                <Link
                  href="/guides/hometax-year-end-preview-2026"
                  className="font-bold text-electric hover:underline"
                >
                  홈택스 연말정산 간소화 1월 15일 개통 — 회사 제출 일정과 빠진 자료 챙기기 →
                </Link>
              </p>
            </section>

            {/* 만든 사람과 확인 방법(G4, 운영자 승인 2026-11-01 구글 개선 5번) — 마지막 광고(CalcResultAd)·공유·개통일 표 아래 맨 끝 */}
            <EditorialTrustNote path={PAGE_PATH} className="mt-12" />
          </div>
        </div>
      </main>
    </>
  );
}
