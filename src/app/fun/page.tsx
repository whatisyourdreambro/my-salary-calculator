import { Metadata } from 'next';
import Link from "@/components/AppLink";
import { Brain, Gamepad2, Star, Zap } from 'lucide-react';
import PickOne from '@/components/play/PickOne';
import { buildPageMetadata } from '@/lib/seo';
import { GuideMidAd } from '@/components/AdPlacement';
import "./fun.css";

export const metadata: Metadata = buildPageMetadata({
 title: '직장인 심심풀이 테스트·게임 20여 종 무료 모음 | 머니샐러리 FUN',
 description: '부자 DNA·IQ 테스트, 연봉 순위, 소비 성향, 2027 신년운세, 점심 메뉴 룰렛, 주말 당직 룰렛, 테트리스까지 — 직장인을 위한 무료 테스트·게임 20여 종을 한곳에 모았습니다.',
 path: '/fun',
 keywords: ['직장인 심리테스트', '직장인 게임', '연봉 테스트', '무료 심심풀이'],
});

/** 놀이 하나 — 휴대폰에서도 두 칸씩 놓여 한눈에 고른다. 카드 전체가 링크다. data-fun 은 '골라 줘'(PickOne)가 읽는 이름 */
const FunCard = ({
 icon,
 title,
 description,
 href,
 featured = false,
 badge
}: {
 /** 그림 글자 하나 */
 icon: string;
 title: string;
 description: string;
 href: string;
 featured?: boolean;
 badge?: string;
}) => (
 <Link
 href={href}
 data-fun={title}
 className={`group duotone-card relative block h-full overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-electric active:scale-[0.98] ${featured ? 'max-md:col-span-2 md:col-span-2 md:row-span-2' : ''}`}
 >
 <div className={`flex h-full flex-col ${featured ? 'p-5 md:justify-center md:p-9' : 'p-4 md:p-5'}`}>
 <div className="mb-2 flex items-start justify-between">
 <span aria-hidden="true" className={`leading-none transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${featured ? 'text-5xl md:mb-4 md:text-8xl' : 'text-4xl'}`}>{icon}</span>
 {badge && (
 <span className="rounded-full bg-electric-10 px-2.5 py-0.5 text-xs font-black text-electric">
 {badge}
 </span>
 )}
 </div>

 <h3 className={`mb-1 break-keep font-bold tracking-tight text-navy transition-colors duration-200 group-hover:text-electric ${featured ? 'text-xl md:text-3xl' : 'text-base leading-6 md:text-lg'}`}>
 {title}
 </h3>
 <p className={`break-keep font-medium text-muted-blue ${featured ? 'text-sm leading-6 fun-text-base' : 'text-[13px] leading-5 fun-text-sm'}`}>
 {description}
 </p>
 </div>
 </Link>
);

export default function FunLabPage() {
 return (
 <main className="min-h-screen bg-canvas pt-24 pb-20 px-4">
 <div className="max-w-7xl mx-auto">
 {/* Hero 헤더 */}
 <div className="text-center mb-10">
 <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 border border-electric/20 text-electric font-bold text-sm mb-4">
 <Zap className="w-4 h-4" />
 직장인 심심풀이 라이브러리
 </div>
 <h1 className="text-4xl sm:text-5xl fun-text-7xl font-black text-navy mb-3 tracking-tight">
 FUN <span className="text-electric">LAB</span>
 </h1>
 <p className="text-faint-blue text-lg fun-text-xl max-w-2xl mx-auto font-medium">
 당신의 직장 생활을 더 즐겁게.<br />
 잠시 쉬어가며 부자 DNA를 깨워보세요.
 </p>
 <PickOne />
 </div>



 {/* 테스트 & 계산 섹션 */}
 <div className="mb-14">
 <h2 className="text-2xl font-black text-navy mb-4 flex items-center gap-2">
 <Brain className="w-6 h-6 text-electric" /> 테스트 & 계산
 </h2>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
 <FunCard icon="🧬" title="부자 DNA 테스트" description="4가지 질문으로 투자 취향 캐릭터를 골라보세요. 재미로 보는 참고용 테스트입니다." href="/fun/rich-dna-test" featured={true} badge="인기" />
 <FunCard icon="🧠" title="IQ 테스트" description="재미로 푸는 논리 퀴즈 15문항. 공식 IQ 검사가 아닌 참고용 점수입니다." href="/fun/iq-test" />
 <FunCard icon="🦁" title="소비 성향 테스트" description="4가지 질문으로 재미있게 살펴보는 나의 소비 취향." href="/fun/spending-test" />
 <FunCard icon="🎯" title="금융 MBTI (F-MBTI)" description="나의 금융 성격 유형은? 16가지 유형으로 분석." href="/fun/financial-mbti" />
 <FunCard icon="📈" title="MBTI 연봉 분석" description="5가지 질문으로 고르는 16가지 가상 연봉 그래프. 실제 연봉 예측은 아닙니다." href="/mbti-salary" />
 <FunCard icon="🥚" title="환생 테스트" description="연봉에 따라 추첨 가중치가 달라지는 재미용 환생 캐릭터 게임." href="/fun/reincarnation" />
 <FunCard icon="📊" title="연봉 백분위표" description="상위 1%부터 100%까지 연봉이 얼마인지 국세청 통계로 봅니다." href="/fun/rank" />
 <FunCard icon="🏅" title="연봉 순위 계산기" description="내 연봉이 상위 몇 %인지 국세청 통계로 바로 봅니다." href="/fun/salary-rank" />
 <FunCard icon="🧾" title="가상 급여명세서" description="꿈의 연봉을 입력하면 급여명세서로 만들어드립니다." href="/fun/salary-slip" />
 <FunCard icon="🏝️" title="노비 탈출 계산기" description="경제적 자유(FIRE)까지 남은 시간은? 회사 탈출 계획 세우기." href="/fun/escape-plan" />
 <FunCard icon="🛍️" title="플렉스 계산기" description="이 예산으로 뭘 살 수 있을까? 치킨부터 빌딩까지." href="/fun/what-to-buy" />
 </div>
 </div>

 {/* 테스트↔게임 섹션 경계 중간 광고 — GUIDE_MID 는 이 페이지·fun/layout(CALC_RESULT+HOME_TOP) 미사용 슬롯 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mb-14 max-w-3xl mx-auto">
 <GuideMidAd />
 </div>
 {/* 게임 섹션 */}
 <div className="mb-14">
 <h2 className="text-2xl font-black text-navy mb-4 flex items-center gap-2">
 <Gamepad2 className="w-6 h-6 text-electric" /> 게임
 </h2>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
 <FunCard icon="🐤" title="플래피 샐러리맨" description="야근을 피해 퇴근하세요! 극악 난이도의 비행 게임." href="/fun/flappy" />
 <FunCard icon="🧱" title="샐러리맨 테트리스" description="업무가 쌓이기 전에 처리하세요. 추억의 테트리스." href="/fun/tetris" />
 <FunCard icon="🐶" title="밈코인 모의투자" description="도지, 시바... -99%의 공포를 미리 체험해보세요." href="/fun/meme-coin" />
 <FunCard icon="💼" title="자산 배분 게임" description="떨어지는 금·다이아를 잡고 폭탄을 피하는 60초 미니게임." href="/fun/asset-allocator" />
 <FunCard icon="⚔️" title="연봉 배틀" description="우리 회사 vs 저 회사, 연봉·복지·워라밸 실전 비교 배틀." href="/fun/salary-battle" />
 <FunCard icon="🏆" title="기업 이상형 월드컵" description="16강 토너먼트로 찾는 나의 꿈의 직장은 어디?" href="/fun/worldcup" />
 <FunCard icon="🔵" title="랜덤 추첨 마블 레이스" description="공정하고 스릴 넘치는 3D 구슬 레이스 추첨 게임." href="/fun/random-draw" />
 <FunCard icon="🎲" title="주말 당직 룰렛" description="공정한 당직 정하기. 쫄깃한 복불복 게임." href="/fun/weekend-duty" />
 <FunCard icon="🍜" title="점심 메뉴 룰렛" description="오늘 점심 뭐 먹지 고민 끝." href="/fun/lunch-roulette" />
 <FunCard icon="🍀" title="로또 번호 생성기" description="무작위 번호와 조건별 조합을 만들어보세요. 당첨 확률을 높이지 않습니다." href="/lotto" badge="인기" />
 </div>
 </div>

 {/* 운세 섹션 */}
 <div>
 <h2 className="text-2xl font-black text-navy mb-4 flex items-center gap-2">
 <Star className="w-6 h-6 text-electric" /> 운세
 </h2>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
 <FunCard icon="📜" title="2027 신년운세" description="정미년 붉은 양의 해, 생년월일로 보는 나의 한 해 운세." href="/fun/fortune" />
 <FunCard icon="⭐" title="직장인 재물운·연봉운" description="출생 연도와 월로 정해진 문구를 골라보는 재미용 2026 운세." href="/fortune-2026" />
 </div>
 </div>
 </div>
 </main>
 );
}
