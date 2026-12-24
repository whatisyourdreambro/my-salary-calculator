import { jobPayPart01 } from "./part01";
import { jobPayPart02 } from "./part02";
import { jobPayPart03 } from "./part03";
import { jobPayPart04 } from "./part04";
import { jobPayPart05 } from "./part05";
import { jobPayPart06 } from "./part06";
import type { JobPayGuide, JobPayPart } from "./types";

export type { JobPayBlock, JobPayGuide, JobPayPart } from "./types";

const PARTS: readonly JobPayPart[] = [jobPayPart01, jobPayPart02, jobPayPart03, jobPayPart04, jobPayPart05, jobPayPart06];

/** 직업 id → 급여 안내 (서버에서만 쓴다) */
export const jobPayGuides: ReadonlyMap<string, JobPayGuide> = new Map(PARTS.flatMap((part) => Object.entries(part)));

export function getJobPayGuide(jobId: string): JobPayGuide | null {
  return jobPayGuides.get(jobId) ?? null;
}
