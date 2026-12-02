<script setup lang="ts">
import { ref } from 'vue'
import SearchFormAnt from '../components/SearchForm/SearchForm.ant.vue'
import SearchFormElement from '../components/SearchForm/SearchForm.element.vue'
import type {
  SearchField,
  SearchFieldOption,
  SearchFormValues,
} from '../components/SearchForm/types'
import {
  searchFormColumnOptions as columnOptions,
  searchFormFields,
} from './demo/searchFormConfig'

const columns = ref(3)

let industryOptionsTask: Promise<SearchFieldOption[]> | null = null

/**
 * 模拟异步获取客户所属行业选项。
 * 缓存的 Promise 保证页面内只请求一次，两个表单实例共享同一份结果。
 *
 * @returns 行业选项
 */
function loadIndustryOptions(): Promise<SearchFieldOption[]> {
  if (!industryOptionsTask) {
    industryOptionsTask = new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { label: '互联网', value: 'internet' },
          { label: '制造业', value: 'manufacturing' },
          { label: '金融', value: 'finance' },
          { label: '教育', value: 'education' },
        ])
      }, 600)
    })
  }
  return industryOptionsTask
}

/** 搜索字段配置，异步选项请求由页面统一发起并复用 */
const fields: SearchField[] = searchFormFields.map((field) =>
  field.name === 'industry' ? { ...field, loadOptions: loadIndustryOptions } : field,
)

const elementValues = ref<SearchFormValues>({ status: 'enabled' })
const antValues = ref<SearchFormValues>({ status: 'enabled' })
const elementResult = ref('尚未搜索')
const antResult = ref('尚未搜索')

/**
 * 将搜索条件格式化为展示文本。
 *
 * @param values 表单值
 * @returns 逐行展示的搜索条件
 */
function formatResult(values: SearchFormValues): string {
  const filled = Object.entries(values).filter(([, value]) => {
    if (value === undefined || value === '') return false
    return !Array.isArray(value) || value.length > 0
  })
  if (filled.length === 0) return '（无搜索条件）'
  return filled
    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
    .join('\n')
}

/** 记录 Element Plus 表单的搜索条件 */
function handleElementSearch(values: SearchFormValues) {
  elementResult.value = formatResult(values)
}

/** 记录 Ant Design Vue 表单的搜索条件 */
function handleAntSearch(values: SearchFormValues) {
  antResult.value = formatResult(values)
}

/** Element Plus 表单重置后的提示 */
function handleElementReset() {
  elementResult.value = '已重置'
}

/** Ant Design Vue 表单重置后的提示 */
function handleAntReset() {
  antResult.value = '已重置'
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>搜索表单</h1>
      <p class="muted">
        同一份字段配置分别用 Element Plus 与 Ant Design Vue 实现，覆盖输入、数字、文本域、下拉、单选、多选、日期与日期范围；客户所属行业为异步选项（600ms），请求由页面统一发起，两个表单共用一次结果。
      </p>
    </header>

    <section class="card">
      <h2 class="card__title">每行列数</h2>
      <p class="card__desc">通过 columns 属性控制每行字段数量，下方两个表单实例共用同一个值。</p>
      <div class="row">
        <button
          v-for="option in columnOptions"
          :key="option"
          type="button"
          class="link-button"
          :class="{ 'link-button--primary': columns === option }"
          @click="columns = option"
        >
          {{ option }} 列
        </button>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">Element Plus 实现</h2>
      <SearchFormElement
        v-model="elementValues"
        :fields="fields"
        :columns="columns"
        @search="handleElementSearch"
        @reset="handleElementReset"
      />
      <pre class="code">{{ elementResult }}</pre>
    </section>

    <section class="card">
      <h2 class="card__title">Ant Design Vue 实现</h2>
      <SearchFormAnt
        v-model="antValues"
        :fields="fields"
        :columns="columns"
        @search="handleAntSearch"
        @reset="handleAntReset"
      />
      <pre class="code">{{ antResult }}</pre>
    </section>

    <section class="card">
      <h2 class="card__title">布局说明</h2>
      <p class="card__desc">
        字段基于组件库 Form 与 Row/Col 栅格排列，columns 控制每行字段数（1-4）；标签宽度默认按最长文案自适应并保持单行，操作按钮独占一行并靠右，窄屏时自动切换为单列。
      </p>
    </section>
  </div>
</template>
