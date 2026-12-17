// 工具路由的纯路径函数，不依赖工具注册表数据，供客户端组件安全引用。
export function isConvertSlug(slug: string): boolean {
  return /^[a-z0-9]+-to-[a-z0-9]+$/.test(slug);
}

export function toolRoutePath(slug: string): string {
  return isConvertSlug(slug) ? `/convert/${slug}/` : `/tools/${slug}/`;
}
