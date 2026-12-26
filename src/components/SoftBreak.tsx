// src/components/SoftBreak.tsx
//
// 순위 표의 좁은 칸에서 긴 이름이 낱말 가운데에서 잘리지 않게 한다 — 'LG에너지솔루/션'이 아니라 'LG에너지/솔루션' (2026-12-26).
// 이름 뒤쪽에 오는 낱말 앞에 줄을 나눌 자리(<wbr>)만 둔다. 글자는 그대로라 검색·복사·줄 수에는 차이가 없다.
// 아는 낱말이 없는 이름은 종전처럼 칸 너비에서 나뉜다. 서버·클라이언트 공용.
import { Fragment } from "react";

const WORDS =
  "에어로 스페이스 항공우주 스탠다드 차타드 바이오 로직스 유나이티드 제약 인더스트리 글로비스 보고서 생명 마이크론 지역난방 전력기술 수력원자력 " +
  "테크놀로지 피부임상 인터내셔널 에너지 솔루션 코퍼레이션 홀딩스 재생의학 연구 기업은행 국민은행 일렉트릭 조선해양 에너빌리티 엘리베이터 투자증권 코리아 " +
  "인베스트먼트 스페셜티 케미컬 마린 이노베이션 브로드밴드 보증보험 손해보험 유플러스 석유화학 건설기계 가스공사 오토에버 페타시스 모빌리티 머티리얼즈 " +
  "산업 스카이라이프 디스플레이 미라클 비바리퍼블리카";
const BEFORE_WORD = new RegExp(`(?=${WORDS.split(" ").join("|")})`);

export default function SoftBreak({ children }: { children: string }) {
  const parts = children.split(BEFORE_WORD);
  if (parts.length === 1) return children;
  return (
    <span className="break-keep [overflow-wrap:anywhere]">
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {part}
        </Fragment>
      ))}
    </span>
  );
}
