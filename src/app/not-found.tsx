import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Home, Trophy, Calculator, BookOpen, Building2, Receipt, Briefcase, Gift } from "lucide-react";

// 404 전용 메타 (2026-09-25 B1) — 종전에는 metadata 가 없어 루트 layout 의 홈 <title> 과
// robots 'index, follow' 를 그대로 물려받아, Next 가 자동 주입하는 noindex 와 상충하는 robots 메타가 둘 나갔다.
// robots 는 최상위 키 단위로 덮어써져 layout 의 googleBot 'index, follow' 도 함께 빠진다.
// 정적 객체만 둔다 — 여기서 클라이언트 컴포넌트를 import 하면 Edge 라우트 매니페스트에서 빠져 500(2026-09-11).
export const metadata: Metadata = {
  title: { absolute: "페이지를 찾을 수 없습니다 | 머니샐러리" },
  robots: { index: false, follow: true },
};

const SUGGESTED_LINKS = [
  { href: "/", label: "연봉 계산기", icon: Home, description: "세후 실수령액 즉시 계산" },
  { href: "/calc", label: "계산기 모음", icon: Calculator, description: "세금·대출·투자·부동산" },
  { href: "/guides", label: "금융 가이드", icon: BookOpen, description: "직장인 절세·재테크" },
  { href: "/salary-db", label: "회사별 연봉", icon: Building2, description: "회사 이름으로 연봉 찾기" },
  { href: "/calc/january-bonus", label: "13월의 월급", icon: Gift, description: "연말정산 환급 미리보기" },
  { href: "/calc/year-end-bonus", label: "성과급 세금", icon: Receipt, description: "직급별 보너스 실수령액" },
  { href: "/tools/finance/severance", label: "퇴직금 계산", icon: Briefcase, description: "환산급여 방식 예상 세액" },
  // 11~2월 성과급 성수기 대표 착지 — 종전 /fire-calculator 자리(2026-11-15). 카드 수 8개 그대로(404 는 광고 요청 보류 화면)
  { href: "/calc/samsung-bonus", label: "삼성전자 성과급", icon: Trophy, description: "OPI·TAI 세후 계산" },
];

// 빈 월급봉투 — 봉투가 내려와 열리고, 안에서 "404" 쪽지가 올라오고, 동전 하나가 튀어나와 구른다(2026-12-27). 한 번만 움직이고,
// 움직임이 끝난 모습이 원래 그림이다(동작 줄이기·스크립트 없는 화면에서도 같은 그림). 이 쪽에서만 쓰는 움직임이라 여기에 적는다.
const SCENE_CSS = `
.nf-scene * { transform-box: fill-box; }
@keyframes nf-drop { from { transform: translateY(-46px) rotate(-5deg); } 60% { transform: translateY(5px) rotate(1deg); } to { transform: none; } }
@keyframes nf-shut { from { transform: none; } }
@keyframes nf-open { from { transform: scaleY(0); } to { transform: none; } }
@keyframes nf-rise { from { transform: translateY(74px); } 70% { transform: translateY(-6px); } to { transform: none; } }
@keyframes nf-coin-x { from { opacity: 0; transform: translateX(-84px); } 9% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes nf-coin-y { from { transform: translateY(-58px); } 30% { transform: translateY(-112px); } 62% { transform: none; } 75% { transform: translateY(-20px); } 87% { transform: none; } 93% { transform: translateY(-6px); } to { transform: none; } }
@keyframes nf-coin-turn { from { transform: rotate(-560deg); } to { transform: none; } }
@keyframes nf-shade { from { transform: scaleX(0.3); } to { transform: none; } }
.nf-all { transform-origin: 50% 100%; animation: nf-drop 560ms cubic-bezier(0.3, 0.8, 0.4, 1) backwards; }
.nf-lid { transform: scaleY(0); transform-origin: 50% 0; animation: nf-shut 190ms ease-in 520ms backwards; }
.nf-flap { transform-origin: 50% 100%; animation: nf-open 230ms ease-out 710ms backwards; }
.nf-paper { animation: nf-rise 640ms cubic-bezier(0.2, 0.8, 0.3, 1) 800ms backwards; }
.nf-x { animation: nf-coin-x 1200ms cubic-bezier(0.3, 0.4, 0.5, 1) 1200ms backwards; }
.nf-y { animation: nf-coin-y 1200ms ease-in-out 1200ms backwards; }
.nf-coin { transform-origin: 50% 50%; animation: nf-coin-turn 1200ms cubic-bezier(0.2, 0.6, 0.4, 1) 1200ms backwards; }
.nf-shade { transform-origin: 50% 50%; animation: nf-shade 560ms ease-out backwards; }
[data-missing-page][data-ready] > [data-missing-wait] { display: none; }
`;

function EmptyPayEnvelope() {
  return (
    <svg viewBox="0 0 260 176" width="260" height="176" fill="none" aria-hidden="true" className="nf-scene mx-auto mb-5 max-w-full overflow-visible">
      <style dangerouslySetInnerHTML={{ __html: SCENE_CSS }} />
      <ellipse cx="126" cy="167" rx="76" ry="6" className="nf-shade fill-slate-900/10 dark:fill-black/40" />
      <g className="nf-all">
        {/* 봉투 안쪽과 젖혀진 뚜껑 */}
        <path className="nf-flap" d="M58 80 L126 32 L194 80 Z" fill="#c9d8fb" stroke="#7d9ff5" strokeWidth="2" strokeLinejoin="round" />
        <rect x="56" y="78" width="140" height="84" rx="10" fill="#b4c8f8" />
        {/* 쪽지 — 봉투 앞면 뒤에서 올라온다(봉투 바닥 아래로는 보이지 않게 자른다) */}
        <clipPath id="nf-inside"><rect x="56" y="0" width="140" height="158" /></clipPath>
        <g clipPath="url(#nf-inside)"><g className="nf-paper">
          <rect x="72" y="26" width="108" height="112" rx="8" fill="#fff" stroke="#d5deee" strokeWidth="1.5" />
          <text x="126" y="70" textAnchor="middle" fontSize="38" fontWeight="800" fill="#0145f2" letterSpacing="-1">404</text>
          <path d="M92 84h68M92 94h44" stroke="#d5deee" strokeWidth="4" strokeLinecap="round" />
        </g></g>
        {/* 봉투 앞면 */}
        <path d="M56 88 L126 128 L196 88 V152 a10 10 0 0 1 -10 10 H66 a10 10 0 0 1 -10 -10 Z" fill="#e4ecfe" stroke="#7d9ff5" strokeWidth="2" strokeLinejoin="round" />
        <path d="M60 159 L110 119 M192 159 L142 119" stroke="#7d9ff5" strokeWidth="2" strokeLinecap="round" />
        {/* 닫혀 있을 때의 뚜껑 — 열리면 위로 접혀 사라지고 뒤쪽 뚜껑이 선다 */}
        <path className="nf-lid" d="M58 84 L126 132 L194 84 Z" fill="#d6e2fd" stroke="#7d9ff5" strokeWidth="2" strokeLinejoin="round" />
      </g>
      {/* 동전 — 가로·세로·돌기를 따로 움직여 튀어 오르고 구른다 */}
      <g className="nf-x"><g className="nf-y"><g className="nf-coin">
        <circle cx="226" cy="150" r="16" fill="#ffc53d" stroke="#e09c00" strokeWidth="2" />
        <circle cx="226" cy="150" r="11.5" stroke="#e09c00" strokeWidth="1.2" />
        <path d="M220 145 l3 10 l3 -8 l3 8 l3 -10 M218.5 149.5 h15" stroke="#7a5200" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g></g></g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <main data-page-state="not-found" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-20 sm:pb-28 text-center bg-canvas dark:bg-canvas-950 min-h-[80vh]">
      {/* 404 화면에는 광고 요청을 보류한다 — Google 게시자 정책 '콘텐츠 없는 화면·알림/내비게이션 목적 화면' 광고 금지.
          인라인 스크립트가 layout 의 afterInteractive 로더보다 먼저 실행돼 자동광고·수동 유닛 요청을 모두 보류하고,
          루트 layout 의 NotFoundAdPause 가 data-page-state 마커를 보고 SPA 이탈 시 보류를 해제한다(여기서 클라이언트
          컴포넌트를 직접 import 하면 Edge 라우트 매니페스트에서 빠져 500 — 2026-09-11). 슬롯·ID·광고 코드는 변경하지 않는다. */}
      <script dangerouslySetInnerHTML={{ __html: "(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;" }} />
      <EmptyPayEnvelope />
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-4 text-base sm:text-lg leading-7 text-muted-blue dark:text-canvas-300 max-w-xl mx-auto">
        요청하신 페이지가 존재하지 않거나, 주소가 변경되었습니다.{" "}
        <br className="hidden sm:block" />
        아래 인기 계산기에서 원하시는 도구를 찾아보세요.
      </p>

      {/* 주소와 비슷한 쪽 셋과 찾기 단추가 들어올 자리 — 채우는 것은 Header 의 MissingPageHelp. 찾는 동안 회색 줄 셋이 같은 높이로 자리를 지킨다 */}
      <div data-missing-page="" className="mx-auto mt-8 max-w-xl">
        <div data-missing-wait="" aria-hidden="true">
          <div className="skeleton-shimmer mx-auto mb-2 h-5 w-44 rounded-md" />
          {[0, 1, 2].map((n) => <div key={n} className="skeleton-shimmer mb-2 h-16 rounded-2xl" />)}
          <div className="skeleton-shimmer h-12 rounded-xl" />
        </div>
      </div>
      <noscript><style dangerouslySetInnerHTML={{ __html: "[data-missing-page]{display:none}" }} /></noscript>

      <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl mx-auto">
        {SUGGESTED_LINKS.map(({ href, label, icon: Icon, description }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col items-center gap-2 p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 hover:border-electric hover:bg-electric-5 transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-canvas dark:bg-canvas-800 flex items-center justify-center group-hover:bg-electric-10 transition-colors">
              <Icon className="w-5 h-5 text-electric" />
            </div>
            <p className="text-sm font-bold text-navy dark:text-canvas-50 mt-1">{label}</p>
            <p className="text-xs text-faint-blue">{description}</p>
          </Link>
        ))}
      </div>

      <Link
        href="/"
        className="mt-12 inline-flex items-center gap-2 px-6 py-3 bg-electric text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        홈으로 돌아가기
      </Link>
    </main>
  );
}
