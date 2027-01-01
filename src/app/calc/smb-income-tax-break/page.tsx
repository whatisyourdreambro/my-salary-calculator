// /calc/smb-income-tax-break — 중소기업 취업자 소득세 감면 계산기 (2026-08-31 신설, P7 승인 배치)
// 조세특례제한법 제30조 — 청년 90%·5년 / 60세 이상·장애인·경력단절 근로자(§29의8②, 2025-03-14 이후 취업분) 70%·3년, 한도 200만원.
// 적용기한: 2029-12-31까지 취업분 (법률 제22152호, 2026-12-22 공포 — 종전 2026-12-31).
// 2027년 소득부터 사업장 권역별: 청년 90%·5/6/7/10년, 그 외 70/75/80/90%·3년. 계산기는 2026년 규정(= 2027년 1권역)이다.
// 권역: 행정안전부고시 제2026-66호 「지방우대지수 운영 및 관리 규정」 별표(2026-11-03) — 재정경제부가 이 권역으로 나눈다고 알렸다
//   (「2027년부터 이렇게 달라집니다」 17쪽, 2026-12-31). 시·군 목록은 calc-articles/smb-income-tax-break.tsx 의 표.
// 갱신 슬롯: 2027년 2월 조특법 시행령 정기 개정 — 권역이 그대로인지 보고, 권역 선택을 계산기에 넣을지 smbTaxBreak.ts 와 함께 정한다.
// 계산 로직: src/lib/smbTaxBreak.ts — taxConstants2026 정본 엔진 재사용 + 조특령 §27⑨ 연동 축소 반영.
// 연봉별 표(2026-12-26): computeSmbTaxBreak 본인 1명, 지방소득세 포함 — y27SeasonTaxArticles.test.ts 가 다시 셈해 견준다.
// 키워드 분업: 이 페이지는 "감면 계산·감면기간·경정청구" 축. 중소 vs 대기업 실수령 비교는
// /company/simulator 소유 — 본문 상호링크만, 해당 콘텐츠 신설 금지.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildToolMetadata } from "@/lib/seo";
import { softwareApplicationLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import CalcTextTable from "@/components/CalcTextTable";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { BadgePercent, Info } from "lucide-react";
import SmbTaxBreakClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";

const FAQ_ITEMS = [
  {
    question: "중소기업 취업자 소득세 감면은 누가 받을 수 있나요?",
    answer:
      "조세특례제한법 30조에 따라 중소기업기본법상 중소기업(시행령에 열거된 업종 한정)에 취업한 청년(근로계약 체결일 현재 만 15~34세, 병역 이행기간 최대 6년 차감), 60세 이상, 장애인, 경력단절자가 대상입니다. 경력단절자는 2025년 3월 14일 이후 취업분부터 남성도 포함되며, 그 전에 취업했다면 종전 경력단절 여성 요건이 적용됩니다. 감면율은 청년 90%, 그 외 70%이며 과세기간당 한도는 200만원입니다. 2026년 12월 22일 공포된 개정법으로 2029년 12월 31일까지 취업(재취업 포함)한 사람에게 적용됩니다. 2027년 소득부터는 사업장이 있는 권역에 따라 청년은 90%를 5년(1권역)·6년(2권역)·7년(3권역)·10년(4권역), 그 외 대상은 70%·75%·80%·90%를 3년간 감면받습니다. 2026년까지 취업한 사람도 2025년 12월 31일 기준으로 감면기간이 끝나지 않았다면 2027년 이후 소득에 새 기준이 적용됩니다(법률 제22152호 부칙 제12조). 권역 범위는 시행령에서 정합니다.",
  },
  {
    question: "감면기간 5년(3년)은 어떻게 세나요? 이직하면 다시 시작되나요?",
    answer:
      "감면을 처음 받은 회사의 취업일부터 청년 5년, 그 외 3년이 되는 날이 속한 달까지입니다. 옮기거나 쉬어도 멈추지 않습니다. 2021년 4월에 취업해 감면받다가 2024년 4월에 다른 중소기업으로 옮겼다면 5년째인 2026년 4월까지입니다. 전 회사에서 감면을 받은 적이 없으면 새 회사 취업일부터 셉니다. 감면받던 청년은 옮길 때 만 35세가 넘었어도 남은 기간을 이어서 받고, 새 회사에 감면신청서를 다시 내야 합니다(국세청 2026년 11월 감면제도 안내). 2027년 소득부터 청년의 기간은 사업장 권역에 따라 5~10년입니다(1권역은 5년 그대로). 2025년 말에 기간이 남아 있던 사람에게도 적용되므로, 보기처럼 2026년에 5년이 끝났어도 2~4권역이면 2027년 소득부터 늘어난 기간까지 다시 감면됩니다(법률 제22152호 부칙 제12조).",
  },
  {
    question: "몇 년째 다니면서 감면을 몰랐습니다. 소급해서 돌려받을 수 있나요?",
    answer:
      "가능합니다. 감면신청서 제출 기한(취업일이 속하는 달의 다음 달 말일)을 넘겼더라도 불이익 규정이 없어 지금 신청할 수 있고, 이미 지나간 연도는 경정청구로 환급받습니다. 연말정산만 한 근로자는 연말정산 세액의 납부기한(보통 다음 해 3월 10일)부터, 종합소득세를 신고한 사람은 신고기한(다음 해 5월 31일)부터 5년 이내에 홈택스에서 청구할 수 있습니다(국세기본법 45조의2). 예를 들어 연말정산으로 끝낸 2021년 귀속분은 2027년 3월 10일까지, 2022년 귀속분은 2028년 3월 10일까지입니다. 다니는 중이면 감면신청서와 회사가 세무서에 낸 대상 명세서 사본을 붙입니다(국세청 2026년 11월 감면제도 안내).",
  },
  {
    question: "계산 결과가 홈택스 연말정산과 왜 다를 수 있나요?",
    answer:
      "이 계산기는 기본 인적공제와 4대보험료 공제만 넣은 근사치입니다. 카드, 월세, 의료비 공제가 있으면 세금이 먼저 줄어 감면으로 아끼는 금액도 작아집니다. 감면을 받으면 근로소득세액공제도 감면 비율만큼 줄어드는데(조세특례제한법 시행령 제27조 제9항), 이 계산기는 이것까지 반영합니다. 연봉 3,000만원 청년은 과세표준 1,583만 4,785원, 산출세액 1,115,218원에서 90%인 1,003,696원을 감면받고, 근로소득세액공제는 613,370원에서 61,337원으로 줄어 결정세액이 50,185원입니다(감면이 없으면 501,848원). 지방소득세까지 한 해 약 49만 7,000원, 5년이면 약 248만원 차이입니다. 표준세액공제 13만원을 고르는 사람은 연봉 2,400만~4,000만원에서 위 표보다 7만원쯤 작거나 11만원쯤 클 수 있습니다.",
  },
  {
    question: "군대를 다녀와서 만 34세가 넘었는데 청년 감면이 되나요?",
    answer:
      "병역 이행기간(현역·상근예비역·의무경찰·사회복무요원 등)은 최대 6년까지 근로계약 체결일 현재 나이에서 빼고 판정합니다. 예를 들어 만 36세라도 군 복무 2년을 빼면 환산 34세로 청년 요건을 충족합니다. 위 계산기의 청년 요건 체크에 나이와 복무 개월을 넣으면 바로 판정됩니다.",
  },
  {
    question: "어떤 회사·업종은 감면을 못 받나요?",
    answer:
      "병원·의원, 금융·보험, 법무·회계·세무 사무소, 주점과 커피 전문점, 일반 학원, 미용실이나 세탁소 같은 개인 서비스업은 중소기업이어도 빠집니다. 국가, 지방자치단체, 공공기관, 지방공기업도 안 됩니다. 통관업, 가상자산 매매·중개업, 부동산 임대업, 동물병원은 2025년 2월 28일 이후 취업한 사람부터 빠집니다. 임원, 최대주주(최대출자자)와 그 배우자·친족, 개인사업체 대표자의 배우자, 일용근로자, 국민연금이나 건강보험료를 낸 기록이 없는 사람(가입 대상이 아닌 사람은 제외)도 받을 수 없습니다. 주된 업종은 회사 급여 담당자에게 확인하세요.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "중소기업 취업자 소득세 감면 계산기",
  // 2026-12-26: 검색 제목만 연봉별 금액으로 — 공유 이미지(name)와 H1 은 그대로다.
  title: "중소기업 소득세 감면, 연봉별로 얼마 줄어드나",
  tagline: "청년 90%·5년 절감액·감면기간·경정청구",
  description:
    "중소기업 소득세 감면, 2029년 취업분까지 연장. 청년 90%·5년, 60세 이상·장애인·경력단절자 70%·3년, 한도 200만원. 연봉 3,000만원 청년 약 50만원, 4,000만원 약 153만원 절감(2026년 귀속).",
  path: "/calc/smb-income-tax-break",
  keywords: [
    "중소기업 소득세 감면",
    "중소기업 취업자 소득세 감면",
    "중소기업 소득세 감면 계산기",
    "청년 소득세 감면 90%",
    "소득세 감면 감면기간",
    "소득세 감면 경정청구",
  ],
});

export default function SmbIncomeTaxBreakPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "중소기업 취업자 소득세 감면 계산기",
            description:
              "조특법 30조 감면세액과 근로소득세액공제 연동 축소를 반영한 연간·감면기간 절감액을 자동 계산합니다.",
            url: "/calc/smb-income-tax-break",
            dateModified: staticRouteLastModified("/calc/smb-income-tax-break"),
          }),
          autoBreadcrumbLd("/calc/smb-income-tax-break", {
            leafName: "중소기업 취업자 소득세 감면 계산기",
          }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <BadgePercent size={12} /> 2029-12-31 취업분까지 연장
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              중소기업 취업자<br className="sm:hidden" /> 소득세 감면 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              청년 <strong className="text-electric">90%·5년</strong> — 연간 절감액과 놓친 연도{" "}
              <strong className="text-electric">경정청구</strong>까지 한 번에
            </p>
          </header>

          <SmbTaxBreakClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">감면율·기간·한도 (조세특례제한법 30조)</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              감면 대상 중소기업에 취업한 청년은 5년 동안 소득세가 90% 줄어, 연봉 3,000만원이면 한 해 <strong>약
              50만원</strong>, 4,000만원이면 <strong>약 153만원</strong>을 덜 냅니다(2026년 귀속, 지방소득세 포함).
              국세청 카카오톡 안내를 받았다면 회사에 <strong>감면신청서</strong>를 내면 되고, 늦게 내도 취업한 날부터 거슬러 적용됩니다.
            </p>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>청년(근로계약 체결일 현재 만 15~34세, 병역기간 최대 6년 차감): <strong>감면율 90% · 5년</strong></li>
              <li>60세 이상·장애인·경력단절자: <strong>감면율 70% · 3년</strong></li>
              <li>감면 한도: <strong>과세기간(1년)당 200만원</strong></li>
              <li>적용기한: <strong>2029년 12월 31일까지 취업(재취업 포함)분</strong> — 개정법 기준</li>
            </ul>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              2026년 12월 22일 공포된 개정법으로 적용기한이 2029년 말까지 3년 늘었습니다. 2027년
              소득부터는 사업장 권역에 따라 <strong>청년은 90%를 5~10년, 그 외 대상은 70~90%를
              3년간</strong> 감면받습니다. 권역은 맨 아래 표에 있습니다. 이 계산기는 2026년
              규정(2027년 1권역과 같음)으로 계산합니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              연봉별로 한 해 줄어드는 세금 (2026년 귀속)
            </h2>
            <CalcTextTable
              head={["연봉", "청년 90%", "60세 이상·장애인·경력단절 70%"]}
              rows={[
                ["2,400만원", "302,526원", "235,298원"],
                ["2,800만원", "396,214원", "308,167원"],
                ["3,000만원", "496,830원", "386,423원"],
                ["3,600만원", "1,065,993원", "829,106원"],
                ["4,000만원", "1,529,548원", "1,201,552원"],
                ["4,500만원", "1,683,104원", "1,654,789원"],
                ["5,000만원", "1,778,971원", "1,778,971원"],
                ["6,000만원", "1,892,889원", "1,892,889원"],
              ]}
            />
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              본인 1명이고 4대보험료 말고 다른 공제가 없을 때, 지방소득세까지 더한 금액입니다. 카드 공제나 부양가족이 있으면 더 작아집니다. 청년은
              연봉 약 3,980만원, 나머지는 약 4,540만원부터 감면 한도 200만원에 걸리고, 감면받은 만큼 근로소득세액공제가 줄어 아끼는 소득세는
              200만원보다 작습니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">감면 대상이 아닌 경우 — 업종·기관·사람</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              회사 규모가 중소기업이어도 <strong>조특법 시행령 27조에 열거된 업종</strong>(제조업·
              도소매업·음식점업·정보통신업 등)을 영위해야 감면 대상입니다. 대표적인 제외
              업종은 <strong>법무·회계·세무 등 전문서비스업, 금융 및 보험업, 병원·의원 등
              보건업</strong>이고, 국가·지방자치단체·공공기관·지방공기업 근무자도 제외됩니다.
              사람 기준으로는 임원, 최대주주(최대출자자)와 그 배우자·직계존비속, 일용근로자가
              제외됩니다.
            </p>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              국세청 안내를 받았다면 이 순서로
            </h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>
                ① <strong>회사에 감면신청서를 냅니다.</strong> 기한은 취업한 다음 달 말일이지만 지나도 받을 수 있습니다. 군대를
                다녀왔으면 병역 기간 증명서를, 전 회사에서 감면받았으면 그 회사 원천징수영수증을 붙입니다
              </li>
              <li>
                ② <strong>회사가 세무서에 대상 명세서를 냅니다.</strong> 신청받은 다음 달 10일까지이고, 그달 월급부터 세금을 덜
                뺍니다
              </li>
              <li>
                ③ <strong>2026년분은 2027년 2월 연말정산에 넣어 달라고 합니다.</strong>
              </li>
              <li>
                ④ <strong>2025년분까지는 경정청구로 돌려받습니다.</strong> 5년 안에 홈택스에서 신청합니다
              </li>
            </ul>
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <InArticleAd />

          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <details key={idx} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 group">
                  <summary className="cursor-pointer font-bold text-navy dark:text-canvas-50 flex items-center justify-between">
                    {item.question}<span className="text-electric group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {/* FAQ 직하 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <GuideMidAd />

          {/* 내부링크 — 광고 아래 배치 */}
          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">이어서 확인하면 좋은 페이지</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  href: "/company/simulator",
                  title: "기업 유형별 실수령 시뮬레이터",
                  desc: "중소기업 vs 대기업 — 연봉·실수령 비교는 여기서",
                },
                {
                  href: "/new-employee-2026",
                  title: "신입 초봉 평균",
                  desc: "중소·중견·대기업, 학력별 초봉",
                },
                {
                  href: "/year-end-tax",
                  title: "연말정산 계산기",
                  desc: "감면 반영 후 13월의 월급 미리 계산",
                },
                {
                  href: "/income-tax-2026",
                  title: "종합소득세 계산기",
                  desc: "8단계 누진세율 — 감면 종료 후 세금 구조",
                },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 hover:border-electric transition-colors block"
                >
                  <div className="font-bold text-navy dark:text-canvas-50">{l.title}</div>
                  <div className="text-xs text-faint-blue mt-1">{l.desc}</div>
                </Link>
              ))}
            </div>
          </section>

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              본 페이지는 조세특례제한법 30조·같은 법 시행령 27조의 2026년
              규정에 따른 참고용 근사 계산입니다. 감면 요건(업종·연령·
              경력단절 요건 등) 판정과 경정청구는 개인별 사실관계에 따라 달라질 수 있으므로,
              최종 확인은 홈택스 또는 세무 전문가 상담을 권합니다.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/smb-income-tax-break" />
        </div>
      </main>
    </>
  );
}
