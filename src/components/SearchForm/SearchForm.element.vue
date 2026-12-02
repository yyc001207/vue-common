<script setup lang="ts">
import {
  ElButton,
  ElCheckbox,
  ElCheckboxGroup,
  ElCol,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElRow,
  ElSelect,
} from 'element-plus'
import { computed, ref, watch } from 'vue'
import type {
  SearchField,
  SearchFieldOption,
  SearchFormProps,
  SearchFormValue,
  SearchFormValues,
} from './types'

defineOptions({ name: 'SearchFormElement' })

const props = withDefaults(defineProps<SearchFormProps>(), {
  modelValue: () => ({}),
  columns: 3,
  labelWidth: 'auto',
  showReset: true,
  searchText: '搜索',
  resetText: '重置',
})

const emit = defineEmits<{
  'update:modelValue': [value: SearchFormValues]
  search: [value: SearchFormValues]
  reset: []
}>()

const values = ref<SearchFormValues>({ ...props.modelValue })

/** 将 columns 限制在 1-4，保证 24 栅格可以整除 */
const normalizedColumns = computed(() => Math.min(4, Math.max(1, Math.floor(props.columns))))

/** 每个字段占据的栅格数 */
const colSpan = computed(() => 24 / normalizedColumns.value)

watch(
  () => props.modelValue,
  (value) => {
    values.value = { ...value }
  },
  { deep: true },
)

const asyncOptions = ref<Record<string, SearchFieldOption[]>>({})
const optionsLoading = ref<Record<string, boolean>>({})
const loadedFields = new Set<string>()

/**
 * 加载字段的异步选项，同一个字段只请求一次。
 *
 * @param field 字段配置
 */
async function loadFieldOptions(field: SearchField) {
  if (!field.loadOptions || loadedFields.has(field.name) || optionsLoading.value[field.name]) return
  loadedFields.add(field.name)
  optionsLoading.value = { ...optionsLoading.value, [field.name]: true }
  try {
    const options = await field.loadOptions()
    asyncOptions.value = { ...asyncOptions.value, [field.name]: options }
  } catch (error) {
    loadedFields.delete(field.name)
    field.onOptionsError?.(error)
  } finally {
    optionsLoading.value = { ...optionsLoading.value, [field.name]: false }
  }
}

watch(
  () => props.fields,
  (fields) => {
    fields.forEach((field) => {
      void loadFieldOptions(field)
    })
  },
  { immediate: true },
)

/**
 * 获取字段最终展示的选项。
 * 配置了 loadOptions 时优先使用异步结果，请求完成前回退到静态 options。
 *
 * @param field 字段配置
 * @returns 选项列表
 */
function fieldOptions(field: SearchField): SearchFieldOption[] {
  if (field.loadOptions) return asyncOptions.value[field.name] ?? field.options ?? []
  return field.options ?? []
}

/**
 * 归一化控件回传值，过滤不支持的类型。
 *
 * @param value 控件回传值
 * @returns 字符串、数字或字符串数组
 */
function normalizeValue(value: unknown): SearchFormValue {
  if (typeof value === 'string' || typeof value === 'number') return value
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return ''
}

/**
 * 生成字段占位提示。
 *
 * @param field 字段配置
 * @returns 自定义占位提示，未设置时按字段类型生成
 */
function placeholder(field: SearchField): string {
  if (field.placeholder) return field.placeholder
  return field.type === 'input' || field.type === 'textarea' || field.type === 'number'
    ? `请输入${field.label}`
    : `请选择${field.label}`
}

/**
 * 更新单个字段的值，并同步到 v-model。
 *
 * @param name 字段名
 * @param value 控件回传的值
 */
function updateValue(name: string, value: unknown) {
  values.value = {
    ...values.value,
    [name]: normalizeValue(value),
  }
  emit('update:modelValue', { ...values.value })
}

/** 触发搜索事件，向外传递当前表单快照 */
function handleSearch() {
  emit('search', { ...values.value })
}

/** 清空所有字段并触发重置事件 */
function handleReset() {
  const next: SearchFormValues = {}
  props.fields.forEach((field) => {
    next[field.name] = undefined
  })
  values.value = next
  emit('update:modelValue', { ...next })
  emit('reset')
}

/** 获取字符串值，供输入框、选择器、单选等控件使用 */
function stringValue(field: SearchField): string | undefined {
  const value = values.value[field.name]
  return typeof value === 'string' ? value : undefined
}

/** 获取数字值，供数字输入框使用 */
function numberValue(field: SearchField): number | undefined {
  const value = values.value[field.name]
  return typeof value === 'number' ? value : undefined
}

/** 获取数组值，供多选与日期范围使用 */
function arrayValue(field: SearchField): string[] {
  const value = values.value[field.name]
  return Array.isArray(value) ? value : []
}

/** 获取日期范围值，保证是二元组 */
function rangeValue(field: SearchField): [string, string] | undefined {
  const value = values.value[field.name]
  return Array.isArray(value) && value.length === 2 ? [value[0], value[1]] : undefined
}
</script>

<template>
  <ElForm
    class="search-form"
    :model="values"
    :label-width="labelWidth"
    @submit.prevent="handleSearch"
  >
    <ElRow :gutter="16">
      <ElCol
        v-for="field in fields"
        :key="field.name"
        :xs="24"
        :sm="colSpan"
        :md="colSpan"
      >
        <ElFormItem :label="field.label">
          <ElInput
            v-if="field.type === 'input'"
            :model-value="stringValue(field)"
            :placeholder="placeholder(field)"
            clearable
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          />
          <ElInput
            v-else-if="field.type === 'textarea'"
            type="textarea"
            :rows="2"
            :model-value="stringValue(field)"
            :placeholder="placeholder(field)"
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          />
          <ElInputNumber
            v-else-if="field.type === 'number'"
            :model-value="numberValue(field)"
            :placeholder="placeholder(field)"
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          />
          <ElSelect
            v-else-if="field.type === 'select'"
            :model-value="stringValue(field)"
            :placeholder="placeholder(field)"
            :loading="optionsLoading[field.name]"
            clearable
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          >
            <ElOption
              v-for="option in fieldOptions(field)"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </ElSelect>
          <ElRadioGroup
            v-else-if="field.type === 'radio'"
            :model-value="stringValue(field)"
            @update:model-value="updateValue(field.name, $event)"
          >
            <ElRadio v-for="option in fieldOptions(field)" :key="option.value" :value="option.value">
              {{ option.label }}
            </ElRadio>
          </ElRadioGroup>
          <ElCheckboxGroup
            v-else-if="field.type === 'checkbox'"
            :model-value="arrayValue(field)"
            @update:model-value="updateValue(field.name, $event)"
          >
            <ElCheckbox v-for="option in fieldOptions(field)" :key="option.value" :value="option.value">
              {{ option.label }}
            </ElCheckbox>
          </ElCheckboxGroup>
          <ElDatePicker
            v-else-if="field.type === 'date'"
            :model-value="stringValue(field)"
            type="date"
            value-format="YYYY-MM-DD"
            :placeholder="placeholder(field)"
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          />
          <ElDatePicker
            v-else
            :model-value="rangeValue(field)"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
            @update:model-value="updateValue(field.name, $event)"
          />
        </ElFormItem>
      </ElCol>

      <ElCol :span="24">
        <div class="search-form__actions">
          <ElButton v-if="showReset" @click="handleReset">{{ resetText }}</ElButton>
          <ElButton type="primary" native-type="submit">{{ searchText }}</ElButton>
        </div>
      </ElCol>
    </ElRow>
  </ElForm>
</template>

<style scoped>
.search-form {
  width: 100%;
}

.search-form :deep(.el-form-item__label) {
  white-space: nowrap;
}

.search-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
