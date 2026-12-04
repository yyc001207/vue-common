# vue-common

基于 Vue 3 + TypeScript + Vite 8 的常用组件与工具方法仓库。同一个功能分别用 Element Plus、Ant Design Vue 与 Naive UI 各实现一遍，三份实现互不依赖，复制对应文件即可迁移到其他项目。工程内已接入 Vue Router、Pinia、VueUse 等常用生态库。

## 能力

- 三库独立实现：每个组件或方法提供 `.element.*`、`.ant.*` 与 `.naive.*` 三份实现，不做统一入口封装。
- 复制即用：实现文件只依赖对应 UI 库与同目录类型文件，不依赖全局注入、路径别名或项目状态。
- 调用式组件示例：`Modal` 基于 `ElDialog` / Ant Design Vue `Modal` / Naive UI `NModal` 实现函数式弹框，支持 Promise 异步关闭、表单校验、异步删除加载与手动关闭。
- 函数式抽屉：`Drawer` 基于 `ElDrawer` / Ant Design Vue `Drawer` / Naive UI `NDrawer` 实现函数式抽屉，支持四个弹出方向、尺寸配置、异步 loading、Promise 关闭与自定义底部；抽屉空间较大，适合承载表格、详情等较多展示内容或表单。
- 表单提交弹框：`FormModal` 基于 `Modal` 与 `Form` 派生，调用 `openFormModal` 即可打开配置式表单弹框，提交时自动校验，异步提交期间按钮 loading，成功后关闭并返回提交数据，底部内置重置按钮，点击遮罩默认不关闭。
- 表单提交抽屉：`FormDrawer` 基于 `Drawer` 与 `Form` 派生，字段配置、校验与提交流程与 `FormModal` 一致，适合字段较多、需要保留页面上下文的编辑场景。
- 搜索表单：`SearchForm` 基于 `Form` 派生，只补充搜索/重置按钮与 `search` / `reset` 事件，字段配置、异步选项与布局直接复用 `Form`。
- 配置式表单：`Form` 用字段配置生成输入、文本域、数字、开关、下拉、单选、多选、日期时间、级联、树选择、滑块、评分等常用控件，支持内置校验、原生规则透传、字段级显隐/禁用/赋值联动、依赖字段的异步选项与字段插槽；按钮不内置，通过 ref 暴露 `validate`、`reset`、`clearValidate`。
- 查询表格：`QueryTable` 封装搜索区、工具栏、表格与分页，内部维护查询、分页、排序、列筛选与行选择状态，父组件只提供 `query` 方法与最终参数回调，并通过 ref 暴露 `refresh`、`reset`、`getParams`、`clearSelection`。单元格使用 `cell-列key` 插槽自定义，列配置 `filterField` 可把表头筛选与搜索区同名字段双向联动；开启 `fitHeight` 后表体按真实可用高度内部滚动。
- 树形表格：`QueryTable` 支持 `tree` 模式，直接渲染 `listToTree` 生成的树数据；`src/utils/tree.ts` 提供 `listToTree`、`treeToList` 与 `dfsTree`。
- 工具方法：防抖、节流、深拷贝、日期格式化与树工具按职责拆分在 `src/utils` 的独立文件中，业务侧直接从具体文件引入。
- 完整生态：Vue Router 路由、Pinia 状态管理、VueUse 组合式工具开箱即用。
- 文档规范：`AGENTS.md` 约束开发行为，`docs/` 记录依赖与组件移植方式。

## 技术栈

| 依赖 | 版本 | 作用 |
| --- | --- | --- |
| Vue | 3.5.46 | 运行时框架，统一使用 Composition API |
| Vue Router | 5.5.3 | 页面路由与懒加载 |
| Pinia | 4.1.0 | 全局状态管理 |
| Element Plus | 2.14.9 | UI 组件库之一，默认用于演示 |
| Ant Design Vue | 4.2.6 | UI 组件库之一，与 Element Plus 同时在演示页使用 |
| Naive UI | 2.45.3 | UI 组件库之一，CSS-in-JS，与另外两个库同时在演示页使用 |
| VueUse | 15.1.0 | 常用组合式函数 |
| lodash-es | 4.18.1 | 函数工具（防抖、节流、深拷贝等） |
| dayjs | 1.11.23 | 日期解析与格式化 |
| Vite | 8.4.0 | 开发服务器与构建工具 |
| TypeScript / vue-tsc | ~6.0.3 / 3.3.14 | 类型系统与构建前类型检查 |

各依赖的用途与引入限制见 [docs/dependencies.md](./docs/dependencies.md)。

## 环境要求

- Node.js：`>=22.12.0`（Vite 8 与 @vueuse/core 15 的 engines 要求）
- pnpm：建议 10 及以上，仓库只使用 `pnpm-lock.yaml` 锁定依赖

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器（默认 http://localhost:5173）
pnpm dev

# 类型检查并构建生产产物，输出到 dist/
pnpm build

# 本地预览构建产物
pnpm preview
```

## 演示方式

演示工程同时安装并注册 Element Plus、Ant Design Vue 与 Naive UI：`src/main.ts` 引入 Element Plus 与 Ant Design Vue 的样式并注册这两个库，通过 `NConfigProvider` 提供 Naive UI 中文语言包，`DemoView` 并排演示 Modal / Drawer（合同提醒、删除客户、客户列表与新建客户）三套实现，`SearchFormView`、`FormView`、`QueryTableView` 与 `TreeTableView` 通过标签切换演示对应组件的三套实现，不需要环境变量切换。各演示页共用 `src/views/demo/businessData.ts` 中的客户、部门与选项数据，呈现同一套客户管理系统的业务场景。

## 目录结构

```text
vue-common/
├── docs/
│   ├── components/            # 组件文档，一个组件一个文件
│   │   ├── README.md          # 组件文档索引与通用复制步骤
│   │   ├── modal.md
│   │   ├── drawer.md
│   │   ├── form-modal.md
│   │   ├── form-drawer.md
│   │   ├── search-form.md
│   │   ├── form.md
│   │   └── query-table.md     # 列表与树形写在同一份文档
│   ├── dependencies.md        # 外部工具库说明
│   └── utils.md               # 工具方法移植
├── public/                    # 原样拷贝的静态资源
│   └── favicon.svg
├── src/
│   ├── components/            # 可复制的组件
│   │   ├── Modal/             # 函数式弹框
│   │   │   ├── types.ts
│   │   │   ├── Modal.element.ts
│   │   │   ├── Modal.ant.ts
│   │   │   └── Modal.naive.ts
│   │   ├── FormModal/         # 基于 Modal 与 Form 的表单提交弹框
│   │   │   ├── types.ts
│   │   │   ├── FormModal.element.ts
│   │   │   ├── FormModal.ant.ts
│   │   │   └── FormModal.naive.ts
│   │   ├── Drawer/            # 函数式抽屉
│   │   │   ├── types.ts
│   │   │   ├── Drawer.element.ts
│   │   │   ├── Drawer.ant.ts
│   │   │   └── Drawer.naive.ts
│   │   ├── FormDrawer/        # 基于 Drawer 与 Form 的表单提交抽屉
│   │   │   ├── types.ts
│   │   │   ├── FormDrawer.element.ts
│   │   │   ├── FormDrawer.ant.ts
│   │   │   └── FormDrawer.naive.ts
│   │   ├── SearchForm/        # 基于 Form 派生的搜索表单
│   │   │   ├── types.ts
│   │   │   ├── SearchForm.element.vue
│   │   │   ├── SearchForm.ant.vue
│   │   │   └── SearchForm.naive.vue
│   │   ├── Form/              # 配置式可编辑表单
│   │   │   ├── types.ts
│   │   │   ├── Form.element.vue
│   │   │   ├── Form.ant.vue
│   │   │   └── Form.naive.vue
│   │   ├── QueryTable/        # 搜索 + 工具栏 + 表格 + 分页 + 树形模式
│   │   │   ├── types.ts
│   │   │   ├── QueryTable.element.vue
│   │   │   ├── QueryTable.ant.vue
│   │   │   └── QueryTable.naive.vue
│   ├── assets/                # 参与构建的资源（需 import 引入）
│   ├── router/
│   │   └── index.ts           # 路由表
│   ├── stores/                # Pinia store
│   │   ├── counter.ts
│   │   └── index.ts
│   ├── utils/                 # 通用工具方法，按文件引入
│   │   ├── dayjs.ts           # dayjs 语言包、日期格式化与有效性判断
│   │   ├── lodash.ts          # debounce / throttle / cloneDeep
│   │   └── tree.ts            # listToTree / treeToList / dfsTree
│   ├── views/                 # 页面组件
│   │   ├── demo/
│   │   │   ├── businessData.ts     # 客户管理系统的共享业务数据与选项
│   │   │   ├── queryTableConfig.ts # 客户表格的字段、列与模拟查询
│   │   │   ├── treeTableConfig.ts  # 组织架构搜索与列配置
│   │   │   ├── searchFormConfig.ts # 客户搜索表单配置
│   │   │   ├── formConfig.ts       # 客户配置式表单配置
│   │   │   ├── CustomerTable.element.vue # ElTable 客户列表示例
│   │   │   ├── CustomerTable.ant.vue   # Ant Table 客户列表示例
│   │   │   ├── CustomerTable.naive.vue # NDataTable 客户列表示例
│   │   │   ├── UploadField.element.vue # ElUpload 字段插槽示例
│   │   │   ├── UploadField.ant.vue # Ant Upload 字段插槽示例
│   │   │   ├── UploadField.naive.vue # NUpload 字段插槽示例
│   │   │   ├── UiLibraryTabs.vue   # 专题页组件库标签切换
│   │   │   └── UserForm.vue        # 弹框内嵌表单示例
│   │   ├── HomeView.vue
│   │   ├── DemoView.vue
│   │   ├── SearchFormView.vue      # 搜索表单专题展示页
│   │   ├── FormView.vue            # 配置式表单专题展示页
│   │   ├── QueryTableView.vue      # 查询表格专题展示页
│   │   └── TreeTableView.vue       # 树形表格专题展示页
│   ├── App.vue                # 根组件与全局布局
│   ├── main.ts                # 应用入口
│   └── style.css              # 全局样式与主题变量
├── .vscode/extensions.json    # 推荐安装 Vue - Official 插件
├── AGENTS.md                  # 项目强制规范与约束
├── index.html                 # HTML 模板，挂载点为 #app
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json              # TypeScript 项目引用入口
├── tsconfig.app.json          # 应用代码的类型配置
├── tsconfig.node.json         # 构建脚本的类型配置
└── vite.config.ts             # Vite 配置
```

## 组件移植方式

以 `Modal` 或 `SearchForm` 为例：

1. 复制 `src/components/Modal/types.ts` 与目标 UI 库对应的一个实现文件，即可得到 Modal。
2. 复制 `src/components/Drawer` 下的类型与目标 UI 库实现，即可得到 Drawer，与 Modal 互不依赖。
3. 复制 `FormModal` 时需同时复制 `Modal` 与 `Form` 目录，表单弹框分别复用两者。
4. 复制 `FormDrawer` 时需同时复制 `Drawer` 与 `Form` 目录，表单抽屉分别复用两者。
5. 复制 `SearchForm` 时，先复制 `src/components/Form` 下的类型与目标 UI 库实现，再复制 `src/components/SearchForm` 下的类型与对应实现，两个目录保持相邻。
6. 复制 `QueryTable` 时需同时复制 `QueryTable`、`SearchForm` 与 `Form` 三个目录，搜索区与字段渲染分别复用后两者。
7. 目标项目安装并注册对应 UI 库，引入对应样式；Naive UI 使用 CSS-in-JS，无需引入样式文件。
8. 放入目标项目组件目录，调整 `import` 路径即可调用。

组件实现不依赖 `src/main.ts`、store 或本工程的路径别名，无需整体迁移工程。详细参数与用法见 [组件文档索引](./docs/components/README.md)，各组件文档为 [Modal](./docs/components/modal.md)、[Drawer](./docs/components/drawer.md)、[FormModal](./docs/components/form-modal.md)、[FormDrawer](./docs/components/form-drawer.md)、[SearchForm](./docs/components/search-form.md)、[Form](./docs/components/form.md) 与 [QueryTable](./docs/components/query-table.md)。

## 开发约定

- 新增组件必须在同一目录提供 `.element.ts`、`.ant.ts` 与 `.naive.ts` 三份独立实现，函数签名、返回值与行为保持一致；Naive UI 的原生能力差异允许保留。
- 禁止为三份实现再包一层统一入口；实现文件不得引用 store、环境变量、路径别名或其他组件，派生组件（如 SearchForm 组合 Form）除外。
- UI 库只能在 `src/components/**/*.element.*`、`src/components/**/*.ant.*`、`src/components/**/*.naive.*`、`src/views/demo/**/*.element.vue`、`src/views/demo/**/*.ant.vue`、`src/views/demo/**/*.naive.vue` 与 `src/main.ts` 中直接导入。
- 组件实现文件不引入 UI 库样式，样式由使用方项目统一引入；Naive UI 使用 CSS-in-JS。
- 通用方法放在 `src/utils`，跨组件状态放在 `src/stores`，可复用组合式函数放在 `src/composables`。
- 新增组件后必须在演示页同时验证三套实现，并保证 `pnpm build` 通过。

完整的编码规范、依赖约束与 Git 提交规则见 [AGENTS.md](./AGENTS.md)。

## 构建与部署

`pnpm build` 生成静态产物 `dist/`，可直接部署到任意静态服务器。若部署在非根路径下，需要在 `vite.config.ts` 中配置 `base` 后再重新构建。
