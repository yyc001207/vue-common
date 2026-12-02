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

## 4. QueryTable

通用查询表格，固定结构从上到下为：搜索区 → 工具栏 → 表格与分页。组件内部维护搜索值、页码、每页条数、排序、列筛选与行选择状态，父组件只需要提供数据查询方法 `query`，并通过 `@query-change` 处理最终查询参数。

搜索区直接复用 `SearchForm`，因此复制 `QueryTable` 时需要同时复制 `SearchForm` 目录。

- Element Plus 实现：[QueryTable.element.vue](../src/components/QueryTable/QueryTable.element.vue)
- Ant Design Vue 实现：[QueryTable.ant.vue](../src/components/QueryTable/QueryTable.ant.vue)
- 共享类型：[types.ts](../src/components/QueryTable/types.ts)

### 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| columns | QueryTableColumn[] | - | 列配置 |
| query | (params: QueryTableParams) => Promise\<QueryTableResult\<Row\>\> | - | 数据查询方法，组件只负责调用 |
| fields | SearchField[] | [] | 搜索字段配置，与 SearchForm 一致；为空时不渲染搜索区 |
| initialSearch | Record\<string, string \| number \| string[] \| undefined\> | {} | 搜索表单初始值，只在初始化时读取 |
| searchColumns | number | 3 | 搜索区每行字段数，支持 1-4 |
| labelWidth | string | auto | 搜索表单标签宽度 |
| showSearch | boolean | true | 是否显示搜索区；没有 fields 时始终不显示 |
| toolbarAlign | left \| right | left | 工具栏对齐方式 |
| rowKey | string | id | 行数据主键字段名 |
| selectable | boolean | false | 是否显示行选择列 |
| pageSize | number | 10 | 初始每页条数 |
| pageSizes | number[] | [10, 20, 50, 100] | 每页条数可选项 |
| showPagination | boolean | true | 是否显示分页 |
| emptyText | string | 暂无数据 | 空状态文案，可被 empty 插槽覆盖 |
| border | boolean | false | 是否显示表格边框 |
| fitHeight | boolean | false | 是否让表格高度跟随父容器，开启后表头固定、表体按真实可用高度内部滚动 |
| debounce | number | 300 | 搜索、重置、翻页、排序与筛选的防抖时长（毫秒） |

### 列配置

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| key | string | 是 | 列的稳定标识，排序、筛选回调与 `cell-列key` 插槽统一使用该值 |
| title | string | 是 | 表头文案 |
| dataIndex | string | 否 | 取值字段，未设置时使用 key |
| width | number \| string | 否 | 固定列宽 |
| minWidth | number | 否 | 最小列宽，配合横向滚动使用 |
| align | left \| center \| right | 否 | 内容对齐方式，默认 left |
| fixed | left \| right | 否 | 固定列位置 |
| ellipsis | boolean | 否 | 内容超出时省略并显示提示 |
| sortable | boolean | 否 | 是否支持排序，排序由 query 在服务端完成 |
| filters | { text: string; value: string }[] | 否 | 列筛选选项 |
| filterMultiple | boolean | 否 | 筛选是否多选，默认 false |
| filterField | string | 否 | 关联的搜索字段 name，设置后表头筛选与搜索字段双向同步 |

### 单元格插槽

列内容通过动态插槽自定义，插槽名为 `cell-列key`，作用域参数为 `{ row, index }`；未提供插槽时按 `dataIndex` 输出文本。单元格内容统一由插槽维护，不提供 render 配置。

```vue
<QueryTable :columns="columns" :query="fetchUsers">
  <template #cell-status="{ row }">
    <span :class="row.status === 'enabled' ? 'is-enabled' : 'is-disabled'">
      {{ row.status === 'enabled' ? '启用' : '停用' }}
    </span>
  </template>
  <template #cell-amount="{ row }">¥ {{ row.amount }}</template>
</QueryTable>
```

#### 操作列

新增一个没有 `dataIndex` 的列，并通过 `cell-列key` 插槽渲染行内按钮即可；配合 `fixed: 'right'` 可以在横向滚动时固定操作列。

```ts
const columns: QueryTableColumn[] = [
  // 其他列
  { key: 'operate', title: '操作', width: 150, align: 'center', fixed: 'right' },
]
```

```vue
<QueryTable :columns="columns" :query="fetchUsers">
  <template #cell-operate="{ row }">
    <a-space>
      <a-button type="link" size="small" @click="handleView(row)">查看</a-button>
      <a-button type="link" size="small" @click="handleEdit(row)">编辑</a-button>
      <a-button type="link" size="small" danger @click="handleDelete(row)">删除</a-button>
    </a-space>
  </template>
</QueryTable>
```

Element Plus 使用 `ElButton link`（危险操作用 `type="danger" link`），Ant Design Vue 使用 `Button type="link"`；也可以像演示页一样使用普通按钮并自行设置样式。

### 工具栏

工具栏位于搜索区与表格之间，组件本身不渲染任何按钮，内容完全由 `toolbar` 插槽提供；`toolbarAlign` 控制左右对齐。

演示页中的“刷新”“重置”属于演示操作，不是组件内置按钮，分别通过 `ref` 调用组件的 `refresh` 与 `reset`：

```vue
<QueryTable ref="tableRef" :columns="columns" :query="fetchUsers" toolbar-align="right">
  <template #toolbar>
    <ElButton type="primary" @click="tableRef?.refresh()">刷新</ElButton>
    <ElButton @click="tableRef?.reset()">重置</ElButton>
  </template>
</QueryTable>
```

Ant Design Vue 版本将按钮替换为 `AButton`（或 `Button`）即可。

### 表头筛选与搜索区联动

列同时配置 `filters` 与 `filterField` 时，表头筛选会与该搜索字段双向联动，避免出现搜索区选“启用”、表头筛选选“停用”这类互相矛盾的条件：

- 表头筛选变化后，搜索表单对应字段同步显示最新值，`params.search` 与 `params.filters` 始终一致。
- 点击搜索或回车时，搜索值反向同步到表头筛选状态与筛选高亮，并触发查询。
- 点击重置会清空搜索条件以及所有关联列的筛选；未配置 `filterField` 的列筛选保持独立。
- 单选搜索字段（select / radio）按单个值同步，对应表头筛选应保持单选（`filterMultiple` 默认 false）；多选场景请使用 checkbox 字段并配置多选筛选。
- 筛选选项的 `value` 需要与搜索字段选项的 `value` 一致，否则表头筛选与搜索区会显示同一份状态但选项文案无法对应。
- 表头筛选即时生效并触发查询；搜索区只有点击搜索或回车后才生效，未提交的输入不会进入查询参数。

### 查询参数

`query` 与所有事件收到的 `params` 为同一结构，组件内部已合并搜索值、分页、排序与筛选：

```ts
interface QueryTableParams {
  page: number
  pageSize: number
  sort?: { field: string; order: 'asc' | 'desc' }
  filters: Record<string, string[]>
  search: Record<string, string | number | string[] | undefined>
}
```

- `sort.field` 为列的 `key`，取消排序时 `sort` 为 `undefined`。
- `filters` 的 key 为列的 `key`，value 为选中的筛选值；筛选在服务端完成，组件不会本地过滤数据。
- `search` 为搜索表单快照，未填写的字段为 `undefined`。

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| search | params | 点击搜索或回车时触发，已回到第一页 |
| reset | params | 点击重置或调用 reset 方法时触发，已回到第一页 |
| page-change | params | 页码或每页条数变化时触发 |
| sort-change | params | 排序变化时触发 |
| filter-change | params | 列筛选变化时触发，关联的搜索字段已同步 |
| query-change | params | 每次请求发出前触发，用于同步地址栏、记录日志等最终参数处理 |
| selection-change | rows | 行选择变化时触发 |
| loaded | { list, total } | 请求成功时触发 |
| error | error | 请求失败时触发，组件会清空列表并结束加载状态 |

### 暴露方法

通过组件 `ref` 调用：

| 方法 | 类型 | 说明 |
| --- | --- | --- |
| refresh | () => Promise\<void\> | 使用当前参数立即刷新，会取消尚未执行的防抖请求 |
| reset | () => Promise\<void\> | 清空搜索条件与关联列筛选，回到第一页并立即刷新，排序与未关联的列筛选保持不变 |
| getParams | () => QueryTableParams | 获取当前最终查询参数快照 |
| clearSelection | () => void | 清空行选择 |

### 基本用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import QueryTable from '@/components/QueryTable/QueryTable.element.vue'
import type {
  QueryTableColumn,
  QueryTableExpose,
  QueryTableParams,
} from '@/components/QueryTable/types'
import type { SearchField } from '@/components/SearchForm/types'

type User = {
  id: number
  name: string
  status: string
}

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
]

const columns: QueryTableColumn[] = [
  { key: 'name', title: '姓名', dataIndex: 'name', sortable: true },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    filters: [
      { text: '启用', value: 'enabled' },
      { text: '停用', value: 'disabled' },
    ],
    filterField: 'status',
  },
]

const tableRef = ref<QueryTableExpose | null>(null)

async function fetchUsers(params: QueryTableParams) {
  const response = await request('/api/users', params)
  return { list: response.list, total: response.total }
}

function handleQueryChange(params: QueryTableParams) {
  // 同步地址栏或记录最终查询参数
}

function handleSelectionChange(rows: User[]) {
  // 处理选中的行
}
</script>

<template>
  <QueryTable
    ref="tableRef"
    :columns="columns"
    :fields="fields"
    :query="fetchUsers"
    selectable
    toolbar-align="right"
    @query-change="handleQueryChange"
    @selection-change="handleSelectionChange"
  >
    <template #toolbar>
      <button type="button">导出</button>
    </template>
    <template #cell-status="{ row }">
      <span>{{ row.status === 'enabled' ? '启用' : '停用' }}</span>
    </template>
  </QueryTable>
</template>
```

Ant Design Vue 版本只需要把导入路径换成 `QueryTable.ant.vue`，其余参数、事件、插槽与暴露方法完全一致。

### 交互与状态说明

- 搜索、重置、翻页、排序与筛选统一使用尾随防抖，默认 300ms，可用 `debounce` 调整；连续操作只会发起一次请求。
- `refresh` 与 `reset` 属于主动调用，会取消挂起的防抖任务并立即请求。
- 组件为每次请求维护序号，只应用最后一次响应，避免快速切换分页时旧响应覆盖新数据。
- 搜索条件只有点击搜索或回车后才进入查询参数；表头筛选、翻页与排序即时生效。
- 搜索、重置、排序与筛选都会回到第一页；行选择在重置时清空。
- 列表为空时展示 `empty` 插槽或 `emptyText`；请求期间展示加载遮罩。
- 开启 `fitHeight` 后，表格高度跟随父容器实际高度，表头固定、表体内部纵向滚动；父容器需要有确定高度（如 flex 布局中的剩余空间），分页保持在表格下方。

### 响应式

- 搜索区沿用 SearchForm 的栅格规则，超小屏单列排列。
- 工具栏内容由 `toolbar` 插槽提供，允许换行，`toolbarAlign` 控制左右对齐。
- 表格列可设置 `width` / `minWidth`，窄屏下横向滚动，行选择列与固定列保持可见。
- 窄屏（≤768px）下分页自动精简并居中，隐藏每页条数与快速跳转。
- 需要整页表格布局时，把组件放在有确定高度的 flex 容器中并开启 `fitHeight`，表体即可按真实剩余高度滚动。

### 复制到其他项目

`QueryTable` 复用 `SearchForm`，复制时需要同时复制两个目录：

1. 复制 `src/components/QueryTable` 下的 `types.ts` 与目标 UI 库对应的实现文件。
2. 复制 `src/components/SearchForm` 下的 `types.ts` 与同 UI 库对应的实现文件，保持两个目录的相对位置不变。
3. 目标项目安装并注册对应 UI 库并引入样式。
4. 按目标项目路径调整 `import`，组件不依赖本工程的 store、路由或路径别名。

## 5. TreeTable

树形表格，接收已经组织好的树形数据，基于组件库自身的树形表格能力渲染：Element Plus 使用 `ElTable` 的 `row-key` + `tree-props`，Ant Design Vue 使用 `Table` 的 `children` 字段与默认展开配置。单元格内容通过 `cell-列key` 插槽自定义。

- Element Plus 实现：[TreeTable.element.vue](../src/components/TreeTable/TreeTable.element.vue)
- Ant Design Vue 实现：[TreeTable.ant.vue](../src/components/TreeTable/TreeTable.ant.vue)
- 共享类型：[types.ts](../src/components/TreeTable/types.ts)

### 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| data | Row[] | - | 树形数据，子节点默认放在 children 字段 |
| columns | TreeTableColumn[] | - | 列配置 |
| rowKey | string | id | 行数据主键字段名 |
| childrenKey | string | children | 子节点字段名 |
| defaultExpandAll | boolean | true | 是否默认展开全部节点 |
| indent | number | 16 | 层级缩进，单位像素 |
| border | boolean | false | 是否显示表格边框 |
| loading | boolean | false | 是否显示加载状态 |
| emptyText | string | 暂无数据 | 空状态文案 |

### 列配置

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| key | string | 是 | 列的稳定标识，同时作为单元格插槽名 |
| title | string | 是 | 表头文案 |
| dataIndex | string | 否 | 取值字段，未设置时使用 key |
| width | number \| string | 否 | 固定列宽 |
| minWidth | number | 否 | 最小列宽 |
| align | left \| center \| right | 否 | 内容对齐方式，默认 left |
| fixed | left \| right | 否 | 固定列位置 |
| ellipsis | boolean | 否 | 内容超出时省略并显示提示 |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| cell-列key | { row, index } | 自定义单元格内容，例如 `#cell-name="{ row }"` |
| empty | - | 自定义空状态 |

### 用法

组件只接收树形数据，扁平列表需要先用 `listToTree` 转换：

```vue
<script setup lang="ts">
import TreeTable from '@/components/TreeTable/TreeTable.element.vue'
import type { TreeTableColumn } from '@/components/TreeTable/types'
import { listToTree } from '@/utils'

type Department = {
  id: number
  parentId: number | null
  name: string
  owner: string
}

const columns: TreeTableColumn[] = [
  { key: 'name', title: '部门名称', dataIndex: 'name', minWidth: 220 },
  { key: 'owner', title: '负责人', dataIndex: 'owner', width: 120 },
]

const list: Department[] = [
  { id: 1, parentId: null, name: '总部', owner: '王总' },
  { id: 2, parentId: 1, name: '研发部', owner: '张伟' },
]

const tree = listToTree(list)
</script>

<template>
  <TreeTable :data="tree" :columns="columns" border />
</template>
```

Ant Design Vue 版本只需要把导入路径换成 `TreeTable.ant.vue`，参数、插槽与行为完全一致。

### 复制到其他项目

复制 `src/components/TreeTable` 下的 `types.ts` 与目标 UI 库对应实现即可；组件只依赖对应 UI 库与共享类型，树形数据由使用方准备，不依赖 `src/utils`。

## 6. 复制到其他项目

以 `SearchForm` 为例：

1. 从 `src/components/SearchForm` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，例如 `SearchForm.element.vue`。
2. 目标项目安装并注册对应 UI 库，引入对应样式；已安装则跳过。
3. 将文件放入目标项目的组件目录，按目标项目的路径规范调整 `import`。
4. 不需要复制 `src/main.ts`、`src/stores`、`src/router`，组件实现不依赖它们。
5. 按目标项目的格式化与命名规范微调后即可直接调用。

如果目标项目只需要 JS，可把 `types.ts` 中的类型合并到实现文件顶部后删除类型导入。

## 7. 工具方法移植

`src/utils/index.ts` 提供日期格式化、有效性判断，并统一导出 `debounce`、`throttle`、`cloneDeep` 与树工具方法。

树工具位于 `src/utils/tree.ts`：

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| listToTree | (list, options?) => TreeNode[] | 扁平列表转树，找不到父节点的节点作为根节点，保持原始兄弟顺序 |
| treeToList | (tree, options?) => T[] | 深度优先先序转回扁平列表，返回值不包含 children |
| dfsTree | (tree, callback, options?) => R[] | 深度优先先序遍历，回调返回值按遍历顺序收集为数组 |

字段配置：

```ts
interface TreeFieldOptions {
  idKey?: string        // 默认 id
  parentKey?: string    // 默认 parentId
  childrenKey?: string  // 默认 children
}
```

示例：

```ts
import { dfsTree, listToTree, treeToList } from '@/utils'

const tree = listToTree(list)
const flat = treeToList(tree)

// 回调可以读取 parent、depth 与同级 index
const names = dfsTree(tree, (node, { depth }) => `${'-'.repeat(depth)}${node.name}`)
```

- 复制时需同步安装 `dayjs` 与 `lodash-es`，或把实现替换为目标项目已有的工具库。
- 工具方法不依赖 Vue、UI 库与项目状态，可以整文件直接复制。
- 日期插件（如 `relativeTime`）如需启用，在复制后的文件内统一 `dayjs.extend`。

## 8. 新增组件检查清单

1. 使用 PascalCase 目录，类型统一放在 `types.ts`。
2. 同时提供 `.element.ts` 与 `.ant.ts`（或同名 `.vue`）两份实现，函数签名与返回值一致。
3. 实现文件只依赖对应 UI 库、同目录类型文件与原生 API，不引用项目内其他模块。
4. 在 `src/views/DemoView.vue` 补充示例。
5. 在演示页同一页面分别验证两套实现。
6. 在本文档补充组件用途、参数、返回值与复制说明。
