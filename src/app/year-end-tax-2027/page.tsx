// src/app/year-end-tax-2027/page.tsx
//
// 연말정산 허브 — "연말정산 2027"·"연말정산 총정리" 검색 의도 정면 대응.
// 2026년 귀속분을 2027년 1~2월에 정산하는 시즌 전체의 단계별 로드맵.
// 데이터 단일 소스: src/data/yearEndTaxHub.ts (bonusCalcHub 패턴).
// 주의: /year-end-tax-2026 은 프리랜서 5월 종합소득세 가이드(의도 상이) —
// 본 허브와 카니발 아님을 본문에서 명시. 기존 페이지 무수정 원칙.
// 광고: GuideMid(로드맵 직후)·Multiplex(하단) — 운영자 일괄 승인 2026-08-23.
// 2026-09-25 (수익 추천 #10): 히어로의 '12월 31일에 마감' 을 IRP·연금저축 계산기 링크로 — 같은 글자·
// 같은 굵기의 인라인 교체라 첫 광고(GuideMid) 위 높이 불변. 12/31 까지 납입분만 연금계좌 공제 대상.
// 2026-12-25: 간소화 1월 15일(금) 개통(국세청 2026-12-16)과 공포된 세법 반영 — 광고 위 문구는 모두 종전보다 좁다.

import type { Metadata } from "next";
import ShareSection from "@/components/ShareSection";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import YearEndTaxCluster from "@/components/YearEndTaxCluster";
import { buildPageMetadata } from "@/lib/seo";
import { YEAR_END_SEASON } from "@/lib/yearEndSeason";
import {
  autoBreadcrumbLd,
  faqLd,
  itemListLd,
  speakableLd,
} from "@/lib/structuredData";
import {
  YEAR_END_STEPS,
  YEAR_END_CALENDAR,
  YEAR_END_NEWS,
  YEAR_END_REFORM_2027,
  YEAR_END_MORE_GUIDES,
  YEAR_END_MORE_TOOLS,
} from "@/data/yearEndTaxHub";
import { CalendarDays, Newspaper, ArrowRight, Calculator, ClipboardCheck, BookOpen } from "lucide-react";
import { GuideMidAd, InArticleAd, MultiplexAd, CalcResultAd } from "@/components/AdPlacement";
import YearEndDatedFaq from "@/components/YearEndDatedFaq";
import {
  YEAR_END_HUB_DATED_FAQS,
  YEAR_END_HUB_DATED_FAQ_BASIS,
  YEAR_END_HUB_DATED_FAQ_CHECKED_LABEL,
  YEAR_END_HUB_DATED_FAQ_CHECKED_ON,
} from "@/lib/yearEndDatedFaqs";
// 부활 팩 ④ (운영자 승인 2026-08-31) — CPA 오퍼 슬롯
import { OfferSlot } from "@/components/affiliate/AffiliateSlot";

export const dynamic = "force-static";

const PAGE_PATH = "/year-end-tax-2027";

export const metadata: Metadata = buildPageMetadata({
  title: `연말정산 ${YEAR_END_SEASON.filingYear} 총정리 — ${YEAR_END_SEASON.attributionYear}년 귀속, 일정·계산기·단계별 로드맵`,
  description:
    `${YEAR_END_SEASON.attributionYear}년 귀속 연말정산(${YEAR_END_SEASON.filingYear}년 1~2월 신고) 일정: 간소화 1월 15일 개통, 일괄제공 동의 1월 19일까지, 보통 2~3월 급여에서 환급. 단계별 로드맵과 계산기·체크리스트를 한 곳에 모았습니다.`,
  path: PAGE_PATH,
  keywords: [
    "연말정산 2027",
    "연말정산 일정",
    "연말정산 총정리",
    "연말정산 계산기",
    "연말정산 미리보기",
    "연말정산 간소화",
  ],
});

const FAQS = [
  {
    question: "연말정산 2027은 언제 하나요?",
    answer:
      "2026년 1월~12월 소득(2026년 귀속)에 대한 연말정산을 2027년 1~2월에 합니다. 간소화 서비스는 1월 15일에 열리고, 회사 제출을 거쳐 보통 2월 급여에 환급·추가납부가 반영됩니다.",
  },
  {
    question: "미리 계산해 보면 무엇이 달라지나요?",
    answer:
      "공제 대상 지출은 12월 31일까지 낸 돈으로 정해집니다. 그 전에는 연금저축·IRP 추가 납입이나 결제수단 조절(신용 15%, 체크 30%)로 공제를 늘릴 수 있습니다. 1월부터는 간소화 자료에 빠지기 쉬운 월세·안경·교복 영수증을 챙기고 부양가족 공제를 확인하면 회사에 내기 전에 누락을 찾을 수 있습니다.",
  },
  {
    question: "세액공제율에 왜 16.5%와 15% 두 숫자가 있나요?",
    answer:
      "같은 공제를 지방소득세 포함(16.5%)으로 부르기도, 소득세 기준(15%)으로 부르기도 하기 때문입니다. 지방소득세는 소득세의 10%로 함께 환급·납부되므로 실제 혜택은 지방세 포함 숫자에 가깝습니다. 머니샐러리 계산기는 소득세 기준으로 계산하고 지방세는 별도 표기합니다.",
  },
  {
    question: "프리랜서·중도퇴사자도 이 일정대로 하나요?",
    answer:
      "아니요. 회사를 통한 연말정산은 근로소득자 대상입니다. 프리랜서·N잡러는 5월 종합소득세 신고로 정산하고, 중도퇴사 후 재취업하지 않았다면 역시 5월 신고(또는 경정청구)로 환급받습니다. 아래 '놓쳤다면' 단계를 참고하세요.",
  },
];

const KIND_ICON = {
  calculator: Calculator,
  guide: BookOpen,
  checklist: ClipboardCheck,
} as const;

export default function YearEndTax2027HubPage() {
  return (
    <>
      <JsonLd
        data={[
          autoBreadcrumbLd(PAGE_PATH, { leafName: "연말정산 2027 총정리" }),
          itemListLd({
            name: "연말정산 2027 단계별 도구",
            items: YEAR_END_STEPS.flatMap((s) =>
              s.entries.map((e) => ({ name: e.title, url: e.href }))
            ),
          }),
          // SE-04(2026-10-22): 맨 끝 날짜 박힌 FAQ 3문항을 같은 FAQPage 하나에 합친다
          faqLd([...FAQS, ...YEAR_END_HUB_DATED_FAQS]),
          speakableLd({
            url: PAGE_PATH,
            cssSelectors: [".speakable-summary", ".faq-answer"],
          }),
        ]}
      />
      <main className="min-h-screen bg-canvas pb-20 pt-28">
        <div className="page-width">
          <Breadcrumbs path={PAGE_PATH} leafName="연말정산 2027 총정리" className="mb-4" />

          {/* 히어로 */}
          <section className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4 leading-[1.18]">
              연말정산 2027 총정리
              <span className="block text-xl sm:text-2xl mt-2 text-electric">
                2026년 귀속 · 2027년 1~2월 신고 — 단계별 로드맵
              </span>
            </h1>
            <p className="speakable-summary text-sm sm:text-[15px] leading-7 text-muted-blue max-w-3xl">
              2026년 1~12월 소득에 대한 연말정산을 2027년 1~2월에 합니다. 공제 지출은{" "}
              <Link href="/tools/finance/irp" title="IRP·연금저축 세액공제 계산기" className="font-bold text-electric hover:underline">12월 31일에 마감</Link>되고, 간소화는
              1월 15일(금)에 열립니다. 예상 환급액을 먼저 계산하고 간소화 자료로 맞춰
              보세요. 아래 로드맵을 시기 순서대로 따라가면 됩니다.
            </p>
            <YearEndTaxCluster />
          </section>

          {/* 단계별 로드맵 */}
          <section className="mb-12" aria-labelledby="steps-heading">
            <h2 id="steps-heading" className="text-2xl sm:text-3xl font-black text-navy mb-6">
              단계별 로드맵
            </h2>
            <div className="space-y-6">
              {YEAR_END_STEPS.map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8"
                >
                  <p className="text-xs font-black uppercase tracking-widest text-electric mb-1">
                    STEP {idx + 1} · {step.period}
                  </p>
                  <h3 className="text-xl font-black text-navy mb-2">{step.title}</h3>
                  <p className="text-sm leading-7 text-muted-blue mb-4">{step.desc}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {step.entries.map((e) => {
                      const Icon = KIND_ICON[e.kind];
                      return (
                        <Link
                          key={e.href + e.title}
                          href={e.href}
                          className="group rounded-xl border border-canvas-200 bg-canvas-50 p-4 hover:border-primary transition"
                        >
                          <p className="font-bold text-navy text-sm mb-1 inline-flex items-center gap-1.5 group-hover:text-electric transition-colors">
                            <Icon size={14} className="text-electric shrink-0" aria-hidden="true" />
                            {e.title}
                          </p>
                          <p className="text-xs leading-5 text-muted-blue">{e.desc}</p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 로드맵 직후 중간 광고 — 운영자 일괄 승인 2026-08-23 */}
          <div className="mb-12">
            <GuideMidAd />
          </div>

          {/* 시즌 캘린더 */}
          <section className="mb-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8" aria-labelledby="calendar-heading">
            <h2 id="calendar-heading" className="text-2xl font-black text-navy mb-4 flex items-center gap-2">
              <CalendarDays className="w-6 h-6 text-primary" aria-hidden="true" />
              연말정산 시즌 캘린더
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
                    <th className="py-2.5 px-3 font-bold">시기</th>
                    <th className="py-2.5 px-3 font-bold">일정</th>
                    <th className="py-2.5 px-3 font-bold">체크 포인트</th>
                  </tr>
                </thead>
                <tbody>
                  {YEAR_END_CALENDAR.map((row) => (
                    <tr key={row.event} className="border-b border-canvas-200/60 align-top">
                      <td className="py-2 px-3 font-bold text-navy whitespace-nowrap">{row.period}</td>
                      <td className="py-2 px-3 font-bold text-electric">{row.event}</td>
                      <td className="py-2 px-3 text-muted-blue">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-faint-blue">
              ※ 간소화·지급명세서 날짜는 국세청 2026년 12월 16일 발표 기준입니다.
            </p>
          </section>

          {/* 캘린더·뉴스 사이 보강 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <div className="mb-12">
            <CalcResultAd />
          </div>
          {/* 뉴스 */}
          <section className="mb-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8" aria-labelledby="news-heading">
            <h2 id="news-heading" className="text-2xl font-black text-navy mb-4 flex items-center gap-2">
              <Newspaper className="w-6 h-6 text-primary" aria-hidden="true" />
              2026년 귀속 달라진 점
            </h2>
            <ul className="space-y-2">
              {YEAR_END_NEWS.map((n) => (
                <li key={n.text} className="flex items-start gap-3 text-sm leading-7 text-muted-blue">
                  <span className="shrink-0 font-bold text-faint-blue tabular-nums">{n.date}</span>
                  <span>{n.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-faint-blue">
              프리랜서·N잡러의 5월 종합소득세는{" "}
              <Link href="/year-end-tax-2026" className="font-bold text-electric hover:underline">
                별도 가이드
              </Link>
              에서 다룹니다 (근로자 연말정산과 신고 시기·방법이 다릅니다).
            </p>
          </section>

          {/* 시즌 보강 광고(운영자 승인 2026-08-30, 제안 C) — 뉴스와 FAQ 사이 */}
          <div className="mb-12">
            <InArticleAd />
          </div>

          {/* 부활 팩 ④ (운영자 승인 2026-08-31): 광고 직후 CPA 오퍼 */}
          <OfferSlot vertical="loan" />

          {/* FAQ */}
          <section className="mb-12" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-black text-navy mb-6">
              자주 묻는 질문
            </h2>
            <div className="space-y-3">
              {FAQS.map((f) => (
                <details key={f.question} className="group rounded-xl border border-canvas-200 bg-white p-5">
                  <summary className="cursor-pointer text-sm font-bold text-navy flex items-start justify-between gap-3">
                    <span>{f.question}</span>
                    <ArrowRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5 transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="faq-answer mt-3 text-sm leading-7 text-muted-blue">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {/* 목록 하단 멀티플렉스 — 운영자 일괄 승인 2026-08-23 */}
          <div className="mb-12">
            <MultiplexAd />
          </div>
          {/* 공유 버튼 — 마지막 광고 아래(하이드레이션 뒤에 나타나도 광고가 밀리지 않게, OF4 A1). 광고 위로 되돌리지 말 것. */}
          <ShareSection contentType="guide" className="mb-12" />

          {/* 2026년 세법개정(2026-12-22 공포) — 마지막 광고(Multiplex) 아래 블록 (2026-09-26 정부안으로 작성, 2026-12-25 공포본으로 교체).
              광고 위 뉴스 목록(YEAR_END_NEWS)은 2026년 귀속 개정만 다루므로 건드리지 않는다(행 수·문구 고정). */}
          <section className="mb-12 rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8" aria-labelledby="reform-2027-heading">
            <p className="text-xs font-black text-electric mb-1">{YEAR_END_REFORM_2027.label}</p>
            <h2 id="reform-2027-heading" className="text-2xl font-black text-navy mb-2">
              2027년 귀속부터 바뀌는 공제
            </h2>
            <p className="text-sm leading-7 text-muted-blue mb-4">
              <time dateTime={YEAR_END_REFORM_2027.passed}>2026년 12월 2일</time> 국회를 통과해{" "}
              <time dateTime={YEAR_END_REFORM_2027.promulgated}>12월 22일</time> 공포된 개정법입니다. 2027년 귀속분(2028년
              초 연말정산)부터 적용됩니다. <strong className="text-navy">2026년 귀속 연말정산(2027년 1~2월)은 종전
              기준입니다.</strong>
            </p>
            <ul className="space-y-3">
              {YEAR_END_REFORM_2027.rows.map((r) => (
                <li key={r.item} className="text-sm leading-7 text-muted-blue">
                  <strong className="text-navy">{r.item}</strong>
                  <span className="block">2026년 귀속: {r.now}</span>
                  <span className="block">개정 후: {r.after}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-faint-blue">
              출처: 국가법령정보센터{" "}
              {YEAR_END_REFORM_2027.sources.map((s, i) => (
                <span key={s.href}>
                  {i > 0 && "·"}
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-electric hover:underline">
                    {s.label}
                  </a>
                </span>
              ))}
              , <time dateTime={YEAR_END_REFORM_2027.checkedOn}>2026년 12월 25일</time> 확인. 전체 내용은{" "}
              <Link href="/tax-reform-2026" className="font-bold text-electric hover:underline">
                2026 세법개정 총정리
              </Link>
              에서 확인하세요.
            </p>
          </section>

          <RelatedCalculators
            currentPath={PAGE_PATH}
            limit={4}
            title="함께 보면 좋은 계산기"
          />

          {/* 시즌 도구 더 보기 — 페이지 마지막 광고(MultiplexAd) 아래 (TS-08 2026-09-29 작성, 2026-11-01 B30 이식).
              RelatedCalculators(limit 4)에 안 나오는 기부금·맞벌이·자녀·13월·IRP·중기 감면·세법개정 */}
          <section className="mt-12" aria-labelledby="more-tools-heading">
            <h2 id="more-tools-heading" className="text-2xl font-black text-navy mb-4">
              연말정산 시즌 도구 더 보기
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {YEAR_END_MORE_TOOLS.map((e) => {
                const Icon = KIND_ICON[e.kind];
                return (
                  <Link
                    key={e.href}
                    href={e.href}
                    className="group rounded-xl border border-canvas-200 bg-canvas-50 p-4 hover:border-primary transition"
                  >
                    <p className="font-bold text-navy text-sm mb-1 inline-flex items-center gap-1.5 group-hover:text-electric transition-colors">
                      <Icon size={14} className="text-electric shrink-0" aria-hidden="true" />
                      {e.title}
                    </p>
                    <p className="text-xs leading-5 text-muted-blue">{e.desc}</p>
                  </Link>
                );
              })}
            </div>
            <h3 className="mt-6 mb-2 text-base font-bold text-navy">항목별로 더 읽기</h3>
            <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {YEAR_END_MORE_GUIDES.map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="inline-flex min-h-11 items-center text-sm leading-6 text-electric hover:underline">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 질문형 FAQ 3문항(환급 반영 시기·분납·간소화 개통) — 페이지 맨 끝, 마지막 광고(MultiplexAd) 아래
              (SE-04 2026-10-22 작성, 2026-11-01 B30 이식). 정밀 계산기 4쪽과 같은 블록(YearEndDatedFaq)·같은 FAQPage 에
              합침. 광고 위 FAQS 배열에는 덧붙이지 않는다. */}
          <YearEndDatedFaq
            items={YEAR_END_HUB_DATED_FAQS}
            headingId="hub-dated-faq"
            checkedOn={YEAR_END_HUB_DATED_FAQ_CHECKED_ON}
            checkedLabel={YEAR_END_HUB_DATED_FAQ_CHECKED_LABEL}
            basis={YEAR_END_HUB_DATED_FAQ_BASIS}
          />
        </div>
      </main>
    </>
  );
}
