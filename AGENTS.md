# AGENTS.md

本文件是本项目的强制规范与约束，优先级高于个人习惯。README.md 负责面向使用者的项目说明，docs/ 负责依赖与使用文档，本文件负责面向开发者的执行规则，三者不重复、不冲突。

## 1. 项目定位与范围

- 项目名 `vue-common`，基于 Vue 3 + TypeScript + Vite 8，用于沉淀常用组件与通用方法。
- 组件采用双 UI 适配：同一套对外接口分别提供 Element Plus 与 Ant Design Vue 两套实现，UI 库差异只能出现在适配层与组件实现文件中。
- 已集成 Vue Router、Pinia、VueUse、lodash-es、dayjs，作为完整 Vue 工程生态与常用工具基础。
- `src/views/HomeView.vue`、`src/views/DemoView.vue` 是工程示例页，用于展示组件与生态用法，修改组件后必须同步维护示例。
- 不引入后端服务、数据库、微前端框架等与本组件工程无关的能力，除非明确要求。

## 2. 环境与包管理

- Node 版本要求：`>=22.12.0`（Vite 8 与 @vueuse/core 15 的 engines 要求）。
- 包管理器固定为 pnpm，仓库中只允许存在 `pnpm-lock.yaml`；禁止使用 npm、yarn、cnpm，禁止生成 `package-lock.json`、`yarn.lock`。
- 依赖安装、卸载命令由项目负责人执行，Agent 只给出命令建议，不自行运行 `pnpm add`、`pnpm remove`、`pnpm install`。
- 禁止手工编辑 `pnpm-lock.yaml`；锁文件必须与 `package.json` 变更一起提交。
- 新增依赖前先说明用途、体积、许可证与维护状态，能用现有依赖或原生 API 实现的不新增依赖。
- `vite.config.ts` 中的 DevTools 配置 `apply: 'serve'` 只用于开发环境，不要改为对构建产物生效。

## 3. 目录与文件职责

- `src/main.ts`：应用入口，负责加载 UI 适配器、注册 Pinia 与 Router、挂载应用。
- `src/App.vue`：根组件，只做全局布局与导航，不写业务逻辑。
- `src/adapters/`：UI 组件库适配层，包含统一契约 `types.ts`、注入能力 `ui-context.ts`、各 UI 库适配器与动态加载入口 `index.ts`。
- `src/components/`：可复用组件目录。每个组件使用 PascalCase 同名目录，例如 `src/components/VcButton/VcButton.vue`。
- `src/router/`：路由表与路由守卫，页面组件必须懒加载。
- `src/stores/`：Pinia store，使用 setup 写法，文件名与 store 名一致。
- `src/utils/`：通用方法，lodash-es 与 dayjs 只能在此目录直接引入并统一导出。
- `src/composables/`：可复用的组合式函数，目录不存在时按需创建。
- `src/views/`：页面级组件，只负责组装组件与调用 store、路由、工具方法。
- `src/assets/`：需要经过构建处理的资源，必须通过 `import` 引入后使用。
- `public/`：原样拷贝到产物根目录的静态资源，引用时使用以 `/` 开头的绝对路径。
- `docs/`：项目文档目录，依赖与使用说明统一放这里，禁止散落在根目录。
- 全局样式仅允许放在 `src/style.css` 并由 `src/main.ts` 引入；页面与组件样式使用 `<style scoped>`。

## 4. 双 UI 适配规则

- 适配器契约定义在 `src/adapters/types.ts`，包含 `name`、`label`、`install`、`message`、`confirm`；修改契约必须同步实现全部适配器，并更新 `docs/dependencies.md`。
- 组件通过 `useUiAdapter()` 获取当前适配器，禁止在业务代码中直接调用 `ElMessage`、`ElMessageBox`、Ant Design Vue 的 `message`、`Modal` 等 API。
- UI 库直接导入只允许出现在两个位置：
  - `src/adapters/element-plus/**` 与 `src/adapters/ant-design-vue/**`；
  - 组件的 `*.element.vue`、`*.ant.vue` 实现文件。
- 页面、store、router、utils、composables 以及其他组件禁止导入 `element-plus`、`ant-design-vue`。
- 新增组件必须提供 `VcXxx.vue` 入口、`VcXxx.element.vue`、`VcXxx.ant.vue` 三个文件，类型放在同目录 `types.ts`，对外 props、事件、插槽完全一致，差异只在实现文件内部转换。
- 入口组件通过 `defineAsyncComponent` 按适配器动态选择实现，禁止在入口文件静态导入两套 UI 库。
- 新增组件后必须在 `src/views/DemoView.vue` 补充示例；两种 UI 库下都要验证渲染与交互正常。
- 切换 UI 库通过 `.env.local` 中的 `VITE_UI_LIBRARY` 控制，默认 `element-plus`；禁止通过修改源码或注释切换。
- 新增第三套 UI 库时：实现对应适配器、在 `src/adapters/index.ts` 的 `loadUiAdapter` 中注册、为已有组件补齐实现，并更新 README 与 docs。

## 5. 编码规范

- 统一使用 Vue 3 Composition API + `<script setup lang="ts">`；禁止 Options API、`defineComponent` 选项式写法以及任何 Vue 2 语法。
- 组件入参用 `defineProps<Props>()` 声明类型，事件用 `defineEmits<{ ... }>()` 声明，禁止运行时 `props: {}` 与 `emits: []` 写法。
- 类型导入必须使用 `import type`（`verbatimModuleSyntax: true`）。
- 禁止 `enum`、`namespace`、构造函数参数属性、`import x = require()` 等不可擦除语法（`erasableSyntaxOnly: true`），枚举场景改用 `as const` 对象或联合类型。
- `tsconfig.app.json` 已开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`：不允许遗留未使用的变量、参数、导入，`switch` 不允许落空分支。
- 禁止用 `any`、`@ts-ignore`、`@ts-expect-error` 掩盖类型错误；确实无法避免时必须在同行注释说明原因。
- 代码风格与现有代码保持一致：2 空格缩进、单引号、语句末尾不写分号、对象与数组末尾不保留多余逗号。
- 命名规则：组件 PascalCase；组合式函数 `useXxx`；工具函数与变量 camelCase；常量 UPPER_SNAKE_CASE；组件对外暴露的 CSS 类名使用 `vc-` 前缀加 BEM（如 `vc-query-table__header`）。
- 模板中禁止使用 `v-html` 渲染不可信内容；列表渲染必须提供稳定的 `:key`，禁止用数组下标作为可增删列表的 key。
- 组件公共逻辑优先抽到 `src/utils` 或 `src/composables`，禁止在多个组件中复制粘贴同一段实现。

## 6. 构建与验证

- 常用命令：`pnpm dev` 启动开发服务器；`pnpm build` 执行 `vue-tsc -b && vite build`；`pnpm preview` 预览构建产物。
- 任何提交前必须保证 `pnpm build` 通过；类型检查失败不允许提交。
- 新增或修改组件后，必须在开发服务器中检查示例页面，确认两套 UI 库实现均无渲染与交互异常。
- 构建产物输出到 `dist/`，该目录已被 `.gitignore` 忽略，禁止提交 `dist/`、`node_modules/`、`*.local`。
- 发布或交付前清理调试代码，包括 `console.*`、`debugger`、临时注释与测试数据。

## 7. 依赖与版本

- Vue 固定 3.5.x 系列，禁止降级到 Vue 2 或混用 Vue 2 生态库。
- TypeScript 使用 `~6.0.3` 这样的次版本锁定方式，不要用 `^` 引入未验证的次版本。
- Vite 主版本为 8，升级 Vite、Vue、TypeScript、Vue Router、Pinia 等核心依赖必须单独提交，并附 `pnpm build` 通过的结果。
- lodash-es 只允许 ESM 包，禁止安装 `lodash` 全量包；日期库只允许 dayjs，禁止引入 moment.js。
- 当前 `element-plus` 与 `ant-design-vue` 作为普通依赖安装；若改为 npm 包发布，必须调整为可选 peerDependencies 并在 docs 中说明。
- 不引入已废弃、停止维护或与 Vue 3 不兼容的依赖。

## 8. Git 与提交

- 默认分支为 `master`。
- 提交信息遵循 Conventional Commits，使用中文描述，格式如 `feat: 新增查询表格组件`、`fix: 修复构建时类型报错`、`docs: 更新依赖说明`、`chore: 升级 Vite 依赖`。
- 一次提交只做一件事，禁止把功能代码、依赖升级、格式化混在同一个提交中。
- 允许在完成改动并自检后按上述规则直接 commit；禁止自行执行 `push`、`pull`、`fetch`、`rebase`、`merge`、`reset`、`tag`、`subtree` 等操作，需要时先说明并征得确认。
- 提交前必须查看 `git status` 与 `git diff`，确认没有误提交本地配置、密钥或无关文件。

## 9. 文档与安全

- 修改脚本命令、目录结构、依赖、组件对外 API 时，同步更新 README.md 与 docs/ 中对应文档。
- 新增或升级依赖必须同步更新 `docs/dependencies.md` 的用途、引入位置与限制说明。
- 禁止提交任何密钥、令牌、账号密码；本地配置使用 `*.local` 文件且不纳入版本管理。
- 对外暴露的组件与工具需要写清参数、返回值、使用示例，避免只有实现没有说明。
