# QueryTable 查询表格

通用查询表格，固定结构从上到下为：搜索区 → 工具栏 → 表格与分页。组件内部维护搜索值、页码、每页条数、排序、列筛选与行选择状态，父组件只需要提供数据查询方法 `query`，并通过 `@query-change` 处理最终查询参数。

列表与树形共用同一套 props、事件、插槽与暴露方法，仅通过 `tree` 切换数据形态，因此写在同一个文档中。

搜索区直接复用 `SearchForm`，而 `SearchForm` 由 `Form` 派生，因此复制 `QueryTable` 时需要同时复制 `SearchForm` 与 `Form` 目录。

- Element Plus 实现：[QueryTable.element.vue](../../src/components/QueryTable/QueryTable.element.vue)
- Ant Design Vue 实现：[QueryTable.ant.vue](../../src/components/QueryTable/QueryTable.ant.vue)
- Naive UI 实现：[QueryTable.naive.vue](../../src/components/QueryTable/QueryTable.naive.vue)
- 共享类型：[types.ts](../../src/components/QueryTable/types.ts)

## props

| props | 类型 | 默认值 | 说明 |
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
| tree | boolean | false | 是否以树形结构渲染数据 |
| childrenKey | string | children | 树形子节点字段名 |
| defaultExpandAll | boolean | true | 树形数据是否默认展开全部 |
| treeIndent | number | 16 | 树形层级缩进，单位像素 |
| fitHeight | boolean | false | 是否让表格高度跟随父容器，开启后表头固定、表体按真实可用高度内部滚动 |
| debounce | number | 300 | 搜索、重置、翻页、排序与筛选的防抖时长（毫秒） |

## 列配置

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

## 单元格插槽

列内容通过动态插槽自定义，插槽名为 `cell-列key`，作用域 props 为 `{ row, index }`；未提供插槽时按 `dataIndex` 输出文本。单元格内容统一由插槽维护，不提供 render 配置。Naive UI 的 `NDataTable` 本身只能用 render 渲染单元格，`QueryTable.naive.vue` 已在内部把 render 转发到同名插槽，对外 API 与另外两套完全一致。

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

### 操作列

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

Element Plus 使用 `ElButton link`（危险操作用 `type="danger" link`），Ant Design Vue 使用 `Button type="link"`，Naive UI 使用 `NButton text`（危险操作用 `type="error" text`）；也可以像演示页一样使用普通按钮并自行设置样式。

## 工具栏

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

## 表头筛选与搜索区联动

列同时配置 `filters` 与 `filterField` 时，表头筛选会与该搜索字段双向联动，避免出现搜索区选“启用”、表头筛选选“停用”这类互相矛盾的条件：

- 表头筛选变化后，搜索表单对应字段同步显示最新值，`params.search` 与 `params.filters` 始终一致。
- 点击搜索或回车时，搜索值反向同步到表头筛选状态与筛选高亮，并触发查询。
- 点击重置会清空搜索条件以及所有关联列的筛选；未配置 `filterField` 的列筛选保持独立。
- 单选搜索字段（select / radio）按单个值同步，对应表头筛选应保持单选（`filterMultiple` 默认 false）；多选场景请使用 checkbox 字段并配置多选筛选。
- 筛选选项的 `value` 需要与搜索字段选项的 `value` 一致，否则表头筛选与搜索区会显示同一份状态但选项文案无法对应。
- 表头筛选即时生效并触发查询；搜索区只有点击搜索或回车后才生效，未提交的输入不会进入查询参数。

## 查询参数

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

## 事件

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

## 暴露方法

通过组件 `ref` 调用：

| 方法 | 类型 | 说明 |
| --- | --- | --- |
| refresh | () => Promise\<void\> | 使用当前参数立即刷新，会取消尚未执行的防抖请求 |
| reset | () => Promise\<void\> | 清空搜索条件与关联列筛选，回到第一页并立即刷新，排序与未关联的列筛选保持不变 |
| getParams | () => QueryTableParams | 获取当前最终查询参数快照 |
| clearSelection | () => void | 清空行选择 |

## 列表模式（基本用法）

列表模式即默认模式，`query` 返回当前页的扁平数组：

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

Ant Design Vue 版本只需要把导入路径换成 `QueryTable.ant.vue`，Naive UI 版本换成 `QueryTable.naive.vue`，其余 props、事件、插槽与暴露方法完全一致。

## 树形模式

开启 `tree` 后，`query` 返回的 `list` 应为树形数组，每项通过 `childrenKey` 挂载子节点，通常配合 `showPagination=false` 使用。`defaultExpandAll` 控制默认展开，`treeIndent` 控制层级缩进。树形模式与列表模式共用搜索区、工具栏、列配置、单元格插槽、事件与暴露方法。

```vue
<script setup lang="ts">
import QueryTable from '@/components/QueryTable/QueryTable.element.vue'
import { listToTree } from '@/utils/tree'

const tree = listToTree(list)

async function queryTree() {
  return { list: tree, total: tree.length }
}
</script>

<template>
  <QueryTable
    :columns="columns"
    :query="queryTree"
    :show-pagination="false"
    tree
  />
</template>
```

Ant Design Vue 版本只需要替换导入路径；异步数据加载完成后，组件会自动按 `defaultExpandAll` 同步展开状态。Naive UI 版本同样受控维护 `expanded-row-keys`，刷新或搜索后重新展开。树形模式下搜索区、工具栏、单元格插槽、加载与空状态等能力与普通表格一致，演示页同时展示了按条件过滤树并保留祖先节点的用法。

## 交互与状态说明

- 搜索、重置、翻页、排序与筛选统一使用尾随防抖，默认 300ms，可用 `debounce` 调整；连续操作只会发起一次请求。
- `refresh` 与 `reset` 属于主动调用，会取消挂起的防抖任务并立即请求。
- 组件为每次请求维护序号，只应用最后一次响应，避免快速切换分页时旧响应覆盖新数据。
- 搜索条件只有点击搜索或回车后才进入查询参数；表头筛选、翻页与排序即时生效。
- 搜索、重置、排序与筛选都会回到第一页；行选择在重置时清空。
- 列表为空时展示 `empty` 插槽或 `emptyText`；请求期间展示加载遮罩。
- 开启 `fitHeight` 后，表格高度跟随父容器实际高度，表头固定、表体内部纵向滚动；父容器需要有确定高度（如 flex 布局中的剩余空间），分页保持在表格下方。

## 响应式

- 搜索区沿用 SearchForm 的栅格规则，超小屏单列排列。
- 工具栏内容由 `toolbar` 插槽提供，允许换行，`toolbarAlign` 控制左右对齐。
- 表格列可设置 `width` / `minWidth`，窄屏下横向滚动，行选择列与固定列保持可见。
- Element Plus 只会把剩余宽度分配给未设置 `width` 的列；需要表格撑满容器时，给主要列配置 `minWidth`，不要全部使用固定 `width`。
- Naive UI 内部会把 `minWidth` 同时作为列宽，并按列宽总和计算 `scroll-x`；容器不足时自动出现横向滚动条，避免列被压缩，容器足够宽时表格仍会占满可用宽度。
- 窄屏（≤768px）下分页自动精简并居中，隐藏每页条数与快速跳转。
- 需要整页表格布局时，把组件放在有确定高度的 flex 容器中并开启 `fitHeight`，表体即可按真实剩余高度滚动。

## 复制到其他项目

`QueryTable` 复用 `SearchForm`，`SearchForm` 又基于 `Form` 派生，复制时需要同时复制三个目录：

1. 复制 `src/components/QueryTable` 下的 `types.ts` 与目标 UI 库对应的实现文件。
2. 复制 `src/components/Form` 下的 `types.ts` 与同 UI 库对应的实现文件。
3. 复制 `src/components/SearchForm` 下的 `types.ts` 与同 UI 库对应的实现文件，保持三个目录的相对位置不变。
4. 目标项目安装并注册对应 UI 库并引入样式；Naive UI 使用 CSS-in-JS，无需引入样式文件。
5. 按目标项目路径调整 `import`，组件不依赖本工程的 store、路由或路径别名。
