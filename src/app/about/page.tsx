import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calculator, Database, Shield, ExternalLink, Mail } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import { breadcrumbLd, organizationLd } from "@/lib/structuredData";
import { SALARY_MODEL_2026 } from "@/lib/salaryModelContent";
import { CURRENT_RATE_LABELS } from "@/config/currentRates";
// 부활 팩 P2-A (운영자 승인 2026-08-31) — 무광고 색인 페이지 0→2유닛
import { GuideMidAd, HomeTopAd } from "@/components/AdPlacement";

export const metadata: Metadata = buildPageMetadata({
 title: "머니샐러리 소개 - 데이터 출처와 운영 원칙",
 description:
 "머니샐러리의 운영자, 계산 기준과 공식 출처, 회사 연봉 추정 방법, 정보 수정 원칙을 안내합니다. 연봉·세금 계산의 가정과 한계를 확인하세요.",
 path: "/about",
 keywords: ["머니샐러리", "About", "사이트 소개", "데이터 출처"],
});

const DATA_SOURCES = [
 {
 name: "국세청 — 근로소득 원천징수 안내",
 url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7862&mi=6583",
 description: "실제 월 급여에 적용하는 근로소득 간이세액표 안내",
 },
 {
 name: "국민연금공단",
 url: "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0095M0.do",
 description: `국민연금 보험료율 (${CURRENT_RATE_LABELS.pension})`,
 },
 {
 // 공단의 종전 링크는 사진 뉴스 목록이었고, 공단 보험료 안내 페이지는 2024년 요율에 머물러 있어 요율이 적힌 조문으로 연결한다(2026-12-25 확인).
 name: "국가법령정보센터",
 url: "https://www.law.go.kr/법령/국민건강보험법시행령/제44조",
 description: `건강보험 요율 (${CURRENT_RATE_LABELS.health}) 근거 조문`,
 },
 {
 name: "근로복지공단",
 // 종전 insrcmprt.jsp 는 공단 오류 화면으로 바뀌었다 → 고용·산재 보험료율 표(2026-12-25 확인).
 url: "https://www.comwel.or.kr/comwel/paym/paym/tari.jsp",
 description: `고용보험 요율 (${CURRENT_RATE_LABELS.employment})`,
 },
];

const PRINCIPLES = [
 {
 icon: Calculator,
 title: "적용 기준 확인",
 body:
 "계산에 쓰는 연도와 요율, 공제 가정을 안내합니다. 정부의 발표·예산안과 실제 시행 중인 제도를 구분하고, 변경 근거를 확인해 반영합니다.",
 },
 {
 icon: Database,
 title: "출처와 추정 구분",
 body:
 "세율과 보험료는 관계 기관 자료를 기준으로 확인합니다. 회사 연봉의 자체 추정치, 사업보고서의 평균 급여, 사용자가 넣은 가정은 서로 구분합니다.",
 },
 {
 icon: Shield,
 title: "개인정보 수집 최소화",
 body:
 "계산은 기본적으로 브라우저에서 처리합니다. 비공개 문의를 보내면 문의 내용과 선택 이메일을 서버에 저장합니다. 공유 링크·광고·분석의 정보 처리는 개인정보 처리방침에 안내합니다.",
 },
];

export default function AboutPage() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 organizationLd(),
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "사이트 소개", path: "/about" },
 ]),
 ]}
 />

 <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs mb-6">
 About 머니샐러리
 </p>
 <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-navy mb-6">
 직장인의 금융 의사결정을<br />
 <span className="text-electric">데이터로 돕습니다</span>
 </h1>
 <p className="text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 머니샐러리는 연봉 실수령액과 세금, 회사별 급여 정보를 살펴보는 무료 사이트입니다.
 계산에 사용한 기준과 출처, 추정의 한계를 함께 안내해
 직장인이 자신의 소득을 비교하고 이해할 수 있도록 돕습니다.
 </p>
 </div>

 {/* 운영자 소개 — E-A-T 신호 */}
 <section className="mb-16 p-8 bg-white border border-canvas-200 rounded-2xl">
 <h2 className="text-xl font-black text-navy mb-4">운영자 소개</h2>
 <p className="text-sm text-muted-blue leading-relaxed mb-3">
 머니샐러리는 <strong className="text-navy">현직 직장인 1인이 운영</strong>하는
 무료 정보 사이트입니다(광고 수익으로 운영비를 충당합니다). &quot;매년 바뀌는 세법과 4대보험 요율을 직접 계산해 비교하고 싶다&quot;는
 본인의 필요에서 출발해, 같은 고민을 가진 직장인을 위해 공개 운영하고 있습니다.
 </p>
 <p className="text-sm text-muted-blue leading-relaxed">
 세무사·노무사·금융기관의 자문 없이 1인이 운영하는 사이트 특성상,
 세금·보험료 계산은 <strong className="text-navy">국세청·4대보험 공단의 공식 자료</strong>를
 1차 출처로 확인합니다. 회사 급여와 미래 전망에는 아래에 설명한 추정이 포함됩니다. 실제 납세·금융 의사결정에는 공식 출처와
 전문가 상담을 함께 권장드립니다.
 </p>
 </section>

 {/* 운영 원칙 */}
 <section className="mb-16">
 <h2 className="text-2xl font-black text-navy mb-8">운영 원칙</h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 {PRINCIPLES.map(({ icon: Icon, title, body }) => (
 <div key={title} className="p-6 bg-white rounded-2xl border border-canvas-200">
 <div className="w-10 h-10 rounded-xl bg-electric-10 flex items-center justify-center mb-4">
 <Icon className="w-5 h-5 text-electric" />
 </div>
 <h3 className="font-black text-navy text-lg mb-2">{title}</h3>
 <p className="text-sm text-muted-blue leading-relaxed">{body}</p>
 </div>
 ))}
 </div>
 </section>

 <section id="salary-calculation-method" className="ms-surface mb-16 p-6 sm:p-8" aria-labelledby="salary-method-title">
 <h2 id="salary-method-title" className="mb-4 text-xl font-semibold text-foreground">연봉 실수령액 계산 기준</h2>
 <div className="space-y-4 text-sm leading-7 text-muted-foreground">
 <p>
 2026년 연봉 계산기와 연봉표의 기본 예시는 <strong className="text-foreground">{SALARY_MODEL_2026.defaultConditions}</strong> 조건입니다.
 세전 연봉을 12로 나누어 월 급여를 계산하며, 실제 상여금 지급월이나 입사월의 급여를 따로 재현하지 않습니다.
 </p>
 <ol className="list-decimal space-y-2 pl-5">
 <li>입력한 연봉과 비과세 금액으로 근로자 부담 보험료를 추정합니다.</li>
 <li>월 급여에서 비과세를 뺀 월급여액과 공제대상가족 수로 근로소득 간이세액표(소득세법 시행령 별표2, 2026년 3월 1일 지급분부터)의 월 소득세를 찾습니다. 표에는 근로소득공제·기본공제·연금보험료공제, 건강·고용보험료 등 특별소득공제와 특별세액공제 일부, 근로소득세액공제가 반영돼 있습니다.</li>
 <li>8세 이상 20세 이하 자녀 수에 따라 표에 정해진 금액을 빼고, 월 소득세의 10%인 지방소득세와 보험료를 합해 공제합니다.</li>
 <li>홈 계산기의 장애인·경로우대 추가공제와 중소기업 청년 감면은 간이세액표에 없는 항목이라, 같은 표 산식에 공제·감면을 더한 추정치로 보여 줍니다.</li>
 </ol>
 <p><strong className="text-foreground">{SALARY_MODEL_2026.incomeTaxMethod}</strong> {SALARY_MODEL_2026.limitation}</p>
 <p>
 현재 2026년 모형의 국민연금 상·하한은 2026년 7월~2027년 6월 기준입니다.
 과거 지급월별 보험료 고지나 정산액을 계산하는 기능은 제공하지 않습니다.
 다른 연도의 표는 해당 페이지의 적용 기준도 함께 확인해 주세요.
 </p>
 <p>
 실제 매월 급여의 원천징수 방법은{" "}
 <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7862&mi=6583" target="_blank" rel="noopener noreferrer" className="font-medium text-link underline underline-offset-4">국세청 근로소득 간이세액표 안내</a>에서 확인할 수 있습니다.
 </p>
 <Link href="/#calculator-section" className="ms-button ms-button-secondary">내 조건으로 연봉 계산하기</Link>
 </div>
 </section>

 {/* 데이터 출처 */}
 <section className="mb-16">
 <h2 className="text-2xl font-black text-navy mb-2">데이터 출처</h2>
 <p className="text-sm text-faint-blue mb-8">
 세금·사회보험 기준을 확인하는 주요 기관입니다. 개별 글의 출처와 적용 시점도 함께 확인해 주세요.
 </p>
 <div className="space-y-3">
 {DATA_SOURCES.map((source) => (
 <a
 key={source.url}
 href={source.url}
 target="_blank"
 rel="noopener noreferrer"
 className="group flex items-center justify-between p-5 bg-white rounded-2xl border border-canvas-200 hover:border-electric transition-colors"
 >
 <div>
 <p className="font-bold text-navy text-sm group-hover:text-electric transition-colors">
 {source.name}
 </p>
 <p className="text-xs text-faint-blue mt-1">{source.description}</p>
 </div>
 <ExternalLink className="w-4 h-4 text-faint-blue group-hover:text-electric transition-colors" />
 </a>
 ))}
 </div>
 </section>

 {/* 부활 팩 P2-A (운영자 승인 2026-08-31): 본문 중간 유닛 */}
 <div className="mb-16">
 <GuideMidAd />
 </div>

 {/* 회사 연봉 데이터 산출 방법론 — 실명 기업 DB·순위의 법적 방어 핵심 */}
 <section className="mb-16 p-8 bg-white border border-canvas-200 rounded-2xl">
 <h2 className="text-xl font-black text-navy mb-4">회사 연봉 데이터는 어떻게 산출하나요?</h2>
 <div className="space-y-4 text-sm text-muted-blue leading-relaxed">
 <p>
 회사별 연봉 데이터베이스의 직급별 기본급과 성과급 예시는{" "}
 <strong className="text-navy">공개된 정보(채용 공고, 사업보고서·감사보고서의
 직원 평균 급여, 언론 보도, 공개 커뮤니티의 후기 등)를 종합해 산출한 자체
 추정치</strong>입니다. 해당 기업이 공식적으로 발표·확인한 수치가 아닙니다.
 </p>
 <p>
 별도로 출처와 사업연도를 표시한 <strong className="text-navy">직원 평균 급여</strong>는
 공시 자료 또는 공시의 급여 총액과 인원으로 산정한 값입니다. 신입 기본급이나
 개인의 제안 연봉과는 대상·산정 범위가 다릅니다. 각 항목의 출처, 연도,
 성과급 포함 여부와 산정 설명을 확인해 주세요.
 </p>
 <p>
 이 데이터는 특정 기업의 실제 처우를 보장하거나, 기업의 우열을 평가·단정하기
 위한 것이 아니라, 구직자·직장인의 일반적인 참고를 돕기 위한 정보 제공 목적으로만
 제공됩니다. 직급·연차·개인 성과·협상 결과에 따라 실제 연봉은 크게 달라질 수
 있습니다.
 </p>
 <p>
 게재된 수치에 사실과 다른 부분이 있다면{" "}
 <strong className="text-navy">정정 요청을 받는 즉시 신속하게 검토·반영</strong>
 합니다. 잘못된 정보를 고의로 유지하지 않으며, 기업·개인의 명예를 훼손할 의도가
 전혀 없습니다.
 </p>
 </div>
 </section>

 <section className="mb-16 p-8 bg-white border border-canvas-200 rounded-2xl" aria-labelledby="editorial-method">
 <h2 id="editorial-method" className="text-xl font-black text-navy mb-4">정보를 확인하고 수정하는 기준</h2>
 <ul className="list-disc pl-5 space-y-3 text-sm text-muted-blue leading-relaxed">
 <li>제도 설명은 법령·관계 기관의 발표를 먼저 확인합니다. 발표일, 신청 기한, 시행일이 다르면 구분해 안내합니다.</li>
 <li>계산 예시는 세전·세후, 연·월 단위, 부양가족 등 결과에 영향을 주는 가정을 함께 표시합니다. 예상액을 지급 확정액으로 안내하지 않습니다.</li>
 <li>가이드의 발행일은 보존하고, 본문·계산 기준·출처를 실질적으로 바꾼 경우 수정일을 별도로 표시합니다. 날짜만 바꾸어 새 정보처럼 보이게 하지 않습니다.</li>
 <li>오류 제보는 근거를 확인해 수정합니다. 정정 요청은 아래 비공개 문의로 보내 주세요. 공개 댓글은 운영하지 않습니다.</li>
 </ul>
 <p className="mt-4 text-xs text-faint-blue">이 안내 수정일: <time dateTime="2026-09-10">2026년 9월 10일</time></p>
 </section>

 {/* 책임 한계 */}
 <section className="mb-16 p-8 bg-white border border-canvas-200 rounded-2xl">
 <h2 className="text-xl font-black text-navy mb-4">책임 한계</h2>
 <p className="text-sm text-muted-blue leading-relaxed">
 머니샐러리의 모든 계산 결과는 일반적인 참고 자료입니다.
 실제 납세액은 개인별 소득공제·세액공제 항목, 부양가족 구성,
 회사별 비과세 항목 등에 따라 다를 수 있습니다.
 정확한 세무 의사결정은 국세청 홈택스 또는 세무 전문가와 상담하시기를
 권장드립니다.
 </p>
 </section>

 {/* 정정·제보 정책 */}
 <section className="text-center">
 <h2 className="text-2xl font-black text-navy mb-4">정정 요청·오류 제보</h2>
 <p className="text-sm text-muted-blue mb-6 max-w-xl mx-auto leading-relaxed">
 게재된 계산식·세율·회사 연봉 데이터에 오류가 있거나, 본인 또는 소속 기업과
 관련해 정정이 필요한 내용이 있다면 제보해 주세요. 근거를 확인해{" "}
 <strong className="text-navy">필요한 정정·반영을 검토</strong>하며, 합당한 삭제
 요청에도 성실히 응합니다. 자세한 처리 기준은 이용약관을 참고해 주세요.
 </p>
 <div className="flex items-center justify-center gap-3 flex-wrap">
 <Link
 href="/contact?source=about&type=data_correction"
 className="inline-flex items-center gap-2 px-6 py-3 bg-electric text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
 >
 <Shield className="w-4 h-4" />
 비공개 정정 요청 보내기
 </Link>
 <Link
 href="/qna"
 className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-canvas-200 text-navy rounded-xl font-bold hover:border-electric transition-colors"
 >
 <Mail className="w-4 h-4" />
 자주 묻는 질문
 </Link>
 </div>
 </section>

 {/* 부활 팩 P2-A (운영자 승인 2026-08-31): 페이지 끝 유닛 */}
 <div className="mt-12">
 <HomeTopAd />
 </div>
 {/* 공유 버튼 — 마지막 광고 아래(하이드레이션 뒤에 나타나도 광고가 밀리지 않게, OF4 A1). 광고 위로 되돌리지 말 것. */}
 <ShareSection contentType="page" className="mt-12" />

 {/* 운영자 승인 2026-09-27: 공식 발표 해설(트렌드 브리프) 작성 방식 고지 — '정보를 확인하고 수정하는 기준'의 보충.
     그 절은 이 페이지 끝 광고보다 위에 있어 거기에 넣으면 모든 폭에서 광고가 아래로 밀리므로, 광고 높이를 바꾸지
     않도록 페이지 끝 광고 아래에 둔다(docs/trend-publishing-runbook.md §0). */}
 <p className="mt-12 text-sm text-muted-blue leading-relaxed max-w-xl mx-auto text-center">
 공식 발표 해설은 공식 자료를 바탕으로 자동화·AI 보조로 작성하고, 자동 검사 후 운영자 승인으로 게시합니다.
 </p>

 <div className="mt-16 pt-8 border-t border-canvas-200 text-center text-xs text-faint-blue">
 <p>© {new Date().getFullYear()} 머니샐러리 — 모든 콘텐츠는 정보 제공 목적입니다.</p>
 <div className="flex items-center justify-center gap-3 mt-3">
 <Link href="/privacy" className="hover:text-electric">개인정보 처리방침</Link>
 <span>·</span>
 <Link href="/terms" className="hover:text-electric">이용약관</Link>
 </div>
 </div>
 </div>
 </main>
 );
}
