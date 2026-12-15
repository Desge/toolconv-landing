import NextLink from "next/link";
import type { ComponentProps } from "react";

export type AppLinkProps = ComponentProps<typeof NextLink>;

// 默认关闭视口自动 RSC 预取，避免页面加载和滚动时触发大量后台边缘请求；
// 仍由 Next.js Link 输出标准可抓取的 <a href="...">，点击后按需加载目标路由。
export default function AppLink({ prefetch = false, ...props }: AppLinkProps) {
  return <NextLink prefetch={prefetch} {...props} />;
}
