// 화면 코드와 움직임 엔진 사이의 빈 자리 (2026-12-26). 화면 코드는 이 작은 파일만 불러오고, 엔진(runtime.ts)이 나중에 도착하면
// 여기에 제 기능을 꽂는다. 엔진이 없으면(아직 안 왔거나, 동작 줄이기·데이터 절약이거나, 옛 브라우저) 화면은 움직임 없이 그대로 바뀐다.
import type { roll, settleRolls } from "./roll";
import type { spreadTheme } from "./theme";

export const engine: {
  /** 숫자를 앞 값에서 새 값으로 굴린다 */
  roll?: typeof roll;
  /** 구르던 숫자를 모두 마지막 값으로 끝낸다(결과를 그림으로 저장하기 직전) */
  settle?: typeof settleRolls;
  /** 밝은 화면 ↔ 어두운 화면을 누른 단추에서 번지게 한다 */
  spread?: typeof spreadTheme;
} = {};
