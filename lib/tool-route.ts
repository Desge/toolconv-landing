// 工具路由路径与转换类判定（纯函数，无数据依赖）。
// 客户端组件必须从本模块引入，避免把整份工具注册表与正文内容打进客户端 bundle。
export function isConvertSlug(slug: string): boolean {
  return /^[a-z0-9]+-to-[a-z0-9]+$/.test(slug);
}

// 工具的路由路径段（不含 locale 前缀、不含域名）。
// 全站内链、sitemap、canonical 都应通过此函数取路径，保证转换类自动指向 /convert/。
export function toolRoutePath(slug: string): string {
  return isConvertSlug(slug) ? `/convert/${slug}/` : `/tools/${slug}/`;
}
