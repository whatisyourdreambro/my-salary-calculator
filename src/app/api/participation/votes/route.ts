import { handleVotes } from "@/lib/server/voteHandler";
export const dynamic = "force-dynamic";
// Production Pages owns environment injection and the company check (cloudflare/pages-dynamic.ts). Plain Next has no database, so every
// well-formed request ends in UNAVAILABLE here, also for a company: nothing is ever stored.
export async function GET(request: Request): Promise<Response> {
  return handleVotes(request, {}, () => true);
}
export async function POST(request: Request): Promise<Response> {
  return handleVotes(request, {}, () => true);
}
