# 山竹记账前端

本文件适用于本仓库。以下命令均在仓库根目录执行。

## 代码入口

- Vue 3、TypeScript、Vite。入口 `src/main.ts` 注册 Pinia、Vue Router、路由守卫和会话失效处理。路由表见 `src/config/routes.ts`。
- 在 `src/views/` 组织页面，`src/layouts/` 放布局，`src/components/` 按业务拆分组件，`src/shared/` 放通用组件和工具。状态放在 `src/stores/`，组合函数见 `src/hooks/`。
- 组件沿用 `.tsx`、`defineComponent` 和 `setup` 返回的 JSX 渲染函数。局部样式用同名 `.module.scss`，通常导入为 `s`。保持移动端布局，复用 Vant，统计图参考 `src/components/statistics/` 的 ECharts 封装。
- SVG 图标放到 `src/assets/icons/`，复用 `src/shared/Icon.tsx`。入口通过 `@svgstore` 加载 `src/vite_plugins/svgstore.js` 生成的图标集合。

## 数据与交互

- 统一用 `src/shared/Http.tsx` 导出的 `http`，沿用 Bearer 令牌和 `_autoLoading` 处理。接口类型见 `src/env.d.ts`，区分 `Resource<T>` 和 `Resources<T>`。改字段时同步检查调用处和 `src/mock/mock.tsx`。
- 会话逻辑见 `src/stores/useMeStore.tsx`。受保护路由等待 `meStore.ready()`，未登录时保留 `return_to`。处理 401 时只清除与该请求令牌匹配的当前会话。
- 表单复用 `src/shared/Form.tsx` 和 `validate.ts`，沿用响应式字段错误和 `FormErrors<T>`。账本日期复用 `src/shared/ledgerDate.ts`，按北京时间划分日期。金额展示复用 `src/shared/Money.tsx`。

## 开发与验证

- `pnpm install` 安装依赖。`pnpm dev` 启动开发服务，Vite 将 `/api/v1` 代理到 `http://127.0.0.1:8000`。
- `pnpm dev:mock` 只在响应拦截器中替换匹配 `_mock` 的数据。请求仍会发出，无响应的网络错误会继续抛出。测试写操作前确认代理指向测试环境。
- `pnpm build` 先运行 `vue-tsc --noEmit`，再执行 Vite 构建。`package.json` 未定义测试脚本。交互变更用开发服务在移动端视口手测相关流程，覆盖正常、空数据和错误状态。
- `pnpm preview` 预览构建产物。构建时 `DEBUG` 为假，HTTP 客户端使用生产地址，避免在预览中写入真实数据。

## 边界

只改任务涉及的前端文件。不要手改 `dist/`、`node_modules/` 或暴露 `oss-config.env`。未经明确要求，不改生产地址、部署脚本或发布工作流，不部署。

## 指引维护

- 当项目架构、技术栈、目录结构、开发测试命令或长期开发约定发生变化时，在同一任务中核对实际代码与配置，并同步更新本仓库的 AGENTS.md。普通功能增删或临时任务细节不必记录；仅更新发生变化的长期指引，保留其他仍适用的规则。
