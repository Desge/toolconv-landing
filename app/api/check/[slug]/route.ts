import { RequestBodyTooLargeError, readLimitedRequestBody } from "@/lib/request-body";
import { PublicCheckError, runSingleCheck } from "@/lib/web-remote-checks";
import type { RemoteCheckSlug } from "@/lib/web-processing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHECK_SLUGS = new Set<RemoteCheckSlug>(["robots", "sitemap", "redirects", "headers", "ssl", "dns"]);
const MAX_BODY_BYTES = 8_192;

function json(data: unknown, init?: ResponseInit): Response {
  return Response.json(data, init);
}

async function readPayload(request: Request): Promise<{ url?: string; userAgent?: string }> {
  let text: string;
  try {
    text = await readLimitedRequestBody(request, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) throw new PublicCheckError("Request body is too large.", 413);
    throw error;
  }
  try {
    const value = JSON.parse(text) as unknown;
    if (!value || typeof value !== "object") throw new Error("Invalid payload");
    return value as { url?: string; userAgent?: string };
  } catch {
    throw new PublicCheckError("Send a JSON body with a URL.", 400);
  }
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    if (!CHECK_SLUGS.has(slug as RemoteCheckSlug)) return json({ error: "Unknown website check." }, { status: 404 });

    const payload = await readPayload(request);
    if (typeof payload.url !== "string") throw new PublicCheckError("Enter a public website URL.");
    const userAgent = typeof payload.userAgent === "string" ? payload.userAgent.slice(0, 120) : undefined;

    // 远程检查会请求公开 URL，这里统一走 SSRF 防护、缓存和限流逻辑。
    const result = await runSingleCheck(slug as RemoteCheckSlug, payload.url, { userAgent, request });
    return json(result);
  } catch (error) {
    if (error instanceof PublicCheckError) {
      const retryAfter = (error as PublicCheckError & { retryAfter?: number }).retryAfter;
      return json(
        { error: error.message },
        {
          status: error.statusCode,
          headers: retryAfter ? { "retry-after": String(retryAfter) } : undefined,
        },
      );
    }
    const message = error instanceof Error ? error.message : "Website check failed.";
    return json({ error: message }, { status: 500 });
  }
}
