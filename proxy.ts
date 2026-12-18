import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 为 /zh/ 前缀的请求注入语言提示，供全局 404 在服务端输出中文文档外壳。
// 仅补充请求头，不改变路由匹配、重定向或响应状态。
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-site-locale", "zh");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/zh", "/zh/:path*"],
};
