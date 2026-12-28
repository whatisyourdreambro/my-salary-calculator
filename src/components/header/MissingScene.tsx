// 빈 월급봉투 — 봉투가 내려와 열리고, 안에서 "404" 쪽지가 올라오고, 동전 하나가 튀어나와 구른다(2026-12-27). 한 번만 움직이고,
// 움직임이 끝난 모습이 원래 그림이다(동작 줄이기에서도 같은 그림). 움직임은 missing.css, 그리는 자리는 not-found.tsx 의 [data-missing-scene].
import "./missing.css";

export default function MissingScene() {
  return (
    <svg viewBox="0 0 260 176" width="260" height="176" fill="none" aria-hidden="true" className="nf-scene max-w-full overflow-visible">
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
