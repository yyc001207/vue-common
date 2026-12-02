<script setup lang="ts">
import { ref } from 'vue'
import SearchFormAnt from '../components/SearchForm/SearchForm.ant.vue'
import SearchFormElement from '../components/SearchForm/SearchForm.element.vue'
import type { SearchField, SearchFormValues } from '../components/SearchForm/types'

const fields: SearchField[] = [
  {
    name: 'keyword',
    label: '关键词',
    type: 'input',
    placeholder: '请输入姓名或手机号',
  },
  {
    name: 'status',
    label: '客户状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' },
    ],
  },
  {
    name: 'department',
    label: '所属业务部门',
    type: 'select',
    options: [
      { label: '研发部', value: 'rd' },
      { label: '产品部', value: 'product' },
      { label: '设计部', value: 'design' },
    ],
  },
  {
    name: 'owner',
    label: '负责人手机号码',
    type: 'input',
    placeholder: '请输入手机号',
  },
  {
    name: 'industry',
    label: '客户所属行业',
    type: 'select',
    loadOptions: async () => {
      // 模拟异步接口，600ms 后返回下拉选项
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 600)
      })
      return [
        { label: '互联网', value: 'internet' },
        { label: '制造业', value: 'manufacturing' },
        { label: '金融', value: 'finance' },
        { label: '教育', value: 'education' },
      ]
    },
  },
  {
    name: 'source',
    label: '客户来源渠道',
    type: 'select',
    options: [
      { label: '官网', value: 'website' },
      { label: '推荐', value: 'referral' },
      { label: '广告', value: 'advertisement' },
      { label: '其他', value: 'other' },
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
  {
    name: 'tags',
    label: '客户标签',
    type: 'checkbox',
    options: [
      { label: '高意向', value: 'high' },
      { label: '已成交', value: 'deal' },
      { label: '待跟进', value: 'follow' },
    ],
  },
  {
    name: 'amount',
    label: '合同金额',
    type: 'number',
    placeholder: '请输入金额',
  },
  {
    name: 'createdAt',
    label: '创建日期',
    type: 'date',
  },
  {
    name: 'period',
    label: '创建时间范围',
    type: 'dateRange',
  },
  {
    name: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注',
  },
]

const columns = ref(3)
const columnOptions = [2, 3, 4]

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
        同一份字段配置分别用 Element Plus 与 Ant Design Vue 实现，覆盖输入、数字、文本域、下拉、单选、多选、日期与日期范围；客户所属行业为异步选项（600ms）。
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
