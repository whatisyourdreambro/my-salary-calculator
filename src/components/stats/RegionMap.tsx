// 17개 시·도의 평균 연봉을 칸 지도로 (2026-12-27, 구역 F) — /region 의 첫 화면. 서버 컴포넌트.
//
//  - 칸 하나가 시·도 하나이고 누르면 그 지역 쪽으로 간다. 진할수록 평균이 높다: 가장 낮은 곳과 높은 곳 사이를 똑같이 다섯으로 나눴다.
//  - 색만으로 말하지 않는다 — 칸마다 금액이 적혀 있다. 쪽을 열면 높은 곳부터 차례로 튀어나온다(글은 처음부터 보인다).
//  - ★ 바로 아래가 광고다. 칸 높이(--tile)는 320~1442px 를 모두 재고 나서 바꾼다.
import type { CSSProperties } from "react";
import Link from "@/components/AppLink";
import styles from "./stats.module.css";

/** 지도에서의 자리 — [줄, 칸] */
const PLACES: Record<string, readonly [row: number, column: number]> = {
  incheon: [1, 1], seoul: [1, 2], gyeonggi: [1, 3], gangwon: [1, 4],
  chungnam: [2, 1], sejong: [2, 2], chungbuk: [2, 3], gyeongbuk: [2, 4],
  jeonbuk: [3, 1], daejeon: [3, 2], daegu: [3, 3], ulsan: [3, 4],
  gwangju: [4, 1], jeonnam: [4, 2], gyeongnam: [4, 3], busan: [4, 4],
  jeju: [5, 1],
};

/** regions 는 평균이 높은 순 */
export default function RegionMap({ regions, year }: { regions: { id: string; name: string; manwon: number }[]; year: number }) {
  const most = regions[0].manwon;
  const least = regions[regions.length - 1].manwon;
  const order = regions.map((region, rank) => ({ ...region, rank, place: PLACES[region.id] })).sort((a, b) => a.place[0] - b.place[0] || a.place[1] - b.place[1]);
  return (
    <ul aria-label={`${year}년 시·도별 평균 연봉 지도`} className={`ms-big-map ${styles.map}`}>
      {order.map(({ id, name, manwon, rank, place: [row, column] }) => (
        <li key={id} style={{ gridArea: `${row} / ${column}`, "--i": rank } as CSSProperties}>
          <Link href={`/region/${id}`} className={styles[`t${1 + Math.floor(((manwon - least) / (most - least)) * 4.999)}`]}>
            <b className="text-sm min-[375px]:text-[15px]">{name}</b>
            <span className="text-xs tabular-nums min-[375px]:text-[13px]"><span className="sr-only"> 평균 연봉 </span>{manwon.toLocaleString("ko-KR")}<span className="sr-only">만원</span></span>
          </Link>
        </li>
      ))}
      <li aria-hidden="true" className={styles.key}>
        <span>낮음</span>{[1, 2, 3, 4, 5].map((step) => <i key={step} className={styles[`t${step}`]} />)}<span>높음 · 만원</span>
      </li>
    </ul>
  );
}
