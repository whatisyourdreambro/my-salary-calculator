// 신규 교사(9호봉, 근무 1년 미만)의 평달 월급 — 제목·설명·FAQ(page.tsx)와 맨 아래 글(PaySections.tsx)이 같은 숫자를 쓴다.
import { contractTeacherPay, payCase } from "@/lib/publicPay2027";

/** 담임 */
export const NEW_TEACHER = payCase({ name: "교사", hobong: 9, years: 0, homeroom: true });
/** 담임 아님 */
export const NEW_TEACHER_PLAIN = payCase({ name: "교사", hobong: 9, years: 0 });
/** 같은 조건의 기간제 교사(담임) */
export const NEW_TEACHER_CONTRACT = contractTeacherPay(NEW_TEACHER);
