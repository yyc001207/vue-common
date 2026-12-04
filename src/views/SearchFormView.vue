<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 11:37:51
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ref } from 'vue'
import SearchFormAnt from '../components/SearchForm/SearchForm.ant.vue'
import SearchFormElement from '../components/SearchForm/SearchForm.element.vue'
import SearchFormNaive from '../components/SearchForm/SearchForm.naive.vue'
import type {
  SearchField,
  SearchFieldOption,
  SearchFormValues,
} from '../components/SearchForm/types'
import {
  searchFormColumnOptions as columnOptions,
  searchFormFields,
} from './demo/searchFormConfig'
import UiLibraryTabs from './demo/UiLibraryTabs.vue'

type DemoUi = 'element' | 'ant' | 'naive'

const activeUi = ref<DemoUi>('element')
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
const naiveValues = ref<SearchFormValues>({ status: 'enabled' })
const elementResult = ref('尚未搜索')
const antResult = ref('尚未搜索')
const naiveResult = ref('尚未搜索')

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

/** 记录 Naive UI 表单的搜索条件 */
function handleNaiveSearch(values: SearchFormValues) {
  naiveResult.value = formatResult(values)
}

/** Naive UI 表单重置后的提示 */
function handleNaiveReset() {
  naiveResult.value = '已重置'
}
</script>

<template>
  <div class="page demo-page">
    <header class="demo-head">
      <h1>搜索表单</h1>
      <p class="muted">
        搜索表单基于 Form 派生，只补充搜索/重置按钮与事件；同一份字段配置通过标签切换查看三套实现，覆盖输入、数字、文本域、下拉、日期与日期范围，客户所属行业为异步选项（600ms），请求由页面统一发起。
      </p>
    </header>

    <UiLibraryTabs v-model="activeUi" />

    <section class="card demo-toolbar">
      <div class="demo-toolbar__info">
        <h2 class="card__title">每行列数</h2>
        <p class="muted">columns 控制每行字段数量，三套实现共用同一个值。</p>
      </div>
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

    <section class="demo-grid">
      <article v-if="activeUi === 'element'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Element Plus</h2>
        </header>
        <SearchFormElement
          v-model="elementValues"
          :fields="fields"
          :columns="columns"
          @search="handleElementSearch"
          @reset="handleElementReset"
        />
        <pre class="code">{{ elementResult }}</pre>
      </article>

      <article v-else-if="activeUi === 'ant'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Ant Design Vue</h2>
        </header>
        <SearchFormAnt
          v-model="antValues"
          :fields="fields"
          :columns="columns"
          @search="handleAntSearch"
          @reset="handleAntReset"
        />
        <pre class="code">{{ antResult }}</pre>
      </article>

      <article v-else class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Naive UI</h2>
        </header>
        <SearchFormNaive
          v-model="naiveValues"
          :fields="fields"
          :columns="columns"
          @search="handleNaiveSearch"
          @reset="handleNaiveReset"
        />
        <pre class="code">{{ naiveResult }}</pre>
      </article>
    </section>
  </div>
</template>

<style scoped>
.demo-page {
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
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
}

.demo-toolbar__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.demo-toolbar .card__title {
  font-size: 15px;
}

.demo-toolbar .muted {
  font-size: 12px;
}

.demo-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.demo-card {
  gap: 12px;
  min-width: 0;
  padding: 16px;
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

@media (max-width: 900px) {
  .demo-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
