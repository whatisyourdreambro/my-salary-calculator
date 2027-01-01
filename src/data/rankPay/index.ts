// 계급·급수별 월급 쪽의 글과 표를 주소에 잇는다. 서버에서만 쓴다(봉급표와 계산 엔진이 딸려 온다).
import type { RankFamily, SteppedRank } from "@/lib/rankPay";
import * as fire from "./fire";
import * as general from "./general";
import * as nco from "./nco";
import * as officer from "./officer";
import * as police from "./police";
import * as teacher from "./teacher";
import type { RankContent } from "./kit";

export interface RankEntry {
  /** 표를 만드는 계급 — 병은 호봉이 없어 빈 목록 */
  ranks: readonly SteppedRank[];
  content: () => RankContent;
}

const one = (rank: SteppedRank, content: () => RankContent): RankEntry => ({ ranks: [rank], content });

const ENTRIES: Readonly<Record<RankFamily, Readonly<Record<string, RankEntry>>>> = {
  military: {
    enlisted: { ranks: [], content: nco.enlisted },
    hasa: one("하사", nco.hasa),
    jungsa: one("중사", nco.jungsa),
    sangsa: one("상사", nco.sangsa),
    wonsa: one("원사", nco.wonsa),
    junwi: one("준위", nco.junwi),
    sowi: one("소위", officer.sowi),
    jungwi: one("중위", officer.jungwi),
    daewi: one("대위", officer.daewi),
    soryeong: one("소령", officer.soryeong),
    jungryeong: one("중령", officer.jungryeong),
    daeryeong: one("대령", officer.daeryeong),
    general: { ranks: ["준장", "소장"], content: officer.general },
  },
  police: {
    sungyeong: one("순경", police.sungyeong),
    gyeongjang: one("경장", police.gyeongjang),
    gyeongsa: one("경사", police.gyeongsa),
    gyeongwi: one("경위", police.gyeongwi),
    gyeonggam: one("경감", police.gyeonggam),
    gyeongjeong: one("경정", police.gyeongjeong),
    chonggyeong: one("총경", police.chonggyeong),
  },
  fire: {
    sobangsa: one("소방사", fire.sobangsa),
    sobanggyo: one("소방교", fire.sobanggyo),
    sobangjang: one("소방장", fire.sobangjang),
    sobangwi: one("소방위", fire.sobangwi),
    sobanggyeong: one("소방경", fire.sobanggyeong),
  },
  general: {
    "grade-8": one("8급", general.grade8),
    "grade-6": one("6급", general.grade6),
    "grade-4": one("4급", general.grade4),
  },
  teacher: { principal: { ranks: ["교감", "교장"], content: teacher.principal } },
};

export const rankEntry = (family: RankFamily, slug: string): RankEntry | null => (Object.hasOwn(ENTRIES[family], slug) ? ENTRIES[family][slug] : null);
