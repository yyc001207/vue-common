<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 11:27:02
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import {
  AutoComplete,
  Cascader,
  CheckboxGroup,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Mentions,
  Radio,
  RadioGroup,
  RangePicker,
  Rate,
  Row,
  Select,
  Slider,
  Switch,
  Textarea,
  TimePicker,
  Transfer,
  TreeSelect,
} from 'ant-design-vue'
import type { FormInstance, Rule } from 'ant-design-vue/es/form'
import { computed, reactive, ref, watch } from 'vue'
import type {
  FormField,
  FormFieldOption,
  FormFieldRule,
  FormFieldType,
  FormProps,
  FormValue,
  FormValues,
} from './types'

defineOptions({ name: 'FormAnt' })

const props = withDefaults(defineProps<FormProps>(), {
  modelValue: () => ({}),
  columnCount: 1,
  rowGap: 24,
  labelPosition: 'right',
  labelWidth: 'auto',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: FormValues]
  submit: [value: FormValues]
}>()

const formRef = ref<FormInstance>()

const values = reactive<FormValues>({ ...props.modelValue })

/** 挂载时的初始值，reset 未指定目标值时恢复到这份数据 */
const initialValues: FormValues = { ...props.modelValue }

watch(
  () => props.modelValue,
  (value) => {
    // 保持同一个响应式对象，组件库 Form 才能在变更事件中同步读到最新值
    Object.keys(values).forEach((key) => {
      if (!(key in value)) delete values[key]
    })
    Object.assign(values, value)
  },
  { deep: true },
)

/** 将 columnCount 限制在 1-4，保证 24 栅格可以整除 */
const normalizedColumns = computed(() => Math.min(4, Math.max(1, Math.floor(props.columnCount))))

/** 每个字段默认占据的栅格数 */
const colSpan = computed(() => 24 / normalizedColumns.value)

/** 标签宽度估算值（px），labelWidth 为 auto 时按最长标签计算 */
const autoLabelWidth = computed(() => {
  const maxLength = props.fields.reduce((max, field) => Math.max(max, field.label.length), 0)
  return Math.max(72, maxLength * 14 + 24)
})

/** 是否使用自定义标签宽度 */
const hasCustomLabelWidth = computed(() => props.labelWidth !== 'auto')

/** 表单样式：只放无单位变量，px 换算与标签宽度规则放在 scoped 样式中 */
const formStyle = computed(() => {
  const style: Record<string, string | number> = {
    '--config-form-row-gap': Math.max(0, props.rowGap),
    '--config-form-label-width': autoLabelWidth.value,
  }
  if (hasCustomLabelWidth.value) {
    style['--config-form-label-width-custom'] = props.labelWidth
  }
  return style
})

/** 标签在顶部时使用垂直布局，其余按左右对齐处理 */
const formLayout = computed(() => (props.labelPosition === 'top' ? 'vertical' : 'horizontal'))

/** 左右布局下的标签对齐方式 */
const labelAlign = computed(() => (props.labelPosition === 'left' ? 'left' : 'right'))

/** 需要展示的字段，visible 返回 false 的字段不渲染也不参与校验 */
const visibleFields = computed(() =>
  props.fields.filter((field) => (field.visible ? field.visible(values) : true)),
)

/**
 * 计算字段占用的栅格数，字段可通过 span 单独覆盖。
 *
 * @param field 字段配置
 * @returns 1-24 之间的栅格数
 */
function fieldSpan(field: FormField): number {
  if (field.span === undefined) return colSpan.value
  return Math.min(24, Math.max(1, Math.floor(field.span)))
}

/**
 * 判断字段是否禁用，函数形式依赖当前表单值。
 *
 * @param field 字段配置
 * @returns 是否禁用
 */
function isFieldDisabled(field: FormField): boolean {
  if (props.disabled) return true
  if (typeof field.disabled === 'function') return field.disabled(values)
  return field.disabled === true
}

/**
 * 生成字段的默认提示文案。
 *
 * @param field 字段配置
 * @returns 输入类为「请输入」，其余为「请选择」
 */
function defaultMessage(field: FormField): string {
  const textLike = field.type === 'input'
    || field.type === 'textarea'
    || field.type === 'number'
    || field.type === 'autocomplete'
    || field.type === 'mention'
  return textLike ? `请输入${field.label}` : `请选择${field.label}`
}

/**
 * 生成字段占位提示。
 *
 * @param field 字段配置
 * @returns 自定义占位提示，未设置时按字段类型生成
 */
function placeholder(field: FormField): string {
  return field.placeholder ?? defaultMessage(field)
}

/**
 * 字段校验触发时机：输入框在失焦时校验，其余控件在值变化时校验。
 *
 * @param field 字段配置
 * @returns 触发时机
 */
function ruleTrigger(field: FormField): 'blur' | 'change' {
  const textLike = field.type === 'input'
    || field.type === 'textarea'
    || field.type === 'number'
    || field.type === 'autocomplete'
    || field.type === 'mention'
  return textLike ? 'blur' : 'change'
}

/**
 * 生成单条规则的提示文案。
 *
 * @param field 字段配置
 * @param rule 内置规则
 * @returns 提示文案
 */
function ruleMessage(field: FormField, rule: FormFieldRule): string {
  if (rule.message) return rule.message
  if (rule.required) return defaultMessage(field)
  if (rule.min !== undefined) return `${field.label}不能少于 ${rule.min} 个字符`
  if (rule.max !== undefined) return `${field.label}不能超过 ${rule.max} 个字符`
  if (rule.pattern) return `${field.label}格式不正确`
  return `${field.label}校验未通过`
}

/**
 * 把内置规则转换为 Form.Item 规则，并拼接原生规则。
 *
 * @param field 字段配置
 * @returns Form.Item 可用的规则列表
 */
function fieldRules(field: FormField): Rule[] {
  const trigger = ruleTrigger(field)
  const rules: Rule[] = (field.rules ?? []).map((rule) => {
    if (rule.validator) {
      return {
        trigger,
        validator: (_rule: unknown, value: unknown) =>
          Promise.resolve(rule.validator?.(value, values)).then(() => undefined),
      }
    }
    return {
      trigger,
      required: rule.required,
      min: rule.min,
      max: rule.max,
      pattern: rule.pattern,
      message: ruleMessage(field, rule),
    }
  })
  const nativeRules = (field.nativeRules ?? []) as Rule[]
  return [...rules, ...nativeRules]
}

const asyncOptions = ref<Record<string, FormFieldOption[]>>({})
const optionsLoading = ref<Record<string, boolean>>({})
const loadedFields = new Set<string>()
const optionRequestSeq = new Map<string, number>()
const dependencySnapshots = new Map<string, string>()

/**
 * 判断两个表单值是否等价，空字符串与 undefined 都表示未填写。
 *
 * @param left 当前值
 * @param right 新值
 * @returns 是否等价
 */
function isSameFormValue(left: FormValue, right: FormValue): boolean {
  if (left === right) return true
  return (left === '' && right === undefined) || (left === undefined && right === '')
}

/**
 * 把返回的字段合并到表单，返回是否有实际变化。
 *
 * @param patch 需要合并的字段
 * @returns 是否发生变化
 */
function mergeValues(patch: FormValues): boolean {
  let changed = false
  Object.entries(patch).forEach(([key, value]) => {
    if (isSameFormValue(values[key], value)) return
    values[key] = value
    changed = true
  })
  return changed
}

/**
 * 选项加载完成后同步表单值：清空已不在选项中的值，并应用 onOptionsLoaded 返回的字段。
 *
 * @param field 字段配置
 * @param options 最新选项
 */
function applyLoadedOptions(field: FormField, options: FormFieldOption[]) {
  let changed = false
  const current = values[field.name]
  if (
    typeof current === 'string' &&
    current !== '' &&
    !options.some((option) => option.value === current)
  ) {
    values[field.name] = undefined
    changed = true
  }
  const patch = field.onOptionsLoaded?.(options, { ...values })
  if (patch && mergeValues(patch)) changed = true
  if (!changed) return
  emit('update:modelValue', { ...values })
}

/**
 * 加载字段的异步选项。
 *
 * @param field 字段配置
 * @param force 是否强制重新加载，依赖字段变化时使用
 */
async function loadFieldOptions(field: FormField, force = false) {
  if (!field.loadOptions) return
  if (!force && (loadedFields.has(field.name) || optionsLoading.value[field.name])) return
  const seq = (optionRequestSeq.get(field.name) ?? 0) + 1
  optionRequestSeq.set(field.name, seq)
  loadedFields.add(field.name)
  optionsLoading.value = { ...optionsLoading.value, [field.name]: true }
  try {
    const options = await field.loadOptions({ ...values })
    // 依赖字段快速变化时，只保留最后一次请求的结果
    if (optionRequestSeq.get(field.name) !== seq) return
    asyncOptions.value = { ...asyncOptions.value, [field.name]: options }
    applyLoadedOptions(field, options)
  } catch (error) {
    if (optionRequestSeq.get(field.name) !== seq) return
    loadedFields.delete(field.name)
    field.onOptionsError?.(error)
  } finally {
    if (optionRequestSeq.get(field.name) === seq) {
      optionsLoading.value = { ...optionsLoading.value, [field.name]: false }
    }
  }
}

/**
 * 检查依赖字段的值，变化后重新加载对应选项。
 */
function syncDependentOptions() {
  props.fields.forEach((field) => {
    if (!field.reloadOn?.length) return
    const snapshot = JSON.stringify(field.reloadOn.map((name) => values[name]))
    if (dependencySnapshots.get(field.name) === snapshot) return
    dependencySnapshots.set(field.name, snapshot)
    void loadFieldOptions(field, true)
  })
}

watch(
  () => props.fields,
  (fields) => {
    fields.forEach((field) => {
      if (field.reloadOn?.length) {
        dependencySnapshots.set(
          field.name,
          JSON.stringify(field.reloadOn.map((name) => values[name])),
        )
      }
      void loadFieldOptions(field)
    })
  },
  { immediate: true },
)

watch(values, () => {
  syncDependentOptions()
})

/**
 * 获取字段最终展示的选项。
 * 配置了 loadOptions 时优先使用异步结果，请求完成前回退到静态 options。
 *
 * @param field 字段配置
 * @returns 选项列表
 */
function fieldOptions(field: FormField): FormFieldOption[] {
  if (field.loadOptions) return asyncOptions.value[field.name] ?? field.options ?? []
  return field.options ?? []
}

/**
 * 生成自动填入与提及控件的选项，只保留控件需要的字段。
 *
 * @param field 字段配置
 * @returns AutoComplete / Mentions 选项
 */
function suggestionOptions(field: FormField) {
  return fieldOptions(field).map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled === true,
  }))
}

/**
 * 自动填入候选过滤：按输入内容匹配选项标签。
 * Ant Design Vue 的 AutoComplete 需要显式传入 filterOption 才会过滤。
 *
 * @param inputValue 当前输入内容
 * @param option 候选选项
 * @returns 是否展示该候选
 */
function filterAutoCompleteOption(inputValue: string, option?: { label?: unknown }): boolean {
  const keyword = inputValue.trim().toLowerCase()
  if (!keyword) return true
  const label = typeof option?.label === 'string' ? option.label : String(option?.label ?? '')
  return label.toLowerCase().includes(keyword)
}

/**
 * 生成穿梭框的数据源，key 与 title 分别对应选项的 value 与 label。
 *
 * @param field 字段配置
 * @returns Transfer 数据源
 */
function transferData(field: FormField) {
  return fieldOptions(field).map((option) => ({
    key: option.value,
    title: option.label,
    disabled: option.disabled === true,
  }))
}

/**
 * 渲染穿梭框列表项文案。
 *
 * @param item 穿梭框数据项
 * @returns 列表项标题
 */
function renderTransferItem(item: { title?: string }): string {
  return item.title ?? ''
}

/**
 * 判断字段的异步选项是否正在加载。
 *
 * @param field 字段配置
 * @returns 是否加载中
 */
function isOptionsLoading(field: FormField): boolean {
  return optionsLoading.value[field.name] === true
}

/**
 * 生成下拉占位提示，加载期间显示加载文案。
 *
 * @param field 字段配置
 * @returns 占位提示
 */
function selectPlaceholder(field: FormField): string {
  return isOptionsLoading(field) ? '加载中...' : placeholder(field)
}

/**
 * 归一化控件回传值：开关转为布尔值，其余字段只接受字符串。
 *
 * @param type 字段类型
 * @param value 控件回传值
 * @returns 归一化后的表单值
 */
function normalizeValue(type: FormFieldType, value: unknown): FormValue {
  if (type === 'switch') return value === true
  if (type === 'number' || type === 'slider' || type === 'rate') {
    return typeof value === 'number' ? value : undefined
  }
  if (type === 'checkbox' || type === 'dateRange' || type === 'cascader' || type === 'transfer') {
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : []
  }
  return typeof value === 'string' ? value : undefined
}

/**
 * 写入字段值并同步 v-model，供内置控件与字段插槽共用。
 *
 * @param field 字段配置
 * @param value 归一化后的表单值
 */
function applyFieldValue(field: FormField, value: FormValue) {
  values[field.name] = value
  const patch = field.onChange?.(value, { ...values })
  if (patch) mergeValues(patch)
  emit('update:modelValue', { ...values })
}

/**
 * 更新单个字段的值，并同步到 v-model。
 *
 * @param field 字段配置
 * @param value 控件回传的值
 */
function setFieldValue(field: FormField, value: unknown) {
  applyFieldValue(field, normalizeValue(field.type, value))
}

/**
 * 生成字段插槽使用的赋值函数，插槽值不做类型归一化。
 *
 * @param field 字段配置
 * @returns 接收控件值并写回表单的函数
 */
function createValueSetter(field: FormField) {
  return (value: FormValue) => applyFieldValue(field, value)
}

/** 获取字符串值，输入框、下拉与日期使用；空字符串按未填写处理，保证 Ant 控件显示 placeholder */
function stringValue(field: FormField): string | undefined {
  const value = values[field.name]
  return typeof value === 'string' && value !== '' ? value : undefined
}

/** 获取开关值 */
function booleanValue(field: FormField): boolean {
  return values[field.name] === true
}

/** 获取数字值，数字输入框使用 */
function numberValue(field: FormField): number | undefined {
  const value = values[field.name]
  return typeof value === 'number' ? value : undefined
}

/** 获取数组值，多选与日期范围使用 */
function arrayValue(field: FormField): string[] {
  const value = values[field.name]
  return Array.isArray(value) ? value : []
}

/** 获取日期范围值，保证是二元组 */
function rangeValue(field: FormField): [string, string] | undefined {
  const value = values[field.name]
  return Array.isArray(value) && value.length === 2 ? [value[0], value[1]] : undefined
}

/** 触发原生表单提交，供搜索等场景接收回车 */
function handleSubmit() {
  emit('submit', { ...values })
}

/**
 * 校验全部字段，不抛出异常。
 *
 * @returns 校验通过返回 true，失败返回 false
 */
async function validate(): Promise<boolean> {
  if (!formRef.value) return false
  try {
    await formRef.value.validate()
    return true
  } catch {
    return false
  }
}

/**
 * 恢复初始值并清空校验状态。
 *
 * @param next 指定要恢复的表单值，未传时使用组件挂载时的初始值
 */
function reset(next?: FormValues) {
  const target = next ?? initialValues
  Object.keys(values).forEach((key) => {
    if (!(key in target)) delete values[key]
  })
  Object.assign(values, target)
  emit('update:modelValue', { ...values })
  // 下拉等控件会在值变化后异步触发一次校验，等校验结束后再清空提示
  setTimeout(() => {
    formRef.value?.clearValidate()
  }, 0)
}

/** 清空全部校验提示，不修改表单值 */
function clearValidate() {
  formRef.value?.clearValidate()
}

defineExpose({ validate, reset, clearValidate })
</script>

<template>
  <Form
    ref="formRef"
    class="config-form"
    :class="{
      'config-form--horizontal': labelPosition !== 'top',
      'config-form--label-custom': hasCustomLabelWidth,
    }"
    :style="formStyle"
    :model="values"
    :layout="formLayout"
    :label-align="labelAlign"
    :disabled="disabled"
    @submit.prevent="handleSubmit"
  >
    <Row :gutter="[16, 0]">
      <Col
        v-for="field in visibleFields"
        :key="field.name"
        :xs="24"
        :sm="fieldSpan(field)"
      >
        <Form.Item :label="field.label" :name="field.name" :rules="fieldRules(field)">
          <slot
            :name="`field-${field.name}`"
            :field="field"
            :value="values[field.name]"
            :disabled="isFieldDisabled(field)"
            :set-value="createValueSetter(field)"
          >
            <Input
              v-if="field.type === 'input'"
              :value="stringValue(field)"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              allow-clear
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <AutoComplete
              v-else-if="field.type === 'autocomplete'"
              :value="stringValue(field)"
              :options="suggestionOptions(field)"
              :filter-option="filterAutoCompleteOption"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              allow-clear
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <Mentions
              v-else-if="field.type === 'mention'"
              :value="stringValue(field)"
              :options="suggestionOptions(field)"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <Textarea
              v-else-if="field.type === 'textarea'"
              :value="stringValue(field)"
              :rows="2"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <InputNumber
              v-else-if="field.type === 'number'"
              :value="numberValue(field)"
              :placeholder="placeholder(field)"
              :min="field.min"
              :max="field.max"
              :step="field.step"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <Switch
              v-else-if="field.type === 'switch'"
              :checked="booleanValue(field)"
              :disabled="isFieldDisabled(field)"
              @update:checked="setFieldValue(field, $event)"
            />
            <Select
              v-else-if="field.type === 'select'"
              :value="stringValue(field)"
              :options="fieldOptions(field)"
              :placeholder="selectPlaceholder(field)"
              :loading="isOptionsLoading(field)"
              :disabled="isFieldDisabled(field) || isOptionsLoading(field)"
              :class="{ 'is-options-loading': isOptionsLoading(field) }"
              allow-clear
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <RadioGroup
              v-else-if="field.type === 'radio'"
              :value="stringValue(field)"
              :disabled="isFieldDisabled(field)"
              @update:value="setFieldValue(field, $event)"
            >
              <Radio
                v-for="option in fieldOptions(field)"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </Radio>
            </RadioGroup>
            <CheckboxGroup
              v-else-if="field.type === 'checkbox'"
              :value="arrayValue(field)"
              :options="fieldOptions(field)"
              :disabled="isFieldDisabled(field)"
              @update:value="setFieldValue(field, $event)"
            />
            <DatePicker
              v-else-if="field.type === 'date'"
              :value="stringValue(field)"
              value-format="YYYY-MM-DD"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <RangePicker
              v-else-if="field.type === 'dateRange'"
              :value="rangeValue(field)"
              value-format="YYYY-MM-DD"
              separator="至"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <DatePicker
              v-else-if="field.type === 'datetime'"
              :value="stringValue(field)"
              show-time
              value-format="YYYY-MM-DD HH:mm:ss"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <TimePicker
              v-else-if="field.type === 'time'"
              :value="stringValue(field)"
              value-format="HH:mm:ss"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <Cascader
              v-else-if="field.type === 'cascader'"
              :value="arrayValue(field)"
              :options="fieldOptions(field)"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              allow-clear
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <TreeSelect
              v-else-if="field.type === 'treeSelect'"
              :value="stringValue(field)"
              :tree-data="fieldOptions(field)"
              :placeholder="placeholder(field)"
              :disabled="isFieldDisabled(field)"
              allow-clear
              style="width: 100%"
              @update:value="setFieldValue(field, $event)"
            />
            <Transfer
              v-else-if="field.type === 'transfer'"
              :data-source="transferData(field)"
              :target-keys="arrayValue(field)"
              :titles="['待选', '已选']"
              :render="renderTransferItem"
              show-search
              :disabled="isFieldDisabled(field)"
              style="width: 100%"
              @update:target-keys="setFieldValue(field, $event)"
            />
            <Slider
              v-else-if="field.type === 'slider'"
              :value="numberValue(field)"
              :min="field.min ?? 0"
              :max="field.max ?? 100"
              :step="field.step ?? 1"
              :disabled="isFieldDisabled(field)"
              @update:value="setFieldValue(field, $event)"
            />
            <Rate
              v-else
              :value="numberValue(field)"
              :count="field.max ?? 5"
              :allow-half="field.step === 0.5"
              :disabled="isFieldDisabled(field)"
              @update:value="setFieldValue(field, $event)"
            />
          </slot>
        </Form.Item>
      </Col>
    </Row>
    <slot name="footer" />
  </Form>
</template>

<style scoped>
.config-form {
  width: 100%;
}

.config-form :deep(.ant-form-item) {
  margin-bottom: calc(var(--config-form-row-gap, 24) * 1px);
}

.config-form--horizontal :deep(.ant-form-item-label) {
  flex: 0 0 auto;
  width: calc(var(--config-form-label-width, 108) * 1px);
}

.config-form--horizontal.config-form--label-custom :deep(.ant-form-item-label) {
  width: var(--config-form-label-width-custom);
}

.config-form :deep(.ant-form-item-label > label) {
  white-space: nowrap;
}

.config-form :deep(.ant-select) {
  transition: opacity 0.2s ease;
}

.config-form :deep(.ant-select.is-options-loading) {
  opacity: 0.6;
}
</style>
