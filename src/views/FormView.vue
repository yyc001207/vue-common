<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 11:27:15
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ref } from 'vue'
import FormAnt from '../components/Form/Form.ant.vue'
import FormElement from '../components/Form/Form.element.vue'
import FormNaive from '../components/Form/Form.naive.vue'
import type { FormField, FormFieldOption, FormValues } from '../components/Form/types'
import { formFields as baseFields, formInitialValues } from './demo/formConfig'
import UiLibraryTabs from './demo/UiLibraryTabs.vue'
import UploadFieldAnt from './demo/UploadField.ant.vue'
import UploadFieldElement from './demo/UploadField.element.vue'
import UploadFieldNaive from './demo/UploadField.naive.vue'

type DemoUi = 'element' | 'ant' | 'naive'

const activeUi = ref<DemoUi>('element')
const columnCount = ref(2)
const rowGap = ref(16)
const labelPosition = ref<'left' | 'right' | 'top'>('right')

let departmentOptionsTask: Promise<FormFieldOption[]> | null = null
let provinceOptionsTask: Promise<FormFieldOption[]> | null = null
const cityOptionsTasks = new Map<string, Promise<FormFieldOption[]>>()

/**
 * 模拟异步获取部门选项。
 * 缓存的 Promise 保证页面内只请求一次，两个表单实例共享同一份结果。
 *
 * @returns 部门选项
 */
function loadDepartmentOptions(): Promise<FormFieldOption[]> {
  if (!departmentOptionsTask) {
    departmentOptionsTask = new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { label: '研发部', value: 'rd' },
          { label: '产品部', value: 'product' },
          { label: '设计部', value: 'design' },
        ])
      }, 600)
    })
  }
  return departmentOptionsTask
}

/**
 * 模拟异步获取省份选项。
 * 缓存的 Promise 保证页面内只请求一次，两个表单实例共享同一份结果。
 *
 * @returns 省份选项
 */
function loadProvinceOptions(): Promise<FormFieldOption[]> {
  if (!provinceOptionsTask) {
    provinceOptionsTask = new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { label: '浙江省', value: 'zhejiang' },
          { label: '江苏省', value: 'jiangsu' },
        ])
      }, 600)
    })
  }
  return provinceOptionsTask
}

/**
 * 模拟按省份异步获取城市选项，每个省份只请求一次。
 *
 * @param province 省份值
 * @returns 城市选项
 */
function loadCityOptions(province: string): Promise<FormFieldOption[]> {
  if (!province) return Promise.resolve([])
  const cached = cityOptionsTasks.get(province)
  if (cached) return cached
  const task = new Promise<FormFieldOption[]>((resolve) => {
    setTimeout(() => {
      resolve(
        province === 'zhejiang'
          ? [
              { label: '杭州', value: 'hangzhou' },
              { label: '宁波', value: 'ningbo' },
            ]
          : [
              { label: '南京', value: 'nanjing' },
              { label: '苏州', value: 'suzhou' },
            ],
      )
    }, 600)
  })
  cityOptionsTasks.set(province, task)
  return task
}

/** 表单字段配置，异步选项请求由页面统一发起并复用 */
const fields: FormField[] = baseFields.map((field) => {
  if (field.name === 'province') return { ...field, loadOptions: loadProvinceOptions }
  if (field.name === 'city') {
    return {
      ...field,
      loadOptions: (values) => {
        const province = values.province
        return typeof province === 'string' ? loadCityOptions(province) : Promise.resolve([])
      },
    }
  }
  if (field.name === 'department') return { ...field, loadOptions: loadDepartmentOptions }
  return field
})

const elementValues = ref<FormValues>({ ...formInitialValues })
const antValues = ref<FormValues>({ ...formInitialValues })
const naiveValues = ref<FormValues>({ ...formInitialValues })
const elementFormRef = ref<InstanceType<typeof FormElement> | null>(null)
const antFormRef = ref<InstanceType<typeof FormAnt> | null>(null)
const naiveFormRef = ref<InstanceType<typeof FormNaive> | null>(null)
const elementResult = ref('尚未提交')
const antResult = ref('尚未提交')
const naiveResult = ref('尚未提交')

/**
 * 将表单值格式化为展示文本。
 *
 * @param values 表单值
 * @returns 逐行展示的表单值
 */
function formatValues(values: FormValues): string {
  const filled = Object.entries(values).filter(([, value]) => value !== undefined && value !== '')
  if (filled.length === 0) return '（无表单值）'
  return filled.map(([key, value]) => `${key}: ${String(value)}`).join('\n')
}

/** 校验并提交 Element Plus 表单 */
async function handleElementSubmit() {
  const valid = await elementFormRef.value?.validate()
  elementResult.value = valid
    ? `校验通过\n${formatValues(elementValues.value)}`
    : '校验未通过，请检查表单提示'
}

/** 重置 Element Plus 表单 */
function handleElementReset() {
  elementFormRef.value?.reset()
  elementResult.value = '已重置为初始值'
}

/** 校验并提交 Ant Design Vue 表单 */
async function handleAntSubmit() {
  const valid = await antFormRef.value?.validate()
  antResult.value = valid
    ? `校验通过\n${formatValues(antValues.value)}`
    : '校验未通过，请检查表单提示'
}

/** 重置 Ant Design Vue 表单 */
function handleAntReset() {
  antFormRef.value?.reset()
  antResult.value = '已重置为初始值'
}

/** 校验并提交 Naive UI 表单 */
async function handleNaiveSubmit() {
  const valid = await naiveFormRef.value?.validate()
  naiveResult.value = valid
    ? `校验通过\n${formatValues(naiveValues.value)}`
    : '校验未通过，请检查表单提示'
}

/** 重置 Naive UI 表单 */
function handleNaiveReset() {
  naiveFormRef.value?.reset()
  naiveResult.value = '已重置为初始值'
}

/**
 * 读取原生输入框的值，供字段插槽使用。
 *
 * @param event 输入事件
 * @returns 输入框当前文本
 */
function inputValue(event: Event): string {
  return (event.target as HTMLInputElement).value
}

/**
 * 读取附件字段的槽值，过滤出文件名。
 *
 * @param value 字段值
 * @returns 文件名列表
 */
function attachmentNames(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}
</script>

<template>
  <div class="page demo-page">
    <header class="demo-head">
      <h1>配置式表单</h1>
      <p class="muted">
        同一份字段配置通过标签切换查看三套实现，异步选项与附件插槽均可直接操作。
      </p>
    </header>

    <UiLibraryTabs v-model="activeUi" />

    <section class="card demo-toolbar">
      <h2 class="card__title demo-toolbar__title">布局控制</h2>
      <div class="demo-toolbar__actions">
        <div class="row">
          <span class="muted">每行</span>
          <button
            v-for="option in [1, 2, 3]"
            :key="option"
            type="button"
            class="link-button"
            :class="{ 'link-button--primary': columnCount === option }"
            @click="columnCount = option"
          >
            {{ option }} 列
          </button>
        </div>
        <div class="row">
          <span class="muted">行间距</span>
          <button
            v-for="option in [8, 16, 24]"
            :key="option"
            type="button"
            class="link-button"
            :class="{ 'link-button--primary': rowGap === option }"
            @click="rowGap = option"
          >
            {{ option }}px
          </button>
        </div>
        <div class="row">
          <span class="muted">标签</span>
          <button
            type="button"
            class="link-button"
            :class="{ 'link-button--primary': labelPosition === 'right' }"
            @click="labelPosition = 'right'"
          >
            右侧
          </button>
          <button
            type="button"
            class="link-button"
            :class="{ 'link-button--primary': labelPosition === 'left' }"
            @click="labelPosition = 'left'"
          >
            左侧
          </button>
          <button
            type="button"
            class="link-button"
            :class="{ 'link-button--primary': labelPosition === 'top' }"
            @click="labelPosition = 'top'"
          >
            顶部
          </button>
        </div>
      </div>
    </section>

    <section class="demo-grid">
      <article v-if="activeUi === 'element'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Element Plus</h2>
        </header>
        <p class="demo-desc">
          选择省份后城市选项异步加载并自动选中第一项；企业名称显隐、客户等级禁用、工号与附件插槽、表单校验均可直接操作；下方继续展示日期时间、时间、级联、树选择、滑块、评分和数字控件。
        </p>
        <FormElement
          ref="elementFormRef"
          v-model="elementValues"
          :fields="fields"
          :column-count="columnCount"
          :row-gap="rowGap"
          :label-position="labelPosition"
        >
          <template #field-employeeNo="{ value, disabled, setValue }">
            <input
              class="slot-input"
              :value="value"
              :disabled="disabled"
              placeholder="通过字段插槽渲染"
              @input="setValue(inputValue($event))"
            />
          </template>
          <template #field-attachments="{ value, disabled, setValue }">
            <UploadFieldElement
              :model-value="attachmentNames(value)"
              :disabled="disabled"
              @update:model-value="setValue"
            />
          </template>
        </FormElement>
        <div class="row">
          <button type="button" class="link-button link-button--primary" @click="handleElementSubmit">
            校验并提交
          </button>
          <button type="button" class="link-button" @click="handleElementReset">重置</button>
        </div>
        <pre class="code">{{ elementResult }}</pre>
      </article>

      <article v-else-if="activeUi === 'ant'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Ant Design Vue</h2>
        </header>
        <p class="demo-desc">
          与 Element Plus 共用同一份字段配置与初始值，异步省份、城市与部门选项只请求一次，校验提示、列数切换与联动行为保持一致。
        </p>
        <FormAnt
          ref="antFormRef"
          v-model="antValues"
          :fields="fields"
          :column-count="columnCount"
          :row-gap="rowGap"
          :label-position="labelPosition"
        >
          <template #field-employeeNo="{ value, disabled, setValue }">
            <input
              class="slot-input"
              :value="value"
              :disabled="disabled"
              placeholder="通过字段插槽渲染"
              @input="setValue(inputValue($event))"
            />
          </template>
          <template #field-attachments="{ value, disabled, setValue }">
            <UploadFieldAnt
              :model-value="attachmentNames(value)"
              :disabled="disabled"
              @update:model-value="setValue"
            />
          </template>
        </FormAnt>
        <div class="row">
          <button type="button" class="link-button link-button--primary" @click="handleAntSubmit">
            校验并提交
          </button>
          <button type="button" class="link-button" @click="handleAntReset">重置</button>
        </div>
        <pre class="code">{{ antResult }}</pre>
      </article>

      <article v-else class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Naive UI</h2>
        </header>
        <p class="demo-desc">
          基于 NForm 与 NGrid 实现，字段配置、异步选项与联动逻辑与其他两套保持一致；日期与时间控件通过格式化值回写字符串，标签宽度使用 Naive UI 原生 auto 适配。
        </p>
        <FormNaive
          ref="naiveFormRef"
          v-model="naiveValues"
          :fields="fields"
          :column-count="columnCount"
          :row-gap="rowGap"
          :label-position="labelPosition"
        >
          <template #field-employeeNo="{ value, disabled, setValue }">
            <input
              class="slot-input"
              :value="value"
              :disabled="disabled"
              placeholder="通过字段插槽渲染"
              @input="setValue(inputValue($event))"
            />
          </template>
          <template #field-attachments="{ value, disabled, setValue }">
            <UploadFieldNaive
              :model-value="attachmentNames(value)"
              :disabled="disabled"
              @update:model-value="setValue"
            />
          </template>
        </FormNaive>
        <div class="row">
          <button type="button" class="link-button link-button--primary" @click="handleNaiveSubmit">
            校验并提交
          </button>
          <button type="button" class="link-button" @click="handleNaiveReset">重置</button>
        </div>
        <pre class="code">{{ naiveResult }}</pre>
      </article>
    </section>
  </div>
</template>

<style scoped>
.demo-page {
  flex: 1;
  min-height: 0;
  gap: 16px;
}

.demo-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
}

.demo-head h1 {
  font-size: 22px;
  line-height: 1.3;
}

.demo-head .muted {
  font-size: 13px;
}

.demo-toolbar {
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  gap: 12px 16px;
  padding: 12px 16px;
}

.demo-toolbar__title {
  flex: 0 0 auto;
  font-size: 15px;
  white-space: nowrap;
}

.demo-toolbar__actions {
  flex: 1 1 auto;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px 20px;
}

.demo-toolbar .link-button {
  padding: 6px 12px;
  font-size: 13px;
}

.demo-toolbar .card__title {
  font-size: 15px;
}

.demo-toolbar .muted {
  font-size: 12px;
}

.demo-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  gap: 16px;
}

.demo-card {
  gap: 12px;
  min-width: 0;
  min-height: 0;
  padding: 16px;
  overflow-y: auto;
}

.demo-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.demo-card__head .card__title {
  font-size: 16px;
}

.demo-desc {
  font-size: 13px;
  color: var(--vc-color-text-secondary);
}

.slot-input {
  width: 100%;
  height: 32px;
  padding: 0 11px;
  border: 1px solid var(--vc-color-border);
  border-radius: 6px;
  font: inherit;
  font-size: 14px;
  color: var(--vc-color-text);
  background: var(--vc-color-surface);
}

.slot-input:focus {
  outline: none;
  border-color: var(--vc-color-primary);
}

.slot-input:disabled {
  background: rgba(127, 127, 127, 0.08);
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .demo-page {
    flex: none;
  }

  .demo-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .demo-toolbar__actions {
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: flex-start;
  }

  .demo-card {
    height: 620px;
  }
}
</style>
