"use client";

// 회사 상세의 첫 화면부터 복지까지. 세후 금액·분류 배지·직급 계단은 서버(companyBody.ts)가 셈해 numbers 로 넘긴다 —
// 세액표와 분류 보정표를 방문자에게 보내지 않는다(2026-12-27). 누르는 것은 공유 단추, 즐겨찾기, 직급 계단(SalaryLadder)이다.
import type { ReactNode } from "react";
import type { CompanyProfile } from "@/types/company";
import Link from "@/components/AppLink";
import { vars } from "@/components/motion/RowBar";
import type { BodyCompany, BodyNumbers } from "./companyBody";
import SalaryLadder from "./SalaryLadder";
import {
 Briefcase,
 Clock,
 Heart,
 DollarSign,
 Trophy,
 Zap,
 Car,
 TrendingUp,
 ArrowRight,
 ShieldCheck
} from "lucide-react";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { CalcResultAd } from "@/components/AdPlacement";
import { formatManwonShort } from "@/lib/manwonFormat";
import "../looks.css";

// 근무 형태 — 영문 enum(OFFICE 등) raw 노출 방지. 세 라벨 모두 종전 영문 대문자보다 좁다(광고 위).
const REMOTE_LABEL_KO: Record<CompanyProfile["workLife"]["remoteWork"]["policy"], string> = {
 office: "출근",
 hybrid: "혼합형",
 remote: "재택",
};

export default function CompanyDetailClient({ company, art, numbers, summary, publicCards, entryHref, bonusHref }: {
 company: BodyCompany;
 /** 서버가 그린 업종 그림(<Art />) — 그림 주소 표를 방문자에게 보내지 않는다 */
 art?: ReactNode;
 numbers: BodyNumbers;
 summary?: ReactNode;
 /** 급여 공시를 옮긴 공공기관(src/data/publicPay.ts)만 — 맨 위 네 칸을 신입 초임·평균보수·평균 근속·성과급 공시값으로 바꾼다. 칸 수와 구조는 같다 */
 publicCards?: readonly { label: string; value: string; sub: string }[];
 /** 첫 칸(신입 총보상)과 인센티브 칸이 이어 주는 쪽 — 같은 금액의 세후 쪽, 그 회사 성과급 계산기. 없으면 링크 없이 그린다.
     칸의 크기는 그대로다(2026-12-26): 회사 쪽 방문자 가운데 다음 쪽으로 가는 사람이 4~5%뿐이었고, 첫 화면에는 누를 것이 없었다. */
 entryHref?: string;
 bonusHref?: string;
}) {
 // The same withholding-table take-home engine as the salary comparison; this is a fixed savings scenario.
 const monthlyNetIncome = numbers.monthlyNet;
 const monthsToGoal = monthlyNetIncome > 0 ? Math.ceil(60_000_000 / (monthlyNetIncome * 0.5)) : null;
 // 인센티브가 없는 것으로 추정한 회사 가운데 주식(RSU)을 주는 곳(쿠팡·테슬라·아마존 — companyPay/below04.ts)은 '현금 중심'이 아니다(2026-12-27). 두 글 모두 종전보다 넓지 않다
 const paysStock = company.salary.entry.stock?.type === "RSU";

 return (
 <main className="w-full min-h-screen bg-background pb-20">
 {/* Hero Header */}
 <header className="border-b border-border bg-card py-8 firm-py-12">
 <div className="ms-page relative flex flex-col items-start gap-5 md:flex-row md:gap-6">
 {/* 업종 그림(2027-01-01 운영자 요청) — 종전 회사 첫 글자 상자의 56px 자리 그대로다. 그림만 상자 밖으로 조금 크게 보인다 */}
 <div data-ms-enter="pop" className="relative h-14 w-14 shrink-0" aria-hidden="true">
 {art}
 </div>
 {/* 휴대폰에서는 분류 배지를 위 줄(업종 그림 오른쪽 빈자리)에 둔다(2026-12-25). 제목 옆에 두면 웹 글꼴이 도착하는 순간
     배지가 다음 줄 → 제목 옆으로 튀면서 화면 전체 밀림(CLS)이 0.2 까지 커졌다. 제목·아래 광고의 높이는 같거나 줄어든다. */}
 <div data-ms-enter="each" className="relative min-w-0">
 {/* 이 줄은 상자째로 움직이지 않는다 — 배지의 기준 자리가 위 상자라, 제목과 배지가 따로 자리 잡는다 */}
 <div data-ms-enter="each" className="mb-4 flex flex-wrap items-center gap-3">
 <h1 className="ms-title">{`${company.name.ko} 연봉 2026`}</h1>
 <span className="absolute left-[4.25rem] top-[-3.9375rem] whitespace-nowrap md:static rounded-lg border border-border bg-secondary px-2.5 py-1 text-sm font-medium text-foreground">
 {numbers.tier}
 </span>
 </div>
 <p className="ms-description max-w-3xl">{company.description}</p>
 <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">공시 자료와 머니샐러리 DB의 추정값을 구분해 확인하세요. 회사 평균과 개인의 계약 연봉은 다를 수 있습니다.</p>
 </div>
 {/* 공유와 즐겨찾기는 첫 줄의 오른쪽 빈자리에 — 이 쪽에 온 사람이 묻는 금액 네 칸이 68px 위로 올라와 작은 휴대폰에서도 첫 화면에 든다(2026-12-28).
     카카오톡·주소 복사까지 있는 줄은 마지막 광고 아래(AutoShareSection)에 있다 */}
 <div className="absolute right-[var(--page-gutter)] top-1.5 flex items-center gap-2 md:top-0">
 <ShareButtons
 variant="compact"
 title={`${company.name.ko} 연봉 및 기업 정보 | Moneysalary`}
 description={`${company.name.ko}의 신입 초봉, 평균 연봉, 복지 정보를 확인하세요.`}
 />
 {/* 재방문 루프 — 회사 페이지가 즐겨찾기 효과 최대 지점 ("{회사명} 연봉" 재검색 대체) */}
 <FavoritesButton variant="icon" title={`${company.name.ko} 연봉`} className="flex items-center justify-center border border-canvas bg-canvas-dark" />
 </div>
 </div>
 </header>

 <div className="page-width relative space-y-8 pt-8">
 {/* Quick Stats Grid — 휴대폰은 2×2(2026-12-25). 한 줄에 하나씩 쌓으면 600px 을 차지해 연봉표와 첫 광고가 멀어진다 */}
 <div data-msy-module="company-top-cards" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
 {publicCards ? publicCards.map((card, i) => (
 <StatCard key={card.label} icon={[DollarSign, Trophy, Clock, Zap][i]} color={i === 2 ? "text-electric" : "text-primary"} {...card} />
 )) : (
 <>
 <StatCard
 icon={DollarSign}
 label="신입 총보상 추정"
 value={formatManwonShort((company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0)) / 10000)}
 sub={entryHref ? `세후 월 약 ${Math.round(monthlyNetIncome / 10_000).toLocaleString("ko-KR")}만원` : "기본급 + 평균 인센티브 추정"}
 color="text-primary"
 href={entryHref}
 go={Boolean(entryHref)}
 />
 {/* 공시된 평균이 있으면 추정 옆에 바로 — 종전에는 이 숫자가 광고 둘을 지나 다섯 화면 아래에만 있었다(2026-12-28).
     문화 참고 점수는 아래 '조직 문화' 카드로 갔다. 공시가 없는 회사는 종전 칸 그대로다 */}
 {numbers.average ? (
 <StatCard icon={ShieldCheck} label="직원 평균 연봉" value={formatManwonShort(numbers.average.manwon)} sub={numbers.average.basis} color="text-primary" />
 ) : (
 <StatCard icon={Trophy} label="문화 참고 지표" value={`${company.culture.score}/10`} sub="참고용 추정값" color="text-primary" />
 )}
 <StatCard
 icon={Clock}
 label="참고 근무 시간"
 value={`${company.workLife.weeklyHours.real}시간`}
 sub={`계약 ${company.workLife.weeklyHours.contract}시간 대비`}
 color="text-electric"
 />
 <StatCard
 icon={Zap}
 label={numbers.bonus ? "최근 성과급" : "인센티브 범위"}
 value={numbers.bonus?.value ?? company.incentiveCard?.value ?? (company.salary.entry.incentive.max > 0 ? `최대 ${company.salary.entry.incentive.max}%` : paysStock ? "주식 보상 별도" : "현금 중심 보상")}
 sub={numbers.bonus?.sub ?? company.incentiveCard?.sub ?? (company.salary.entry.incentive.max > 0 ? "연봉 대비 비율" : paysStock ? "추정 연봉에는 넣지 않음" : "별도 인센티브 없이 연봉 중심 책정")}
 color="text-primary"
 href={bonusHref}
 arrow
 />
 </>
 )}
 </div>

 {/* Quick Stats 직후 첫 광고 — 회사명 검색 의도 정점 */}
 <CalcResultAd />

 {/* 회사 전용 요약(현재 삼성전자만, page.tsx 가 넘김) — 9/9 에 첫 광고 위(Quick Stats 앞)로 들어갔던 블록을 광고 바로 아래로 내렸다
     (2026-10-05 운영자 승인 #6). space-y-8 이라 광고 아래 32px, 테두리·안쪽 여백 뒤에 링크가 있다. 광고 위로 되돌리지 말 것.
     사명 안내(현재 LIG넥스원만)는 여기에 두지 않는다 — 여기는 K1 회사 상단 광고보다 위라 K1 과 그 아래 광고를 밀었다.
     page.tsx 가 K1 아래·연봉표 위에 렌더한다(2026-11-01 운영자 승인 B11). 이 자리로 되돌리지 말 것. */}
 {summary}

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
 {/* Left Column: Charts & Analysis */}
 <div className="lg:col-span-2 space-y-8">
 {/* Salary Progression Chart */}
 <section className="bg-card border border-border rounded-2xl p-6 shadow-lg">
 <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
 <TrendingUp className="w-5 h-5 text-primary" />
 커리어 연봉 로드맵
 </h2>
 {/* 상자 높이 300px 은 종전 그래프와 같다(아래에 광고가 있다) */}
 <div className="h-[300px] w-full">
 <SalaryLadder steps={numbers.ladder} />
 </div>
 {/* 견줄 회사를 고르는 쪽으로 — 이 회사를 고른 채로 연다. 종전 한 줄(20px)의 오른쪽 빈자리다(아래에 광고가 있다) */}
 <p className="firm-ladder-foot mt-4 text-sm text-muted-foreground">
 {publicCards ? "* 신입·임원은 공시, 나머지는 추정치입니다." : "* 기본급 + 성과급 평균 추정치입니다."}
 <Link href={`/company/compare#${company.id}`} className="-my-3 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg font-semibold text-link">다른 회사와 비교<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
 </p>
 </section>

 {/* Life Simulator — data-msy-module: /car-loan 후속 링크 위임 클릭 계측(속성만) */}
 <section data-msy-module="company-savings-goal" data-ms-scene="" className="ms-surface ms-panel">
 <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
 <Car className="w-5 h-5" />
 목표 금액 모으기
 </h2>
 <div className="relative z-10">
 <p className="mb-6 text-base leading-7 text-muted-foreground">
 신입 영끌 연봉으로 계산한 월 실수령 추정액의 <span className="whitespace-nowrap">50%를</span> 저축한다면,<br />
 <span className="font-semibold text-foreground">목표 6,000만원</span>까지 얼마나 걸릴까요?
 </p>
 <div className="flex items-baseline gap-2">
 <span data-ms-count="" className="text-4xl font-bold tabular-nums text-link">
 {monthsToGoal === null ? "—" : monthsToGoal.toLocaleString("ko-KR")}
 </span>
 <span className="text-xl font-bold">개월</span>
 {monthsToGoal !== null && <YearBar months={monthsToGoal} />}
 </div>
 <p className="mt-3 text-sm text-muted-foreground">
 {monthsToGoal === null ? "급여 자료를 확인해 주세요." : `(약 ${Math.max(1, Math.round(monthsToGoal / 12))}년 · 현재 저축액 0원, 이자·물가 변화 제외)`}
 </p>
 <p className="mt-3 text-sm leading-6 text-muted-foreground">
 본인 1명·자녀 0명·월 비과세 20만원, 소득세는 근로소득 간이세액표 기준의 간이 추정입니다.
 성과급도 12개월에 나눠 받는 가정이므로 실제 월급·지급 시점과 다릅니다.
 </p>
 <Link
 href="/car-loan"
 className="ms-button ms-button-secondary mt-5 text-sm"
 >
 자동차 할부 상환액 비교하기
 <ArrowRight className="w-4 h-4" aria-hidden />
 </Link>
 </div>
 </section>
 </div>

 {/* Right Column: Details */}
 <div className="space-y-6">
 {/* Culture & WorkLife */}
 <section className="bg-card border border-border rounded-2xl p-6 shadow-lg">
 <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
 <Heart className="w-5 h-5 text-electric" />
 조직 문화 & 워라밸
 </h2>

 <div className="space-y-4">
 <div>
 <p className="flex justify-between gap-2 text-sm text-muted-foreground mb-1">근무 형태{numbers.average && <span>문화 참고 점수 <b className="font-semibold tabular-nums text-foreground">{company.culture.score}/10</b></span>}</p>
 <div className="flex items-center gap-2">
 <span className={`shrink-0 whitespace-nowrap px-2 py-1 rounded text-xs font-bold ${company.workLife.remoteWork.policy === 'remote' ? 'bg-primary/5 text-primary' :
 company.workLife.remoteWork.policy === 'hybrid' ? 'bg-canvas-dark text-electric' :
 'bg-canvas-dark text-muted-blue'
 }`}>
 {REMOTE_LABEL_KO[company.workLife.remoteWork.policy]}
 </span>
 <span className="text-sm">{company.workLife.remoteWork.description}</span>
 </div>
 </div>

 <div>
 <p className="text-sm text-muted-foreground mb-1">키워드</p>
 <div className="flex flex-wrap gap-2">
 {company.culture.keywords.map(k => (
 <span key={k} className="px-2 py-1 bg-secondary rounded-full text-xs font-medium">
 #{k}
 </span>
 ))}
 </div>
 </div>

 <div className="pt-4 border-t border-border">
 <div className="grid grid-cols-2 gap-4">
 <div>
 <p className="mb-2 text-sm font-semibold text-foreground">장점으로 기록된 항목</p>
 <ul className="text-xs space-y-1 text-muted-foreground">
 {company.culture.pros.map(p => <li key={p}>• {p}</li>)}
 </ul>
 </div>
 <div>
 <p className="mb-2 text-sm font-semibold text-foreground">확인이 필요한 항목</p>
 <ul className="text-xs space-y-1 text-muted-foreground">
 {company.culture.cons.map(c => <li key={c}>• {c}</li>)}
 </ul>
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* Benefits */}
 <section className="bg-card border border-border rounded-2xl p-6 shadow-lg">
 <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
 <Briefcase className="w-5 h-5 text-primary" />
 주요 복지
 </h2>
 <div className="space-y-3">
 {company.benefits.map((benefit, idx) => (
 <div key={idx} className="flex gap-3 items-start">
 <div className="w-1 h-1 mt-2 rounded-full bg-primary flex-shrink-0" />
 <div>
 <p className="text-sm font-bold">{benefit.title}</p>
 <p className="text-xs text-muted-foreground">{benefit.description}</p>
 </div>
 </div>
 ))}
 </div>
 </section>
 </div>
 </div>
 </div>
 </main>
 );
}

/** 한 칸이 한 해이고 앞에서부터 찬다. 개월 수 오른쪽 빈자리, 그 줄의 높이(40px) 안에 있다 */
function YearBar({ months }: { months: number }) {
 const years = Math.min(12, Math.ceil(months / 12));
 return (
 <span aria-hidden="true" className="ml-auto flex w-[46%] max-w-60 gap-1 self-center">
 {Array.from({ length: years }, (_, year) => (
 <span key={year} className="relative flex-1">
 <span className="relative block h-2 overflow-hidden rounded-full bg-primary/15">
 <span className="absolute inset-y-0 left-0 overflow-hidden rounded-full" style={{ ...vars(months / 12 - year, year * 3), width: "calc(var(--v) * 100%)" }}><i data-ms-run="" className="absolute inset-0 rounded-full bg-primary" /></span>
 </span>
 {years <= 5 && <span className="absolute inset-x-0 top-full whitespace-nowrap pt-0.5 text-center text-[11px] leading-4 text-muted-foreground">{`${year + 1}년`}</span>}
 </span>
 ))}
 </span>
 );
}

function StatCard({ icon: Icon, label, value, sub, color, href, arrow, go }: {
 icon: React.ElementType;
 label: string;
 value: string;
 sub: string;
 color: string;
 href?: string;
 /** 누를 수 있는 칸이라는 표시 — 글자가 두 줄이 되지 않는 폭에서만 */
 arrow?: boolean;
 /** 아래 글이 링크의 이름이다 — 뒤에 "보기"를 붙인다 */
 go?: boolean;
}) {
 const body = (
 <>
 <div className="mb-1.5 flex items-center gap-1.5 sm:mb-2 sm:gap-3">
 <div className={`shrink-0 rounded-lg max-[359px]:hidden sm:bg-secondary sm:p-2 ${color}`}>
 <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
 </div>
 <span className="text-[13px] font-medium leading-5 text-muted-foreground sm:text-sm">{label}</span>
 {href && arrow && <ArrowRight className="ml-auto hidden h-3.5 w-3.5 shrink-0 text-link min-[390px]:block md:hidden lg:block" aria-hidden="true" />}
 </div>
 <p data-ms-count="" className="text-xl font-black tracking-tight sm:text-2xl">{value}</p>
 {/* 가장 좁은 휴대폰에서는 "보기"를 화면에서만 뺀다 — 두 글자가 한 줄을 더 쓰지 않게 */}
 <p className={href && !arrow ? "mt-1 text-xs text-link" : "text-xs text-muted-foreground mt-1"}>{go ? <>{sub}<span className="max-[359px]:sr-only"> 보기</span></> : sub}</p>
 </>
 );
 return href ? (
 <Link href={href} className="ms-surface block p-4 transition-colors firm-border-link sm:p-5">{body}</Link>
 ) : (
 <div className="ms-surface p-4 sm:p-5">{body}</div>
 );
}
