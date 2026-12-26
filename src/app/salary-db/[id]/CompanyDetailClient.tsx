// 회사 상세의 첫 화면부터 복지까지 — 서버 컴포넌트 (2026-12-27, 파일 이름은 종전 그대로).
// 종전에는 통째로 클라이언트 컴포넌트라 세액표·분류 보정표까지 방문자가 받았다. 이제 누르는 것만 작은 조각이다:
// 공유 단추, 즐겨찾기, 직급 계단(SalaryLadder), 광고 자리.
import type { ReactNode } from "react";
import type { CompanyProfile, JobLevel } from "@/types/company";
import Link from "@/components/AppLink";
import { vars } from "@/components/motion/RowBar";
import SalaryLadder, { type LadderStep } from "./SalaryLadder";
import {
 Briefcase,
 Clock,
 Heart,
 DollarSign,
 Trophy,
 Zap,
 Car,
 TrendingUp,
 ArrowRight
} from "lucide-react";
import ShareButtons from "@/components/ShareButtons";
import FavoritesButton from "@/components/FavoritesButton";
import { CalcResultAd } from "@/components/AdPlacement";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { salaryReportHref } from "@/lib/salaryRedirect";
import { displayTierBadge } from "@/lib/companyDisplayTier";
import { formatManwonShort } from "@/lib/manwonFormat";

// 원 → "7,200만원"·"1억 6,000만원" (다섯 자리 만원은 읽기 어렵다)

// 히어로 배지 — 영문 enum(CONGLOMERATE 등) raw 노출 방지 한글 매핑
// (SalaryDbClient 의 TIER_LABEL 과 동일 규칙)
const TIER_LABEL_KO: Record<string, string> = {
 conglomerate: "대기업",
 unicorn: "유니콘",
 startup: "스타트업",
 foreign: "외국계",
 public: "공기업",
};

// 근무 형태 — 영문 enum(OFFICE 등) raw 노출 방지. 세 라벨 모두 종전 영문 대문자보다 좁다(광고 위).
const REMOTE_LABEL_KO: Record<CompanyProfile["workLife"]["remoteWork"]["policy"], string> = {
 office: "출근",
 hybrid: "혼합형",
 remote: "재택",
};

/** 360~447px: 즐겨찾기를 공유 단추와 같은 44px 동그라미로(글자는 화면 읽기 도구가 그대로 읽는다) */
const STAR_ONLY =
 "min-[360px]:max-[447px]:h-11 min-[360px]:max-[447px]:w-11 min-[360px]:max-[447px]:justify-center min-[360px]:max-[447px]:gap-0 min-[360px]:max-[447px]:rounded-full min-[360px]:max-[447px]:p-0 min-[360px]:max-[447px]:text-[0px]";

const LADDER_LEVELS: readonly { key: JobLevel; name: string; years: string }[] = [
 { key: "entry", name: "신입", years: "1~2년차" },
 { key: "junior", name: "주니어", years: "3~5년차" },
 { key: "senior", name: "시니어", years: "6~10년차" },
 { key: "lead", name: "리드", years: "11~15년차" },
 { key: "executive", name: "임원", years: "15년차 이상" },
];

/** 직급 계단의 다섯 단 — 금액은 종전 그래프와 같은 식(기본급 + 성과급 평균), 세후는 아래 연봉표의 월 실수령과 같은 엔진·같은 조건이다 */
export function ladderSteps(company: CompanyProfile, publicEntry?: { base: number; total: number }): LadderStep[] {
 return LADDER_LEVELS.map(({ key, name, years }) => {
 const pay = company.salary[key];
 const { base, total } = key === "entry" && publicEntry ? publicEntry : { base: pay.base, total: pay.base + (pay.incentive.avgAmount || 0) };
 const filed = (pay.filedPeople ?? 0) > 0;
 return {
 name,
 years: key === "entry" && publicEntry ? "첫해" : filed ? `미등기 ${pay.filedPeople!.toLocaleString("ko-KR")}명 평균` : years,
 base: Math.round(base / 10_000),
 bonus: Math.round(total / 10_000) - Math.round(base / 10_000),
 net: Math.round(calculateSalary2026(total, 200_000, 1, 0).netPay / 10_000),
 href: salaryReportHref(total),
 ...(filed ? { filed } : {}),
 };
 });
}

export default function CompanyDetailClient({ company, summary, publicCards, publicEntry, entryHref, bonusHref }: {
 company: CompanyProfile;
 summary?: ReactNode;
 /** 급여 공시를 옮긴 공공기관(src/data/publicPay.ts)만 — 맨 위 네 칸을 신입 초임·평균보수·평균 근속·성과급 공시값으로 바꾼다. 칸 수와 구조는 같다 */
 publicCards?: readonly { label: string; value: string; sub: string }[];
 /** 같은 기관의 알리오 공시 초임(원) — 그래프의 신입 점. base 는 성과급을 뺀 금액(수당 포함) */
 publicEntry?: { base: number; total: number };
 /** 첫 칸(신입 총보상)과 인센티브 칸이 이어 주는 쪽 — 같은 금액의 세후 쪽, 그 회사 성과급 계산기. 없으면 링크 없이 그린다.
     칸의 크기는 그대로다(2026-12-26): 회사 쪽 방문자 가운데 다음 쪽으로 가는 사람이 4~5%뿐이었고, 첫 화면에는 누를 것이 없었다. */
 entryHref?: string;
 bonusHref?: string;
}) {
 // The same withholding-table take-home engine as the salary comparison; this is a fixed savings scenario.
 const monthlyNetIncome = calculateSalary2026(company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0), 200_000, 1, 0).netPay;
 const monthsToGoal = monthlyNetIncome > 0 ? Math.ceil(60_000_000 / (monthlyNetIncome * 0.5)) : null;

 return (
 <main className="w-full min-h-screen bg-background pb-20">
 {/* Hero Header */}
 <header className="border-b border-border bg-card py-8 sm:py-12">
 <div className="ms-page flex flex-col items-start gap-5 md:flex-row md:gap-6">
 <div data-ms-enter="pop" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-secondary text-2xl font-bold text-link" aria-hidden="true">
 {company.name.ko.slice(0, 1)}
 </div>
 {/* 휴대폰에서는 분류 배지를 위 줄(회사 첫 글자 상자 오른쪽 빈자리)에 둔다(2026-12-25). 제목 옆에 두면 웹 글꼴이 도착하는 순간
     배지가 다음 줄 → 제목 옆으로 튀면서 화면 전체 밀림(CLS)이 0.2 까지 커졌다. 제목·아래 광고의 높이는 같거나 줄어든다. */}
 <div data-ms-enter="each" className="relative min-w-0">
 {/* 이 줄은 상자째로 움직이지 않는다 — 배지의 기준 자리가 위 상자라, 제목과 배지가 따로 자리 잡는다 */}
 <div data-ms-enter="each" className="mb-4 flex flex-wrap items-center gap-3">
 <h1 className="ms-title">{`${company.name.ko} 연봉 2026`}</h1>
 <span className="absolute left-[4.25rem] top-[-3.9375rem] whitespace-nowrap md:static rounded-lg border border-border bg-secondary px-2.5 py-1 text-sm font-medium text-foreground">
 {/* 분류 보정(금융기관·상장사 등)은 원래 라벨과 같은 음절 수 — src/lib/companyDisplayTier.ts */}
 {displayTierBadge(company) ?? TIER_LABEL_KO[company.tier] ?? company.tier}
 </span>
 </div>
 <p className="ms-description max-w-3xl">{company.description}</p>
 <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">공시 자료와 머니샐러리 DB의 추정값을 구분해 확인하세요. 회사 평균과 개인의 계약 연봉은 다를 수 있습니다.</p>
 {/* 공유와 즐겨찾기를 한 줄에 — 네 칸의 금액이 58px 위로 올라온다(2026-12-27). 공유 단추는 브라우저에 따라 넷이나 다섯이고(네이버 앱은 다섯)
     하이드레이션 뒤에 정해진다 → 줄이 바뀌지 않게 폭으로만 나눈다: 360px 부터 한 줄(별 단추만), 448px 부터 글자까지, 그보다 좁으면 종전 두 줄 */}
 <div className="mt-6 flex flex-col items-start gap-4 min-[360px]:flex-row min-[360px]:gap-3">
 <ShareButtons
 title={`${company.name.ko} 연봉 및 기업 정보 | Moneysalary`}
 description={`${company.name.ko}의 신입 초봉, 평균 연봉, 복지 정보를 확인하세요.`}
 className="min-w-0 justify-start"
 />
 {/* 재방문 루프 — 회사 페이지가 즐겨찾기 효과 최대 지점 ("{회사명} 연봉" 재검색 대체) */}
 <FavoritesButton title={`${company.name.ko} 연봉`} className={STAR_ONLY} />
 </div>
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
 sub={entryHref ? `세후 월 약 ${Math.round(monthlyNetIncome / 10_000).toLocaleString("ko-KR")}만원 보기` : "기본급 + 평균 인센티브 추정"}
 color="text-primary"
 href={entryHref}
 />
 <StatCard
 icon={Clock}
 label="참고 근무 시간"
 value={`${company.workLife.weeklyHours.real}시간`}
 sub={`참고값 · 계약 ${company.workLife.weeklyHours.contract}시간 대비`}
 color="text-electric"
 />
 <StatCard
 icon={Trophy}
 label="문화 참고 지표"
 value={`${company.culture.score}/10`}
 sub="참고용 추정값"
 color="text-primary"
 />
 <StatCard
 icon={Zap}
 label="인센티브 범위"
 value={company.incentiveCard?.value ?? (company.salary.entry.incentive.max > 0 ? `최대 ${company.salary.entry.incentive.max}%` : "현금 중심 보상")}
 sub={company.incentiveCard?.sub ?? (company.salary.entry.incentive.max > 0 ? "연봉 대비 비율" : "별도 인센티브 없이 연봉 중심 책정")}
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
 <SalaryLadder steps={ladderSteps(company, publicEntry)} />
 </div>
 <p className="text-sm text-muted-foreground mt-4 text-center">
 {publicEntry ? "* 신입·임원은 공시, 나머지는 추정치입니다." : "* 기본급 + 성과급 평균 추정치입니다."}
 </p>
 </section>

 {/* Life Simulator — data-msy-module: /car-loan 후속 링크 위임 클릭 계측(속성만) */}
 <section data-msy-module="company-savings-goal" data-ms-scene="" className="ms-surface ms-panel relative">
 {/* 아래 여백에 놓인 해 막대 — 한 칸이 한 해이고 앞에서부터 찬다. 높이는 그대로다 */}
 {monthsToGoal !== null && (
 <span className="absolute inset-x-[var(--panel-space)] bottom-[6px] flex h-1.5 gap-1">
 {Array.from({ length: Math.min(12, Math.ceil(monthsToGoal / 12)) }, (_, year) => (
 <span key={year} className="relative flex-1 overflow-hidden rounded-full bg-primary/10">
 <span className="absolute inset-y-0 left-0 overflow-hidden rounded-full" style={{ ...vars(Math.min(1, monthsToGoal / 12 - year), year * 3), width: "calc(var(--v) * 100%)" }}><i data-ms-run="" className="absolute inset-0 rounded-full bg-primary" /></span>
 </span>
 ))}
 </span>
 )}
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
 <p className="text-sm text-muted-foreground mb-1">근무 형태</p>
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

function StatCard({ icon: Icon, label, value, sub, color, href, arrow }: {
 icon: React.ElementType;
 label: string;
 value: string;
 sub: string;
 color: string;
 href?: string;
 /** 누를 수 있는 칸이라는 표시 — 글자가 두 줄이 되지 않는 폭에서만 */
 arrow?: boolean;
}) {
 const body = (
 <>
 <div className="mb-1.5 flex items-center gap-1.5 sm:mb-2 sm:gap-3">
 <div className={`shrink-0 rounded-lg sm:bg-secondary sm:p-2 ${color}`}>
 <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
 </div>
 <span className="text-[13px] font-medium leading-5 text-muted-foreground sm:text-sm">{label}</span>
 {href && arrow && <ArrowRight className="ml-auto hidden h-3.5 w-3.5 shrink-0 text-link min-[390px]:block md:hidden lg:block" aria-hidden="true" />}
 </div>
 <p data-ms-count="" className="text-xl font-black tracking-tight sm:text-2xl">{value}</p>
 <p className={href && !arrow ? "mt-1 text-xs text-link" : "text-xs text-muted-foreground mt-1"}>{sub}</p>
 </>
 );
 return href ? (
 <Link href={href} className="ms-surface block p-4 transition-colors hover:border-link sm:p-5">{body}</Link>
 ) : (
 <div className="ms-surface p-4 sm:p-5">{body}</div>
 );
}
