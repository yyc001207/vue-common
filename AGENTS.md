# AGENTS.md

本文件是本项目的强制规范与约束，优先级高于个人习惯。README.md 负责面向使用者的项目说明，docs/ 负责依赖与组件移植文档，本文件负责面向开发者的执行规则，三者不重复、不冲突。

## 1. 项目定位与范围

- 项目名 `vue-common`，基于 Vue 3 + TypeScript + Vite 8，用于沉淀常用组件与通用方法。
- 核心目标是可移植：同一个功能分别用 Element Plus、Ant Design Vue 与 Naive UI 各实现一遍，复制对应文件到其他项目即可使用。
- 禁止在三套实现之上再封装统一入口或运行时适配层；不追求"一套接口自动切换 UI 库"。
- 已集成 Vue Router、Pinia、VueUse、lodash-es、dayjs，作为完整 Vue 工程生态与常用工具基础。
- 演示工程同时安装并注册 Element Plus、Ant Design Vue 与 Naive UI；弹框抽屉页并排展示三套实现，其余专题演示页通过标签切换查看三套实现，禁止按环境变量切换。
- `src/views/HomeView.vue`、`src/views/DemoView.vue`、`src/views/SearchFormView.vue` 是演示页，用于验证三套实现；修改组件后必须同步维护示例。
- 不引入后端服务、数据库、微前端框架等与本组件仓库无关的能力，除非明确要求。

## 2. 环境与包管理

- Node 版本要求：`>=22.12.0`（Vite 8 与 @vueuse/core 15 的 engines 要求）。
- 包管理器固定为 pnpm，仓库中只允许存在 `pnpm-lock.yaml`；禁止使用 npm、yarn、cnpm，禁止生成 `package-lock.json`、`yarn.lock`。
- 依赖安装、卸载命令由项目负责人执行，Agent 只给出命令建议，不自行运行 `pnpm add`、`pnpm remove`、`pnpm install`。
- 禁止手工编辑 `pnpm-lock.yaml`；锁文件必须与 `package.json` 变更一起提交。
- 新增依赖前先说明用途、体积、许可证与维护状态，能用现有依赖或原生 API 实现的不新增依赖。
- `vite.config.ts` 中的 DevTools 配置 `apply: 'serve'` 只用于开发环境，不要改为对构建产物生效。

## 3. 目录与文件职责

- `src/main.ts`：应用入口，同时注册 Element Plus、Ant Design Vue 与 Naive UI 的中文配置，并注册 Pinia 与 Router 后挂载应用。
- `src/App.vue`：根组件，只做全局布局与导航，不写业务逻辑。
- `src/components/`：可复制组件目录。每个功能一个 PascalCase 目录，目录内包含共享 `types.ts` 与三套独立实现文件，例如：
  - `src/components/Modal/types.ts`（函数式弹框的类型、Promise 返回值与实例方法）
  - `src/components/Modal/Modal.element.ts`
  - `src/components/Modal/Modal.ant.ts`
  - `src/components/Modal/Modal.naive.ts`
  - `src/components/SearchForm/types.ts`（搜索字段与 props 类型）
  - `src/components/SearchForm/SearchForm.element.vue`
  - `src/components/SearchForm/SearchForm.ant.vue`
  - `src/components/SearchForm/SearchForm.naive.vue`
- `src/router/`：路由表与路由守卫，页面组件必须懒加载。
- `src/stores/`：Pinia store，使用 setup 写法，文件名与 store 名一致。
- `src/utils/`：通用方法按职责拆分为独立文件，lodash-es 与 dayjs 只能在此目录直接引入；业务侧从具体文件引入，不提供 `index.ts` 统一出口。
- `src/composables/`：可复用的组合式函数，目录不存在时按需创建。
- `src/views/`：页面级组件，只负责组装组件与调用 store、路由、工具方法，禁止直接导入 UI 库。
- `src/assets/`：需要经过构建处理的资源，必须通过 `import` 引入后使用。
- `public/`：原样拷贝到产物根目录的静态资源，引用时使用以 `/` 开头的绝对路径。
- `docs/`：项目文档目录，依赖说明与组件移植说明统一放这里，禁止散落在根目录。
- 全局样式仅允许放在 `src/style.css` 并由 `src/main.ts` 引入；页面与组件样式使用 `<style scoped>`。

## 4. 多实现与移植规则

- 同一组件或调用式方法必须提供三份独立实现：`Xxx.element.ts`、`Xxx.ant.ts` 与 `Xxx.naive.ts`（模板组件为 `Xxx.element.vue`、`Xxx.ant.vue` 与 `Xxx.naive.vue`），共享类型放在同目录 `types.ts`。
- 三份实现的函数名、参数类型、返回值、取消与异常行为必须一致；修改其中一份时必须同步检查另外两份。Naive UI 与另外两库存在原生能力差异时，允许按 Naive UI 自身能力实现，不强制逐项对齐类型与交互。
- 实现文件只允许依赖：对应 UI 库、同目录 `types.ts`、UI 库对应的基础组件（仅限派生组件，如 `SearchForm` 组合 `Form`）与文件内的原生 API。禁止依赖项目内的 store、环境变量、路径别名、全局注入或 `.env`。
- 禁止创建统一入口组件或函数按条件选择实现，也禁止把三份实现包装成同一套 props 的对外组件。
- 派生组件只允许组合对应 UI 库的基础组件（如 `SearchForm` 组合 `Form`），不得依赖其他业务组件或项目内模块。
- 组件实现文件不引入 UI 库样式，样式由使用方项目统一引入；本工程在 `src/main.ts` 中引入 Element Plus 与 Ant Design Vue 样式，Naive UI 使用 CSS-in-JS 无需额外样式文件。
- UI 库直接导入只允许出现在以下位置：
  - `src/components/**/*.element.*`、`src/components/**/*.ant.*`、`src/components/**/*.naive.*`；
  - `src/views/components/**/*.element.vue`、`src/views/components/**/*.ant.vue`、`src/views/components/**/*.naive.vue`（仅用于多库演示，不作为可移植组件）；
  - `src/main.ts`（仅用于演示工程同时注册多个 UI 库）。
- 页面、store、router、utils、composables 禁止导入 `element-plus`、`ant-design-vue`、`naive-ui`。
- 新增组件必须补齐三套实现，在 `src/views/DemoView.vue` 或对应专题展示页（如 `SearchFormView.vue`）同一页面分别演示，并在 `docs/components/` 下新增或更新对应组件文档，记录参数、返回值与复制步骤。
- 演示页必须同时包含三套实现；弹框抽屉页并排展示，其余专题页通过标签切换展示，禁止按环境变量切换或通过修改组件源码切换实现。
- 新增第四套 UI 库支持时，为已有组件补齐 `*.xxx.ts` / `*.xxx.vue` 实现即可，不引入统一适配层。

## 5. 编码规范

- 统一使用 Vue 3 Composition API + `<script setup lang="ts">`；禁止 Options API、`defineComponent` 选项式写法以及任何 Vue 2 语法。
- 组件入参用 `defineProps<Props>()` 声明类型，事件用 `defineEmits<{ ... }>()` 声明，禁止运行时 `props: {}` 与 `emits: []` 写法。
- 类型导入必须使用 `import type`（`verbatimModuleSyntax: true`）。
- 禁止 `enum`、`namespace`、构造函数参数属性、`import x = require()` 等不可擦除语法（`erasableSyntaxOnly: true`），枚举场景改用 `as const` 对象或联合类型。
- `tsconfig.app.json` 已开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`：不允许遗留未使用的变量、参数、导入，`switch` 不允许落空分支。
- 禁止用 `any`、`@ts-ignore`、`@ts-expect-error` 掩盖类型错误；确实无法避免时必须在同行注释说明原因。
- 代码风格与现有代码保持一致：2 空格缩进、单引号、语句末尾不写分号、对象与数组末尾不保留多余逗号。
- 命名规则：组件目录与组件文件 PascalCase；组合式函数 `useXxx`；工具函数与变量 camelCase；常量 UPPER_SNAKE_CASE；组件对外暴露的 CSS 类名使用组件名 kebab-case 前缀加 BEM（如 `confirm-dialog__footer`）。
- 模板中禁止使用 `v-html` 渲染不可信内容；列表渲染必须提供稳定的 `:key`，禁止用数组下标作为可增删列表的 key。
- 组件模板避免使用行内 `style` 设置尺寸、间距与颜色，样式统一写在 `<style scoped>`；`width: 100%` 等占满容器的布局写法可保留，禁止在行内直接写 `px`，动态尺寸使用无单位 CSS 变量并在样式表中用 `calc()` 换算。
- 组件公共逻辑优先抽到 `src/utils` 或 `src/composables`，禁止在多个组件中复制粘贴同一段实现。

## 6. 构建与验证

- 常用命令：`pnpm dev` 启动开发服务器；`pnpm build` 执行 `vue-tsc -b && vite build`；`pnpm preview` 预览构建产物。
- 任何提交前必须保证 `pnpm build` 通过；类型检查失败不允许提交。
- 新增或修改组件后，必须检查演示页同一页面中的三套实现，确认渲染与交互均正常。
- 构建产物输出到 `dist/`，该目录已被 `.gitignore` 忽略，禁止提交 `dist/`、`node_modules/`、`*.local`。
- 发布或交付前清理调试代码，包括 `console.*`、`debugger`、临时注释与测试数据。

## 7. 依赖与版本

- Vue 固定 3.5.x 系列，禁止降级到 Vue 2 或混用 Vue 2 生态库。
- TypeScript 使用 `~6.0.3` 这样的次版本锁定方式，不要用 `^` 引入未验证的次版本。
- Vite 主版本为 8，升级 Vite、Vue、TypeScript、Vue Router、Pinia 等核心依赖必须单独提交，并附 `pnpm build` 通过的结果。
- lodash-es 只允许 ESM 包，禁止安装 `lodash` 全量包；日期库只允许 dayjs，禁止引入 moment.js。
- `element-plus`、`ant-design-vue` 与 `naive-ui` 作为普通依赖安装，保证演示工程可直接运行；若后续改为 npm 包发布，必须调整为可选 peerDependencies 并在 docs 中说明。
- 不引入已废弃、停止维护或与 Vue 3 不兼容的依赖。

## 8. Git 与提交

- 默认分支为 `master`。
- 提交信息遵循 Conventional Commits，使用中文描述，格式如 `feat: 新增确认弹框组件`、`fix: 修复构建时类型报错`、`docs: 更新依赖说明`、`chore: 升级 Vite 依赖`。
- 一次提交只做一件事，禁止把功能代码、依赖升级、格式化混在同一个提交中。
- 允许在完成改动并自检后按上述规则直接 commit；禁止自行执行 `push`、`pull`、`fetch`、`rebase`、`merge`、`reset`、`tag`、`subtree` 等操作，需要时先说明并征得确认。
- 提交前必须查看 `git status` 与 `git diff`，确认没有误提交本地配置、密钥或无关文件。

## 9. 文档与安全

- 修改脚本命令、目录结构、依赖、组件对外 API 时，同步更新 README.md 与 docs/ 中对应文档。
- 新增或升级依赖必须同步更新 `docs/dependencies.md` 的用途、引入位置与限制说明。
- 新增或修改组件必须同步更新 `docs/components/<组件>.md` 的参数、返回值与复制步骤；表格类组件的列表与树形模式写在同一个文档中。
- 禁止提交任何密钥、令牌、账号密码；本地配置使用 `*.local` 文件且不纳入版本管理。
- 对外暴露的组件与工具需要写清参数、返回值、使用示例，避免只有实现没有说明。
