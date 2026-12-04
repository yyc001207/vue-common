# Form 配置式表单

配置式可编辑表单，基于组件库自身的 Form 与栅格布局实现：Element Plus 使用 `ElForm` + `ElRow` / `ElCol`，Ant Design Vue 使用 `Form` + `Row` / `Col`，Naive UI 使用 `NForm` + `NGrid` / `NFormItemGi`。支持 `input`、`textarea`、`number`、`switch`、`select`、`radio`、`checkbox`、`date`、`dateRange`、`datetime`、`time`、`cascader`、`treeSelect`、`slider`、`rate` 十五类字段；提交与重置按钮不内置，由弹框底部或页面按钮触发组件暴露的方法。[SearchForm](../../src/components/SearchForm/SearchForm.element.vue) 也基于本组件派生。

- Element Plus 实现：[Form.element.vue](../../src/components/Form/Form.element.vue)
- Ant Design Vue 实现：[Form.ant.vue](../../src/components/Form/Form.ant.vue)
- Naive UI 实现：[Form.naive.vue](../../src/components/Form/Form.naive.vue)
- 共享类型：[types.ts](../../src/components/Form/types.ts)

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| fields | FormField[] | - | 字段配置 |
| modelValue | Record<string, string \| number \| boolean \| string[] \| undefined> | {} | 表单值，支持 v-model |
| columnCount | number | 1 | 每行展示的字段数，支持 1-4 |
| rowGap | number | 24 | 字段行之间的上下间距，单位 px |
| labelPosition | left \| right \| top | right | 标签位置，top 对应组件库的垂直布局 |
| labelWidth | string | auto | 标签宽度，labelPosition 为 left / right 时生效，auto 表示按最长标签自适应 |
| disabled | boolean | false | 是否禁用整个表单 |

`rowGap` 统一转换为字段之间的垂直间距：Element Plus 与 Ant Design Vue 使用 `margin-bottom`，Naive UI 的 `NGrid` 不再额外设置 `y-gap`，而是把 `rowGap` 写入校验反馈区的预留高度，由反馈区同时承担行间距；字段之间的水平间距由内部栅格固定为 16px。

## 字段配置

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | string | 是 | 字段名，作为 modelValue 的 key，同一份配置内需唯一 |
| label | string | 是 | 标签文案 |
| type | input \| textarea \| number \| switch \| select \| radio \| checkbox \| date \| dateRange \| datetime \| time \| cascader \| treeSelect \| slider \| rate \| autocomplete \| mention \| transfer | 是 | 控件类型 |
| placeholder | string | 否 | 占位提示，未设置时按类型自动生成 |
| span | number | 否 | 字段占用的栅格数，未设置时按 columnCount 均分，范围 1-24 |
| min | number | 否 | 最小值，number / slider 使用；slider 默认 0 |
| max | number | 否 | 最大值，number / slider / rate 使用；slider 默认 100，rate 默认 5 |
| step | number | 否 | 步长，number / slider 使用；rate 传 0.5 时支持半星 |
| disabled | boolean \| ((values) => boolean) | 否 | 是否禁用，函数形式可依赖当前表单值 |
| visible | (values) => boolean | 否 | 是否显示，返回 false 时字段不渲染也不参与校验 |
| onChange | (value, values) => FormValues \| void | 否 | 字段值变化后触发，返回的对象会合并到表单，用于联动赋值 |
| rules | FormFieldRule[] | 否 | 内置校验规则 |
| nativeRules | object[] | 否 | 对应 UI 库的原生规则，与内置规则同时生效 |
| options | { label: string; value: string; children?: FormFieldOption[]; disabled?: boolean }[] | 否 | 静态选项，select / radio / checkbox / cascader / treeSelect / autocomplete / mention / transfer 使用，层级用 children |
| loadOptions | (values) => Promise<FormFieldOption[]> | 否 | 异步加载选项，接收当前表单值，结果覆盖 options |
| reloadOn | string[] | 否 | 依赖的字段名，依赖值变化时重新加载选项 |
| onOptionsLoaded | (options, values) => FormValues \| void | 否 | 选项加载完成后触发，返回的对象会合并到表单，可用于选中默认项 |
| onOptionsError | (error) => void | 否 | 异步加载选项失败时触发 |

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

Naive UI 的日期与时间控件以时间戳为原生值，实现中统一开启 `formatted-value` 并配置 `value-format`，因此对外仍然读写与另外两套一致的字符串；Naive UI 的自动填入会按当前输入过滤候选，级联选择对外仍保存完整路径数组，内部用叶子节点值回显。

`autocomplete` 与 `mention` 保存的是输入框中的完整文本，`options` 只用于候选提示，不要求最终文本必须存在于选项中；`mention` 默认以 `@` 触发候选列表。`transfer` 的值为选中项 `value` 组成的字符串数组，控件较高，建议配置 `span: 24` 独占一行。Element Plus 的 `ElMention` 需要 `element-plus >= 2.14.0`，低版本项目可改用字段插槽接入自定义提及控件。

## 校验规则

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| required | boolean | 是否必填 |
| message | string | 校验失败提示，未设置时按规则自动生成 |
| min | number | 文本最小长度，input / textarea 使用 |
| max | number | 文本最大长度，input / textarea 使用 |
| pattern | RegExp | 正则校验，input / textarea 使用 |
| validator | (value, values) => void \| Promise<void> | 自定义校验，抛出错误或 reject 表示失败，错误信息作为提示 |

- 一条规则只表达一种校验，需要同时校验必填与长度时请拆成多条规则。
- 未配置 `message` 时，必填提示为「请输入 / 请选择 + 标签」，长度与正则提示按规则自动生成。
- `validator` 会收到当前表单值，可用于条件必填等场景。
- 需要组件库完整校验能力时，用 `nativeRules` 直接透传原生规则，例如 Ant Design Vue 的 `type`、`enum`、`transform` 等属性，或 Naive UI 的 `trigger`、`asyncValidator` 等属性。

```ts
{
  name: 'companyName',
  label: '企业名称',
  type: 'input',
  visible: (values) => values.type === 'enterprise',
  rules: [
    {
      validator: (value) => {
        if (!value) throw new Error('请输入企业名称')
      },
    },
  ],
}
```

## 函数式联动

`visible` 与 `disabled` 都接收当前表单值，返回布尔值即可，不需要额外的依赖声明。

```ts
const fields: FormField[] = [
  {
    name: 'type',
    label: '客户类型',
    type: 'select',
    options: [
      { label: '个人', value: 'personal' },
      { label: '企业', value: 'enterprise' },
    ],
  },
  {
    name: 'companyName',
    label: '企业名称',
    type: 'input',
    visible: (values) => values.type === 'enterprise',
  },
  {
    name: 'level',
    label: '客户等级',
    type: 'select',
    options: [{ label: '核心客户', value: 'vip' }],
    disabled: (values) => values.type === 'personal',
  },
]
```

## 字段联动赋值

`onChange` 在字段值变化后触发，返回的对象会合并到当前表单，适合「选择省份后自动带出城市」这类联动。

```ts
const fields: FormField[] = [
  {
    name: 'province',
    label: '省份',
    type: 'select',
    options: [
      { label: '浙江省', value: 'zhejiang' },
      { label: '江苏省', value: 'jiangsu' },
    ],
    onChange: (value) => {
      if (value === 'zhejiang') return { city: 'hangzhou' }
      if (value === 'jiangsu') return { city: 'nanjing' }
      return { city: undefined }
    },
  },
  {
    name: 'city',
    label: '城市',
    type: 'select',
    options: [
      { label: '杭州', value: 'hangzhou' },
      { label: '南京', value: 'nanjing' },
    ],
    disabled: (values) => !values.province,
  },
]
```

- 返回值只需要包含要改动的字段，未返回的字段保持原值。
- 清空省份时返回 `{ city: undefined }`，可以同步清空城市。
- `onChange` 只响应控件交互，`reset()` 恢复初始值不会触发。
- 如果选项本身也是异步的，改用 `reloadOn` + `onOptionsLoaded`，见[依赖其他字段的异步选项](#依赖其他字段的异步选项)。

## 字段插槽

配置覆盖不了的控件，用 `#field-<name>` 具名插槽替换该字段的默认控件，插槽 props 如下：

| props | 类型 | 说明 |
| --- | --- | --- |
| field | FormField | 当前字段配置 |
| value | string \| number \| boolean \| string[] \| undefined | 当前字段值 |
| disabled | boolean | 计算后的禁用状态，已合并表单级 disabled |
| setValue | (value) => void | 把控件值写回表单并同步 v-model |

```vue
<FormElement ref="formRef" v-model="values" :fields="fields">
  <template #field-employeeNo="{ value, disabled, setValue }">
    <input
      :value="value"
      :disabled="disabled"
      @input="setValue(($event.target as HTMLInputElement).value)"
    />
  </template>
</FormElement>
```

插槽字段仍受外层 Form.Item / NFormItem 的 `prop` / `path` 约束，调用 `validate()` 时会一起校验；输入过程中不会自动触发校验，因为 UI 库只监听内置控件。

插槽的 `setValue` 不做类型归一化，可以直接写入 `string[]` 等任意 `FormValue`。上传、富文本、颜色选择器等库差异较大的控件建议由业务侧维护独立组件，通过该插槽接入，表单只保存业务需要的值。配置式表单演示页中的「附件（插槽）」分别用 `ElUpload` 与 `Upload` 演示该方式，上传请求用 600ms 延时模拟，成功后把文件名写回表单。

## 事件与底部插槽

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | values | 字段值变化时同步表单值 |
| submit | values | 触发原生表单提交时，点击表单内的提交按钮或按回车都会触发 |

`footer` 插槽渲染在字段网格之后、组件库 Form 内部，适合放置提交按钮；在插槽内使用原生提交按钮即可触发 `submit` 事件。SearchForm 的搜索按钮就是通过该插槽实现。

```vue
<FormElement v-model="values" :fields="fields">
  <template #footer>
    <button type="submit">提交</button>
  </template>
</FormElement>
```

## 暴露方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| validate | - | Promise\<boolean\> | 校验全部字段，通过返回 true，失败返回 false，不抛出异常 |
| reset | next?: FormValues | void | 恢复初始值并清空校验状态，传入 next 时改为恢复指定值 |
| clearValidate | - | void | 清空全部校验提示，不修改表单值 |

`reset()` 默认恢复组件挂载时拿到的 `modelValue`；如果初始数据在挂载后才异步返回，调用 `reset(next)` 指定要恢复的值。

## 用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import FormElement from '@/components/Form/Form.element.vue'
import type { FormField, FormValues } from '@/components/Form/types'

const fields: FormField[] = [
  { name: 'name', label: '姓名', type: 'input', rules: [{ required: true }, { max: 10 }] },
  {
    name: 'type',
    label: '客户类型',
    type: 'select',
    options: [
      { label: '个人', value: 'personal' },
      { label: '企业', value: 'enterprise' },
    ],
    rules: [{ required: true }],
  },
  { name: 'enabled', label: '启用状态', type: 'switch' },
  { name: 'joinDate', label: '入职日期', type: 'date', rules: [{ required: true }] },
]

const values = ref<FormValues>({ type: 'personal', enabled: true })
const formRef = ref<InstanceType<typeof FormElement> | null>(null)

async function handleSubmit() {
  const valid = await formRef.value?.validate()
  if (!valid) return
  // 提交 values.value
}

function handleReset() {
  formRef.value?.reset()
}
</script>

<template>
  <FormElement ref="formRef" v-model="values" :fields="fields" :column-count="2" label-position="right" />
  <button type="button" @click="handleSubmit">提交</button>
  <button type="button" @click="handleReset">重置</button>
</template>
```

Ant Design Vue 版本只需把导入路径换成 `Form.ant.vue`，Naive UI 版本换成 `Form.naive.vue`，其余用法完全一致。

## 异步选项

`select` / `radio` / `checkbox` / `cascader` / `treeSelect` 字段配置 `loadOptions` 后，组件挂载时自动请求选项；`select` 加载期间显示「加载中...」并暂时禁用，其余控件在选项返回后渲染。结果会覆盖 `options`，请求完成前可先用静态 `options` 兜底。`loadOptions` 会收到当前表单值，需要携带查询参数或依赖其他字段时直接读取即可。

```ts
{
  name: 'department',
  label: '所属部门',
  type: 'select',
  loadOptions: async () => {
    const response = await fetch('/api/departments')
    return response.json()
  },
  onOptionsError: (error) => {
    // 失败处理，组件会自动清除该字段的加载标记
  },
}
```

同一个字段在每个组件实例内只会请求一次。同一页面渲染多个表单实例时，在页面层缓存 Promise 后再注入配置，即可共用一次请求，做法与 [SearchForm](./search-form.md#异步选项) 一致。

### 依赖其他字段的异步选项

省份与城市都来自接口时，用 `reloadOn` 声明依赖字段，依赖值变化后会自动重新请求；`onOptionsLoaded` 可以在选项到达后选中默认项。

```ts
const fields: FormField[] = [
  {
    name: 'province',
    label: '省份',
    type: 'select',
    onChange: () => ({ city: undefined }),
    loadOptions: async () => {
      const response = await fetch('/api/provinces')
      return response.json()
    },
  },
  {
    name: 'city',
    label: '城市',
    type: 'select',
    reloadOn: ['province'],
    loadOptions: async (values) => {
      if (!values.province) return []
      const response = await fetch(`/api/cities?province=${values.province}`)
      return response.json()
    },
    onOptionsLoaded: (options) => ({ city: options[0]?.value }),
    disabled: (values) => !values.province,
  },
]
```

- 未声明 `reloadOn` 时只加载一次；声明后仅依赖字段变化才重新请求，其他字段输入不会触发。
- 依赖字段变化触发重新加载时，下拉同样进入「加载中...」过渡，返回前不可操作。
- 快速切换依赖字段时只应用最后一次请求结果，避免旧省市数据覆盖新数据。
- 选项加载完成后，若当前值已不在新选项中会自动清空；`onOptionsLoaded` 返回的对象会合并到表单，示例中用于自动选中第一个城市。
- 省份的 `onChange` 先清空城市，避免旧城市在新选项返回前短暂残留；清空省份时 `loadOptions` 返回空数组，城市选项与已选值也会清空。

## 与 Modal 配合

需要开箱即用的新建 / 编辑表单时，直接使用 [FormModal](./form-modal.md) 或 [FormDrawer](./form-drawer.md)；需要字段插槽等自定义能力时，再按下面的方式自行组合。

表单不内置按钮，放进弹框时由 `openModal` 的 `onConfirm` 调用 `validate()`，校验失败时抛错即可保持弹框打开：

```ts
onConfirm: async () => {
  const valid = await formRef.value?.validate()
  if (!valid) throw new Error('请检查表单')
  return values.value
}
```

## 复制到其他项目

复制目标 UI 库对应的 `.vue` 文件与 `types.ts` 即可；组件只依赖对应 UI 库与共享类型，不依赖项目内的 store、路由或路径别名。Naive UI 版本还依赖 `naive-ui` 的 `NForm`、`NGrid` 与各类表单控件，目标项目已安装 `naive-ui` 即可。

`SearchForm` 与 `QueryTable` 依赖本组件：复制 SearchForm 时需同时复制 `Form` 目录；复制 QueryTable 时需同时复制 `SearchForm` 与 `Form` 目录，并保持相邻位置。

新增字段类型时，在 `types.ts` 的 `FormFieldType` 中补充类型，并在三份实现里各加一个控件分支，保持值归一化与规则触发时机一致即可。
