# SearchForm 搜索表单

搜索表单组件，基于组件库自身的 Form 与栅格布局实现：Element Plus 使用 `ElForm` + `ElRow` / `ElCol`，Ant Design Vue 使用 `Form` + `Row` / `Col`，重点解决标签对齐、字段等宽、自动换行与操作按钮靠右的问题。

- Element Plus 实现：[SearchForm.element.vue](../../src/components/SearchForm/SearchForm.element.vue)
- Ant Design Vue 实现：[SearchForm.ant.vue](../../src/components/SearchForm/SearchForm.ant.vue)
- 共享类型：[types.ts](../../src/components/SearchForm/types.ts)

## 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fields | SearchField[] | - | 字段配置 |
| modelValue | Record<string, string \| number \| string[] \| undefined> | {} | 表单值，支持 v-model |
| columns | number | 3 | 每行展示的字段数，支持 1-4 |
| labelWidth | string | auto | 标签宽度，auto 表示按最长标签自适应 |
| showReset | boolean | true | 是否显示重置按钮 |
| searchText | string | 搜索 | 搜索按钮文案 |
| resetText | string | 重置 | 重置按钮文案 |

## 字段配置

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | string | 是 | 字段名，作为 modelValue 的 key |
| label | string | 是 | 标签文案 |
| type | input \| textarea \| number \| select \| radio \| checkbox \| date \| dateRange | 是 | 控件类型 |
| placeholder | string | 否 | 占位提示，未设置时按类型自动生成 |
| options | { label: string; value: string }[] | 否 | 静态选项，select / radio / checkbox 使用 |
| loadOptions | () => Promise<{ label: string; value: string }[]> | 否 | 异步加载选项，结果覆盖 options |
| onOptionsError | (error) => void | 否 | 异步加载选项失败时触发 |

## 字段类型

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

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | values | 字段变化时同步表单值 |
| search | values | 点击搜索或按回车时触发 |
| reset | - | 点击重置时触发 |

## 用法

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

## 异步选项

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

同一个字段在每个组件实例内只会自动请求一次。同一页面渲染多个表单实例时，如果希望共用一个请求，可以在页面层缓存 Promise 后再注入字段配置：

```ts
let industryTask: Promise<{ label: string; value: string }[]> | null = null

function loadIndustryOptions() {
  if (!industryTask) {
    industryTask = fetch('/api/industries').then((response) => response.json())
  }
  return industryTask
}

const fields = baseFields.map((field) =>
  field.name === 'industry' ? { ...field, loadOptions: loadIndustryOptions } : field,
)
```

失败后可通过重新挂载组件或后续扩展的刷新方法重试。

## 布局规则

- 使用组件库栅格：Element Plus 为 `ElRow` + `ElCol`，Ant Design Vue 为 `Row` + `Col`，不手写 grid/flex 布局。
- `columns` 控制每行字段数，支持 1-4，默认 3；单个字段栅格数为 `24 / columns`，超出范围按边界值处理。
- 标签宽度默认 `auto`：Element Plus 使用原生 `label-width="auto"` 自适应，Ant Design Vue 按最长标签估算宽度；标签强制单行展示，不使用省略号。
- 如需固定宽度，传入具体值（如 `label-width="120px"`），标签仍保持单行。
- 字段在超小屏（Element Plus xs、Ant Design Vue xs）自动占满一行，其余尺寸按 `columns` 展示。
- 操作按钮独占一行（`span=24`）并右对齐，不会挤压字段。

## 复制到其他项目

复制目标 UI 库对应的 `.vue` 文件与 `types.ts` 即可；组件只依赖对应 UI 库与共享类型，不依赖项目内的 store、路由或路径别名。
