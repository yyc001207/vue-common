<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 14:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 14:00:00
 * @Description:
-->
<script setup lang="ts">
import {
  NAutoComplete,
  NCascader,
  NCheckbox,
  NCheckboxGroup,
  NDatePicker,
  NForm,
  NFormItemGi,
  NGrid,
  NInput,
  NInputNumber,
  NMention,
  NRadio,
  NRadioGroup,
  NRate,
  NSelect,
  NSlider,
  NSwitch,
  NTimePicker,
  NTransfer,
  NTreeSelect,
} from 'naive-ui'
import type { FormInst, FormItemRule } from 'naive-ui'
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

defineOptions({ name: 'FormNaive' })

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

const formRef = ref<FormInst>()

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

/** 行间距样式，通过无单位 CSS 变量交给样式表换算，避免行内出现 px */
const formStyle = computed(() => ({
  '--config-form-row-gap': Math.max(0, props.rowGap),
}))

/** Naive UI 只有 left / top 两种标签位置，right 通过 left + 右对齐实现 */
const formLabelPlacement = computed<'left' | 'top'>(() =>
  props.labelPosition === 'top' ? 'top' : 'left',
)

/** 标签对齐方式：顶部布局与左侧布局统一左上对齐，只有右侧布局右对齐 */
const formLabelAlign = computed<'left' | 'right'>(() =>
  props.labelPosition === 'right' ? 'right' : 'left',
)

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
 * 字段校验触发时机：输入框在输入与失焦时校验，其余控件在值变化时校验。
 *
 * @param field 字段配置
 * @returns Naive UI 的 trigger 列表
 */
function ruleTrigger(field: FormField): ('input' | 'blur' | 'change')[] {
  const textLike = field.type === 'input'
    || field.type === 'textarea'
    || field.type === 'number'
    || field.type === 'autocomplete'
    || field.type === 'mention'
  return textLike ? ['input', 'blur'] : ['change']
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
 * 把内置规则转换为 NFormItem 规则，并拼接原生规则。
 *
 * @param field 字段配置
 * @returns NFormItem 可用的规则列表
 */
function fieldRules(field: FormField): FormItemRule[] {
  const trigger = ruleTrigger(field)
  const rules: FormItemRule[] = (field.rules ?? []).map((rule) => {
    if (rule.validator) {
      return {
        trigger,
        validator: async (_rule: unknown, value: unknown) => {
          await rule.validator?.(value, values)
        },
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
  const nativeRules = (field.nativeRules ?? []) as FormItemRule[]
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
 * @returns NAutoComplete / NMention 选项
 */
function suggestionOptions(field: FormField) {
  return fieldOptions(field).map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled === true,
  }))
}

/**
 * 生成自动填入控件的候选选项，按当前输入内容过滤。
 * Naive UI 的 NAutoComplete 不会自动过滤 options，需要组件自行筛选。
 *
 * @param field 字段配置
 * @returns 过滤后的候选选项
 */
function autoCompleteOptions(field: FormField) {
  const current = values[field.name]
  const keyword = typeof current === 'string' ? current.trim().toLowerCase() : ''
  return suggestionOptions(field).filter((option) => (
    !keyword || option.label.toLowerCase().includes(keyword)
  ))
}

/**
 * 生成穿梭框选项，只保留控件需要的字段。
 *
 * @param field 字段配置
 * @returns NTransfer 选项
 */
function transferOptions(field: FormField) {
  return fieldOptions(field).map((option) => ({
    label: option.label,
    value: option.value,
    disabled: option.disabled === true,
  }))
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

/** 获取字符串值，输入框、下拉与日期使用；空值统一为 null，保证控件受控并显示 placeholder */
function stringValue(field: FormField): string | null {
  const value = values[field.name]
  return typeof value === 'string' && value !== '' ? value : null
}

/** 获取开关值 */
function booleanValue(field: FormField): boolean {
  return values[field.name] === true
}

/** 获取数字值，数字输入框与评分使用 */
function numberValue(field: FormField): number | null {
  const value = values[field.name]
  return typeof value === 'number' ? value : null
}

/** 获取滑块值，未填写时回退到最小值，保证滑块始终有确定取值 */
function sliderValue(field: FormField): number {
  return numberValue(field) ?? field.min ?? 0
}

/** 获取数组值，多选使用 */
function arrayValue(field: FormField): string[] {
  const value = values[field.name]
  return Array.isArray(value) ? value : []
}

/** 获取日期范围值，保证是二元组 */
function rangeValue(field: FormField): [string, string] | null {
  const value = values[field.name]
  return Array.isArray(value) && value.length === 2 ? [value[0], value[1]] : null
}

/**
 * 生成级联控件回显值。Naive UI 的级联选中值是叶子节点，这里取路径的最后一级。
 *
 * @param field 字段配置
 * @returns 叶子节点值
 */
function cascaderLeafValue(field: FormField): string | null {
  const value = arrayValue(field)
  return value.length > 0 ? value[value.length - 1] : null
}

/**
 * 处理级联选中值：把 Naive UI 回传的叶子值还原为完整路径数组。
 *
 * @param field 字段配置
 * @param value 控件回传值
 * @param optionPath 选中节点路径
 */
function handleCascaderUpdate(field: FormField, value: unknown, optionPath?: unknown) {
  if (Array.isArray(optionPath)) {
    const path = optionPath
      .map((item) => (item as { value?: unknown } | null)?.value)
      .filter((item): item is string => typeof item === 'string')
    if (path.length > 0) {
      setFieldValue(field, path)
      return
    }
  }
  setFieldValue(field, value)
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
    formRef.value?.restoreValidation()
  }, 0)
}

/** 清空全部校验提示，不修改表单值 */
function clearValidate() {
  formRef.value?.restoreValidation()
}

defineExpose({ validate, reset, clearValidate })
</script>

<template>
  <NForm
    ref="formRef"
    class="config-form"
    :style="formStyle"
    :model="values"
    :label-placement="formLabelPlacement"
    :label-align="formLabelAlign"
    :label-width="labelWidth"
    :disabled="disabled"
    @submit.prevent="handleSubmit"
  >
    <NGrid :cols="24" :x-gap="16">
      <NFormItemGi
        v-for="field in visibleFields"
        :key="field.name"
        :span="fieldSpan(field)"
        :label="field.label"
        :path="field.name"
        :rule="fieldRules(field)"
      >
        <slot
          :name="`field-${field.name}`"
          :field="field"
          :value="values[field.name]"
          :disabled="isFieldDisabled(field)"
          :set-value="createValueSetter(field)"
        >
          <NInput
            v-if="field.type === 'input'"
            :value="stringValue(field) ?? ''"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            @update:value="setFieldValue(field, $event)"
          />
          <NAutoComplete
            v-else-if="field.type === 'autocomplete'"
            :value="stringValue(field) ?? undefined"
            :options="autoCompleteOptions(field)"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            @update:value="setFieldValue(field, $event)"
          />
          <NMention
            v-else-if="field.type === 'mention'"
            :value="stringValue(field)"
            :options="suggestionOptions(field)"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          />
          <NInput
            v-else-if="field.type === 'textarea'"
            type="textarea"
            :rows="2"
            :value="stringValue(field) ?? ''"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            @update:value="setFieldValue(field, $event)"
          />
          <NInputNumber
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
          <NSwitch
            v-else-if="field.type === 'switch'"
            :value="booleanValue(field)"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          />
          <NSelect
            v-else-if="field.type === 'select'"
            :value="stringValue(field)"
            :options="fieldOptions(field)"
            :placeholder="selectPlaceholder(field)"
            :loading="isOptionsLoading(field)"
            :disabled="isFieldDisabled(field) || isOptionsLoading(field)"
            :class="{ 'is-options-loading': isOptionsLoading(field) }"
            clearable
            style="width: 100%"
            @update:value="setFieldValue(field, $event)"
          />
          <NRadioGroup
            v-else-if="field.type === 'radio'"
            :value="stringValue(field)"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          >
            <NRadio
              v-for="option in fieldOptions(field)"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </NRadio>
          </NRadioGroup>
          <NCheckboxGroup
            v-else-if="field.type === 'checkbox'"
            :value="arrayValue(field)"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          >
            <NCheckbox
              v-for="option in fieldOptions(field)"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </NCheckboxGroup>
          <NDatePicker
            v-else-if="field.type === 'date'"
            :formatted-value="stringValue(field)"
            type="date"
            value-format="yyyy-MM-dd"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:formatted-value="setFieldValue(field, $event)"
          />
          <NDatePicker
            v-else-if="field.type === 'dateRange'"
            :formatted-value="rangeValue(field)"
            type="daterange"
            value-format="yyyy-MM-dd"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:formatted-value="setFieldValue(field, $event)"
          />
          <NDatePicker
            v-else-if="field.type === 'datetime'"
            :formatted-value="stringValue(field)"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:formatted-value="setFieldValue(field, $event)"
          />
          <NTimePicker
            v-else-if="field.type === 'time'"
            :formatted-value="stringValue(field)"
            value-format="HH:mm:ss"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:formatted-value="setFieldValue(field, $event)"
          />
          <NCascader
            v-else-if="field.type === 'cascader'"
            :value="cascaderLeafValue(field)"
            :options="fieldOptions(field)"
            check-strategy="child"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:value="(value, _option, optionPath) => handleCascaderUpdate(field, value, optionPath)"
          />
          <NTreeSelect
            v-else-if="field.type === 'treeSelect'"
            :value="stringValue(field)"
            :options="fieldOptions(field)"
            key-field="value"
            label-field="label"
            children-field="children"
            :placeholder="placeholder(field)"
            :disabled="isFieldDisabled(field)"
            clearable
            style="width: 100%"
            @update:value="setFieldValue(field, $event)"
          />
          <NTransfer
            v-else-if="field.type === 'transfer'"
            :value="arrayValue(field)"
            :options="transferOptions(field)"
            source-title="待选"
            target-title="已选"
            :show-selected="false"
            source-filterable
            target-filterable
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          />
          <NSlider
            v-else-if="field.type === 'slider'"
            :value="sliderValue(field)"
            :min="field.min ?? 0"
            :max="field.max ?? 100"
            :step="field.step ?? 1"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          />
          <NRate
            v-else
            :value="numberValue(field) ?? 0"
            :count="field.max ?? 5"
            :allow-half="field.step === 0.5"
            :disabled="isFieldDisabled(field)"
            @update:value="setFieldValue(field, $event)"
          />
        </slot>
      </NFormItemGi>
    </NGrid>
    <slot name="footer" />
  </NForm>
</template>

<style scoped>
.config-form {
  width: 100%;
}

.config-form :deep(.n-form-item) {
  margin-bottom: 0;
}

/* Naive 默认给校验信息预留 24px 高度，这里改为与 rowGap 一致，用预留高度承担行间距 */
.config-form :deep(.n-form-item-feedback-wrapper) {
  min-height: calc(var(--config-form-row-gap, 24) * 1px);
}

.config-form :deep(.n-select) {
  transition: opacity 0.2s ease;
}

.config-form :deep(.n-select.is-options-loading) {
  opacity: 0.6;
}
</style>
