// 상위 15개 업종 평균 초봉 막대 그림 (2026-12-27). 종전의 recharts 그림(스크립트 100KB 넘음)과 같은 560px 상자, 같은 값이다.
// 서버가 다 그려 보내므로 스크립트가 없어도 보이고, 화면에 들어올 때 위에서부터 하나씩 달려 나온다(data-ms-scene, scene.ts).
// 막대는 0원에서 시작한다 — 길이의 비율이 곧 금액의 비율이다.
import { vars } from "@/components/motion/RowBar";
import "./bars.css";

export interface IndustryBar {
  /** 업종 한글 이름 */
  name: string;
  /** 신입 영끌 평균(만원) */
  avgManwon: number;
}

export default function IndustryBars({ data }: { data: readonly IndustryBar[] }) {
  const top = Math.max(...data.map((row) => row.avgManwon));
  return (
    <ol className="h-[560px] w-full flex flex-col justify-between py-1">
      {data.map((row) => (
        <li key={row.name} data-ms-scene="" data-ms-still="" className="flex items-center gap-2.5">
          <span className="w-[6.25rem] shrink-0 truncate text-right text-xs font-medium text-muted-blue sm:w-32 sm:text-sm">{row.name}</span>
          <span className="ms-run-bar">
            <span style={vars(row.avgManwon / top)}>
              <i data-ms-run="" />
              <b>{`${row.avgManwon.toLocaleString("ko-KR")}만원`}</b>
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
