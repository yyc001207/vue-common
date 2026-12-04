# 外部工具库说明

本文档记录项目使用的外部依赖：用途、引入方式、使用限制与升级注意事项。README.md 面向使用者介绍项目，AGENTS.md 规定强制开发约束，本文档负责解释每个依赖为什么存在、应该怎么用。

依赖的实际版本以 `package.json` 与 `pnpm-lock.yaml` 为准。

## 1. 依赖总览

| 分类 | 包名 | 用途 | 引入位置 |
| --- | --- | --- | --- |
| 核心框架 | vue | 应用运行时与组件模型 | 全项目 |
| 路由 | vue-router | 页面路由与导航 | `src/router`、页面组件 |
| 状态管理 | pinia | 跨组件共享状态 | `src/stores`、页面组件 |
| UI 组件库 | element-plus | Element Plus 风格的组件实现 | `src/components/**/*.element.*`、`src/main.ts` |
| UI 组件库 | ant-design-vue | Ant Design Vue 风格的组件实现 | `src/components/**/*.ant.*`、`src/main.ts` |
| UI 组件库 | naive-ui | Naive UI 风格的组件实现（CSS-in-JS，无需额外样式文件） | `src/components/**/*.naive.*`、`src/main.ts` |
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

## 3. UI 组件库与多实现

项目同时安装 Element Plus、Ant Design Vue 与 Naive UI，但不在三者之上再封装统一入口。策略是：同一个组件或调用式方法，分别用三个库各实现一遍，三份实现互不依赖，复制其中一份到其他项目即可直接使用。

### 多实现约定

以 [src/components/SearchForm](../src/components/SearchForm) 为模板：

```text
SearchForm/
├── types.ts                    # 对外参数类型，三份实现共用
├── SearchForm.element.vue      # Element Plus 实现
├── SearchForm.ant.vue          # Ant Design Vue 实现
└── SearchForm.naive.vue        # Naive UI 实现
```

- 三份实现对外函数名、参数类型、返回值与异常行为必须一致，例如 `openModal` 均返回同一套 `ModalHandle<T>`。
- 实现文件只允许依赖：对应的 UI 库、同目录 `types.ts` 与该文件内的原生 API；禁止依赖项目内的全局注入、路径别名、store、环境变量或其他组件。
- 禁止再创建一个统一入口切换三份实现；本工程的演示页在同一页面分别调用三份实现。
- 组件实现文件不引入 UI 库样式，样式由使用方项目统一引入，避免复制后重复引入或覆盖；Naive UI 使用 CSS-in-JS，无需额外样式文件。
- 新增组件必须同时补齐三份实现，并在 `src/views/DemoView.vue` 同一页面分别演示；三套实现都要验证。
- Naive UI 在空值表示、弹框居中、表格单元格渲染方式等方面与另外两个库存在原生差异，不强制逐项对齐，按 Naive UI 自身能力实现。

### element-plus

- 装载：`src/main.ts` 静态引入 `ElementPlus` 与 `element-plus/dist/index.css`，注册到同一个 Vue 应用。
- 直接导入 `element-plus` 的位置仅限：`src/components/**/*.element.*` 与 `src/main.ts`。
- 页面、store、router、utils、composables 中禁止导入 Element Plus 的组件或 `ElMessage`、`ElMessageBox`。

### ant-design-vue

- 装载：`src/main.ts` 静态引入 `Antd` 与 `ant-design-vue/dist/reset.css`，与 Element Plus 同时注册到同一个 Vue 应用。
- 直接导入 `ant-design-vue` 的位置仅限：`src/components/**/*.ant.*` 与 `src/main.ts`。
- 调用式弹框使用 `Modal.confirm` 并包装为 Promise，保证返回值与 Element Plus 实现一致。

### naive-ui

- 装载：`src/main.ts` 通过 `NConfigProvider` 提供 `zhCN` 语言包与 `dateZhCN` 日期语言包，组件使用局部导入，不依赖全局注册。
- 直接导入 `naive-ui` 的位置仅限：`src/components/**/*.naive.*`、`src/views/components/**/*.naive.vue` 与 `src/main.ts`。
- Naive UI 为 CSS-in-JS，无需引入样式文件；函数式弹框与抽屉内部同样包裹 `NConfigProvider`，保证脱离主应用渲染时日期控件仍使用中文语言包。
- 表格单元格使用 Naive UI 的 `render` 能力实现，但在 `QueryTable.naive.vue` 内部统一转发到父组件的 `cell-列key` 插槽，对外仍保持插槽 API。

### 演示工程如何同时使用三个库

- `src/main.ts` 同时注册 Element Plus 与 Ant Design Vue，并按 `ant-design-vue/dist/reset.css`、`element-plus/dist/index.css`、`src/style.css` 的顺序引入样式，保证项目主题样式最后生效；Naive UI 通过 `NConfigProvider` 提供语言包。
- `src/views/DemoView.vue` 并排演示三套实现，其余专题演示页通过 `UiLibraryTabs` 标签切换查看三套实现，不按环境变量切换。
- 三个库同时安装只服务于演示工程；复制组件到其他项目时，目标项目只需安装对应的一份。
- 如果后续引入第四套 UI 库，增加对应实现文件并在演示页补充调用即可，不引入统一适配层。

### 发布为 npm 包时的调整

当前 `element-plus`、`ant-design-vue` 与 `naive-ui` 作为普通依赖安装，保证示例页面可直接运行。若后续以组件库形式发布，应改为可选对等依赖：

```json
{
  "peerDependencies": {
    "element-plus": "^2.0.0",
    "ant-design-vue": "^4.0.0",
    "naive-ui": "^2.0.0"
  },
  "peerDependenciesMeta": {
    "element-plus": { "optional": true },
    "ant-design-vue": { "optional": true },
    "naive-ui": { "optional": true }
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
- 只允许在 `src/utils` 中直接 `import { debounce, throttle, cloneDeep } from 'lodash-es'`，再由 `src/utils/lodash.ts` 按需导出。
- 业务代码从 `src/utils/lodash.ts` 引入，禁止跨层直接依赖 lodash-es，便于后续替换实现。

### dayjs

- 仅用于日期格式化与计算，统一封装在 `src/utils/dayjs.ts` 的 `formatDate`、`isValidDate` 与 `setupDayjsLocale` 中。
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
| element-plus | `src/components/**/*.element.*`、`src/main.ts` | 页面、store、router、utils、composables 及其他组件 |
| ant-design-vue | `src/components/**/*.ant.*`、`src/main.ts` | 页面、store、router、utils、composables 及其他组件 |
| naive-ui | `src/components/**/*.naive.*`、`src/views/components/**/*.naive.vue`、`src/main.ts` | 页面、store、router、utils、composables 及其他组件 |
| lodash-es、dayjs | `src/utils/**` | 页面、组件、store、router、composables |
| vue-router | `src/router/**`、`src/App.vue`、`src/views/**` | store、utils |
| pinia | `src/stores/**`、页面与组件通过 `useXxxStore()` 使用 | utils、组件实现文件 |
| @vueuse/core | `src/composables/**`、`src/views/**` | 组件实现文件、utils |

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
| Naive UI | https://www.naiveui.com/zh-CN/os-theme |
| VueUse | https://vueuse.org/ |
| lodash-es | https://lodash.com/docs/ |
| dayjs | https://dayjs.gitee.io/zh-CN/ |
| Vite | https://cn.vite.dev/ |
