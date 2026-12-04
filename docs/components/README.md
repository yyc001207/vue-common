# 组件文档

本目录按组件拆分说明文档，一个组件一个文件；表格类组件的列表与树形模式写在同一个文档中，不单独拆分。

| 组件 | 文档 | 说明 |
| --- | --- | --- |
| Modal | [modal.md](./modal.md) | 函数式弹框，Promise 关闭、异步 loading、表单与自定义底部 |
| Drawer | [drawer.md](./drawer.md) | 函数式抽屉，Promise 关闭、异步 loading、方向与尺寸配置 |
| FormModal | [form-modal.md](./form-modal.md) | 基于 Modal 与 Form 派生的表单提交弹框，自动校验、提交 loading 与重置 |
| FormDrawer | [form-drawer.md](./form-drawer.md) | 基于 Drawer 与 Form 派生的表单提交抽屉，遮罩默认不关闭 |
| SearchForm | [search-form.md](./search-form.md) | 基于 Form 派生的搜索表单，补充搜索/重置按钮与事件 |
| Form | [form.md](./form.md) | 配置式可编辑表单，内置常用规则与字段联动，按钮由调用方提供 |
| QueryTable | [query-table.md](./query-table.md) | 搜索区 + 工具栏 + 表格 + 分页，列表与树形共用一份文档 |

工具方法与依赖说明分别见 [工具方法移植](../utils.md) 与 [依赖说明](../dependencies.md)。

## 组织方式

每个功能使用一个 PascalCase 目录，目录内包含共享类型与三份互不依赖的实现：

```text
SearchForm/
├── types.ts                    # 对外参数类型，三份实现共用
├── SearchForm.element.vue      # Element Plus 实现
├── SearchForm.ant.vue          # Ant Design Vue 实现
└── SearchForm.naive.vue        # Naive UI 实现
```

- 文件后缀 `.element.ts`、`.ant.ts`、`.naive.ts` 分别表示对应 UI 库的实现；模板组件对应 `.element.vue`、`.ant.vue`、`.naive.vue`。
- 三份实现的函数名、参数、返回值、取消与异常行为必须一致；Naive UI 的原生能力差异不强制逐项对齐。
- 不提供统一入口组件或函数，不按环境变量在组件内部切换实现。
- 派生组件允许组合同目录 UI 库对应的基础组件，例如 SearchForm 组合 Form；其余依赖限制不变。
- 实现文件不引入 UI 库样式，样式由使用方项目统一引入；Naive UI 使用 CSS-in-JS，无需额外样式文件。

## 复制到其他项目

以 `SearchForm` 为例：

1. 先复制 `src/components/Form` 下的 `types.ts` 与目标 UI 库实现，再复制 `src/components/SearchForm` 下的 `types.ts` 与对应实现文件，两个目录保持相邻。
2. 目标项目安装并注册对应 UI 库，引入对应样式；Naive UI 使用 CSS-in-JS，无需引入样式文件。
3. 将文件放入目标项目的组件目录，按目标项目的路径规范调整 `import`。
4. 不需要复制 `src/main.ts`、`src/stores`、`src/router`，组件实现不依赖它们。
5. 按目标项目的格式化与命名规范微调后即可直接调用。

如果目标项目只需要 JS，可把 `types.ts` 中的类型合并到实现文件顶部后删除类型导入。`FormModal` 额外依赖 `Modal` 与 `Form`，`FormDrawer` 额外依赖 `Drawer` 与 `Form`，复制步骤见各自文档；`QueryTable` 额外依赖 `SearchForm`，`SearchForm` 又依赖 `Form`，复制步骤见 [query-table.md](./query-table.md#复制到其他项目)。

## 新增组件检查清单

1. 使用 PascalCase 目录，类型统一放在 `types.ts`。
2. 同时提供 `.element.ts`、`.ant.ts` 与 `.naive.ts`（或同名 `.vue`）三份实现，函数签名与返回值一致。
3. 实现文件只依赖对应 UI 库、同目录类型文件与原生 API；派生组件可组合对应 UI 库的基础组件（如 SearchForm 组合 Form），其余项目内模块不得引用。
4. 在 `src/views/DemoView.vue` 或对应专题展示页补充示例，同一页面分别验证三套实现。
5. 在本目录新增 `<组件>.md`，按用途、props / 函数参数、事件、返回值与复制步骤组织；表格类组件的列表与树形写在同一份文档中。
