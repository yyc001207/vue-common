# SearchForm 搜索表单

搜索表单由 [Form](./form.md) 派生：字段渲染、栅格布局、校验、异步选项与字段联动全部复用 Form，只额外提供搜索/重置按钮与 `search` / `reset` 事件。两套实现分别组合对应 UI 库的 Form 实现，不再重复实现控件。

- Element Plus 实现：[SearchForm.element.vue](../../src/components/SearchForm/SearchForm.element.vue)（组合 [Form.element.vue](../../src/components/Form/Form.element.vue)）
- Ant Design Vue 实现：[SearchForm.ant.vue](../../src/components/SearchForm/SearchForm.ant.vue)（组合 [Form.ant.vue](../../src/components/Form/Form.ant.vue)）
- 共享类型：[types.ts](../../src/components/SearchForm/types.ts)（复用 Form 的字段与值类型）

## 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fields | SearchField[] | - | 字段配置，直接复用 FormField |
| modelValue | Record<string, string \| number \| boolean \| string[] \| undefined> | {} | 表单值，支持 v-model |
| columns | number | 3 | 每行展示的字段数，映射到 Form 的 columnCount，支持 1-4 |
| rowGap | number | 16 | 字段行之间的上下间距，透传给 Form |
| labelWidth | string | auto | 标签宽度，透传给 Form |
| showReset | boolean | true | 是否显示重置按钮 |
| searchText | string | 搜索 | 搜索按钮文案 |
| resetText | string | 重置 | 重置按钮文案 |

## 字段配置

`SearchField` 直接复用 `FormField`，字段类型、校验规则、`visible` / `disabled` / `onChange` 联动、`loadOptions` / `reloadOn` / `onOptionsLoaded` 异步选项与字段插槽能力均与 Form 一致，详见 [Form 文档](./form.md#字段配置)。

## 字段类型

| type | Element Plus 控件 | Ant Design Vue 控件 | 值类型 |
| --- | --- | --- | --- |
| input | ElInput | Input | string |
| textarea | ElInput type="textarea" | Textarea | string |
| number | ElInputNumber | InputNumber | number |
| switch | ElSwitch | Switch | boolean |
| select | ElSelect | Select | string |
| radio | ElRadioGroup | RadioGroup | string |
| checkbox | ElCheckboxGroup | CheckboxGroup | string[] |
| date | ElDatePicker | DatePicker | string，格式 YYYY-MM-DD |
| dateRange | ElDatePicker type="daterange" | RangePicker | string[]，格式 YYYY-MM-DD |
| datetime | ElDatePicker type="datetime" | DatePicker show-time | string，格式 YYYY-MM-DD HH:mm:ss |
| time | ElTimePicker | TimePicker | string，格式 HH:mm:ss |
| cascader | ElCascader | Cascader | string[]，各级 value 组成的路径 |
| treeSelect | ElTreeSelect | TreeSelect | string |
| slider | ElSlider | Slider | number |
| rate | ElRate | Rate | number |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | values | 字段变化时同步表单值 |
| search | values | 点击搜索按钮或按回车时触发 |
| reset | - | 点击重置时触发，此时字段已清空 |

## 布局与行为

- `columns` 映射为 Form 的 `columnCount`，默认 3，支持 1-4，窄屏自动单列。
- `rowGap` 透传给 Form，控制字段行之间的上下间距，默认 16px。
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
  {
    name: 'level',
    label: '客户等级',
    type: 'radio',
    options: [
      { label: '重要', value: 'important' },
      { label: '普通', value: 'normal' },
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
2. 再复制 `src/components/SearchForm` 下的 `types.ts` 与对应的 `SearchForm.element.vue`。
3. 保持 `SearchForm` 中 `../Form/...` 的相对路径不变，两个目录相邻放置。
4. 目标项目安装并注册对应 UI 库、引入样式即可，组件不依赖 store、路由或本工程的路径别名。

`QueryTable` 的搜索区直接复用 SearchForm，复制表格时需同时复制 `SearchForm` 与 `Form` 两个目录。
