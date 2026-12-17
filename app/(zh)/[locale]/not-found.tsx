import { NotFoundContent } from "@/components/layout/NotFoundContent";

// [locale] 段下的 404 页：NotFoundContent 客户端从 URL 路径提取 locale 渲染对应语言
export default function NotFound() {
  return <NotFoundContent />;
}
