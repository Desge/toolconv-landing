# ToolConv 根站开发约定

涉及页面、工具说明或发布时，先查阅 `.agentdocs/index.md`。

## 本地验证

- 用 `npm ci` 安装锁定的依赖，使用满足依赖要求的 Node.js 24 或更新版本。
- 用 `npm run lint` 做 TypeScript 类型检查。本仓库沿用现有文件的排版约定，用 `git diff --check` 校验改动的空白与换行。
- 用 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts` 运行 Node.js 原生测试。功能或工具说明发生变化时，用可复现的输入验证示例，并补充适用的页面集成检查。
- 用 `npm run build` 构建后，通过 `npm run start -- --hostname 127.0.0.1 --port 3197` 预览生产构建。修改公开内容时运行 `npx tsx --test scripts/public-content.integration.ts`；修改根布局或语言路由时同时运行 `npx tsx --test scripts/html-lang.integration.ts`；修改目录搜索、工具卡片或客户端载荷时同时运行 `npx tsx --test scripts/catalog-payload.integration.ts`；并在浏览器验证关键交互。

## 变更边界

- 工具文案须与根站工作区的真实输入、输出和限制一致。公开内容同时维护英语和简体中文。
- 新增代码文件控制在 1000 行以内。局部维护优先收缩存量代码，新增职责拆入对应模块。
