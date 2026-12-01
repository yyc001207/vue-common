# 外部工具库说明

本文档记录项目使用的外部依赖：用途、引入方式、使用限制与升级注意事项。README.md 面向使用者介绍项目，AGENTS.md 规定强制开发约束，本文档负责解释每个依赖为什么存在、应该怎么用。

依赖的实际版本以 `package.json` 与 `pnpm-lock.yaml` 为准。

## 1. 依赖总览

| 分类 | 包名 | 用途 | 引入位置 |
| --- | --- | --- | --- |
| 核心框架 | vue | 应用运行时与组件模型 | 全项目 |
| 路由 | vue-router | 页面路由与导航 | `src/router`、页面组件 |
| 状态管理 | pinia | 跨组件共享状态 | `src/stores`、页面组件 |
| UI 组件库 | element-plus | Element Plus 风格的组件实现 | `src/adapters/element-plus`、`*.element.vue` |
| UI 组件库 | ant-design-vue | Ant Design Vue 风格的组件实现 | `src/adapters/ant-design-vue`、`*.ant.vue` |
| 组合式工具 | @vueuse/core | 常用组合式函数（时间、存储、事件等） | `src/composables`、`src/views` |
| 通用工具 | lodash-es | 防抖、节流、深拷贝等函数工具 | 仅 `src/utils` |
| 日期工具 | dayjs | 日期解析、格式化与计算 | 仅 `src/utils` |
| 类型声明 | @types/lodash-es | lodash-es 的 TypeScript 类型 | 开发环境 |
| 构建工具 | vite | 开发服务器与生产构建 | 工程配置 |
| Vue 插件 | @vitejs/plugin-vue | 编译 `.vue` 单文件组件 | `vite.config.ts` |
| 类型系统 | typescript | 类型检查与编译 | 工程配置 |
| 类型检查 | vue-tsc | 构建前检查 Vue 与 TS 类型 | `pnpm build` |
| 开发调试 | @vitejs/devtools | 开发环境调试面板，仅在 `pnpm dev` 生效 | `vite.config.ts` |
| Node 类型 | @types/node | 构建脚本的 Node 类型 | 开发环境 |

## 2. Vue 生态

### vue

- 版本策略：固定 3.5.x 系列，禁止降级到 Vue 2，禁止混用依赖 Vue 2 的第三方库。
- 统一使用 Composition API 与 `<script setup lang="ts">`，组件逻辑以组合式函数组织。
- 全局状态放 Pinia，路由放 Vue Router，不要用 Vue 实例挂载全局变量。

### vue-router

- 入口：[src/router/index.ts](../src/router/index.ts)，使用 `createRouter` + `createWebHistory(import.meta.env.BASE_URL)`。
- 页面组件一律懒加载：`component: () => import('../views/XxxView.vue')`。
- 路由标题写在 `meta.title`，由 `afterEach` 统一更新 `document.title`。
- 新增页面时同步在 `routes` 中注册，未匹配路径统一重定向到首页。
- 默认导出实例 `router`，在 `src/main.ts` 中通过 `app.use(router)` 注册。

### pinia

- 实例：[src/stores/index.ts](../src/stores/index.ts)，通过 `createPinia()` 创建并在入口注册。
- store 使用 setup 写法（`defineStore('name', () => { ... })`），文件名与 store 名一致，统一放在 `src/stores`。
- 组件内通过 `useXxxStore()` 使用，禁止在组件里直接修改其他 store 的 state，跨 store 变更通过 action 完成。
- 演示实现：[src/stores/counter.ts](../src/stores/counter.ts)。

## 3. UI 组件库与双适配

项目同时适配 Element Plus 与 Ant Design Vue，核心目标是：同一组件对外只暴露一套 props、事件与插槽，内部根据当前启用的组件库渲染对应实现。

### 适配器契约

适配器接口定义在 [src/adapters/types.ts](../src/adapters/types.ts)，包含：

- `name`：组件库标识，取值为 `element-plus` 或 `ant-design-vue`。
- `install(app)`：安装组件库到 Vue 应用。
- `message`：统一的全局提示方法，包含 `success`、`warning`、`info`、`error`。
- `confirm(options)`：统一确认框，确认返回 `true`，取消或关闭返回 `false`。

应用通过 `provideUiAdapter` 注入适配器，组件与工具方法通过 `useUiAdapter()` 获取，禁止在业务代码中直接调用某个组件库的弹窗 API。

### 启用哪个组件库

- 环境变量 `VITE_UI_LIBRARY` 控制，默认 `element-plus`。
- 本地切换方式：新建 `.env.local`，写入 `VITE_UI_LIBRARY=ant-design-vue`，重启 `pnpm dev`。
- 适配器采用动态导入，未启用的组件库不会被应用到运行时加载；两套实现会作为独立懒加载分包存在于构建产物中。见 [src/adapters/index.ts](../src/adapters/index.ts) 的 `loadUiAdapter`。

### element-plus

- 适配器：[src/adapters/element-plus/index.ts](../src/adapters/element-plus/index.ts)，安装全量组件并设置中文语言包，引入 `element-plus/dist/index.css`。
- 直接导入 `element-plus` 的位置仅限：`src/adapters/element-plus/**` 与组件的 `*.element.vue` 实现文件。
- 工具方法、组合式函数、store、router 中禁止导入 Element Plus 的组件或 `ElMessage`、`ElMessageBox`，需要提示与确认时使用 `useUiAdapter()`。

### ant-design-vue

- 适配器：[src/adapters/ant-design-vue/index.ts](../src/adapters/ant-design-vue/index.ts)，安装 `Antd` 并引入 `ant-design-vue/dist/reset.css`。
- 直接导入 `ant-design-vue` 的位置仅限：`src/adapters/ant-design-vue/**` 与组件的 `*.ant.vue` 实现文件。
- 全局提示使用 `message`，确认框使用 `Modal.confirm` 并包装为 Promise，保证与 Element Plus 适配器行为一致。

### 组件双实现约定

以 [src/components/VcButton](../src/components/VcButton) 为模板：

```text
VcButton/
├── types.ts              # 对外 props 类型，两套实现共用
├── VcButton.vue          # 入口：根据当前适配器选择实现
├── VcButton.element.vue  # Element Plus 实现
└── VcButton.ant.vue      # Ant Design Vue 实现
```

- 对外 props、事件、插槽必须完全一致，差异只在实现文件内部消化。
- 入口组件使用 `defineAsyncComponent` 动态选择实现，避免两套 UI 库同时被加载执行。
- 新增组件必须同时提供两套实现，并在 `src/views/DemoView.vue` 中补充示例。
- 新增第三套 UI 库时：实现 `src/adapters/<库名>/index.ts`，在 `loadUiAdapter` 中注册，并为已有组件补齐 `*.xxx.vue` 实现。

### 发布为 npm 包时的调整

当前 `element-plus` 与 `ant-design-vue` 作为普通依赖安装，保证示例页面可直接运行。若后续以组件库形式发布，应改为可选对等依赖：

```json
{
  "peerDependencies": {
    "element-plus": "^2.0.0",
    "ant-design-vue": "^4.0.0"
  },
  "peerDependenciesMeta": {
    "element-plus": { "optional": true },
    "ant-design-vue": { "optional": true }
  }
}
```

## 4. 通用工具库

### @vueuse/core

- 用于时间、存储、事件监听、浏览器能力等通用组合式逻辑，避免重复手写 `watch` 与生命周期清理。
- 只按需引入具体函数，例如 `import { useNow } from '@vueuse/core'`，禁止整体导入。
- 项目自有的可复用组合式函数放在 `src/composables`，内部可以组合 VueUse，但对外保持业务语义。

### lodash-es

- 必须是 ESM 版本，禁止安装或引入 `lodash` 全量包，避免产物膨胀与 CommonJS 兼容问题。
- 只允许在 `src/utils` 中直接 `import { debounce, throttle, cloneDeep } from 'lodash-es'`，再由 `src/utils/index.ts` 统一导出。
- 业务代码从 `src/utils` 引入，禁止跨层直接依赖 lodash-es，便于后续替换实现。

### dayjs

- 仅用于日期格式化与计算，统一封装在 `src/utils/index.ts` 的 `formatDate`、`isValidDate` 中。
- 需要 `relativeTime`、`utc` 等插件时，在 `src/utils` 内统一 `dayjs.extend`，禁止在组件里各自扩展。
- 禁止再引入 moment.js 等其他日期库，避免包体与 API 重复。

### @types/lodash-es

- 仅开发依赖，为 lodash-es 提供类型声明，不参与运行时。
- 不要手动为 lodash-es 写 `.d.ts` 文件，类型缺失时优先升级 `@types/lodash-es`。

## 5. 构建工具链

- `vite`：开发服务器与构建工具，配置见 [vite.config.ts](../vite.config.ts)。构建产物输出到 `dist/`，已加入 `.gitignore`。
- `@vitejs/plugin-vue`：编译单文件组件，新增 Vite 插件时保持 `plugins` 数组的注册顺序。
- `typescript`：使用 `~` 锁定次版本，禁止随意升级主版本；`tsconfig.app.json` 已开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`erasableSyntaxOnly`、`noFallthroughCasesInSwitch`。
- `vue-tsc`：`pnpm build` 的第一阶段，负责 Vue 模板与 TS 类型检查；类型错误不得绕过。
- `@vitejs/devtools`：调试面板，配置中 `apply: 'serve'` 表示只在开发环境启用，不要改为对构建产物生效。
- `@types/node`：仅用于 `vite.config.ts` 等 Node 侧脚本，业务代码不要引入 Node API。

## 6. 引入位置约束

| 依赖 | 允许直接导入的位置 | 禁止直接导入的位置 |
| --- | --- | --- |
| element-plus | `src/adapters/element-plus/**`、`src/components/**/*.element.vue` | 页面、store、router、utils、composables 及其他组件 |
| ant-design-vue | `src/adapters/ant-design-vue/**`、`src/components/**/*.ant.vue` | 页面、store、router、utils、composables 及其他组件 |
| lodash-es、dayjs | `src/utils/**` | 页面、组件、store、router、composables |
| vue-router | `src/router/**`、`src/App.vue`、`src/views/**` | store、utils |
| pinia | `src/stores/**`、页面与组件通过 `useXxxStore()` 使用 | utils、adapters |
| @vueuse/core | `src/composables/**`、`src/views/**` | adapters、utils |

## 7. 新增依赖流程

1. 确认现有依赖或原生 API 无法满足，说明新增依赖的用途、体积、许可证与维护状态。
2. 安装后必须产生 `package.json` 与 `pnpm-lock.yaml` 的同步变更。
3. 在本文档补充依赖说明、引入位置与使用限制。
4. 在 README.md 的技术栈中补充对应条目。
5. 执行 `pnpm build` 验证类型检查与构建通过。
6. 依赖变更单独提交，不与功能代码混在一起。

## 8. 官方文档

| 依赖 | 文档地址 |
| --- | --- |
| Vue | https://cn.vuejs.org/ |
| Vue Router | https://router.vuejs.org/zh/ |
| Pinia | https://pinia.vuejs.org/zh/ |
| Element Plus | https://element-plus.org/zh-CN/ |
| Ant Design Vue | https://antdv.com/ |
| VueUse | https://vueuse.org/ |
| lodash-es | https://lodash.com/docs/ |
| dayjs | https://dayjs.gitee.io/zh-CN/ |
| Vite | https://cn.vite.dev/ |
