# SearchForm 搜索表单

搜索表单由 [Form](./form.md) 派生：字段渲染、栅格布局、校验、异步选项与字段联动全部复用 Form，只额外提供搜索/重置按钮与 `search` / `reset` 事件。三份实现分别组合对应 UI 库的 Form 实现，不再重复实现控件。

- Element Plus 实现：[SearchForm.element.vue](../../src/components/SearchForm/SearchForm.element.vue)（组合 [Form.element.vue](../../src/components/Form/Form.element.vue)）
- Ant Design Vue 实现：[SearchForm.ant.vue](../../src/components/SearchForm/SearchForm.ant.vue)（组合 [Form.ant.vue](../../src/components/Form/Form.ant.vue)）
- Naive UI 实现：[SearchForm.naive.vue](../../src/components/SearchForm/SearchForm.naive.vue)（组合 [Form.naive.vue](../../src/components/Form/Form.naive.vue)）
- 共享类型：[types.ts](../../src/components/SearchForm/types.ts)（复用 Form 的字段与值类型）

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fields | SearchField[] | - | 字段配置，直接复用 FormField |
| modelValue | Record<string, string \| number \| boolean \| string[] \| undefined> | {} | 表单值，支持 v-model |
| columns | number | 3 | 每行展示的字段数，映射到 Form 的 columnCount，支持 1-4 |
| rowGap | number | 24 | 字段行之间的上下间距，透传给 Form |
| labelWidth | string | auto | 标签宽度，透传给 Form |
| showReset | boolean | true | 是否显示重置按钮 |
| searchText | string | 搜索 | 搜索按钮文案 |
| resetText | string | 重置 | 重置按钮文案 |

## 字段配置

`SearchField` 直接复用 `FormField`，字段类型、校验规则、`visible` / `disabled` / `onChange` 联动、`loadOptions` / `reloadOn` / `onOptionsLoaded` 异步选项与字段插槽能力均与 Form 一致，详见 [Form 文档](./form.md#字段配置)。

## 字段类型

| type | Element Plus 控件 | Ant Design Vue 控件 | Naive UI 控件 | 值类型 |
| --- | --- | --- | --- | --- |
| input | ElInput | Input | NInput | string |
| textarea | ElInput type="textarea" | Textarea | NInput type="textarea" | string |
| number | ElInputNumber | InputNumber | NInputNumber | number |
| switch | ElSwitch | Switch | NSwitch | boolean |
| select | ElSelect | Select | NSelect | string |
| radio | ElRadioGroup | RadioGroup | NRadioGroup | string |
| checkbox | ElCheckboxGroup | CheckboxGroup | NCheckboxGroup | string[] |
| date | ElDatePicker | DatePicker | NDatePicker | string，格式 YYYY-MM-DD |
| dateRange | ElDatePicker type="daterange" | RangePicker | NDatePicker type="daterange" | string[]，格式 YYYY-MM-DD |
| datetime | ElDatePicker type="datetime" | DatePicker show-time | NDatePicker type="datetime" | string，格式 YYYY-MM-DD HH:mm:ss |
| time | ElTimePicker | TimePicker | NTimePicker | string，格式 HH:mm:ss |
| cascader | ElCascader | Cascader | NCascader | string[]，各级 value 组成的路径 |
| treeSelect | ElTreeSelect | TreeSelect | NTreeSelect | string |
| slider | ElSlider | Slider | NSlider | number |
| rate | ElRate | Rate | NRate | number |
| autocomplete | ElAutocomplete | AutoComplete | NAutoComplete | string |
| mention | ElMention | Mentions | NMention | string，包含 @ 的完整文本 |
| transfer | ElTransfer | Transfer | NTransfer | string[]，选中项的 value 列表 |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | values | 字段变化时同步表单值 |
| search | values | 点击搜索按钮或按回车时触发 |
| reset | - | 点击重置时触发，此时字段已清空 |

## 布局与行为

- `columns` 映射为 Form 的 `columnCount`，默认 3，支持 1-4，窄屏自动单列。
- `rowGap` 透传给 Form，控制字段行之间的上下间距，默认 24px。
- 搜索按钮位于 Form 的 `footer` 插槽内，使用原生提交按钮，点击按钮与输入框回车都会触发 `search`。
- 重置调用 Form 的 `reset({})`，清空所有字段与校验状态后再触发 `reset`。
- 标签宽度、异步选项加载过渡、字段联动与校验提示全部由 Form 负责，SearchForm 不再重复实现。
- 字段上配置 `rules` 时，Form 会在值变化或失焦时提示；SearchForm 本身不会在搜索时强制校验。

## 用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import SearchFormElement from '@/components/SearchForm/SearchForm.element.vue'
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
  <SearchFormElement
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

SearchField 复用 Form 的 `loadOptions`、`reloadOn`、`onOptionsLoaded`，加载过渡与依赖字段重新加载的行为与 Form 完全一致，示例见 [Form 异步选项](./form.md#异步选项)。

## 复制到其他项目

1. 先复制 `src/components/Form` 下的 `types.ts` 与目标 UI 库实现，例如 `Form.element.vue`。
2. 再复制 `src/components/SearchForm` 下的 `types.ts` 与对应的 `SearchForm.element.vue`；Naive UI 复制 `Form.naive.vue` 与 `SearchForm.naive.vue`。
3. 保持 `SearchForm` 中 `../Form/...` 的相对路径不变，两个目录相邻放置。
4. 目标项目安装并注册对应 UI 库、引入样式即可，组件不依赖 store、路由或本工程的路径别名；Naive UI 无需引入样式文件。

`QueryTable` 的搜索区直接复用 SearchForm，复制表格时需同时复制 `SearchForm` 与 `Form` 两个目录。
