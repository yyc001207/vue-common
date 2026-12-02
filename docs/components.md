# 组件与工具移植说明

本文档说明 `src/components` 中调用式组件的用法，以及如何把组件与工具方法复制到其他 Vue 项目。

## 1. 组织方式

每个功能使用一个 PascalCase 目录，目录内包含共享类型与两份互不依赖的实现：

```text
ConfirmDialog/
├── types.ts                    # 对外参数类型，两份实现共用
├── ConfirmDialog.element.ts    # Element Plus 实现
└── ConfirmDialog.ant.ts        # Ant Design Vue 实现
```

- 文件后缀 `.element.ts`、`.ant.ts` 分别表示对应 UI 库的实现；模板组件对应 `.element.vue`、`.ant.vue`。
- 两份实现的函数名、参数、返回值、取消与异常行为必须一致。
- 不提供统一入口组件或函数，不按环境变量在组件内部切换实现。
- 实现文件不引入 UI 库样式，样式由使用方项目统一引入。

## 2. ConfirmDialog

调用式确认弹框，确认返回 `true`，取消或关闭返回 `false`。

### 参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| title | string | 否 | `提示` | 弹窗标题 |
| content | string | 是 | - | 弹窗正文 |
| confirmText | string | 否 | `确定` | 确认按钮文案 |
| cancelText | string | 否 | `取消` | 取消按钮文案 |

### 返回值

`Promise<boolean>`：点击确认返回 `true`，点击取消、关闭弹窗或按 Esc 返回 `false`。

### Element Plus 用法

```ts
import { confirmDialog } from '@/components/ConfirmDialog/ConfirmDialog.element'

const confirmed = await confirmDialog({
  title: '删除确认',
  content: '删除后不可恢复，确定继续吗？',
  confirmText: '删除',
  cancelText: '取消',
})
```

目标项目需已安装 Element Plus 并引入 `element-plus/dist/index.css`。

### Ant Design Vue 用法

```ts
import { confirmDialog } from '@/components/ConfirmDialog/ConfirmDialog.ant'

const confirmed = await confirmDialog({
  title: '删除确认',
  content: '删除后不可恢复，确定继续吗？',
  confirmText: '删除',
  cancelText: '取消',
})
```

目标项目需已安装 Ant Design Vue 并引入 `ant-design-vue/dist/reset.css`。

## 3. 复制到其他项目

以 `ConfirmDialog` 为例：

1. 从 `src/components/ConfirmDialog` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，例如 `ConfirmDialog.element.ts`。
2. 目标项目安装并注册对应 UI 库，引入对应样式；已安装则跳过。
3. 将文件放入目标项目的组件目录，按目标项目的路径规范调整 `import`。
4. 不需要复制 `src/main.ts`、`src/stores`、`src/router`，组件实现不依赖它们。
5. 按目标项目的格式化与命名规范微调后即可直接调用。

如果目标项目只需要 JS，可把 `types.ts` 中的类型合并到实现文件顶部后删除类型导入。

## 4. 工具方法移植

`src/utils/index.ts` 提供日期格式化、有效性判断，并统一导出 `debounce`、`throttle`、`cloneDeep`。

- 复制时需同步安装 `dayjs` 与 `lodash-es`，或把实现替换为目标项目已有的工具库。
- 工具方法不依赖 Vue、UI 库与项目状态，可以整文件直接复制。
- 日期插件（如 `relativeTime`）如需启用，在复制后的文件内统一 `dayjs.extend`。

## 5. 新增组件检查清单

1. 使用 PascalCase 目录，类型统一放在 `types.ts`。
2. 同时提供 `.element.ts` 与 `.ant.ts`（或同名 `.vue`）两份实现，函数签名与返回值一致。
3. 实现文件只依赖对应 UI 库、同目录类型文件与原生 API，不引用项目内其他模块。
4. 在 `src/views/DemoView.vue` 补充示例。
5. 在演示页同一页面分别验证两套实现。
6. 在本文档补充组件用途、参数、返回值与复制说明。
