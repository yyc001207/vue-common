# 组件与工具移植说明

本文档说明 `src/components` 中调用式组件的用法，以及如何把组件与工具方法复制到其他 Vue 项目。

## 1. 组织方式

每个功能使用一个 PascalCase 目录，目录内包含共享类型与两份互不依赖的实现：

```text
SearchForm/
├── types.ts                    # 对外参数类型，两份实现共用
├── SearchForm.element.vue      # Element Plus 实现
└── SearchForm.ant.vue          # Ant Design Vue 实现
```

- 文件后缀 `.element.ts`、`.ant.ts` 分别表示对应 UI 库的实现；模板组件对应 `.element.vue`、`.ant.vue`。
- 两份实现的函数名、参数、返回值、取消与异常行为必须一致。
- 不提供统一入口组件或函数，不按环境变量在组件内部切换实现。
- 实现文件不引入 UI 库样式，样式由使用方项目统一引入。

## 2. Modal

函数式弹框，调用 `openModal(options)` 后在 body 中自动创建弹框，关闭后自动卸载，无需在模板中声明组件。

- Element Plus 实现：[Modal.element.ts](../src/components/Modal/Modal.element.ts)，基于 `ElDialog`。
- Ant Design Vue 实现：[Modal.ant.ts](../src/components/Modal/Modal.ant.ts)，基于 Ant Design Vue 的 `Modal`。

### 返回值

返回 `ModalHandle<T>`，既是 Promise，也带实例方法：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `then` / `await` | `Promise<T>` | 确认后 resolve，取消或关闭后 reject |
| `close(result?)` | `(result?: T) => void` | 手动关闭并 resolve(result) |
| `cancel()` | `() => void` | 手动取消，reject `ModalCancelError('cancel')` |
| `setConfirmLoading(loading)` | `(loading: boolean) => void` | 手动切换确认按钮加载状态 |

Promise 行为：

- 点击确认：执行 `onConfirm`，同步返回值或 Promise 结果作为 resolve 值。
- `onConfirm` 返回 Promise 时，确认按钮自动进入加载状态，完成后关闭弹框。
- 点击取消：reject `ModalCancelError`，`reason` 为 `cancel`。
- 关闭按钮、点击遮罩、按 ESC：reject `ModalCancelError`，`reason` 为 `close`。
- `onConfirm` 抛错：弹框保持打开，加载状态结束，并触发 `onError`。

### 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | - | 弹框标题 |
| content | string \| VNode | - | 基础内容：文本或 VNode |
| contentComponent | Component | - | 组件内容：传入后优先于 content 渲染 |
| contentProps | Record<string, unknown> | - | contentComponent 透传的 props |
| contentRef | Ref\<unknown\> | - | 获取 contentComponent 通过 defineExpose 暴露的方法 |
| width | number \| string | 520 | 弹框宽度 |
| centered | boolean | false | 是否垂直居中 |
| mask | boolean | true | 是否显示遮罩层 |
| maskClosable | boolean | true | 点击遮罩是否关闭 |
| closeOnEsc | boolean | true | 按 ESC 是否关闭 |
| showClose | boolean | true | 是否显示右上角关闭按钮 |
| footer | boolean \| (actions) => VNode | - | false 隐藏底部，函数用于自定义 |
| confirmText | string | 确定 | 确认按钮文案 |
| cancelText | string | 取消 | 取消按钮文案 |
| showCancel | boolean | true | 是否显示取消按钮 |
| className | string | - | 自定义类名，作用于弹框外层容器 |
| onConfirm | (instance) => T \| Promise\<T\> | - | 点击确认时执行 |
| onError | (error) => void | - | onConfirm 抛错时触发 |

### 内容形式

```ts
import { h } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'

// 字符串
openModal({ title: '提示', content: '操作已完成' })

// VNode（JSX 编译结果同样是 VNode，需项目开启 JSX 支持）
openModal({ title: '自定义内容', content: h('p', { style: 'color: #d64545' }, '红色文本') })

// Vue 组件 + 透传 props
openModal({ title: '用户信息', contentComponent: UserInfo, contentProps: { userId: 1 } })
```

### 场景一：文本提示

```ts
import { ModalCancelError, openModal } from '@/components/Modal/Modal.element'

try {
  await openModal({
    title: '操作提示',
    content: '数据已保存，是否继续下一步？',
  })
  // 点击确认
} catch (error) {
  if (error instanceof ModalCancelError) {
    // 取消或关闭
  }
}
```

### 场景二：删除确认（异步 loading）

```ts
import { ModalCancelError, openModal } from '@/components/Modal/Modal.element'

try {
  await openModal({
    title: '删除确认',
    content: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    onConfirm: async () => {
      await deleteUser(userId)
    },
  })
  // 删除成功且弹框已关闭
} catch (error) {
  if (error instanceof ModalCancelError) return
  // 其他异常
}
```

`onConfirm` 执行期间确认按钮显示加载状态，删除成功后关闭弹框并 resolve；删除失败时弹框保持打开，错误通过 `onError` 处理。

### 场景三：嵌入表单

```ts
import { ref } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'
import UserForm from '@/views/demo/UserForm.vue'

const formRef = ref<{ validate: () => Promise<{ name: string; department: string }> } | null>(null)

const data = await openModal({
  title: '新建用户',
  contentComponent: UserForm,
  contentRef: formRef,
  contentProps: { defaultName: '张三' },
  confirmText: '提交',
  onConfirm: async () => {
    const data = await formRef.value!.validate()
    // 模拟提交接口，成功后才会关闭弹框
    await new Promise((resolve) => {
      setTimeout(resolve, 800)
    })
    return data
  },
  onError: (error) => {
    // 展示校验失败信息
  },
})
```

表单组件通过 `defineExpose({ validate })` 暴露校验方法；校验失败时 `validate` 抛错，弹框保持打开，错误交给 `onError` 展示。校验通过后继续执行模拟提交，接口完成才关闭弹框，并把表单数据作为 resolve 值。

### 自定义底部与手动关闭

```ts
import { h } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'

const handle = openModal({
  title: '自定义底部',
  content: '点击下方按钮继续',
  footer: ({ confirm, cancel, confirmLoading }) =>
    h('div', { style: 'display: flex; gap: 8px; justify-content: flex-end' }, [
      h('button', { onClick: cancel }, '返回'),
      h('button', { disabled: confirmLoading, onClick: confirm }, confirmLoading ? '处理中...' : '继续'),
    ]),
})

// 手动关闭并 resolve 数据
handle.close({ id: 1 })

// 手动取消
handle.cancel()
```

### 与组件库 props 对应

| 本组件 | Element Plus | Ant Design Vue |
| --- | --- | --- |
| title | title | title |
| width | width | width |
| centered | center | centered |
| mask | modal | mask |
| maskClosable | closeOnClickModal | maskClosable |
| closeOnEsc | closeOnPressEscape | keyboard |
| showClose | showClose | closable |
| className | class | wrapClassName |
| footer | footer 插槽 | footer 插槽 |

### 复制到其他项目

从 `src/components/Modal` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，按目标项目路径调整 `import` 即可；无需复制 `src/main.ts`、`src/views` 或演示页面。

## 3. SearchForm

搜索表单组件，基于组件库自身的 Form 与栅格布局实现：Element Plus 使用 `ElForm` + `ElRow` / `ElCol`，Ant Design Vue 使用 `Form` + `Row` / `Col`，重点解决标签对齐、字段等宽、自动换行与操作按钮靠右的问题。

- Element Plus 实现：[SearchForm.element.vue](../src/components/SearchForm/SearchForm.element.vue)
- Ant Design Vue 实现：[SearchForm.ant.vue](../src/components/SearchForm/SearchForm.ant.vue)
- 共享类型：[types.ts](../src/components/SearchForm/types.ts)

### 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fields | SearchField[] | - | 字段配置 |
| modelValue | Record<string, string \| number \| string[] \| undefined> | {} | 表单值，支持 v-model |
| columns | number | 3 | 每行展示的字段数，支持 1-4 |
| labelWidth | string | auto | 标签宽度，auto 表示按最长标签自适应 |
| showReset | boolean | true | 是否显示重置按钮 |
| searchText | string | 搜索 | 搜索按钮文案 |
| resetText | string | 重置 | 重置按钮文案 |

### 字段配置

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | string | 是 | 字段名，作为 modelValue 的 key |
| label | string | 是 | 标签文案 |
| type | input \| textarea \| number \| select \| radio \| checkbox \| date \| dateRange | 是 | 控件类型 |
| placeholder | string | 否 | 占位提示，未设置时按类型自动生成 |
| options | { label: string; value: string }[] | 否 | 静态选项，select / radio / checkbox 使用 |
| loadOptions | () => Promise<{ label: string; value: string }[]> | 否 | 异步加载选项，结果覆盖 options |
| onOptionsError | (error) => void | 否 | 异步加载选项失败时触发 |

### 字段类型

| type | Element Plus 控件 | Ant Design Vue 控件 | 值类型 |
| --- | --- | --- | --- |
| input | ElInput | Input | string |
| textarea | ElInput type="textarea" | Textarea | string |
| number | ElInputNumber | InputNumber | number |
| select | ElSelect | Select | string |
| radio | ElRadioGroup | RadioGroup | string |
| checkbox | ElCheckboxGroup | CheckboxGroup | string[] |
| date | ElDatePicker | DatePicker | string |
| dateRange | ElDatePicker type="daterange" | RangePicker | string[] |

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | values | 字段变化时同步表单值 |
| search | values | 点击搜索或按回车时触发 |
| reset | - | 点击重置时触发 |

### 用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import SearchForm from '@/components/SearchForm/SearchForm.element.vue'
import type { SearchField, SearchFormValues } from '@/components/SearchForm/types'

const fields: SearchField[] = [
  { name: 'keyword', label: '关键词', type: 'input' },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' },
    ],
  },
  { name: 'createdAt', label: '创建日期', type: 'date' },
  { name: 'period', label: '创建时间范围', type: 'dateRange' },
  { name: 'amount', label: '合同金额', type: 'number' },
  {
    name: 'level',
    label: '客户等级',
    type: 'radio',
    options: [
      { label: '重要', value: 'important' },
      { label: '普通', value: 'normal' },
    ],
  },
]

const values = ref<SearchFormValues>({ status: 'enabled' })

function handleSearch(result: SearchFormValues) {
  // 发起查询
}

function handleReset() {
  // 重置后的处理
}
</script>

<template>
  <SearchForm
    v-model="values"
    :fields="fields"
    :columns="3"
    label-width="auto"
    @search="handleSearch"
    @reset="handleReset"
  />
</template>
```

Ant Design Vue 版本只需把导入路径换成 `SearchForm.ant.vue`，其余用法完全一致。

### 异步选项

下拉、单选、多选字段配置 `loadOptions` 后，组件挂载时会自动请求选项，请求期间 `Select` 显示 loading；结果会覆盖 `options`，请求完成前可先用静态 `options` 作为兜底。

```ts
{
  name: 'industry',
  label: '客户所属行业',
  type: 'select',
  loadOptions: async () => {
    const response = await fetch('/api/industries')
    return response.json()
  },
  onOptionsError: (error) => {
    // 失败处理，组件会自动清除该字段的加载标记
  },
}
```

同一个字段只会自动请求一次；失败后可通过重新挂载组件或后续扩展的刷新方法重试。

### 布局规则

- 使用组件库栅格：Element Plus 为 `ElRow` + `ElCol`，Ant Design Vue 为 `Row` + `Col`，不手写 grid/flex 布局。
- `columns` 控制每行字段数，支持 1-4，默认 3；单个字段栅格数为 `24 / columns`，超出范围按边界值处理。
- 标签宽度默认 `auto`：Element Plus 使用原生 `label-width="auto"` 自适应，Ant Design Vue 按最长标签估算宽度；标签强制单行展示，不使用省略号。
- 如需固定宽度，传入具体值（如 `label-width="120px"`），标签仍保持单行。
- 字段在超小屏（Element Plus xs、Ant Design Vue xs）自动占满一行，其余尺寸按 `columns` 展示。
- 操作按钮独占一行（`span=24`）并右对齐，不会挤压字段。

### 复制到其他项目

复制目标 UI 库对应的 `.vue` 文件与 `types.ts` 即可；组件只依赖对应 UI 库与共享类型，不依赖项目内的 store、路由或路径别名。

## 4. 复制到其他项目

以 `SearchForm` 为例：

1. 从 `src/components/SearchForm` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，例如 `SearchForm.element.vue`。
2. 目标项目安装并注册对应 UI 库，引入对应样式；已安装则跳过。
3. 将文件放入目标项目的组件目录，按目标项目的路径规范调整 `import`。
4. 不需要复制 `src/main.ts`、`src/stores`、`src/router`，组件实现不依赖它们。
5. 按目标项目的格式化与命名规范微调后即可直接调用。

如果目标项目只需要 JS，可把 `types.ts` 中的类型合并到实现文件顶部后删除类型导入。

## 5. 工具方法移植

`src/utils/index.ts` 提供日期格式化、有效性判断，并统一导出 `debounce`、`throttle`、`cloneDeep`。

- 复制时需同步安装 `dayjs` 与 `lodash-es`，或把实现替换为目标项目已有的工具库。
- 工具方法不依赖 Vue、UI 库与项目状态，可以整文件直接复制。
- 日期插件（如 `relativeTime`）如需启用，在复制后的文件内统一 `dayjs.extend`。

## 6. 新增组件检查清单

1. 使用 PascalCase 目录，类型统一放在 `types.ts`。
2. 同时提供 `.element.ts` 与 `.ant.ts`（或同名 `.vue`）两份实现，函数签名与返回值一致。
3. 实现文件只依赖对应 UI 库、同目录类型文件与原生 API，不引用项目内其他模块。
4. 在 `src/views/DemoView.vue` 补充示例。
5. 在演示页同一页面分别验证两套实现。
6. 在本文档补充组件用途、参数、返回值与复制说明。
