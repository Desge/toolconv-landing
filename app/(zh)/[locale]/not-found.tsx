import { NotFoundContent } from "@/components/layout/NotFoundContent";

// [locale] 路由组下的 404 页：路由组仅服务中文，直接按 zh 服务端渲染。
export default function NotFound() {
  return <NotFoundContent locale="zh" />;
}
