import { handleVotes } from "@/lib/server/voteHandler";
export const dynamic = "force-dynamic";
// Production Pages owns environment injection (cloudflare/pages-dynamic.ts); plain Next has no database and stays closed.
export async function GET(request: Request): Promise<Response> {
  return handleVotes(request, {});
}
export async function POST(request: Request): Promise<Response> {
  return handleVotes(request, {});
}
