# vue-common

基于 Vue 3 + TypeScript + Vite 8 的常用组件与工具方法工程。组件采用双 UI 适配方案，同一套对外接口同时支持 Element Plus 与 Ant Design Vue，并集成 Vue Router、Pinia、VueUse 等常用生态库。

## 能力

- 双 UI 适配：UI 库差异收敛在适配层与组件实现文件中，业务代码只依赖统一接口。
- 常用组件：组件放在 `src/components`，对外 props、事件与插槽保持一致。
- 通用方法：防抖、节流、深拷贝、日期格式化等统一收口到 `src/utils`。
- 完整生态：Vue Router 路由、Pinia 状态管理、VueUse 组合式工具开箱即用。
- 工程规范：`AGENTS.md` 约定开发约束，`docs/` 存放依赖与使用文档。

## 技术栈

| 依赖 | 版本 | 作用 |
| --- | --- | --- |
| Vue | 3.5.46 | 运行时框架，统一使用 Composition API |
| Vue Router | 5.5.3 | 页面路由与懒加载 |
| Pinia | 4.1.0 | 全局状态管理 |
| Element Plus | 2.14.9 | UI 组件库之一，默认启用 |
| Ant Design Vue | 4.2.6 | UI 组件库之一，通过环境变量切换 |
| VueUse | 15.1.0 | 常用组合式函数 |
| lodash-es | 4.18.1 | 函数工具（防抖、节流、深拷贝等） |
| dayjs | 1.11.23 | 日期解析与格式化 |
| Vite | 8.4.0 | 开发服务器与构建工具 |
| TypeScript / vue-tsc | ~6.0.3 / 3.3.14 | 类型系统与构建前类型检查 |

各依赖的具体版本、用途与引入限制见 [docs/dependencies.md](./docs/dependencies.md)。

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

## 切换 UI 组件库

默认启用 Element Plus。切换为 Ant Design Vue 时，在项目根目录新建 `.env.local`：

```bash
VITE_UI_LIBRARY=ant-design-vue
```

修改后需重启 `pnpm dev`。适配器与组件实现均采用动态导入，未启用的组件库不会被运行时加载；切换后请到「组件示例」页确认组件渲染正常。

## 目录结构

```text
vue-common/
├── docs/
│   └── dependencies.md        # 外部工具库说明
├── public/                    # 原样拷贝的静态资源
│   └── favicon.svg
├── src/
│   ├── adapters/              # UI 组件库适配层
│   │   ├── ant-design-vue/    # Ant Design Vue 适配器
│   │   ├── element-plus/      # Element Plus 适配器
│   │   ├── index.ts           # 适配器注册与动态加载
│   │   ├── types.ts           # 统一适配器契约
│   │   └── ui-context.ts      # 适配器注入与获取
│   ├── assets/                # 参与构建的资源（需 import 引入）
│   ├── components/            # 可复用组件
│   │   └── VcButton/          # 双 UI 实现示例组件
│   ├── router/
│   │   └── index.ts           # 路由表
│   ├── stores/                # Pinia store
│   │   ├── counter.ts
│   │   └── index.ts
│   ├── utils/                 # 通用工具方法
│   ├── views/                 # 页面组件
│   │   ├── HomeView.vue
│   │   └── DemoView.vue
│   ├── App.vue                # 根组件与全局布局
│   ├── env.d.ts               # 环境变量类型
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

## 组件开发约定

- 组件统一使用 `<script setup lang="ts">`，目录名、文件名、组件名保持一致的 PascalCase。
- 新增组件必须提供 `VcXxx.vue` 入口、`VcXxx.element.vue` 与 `VcXxx.ant.vue` 两套实现，对外 props、事件、插槽完全一致。
- UI 库只能在 `src/adapters/**` 与组件的 `*.element.vue`、`*.ant.vue` 中直接导入，其他位置通过 `useUiAdapter()` 获取统一能力。
- 通用方法放在 `src/utils`，跨组件状态放在 `src/stores`，可复用组合式函数放在 `src/composables`。
- 提交前必须保证 `pnpm build` 通过。

完整的编码规范、依赖约束与 Git 提交规则见 [AGENTS.md](./AGENTS.md)。

## 构建与部署

`pnpm build` 生成静态产物 `dist/`，可直接部署到任意静态服务器。若部署在非根路径下，需要在 `vite.config.ts` 中配置 `base` 后再重新构建。
