<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:43:37
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ref } from 'vue'
import QueryTableAnt from '../components/QueryTable/QueryTable.ant.vue'
import QueryTableElement from '../components/QueryTable/QueryTable.element.vue'
import QueryTableNaive from '../components/QueryTable/QueryTable.naive.vue'
import type { QueryTableExpose, QueryTableParams } from '../components/QueryTable/types'
import {
  queryDemoUsers,
  queryTableColumns,
  queryTableFields,
} from './demo/queryTableConfig'
import UiLibraryTabs from './demo/UiLibraryTabs.vue'

type DemoUi = 'element' | 'ant' | 'naive'

const activeUi = ref<DemoUi>('element')
const toolbarAlign = ref<'left' | 'right'>('left')
const elementTableRef = ref<QueryTableExpose | null>(null)
const antTableRef = ref<QueryTableExpose | null>(null)
const naiveTableRef = ref<QueryTableExpose | null>(null)
const elementLog = ref('尚未发起查询')
const antLog = ref('尚未发起查询')
const naiveLog = ref('尚未发起查询')
const elementSelected = ref(0)
const antSelected = ref(0)
const naiveSelected = ref(0)

/**
 * 将最终查询参数格式化为展示文本。
 *
 * @param params 组件内部维护的查询参数
 * @returns 便于阅读的单行文本
 */
function formatParams(params: QueryTableParams): string {
  const sort = params.sort ? `${params.sort.field} ${params.sort.order}` : '无'
  return [
    `page=${params.page}`,
    `pageSize=${params.pageSize}`,
    `sort=${sort}`,
    `filters=${JSON.stringify(params.filters)}`,
    `search=${JSON.stringify(params.search)}`,
  ].join('，')
}

/**
 * 记录最近一次请求的最终参数，演示 @query-change 回调。
 *
 * @param ui 当前实现
 * @param params 最终查询参数
 */
function handleQueryChange(ui: DemoUi, params: QueryTableParams) {
  const text = formatParams(params)
  if (ui === 'naive') {
    naiveLog.value = text
  } else if (ui === 'ant') {
    antLog.value = text
  } else {
    elementLog.value = text
  }
}

/**
 * 同步行选择数量。
 *
 * @param ui 当前实现
 * @param rows 选中的行数据
 */
function handleSelectionChange(ui: DemoUi, rows: unknown[]) {
  if (ui === 'naive') {
    naiveSelected.value = rows.length
  } else if (ui === 'ant') {
    antSelected.value = rows.length
  } else {
    elementSelected.value = rows.length
  }
}

/**
 * 格式化合同金额。
 *
 * @param value 金额字段值
 * @returns 带货币符号的文本
 */
function formatAmount(value: unknown): string {
  return typeof value === 'number' ? `¥ ${value.toLocaleString('zh-CN')}` : ''
}

/**
 * 记录表格内操作列的点击结果。
 *
 * @param ui 当前实现
 * @param action 动作名称
 * @param name 当前行的客户姓名
 */
function handleRowAction(ui: DemoUi, action: string, name: unknown) {
  const text = `操作：${action} ${String(name)}`
  if (ui === 'naive') {
    naiveLog.value = text
  } else if (ui === 'ant') {
    antLog.value = text
  } else {
    elementLog.value = text
  }
}

/** 调用 Element Plus 版本的 refresh 方法 */
function refreshElement() {
  void elementTableRef.value?.refresh()
}

/** 调用 Element Plus 版本的 reset 方法 */
function resetElement() {
  void elementTableRef.value?.reset()
}

/** 调用 Ant Design Vue 版本的 refresh 方法 */
function refreshAnt() {
  void antTableRef.value?.refresh()
}

/** 调用 Ant Design Vue 版本的 reset 方法 */
function resetAnt() {
  void antTableRef.value?.reset()
}

/** 调用 Naive UI 版本的 refresh 方法 */
function refreshNaive() {
  void naiveTableRef.value?.refresh()
}

/** 调用 Naive UI 版本的 reset 方法 */
function resetNaive() {
  void naiveTableRef.value?.reset()
}
</script>

<template>
  <div class="page demo-page">
    <header class="demo-head">
      <h1>查询表格</h1>
      <p class="muted">
        搜索区、工具栏与分页由组件内部维护；单元格与操作列通过 cell-列key 插槽自定义，通过标签切换查看三套实现，表体按卡片真实高度内部滚动。
      </p>
    </header>

    <section class="card demo-toolbar">
      <div class="demo-toolbar__info">
        <h2 class="card__title">工具栏对齐与公共方法</h2>
        <p class="muted">
          toolbar-align 控制左右对齐，ref 暴露 refresh、reset、getParams、clearSelection。
        </p>
      </div>
      <div class="row">
        <button
          type="button"
          class="link-button"
          :class="{ 'link-button--primary': toolbarAlign === 'left' }"
          @click="toolbarAlign = 'left'"
        >
          左对齐
        </button>
        <button
          type="button"
          class="link-button"
          :class="{ 'link-button--primary': toolbarAlign === 'right' }"
          @click="toolbarAlign = 'right'"
        >
          右对齐
        </button>
      </div>
    </section>

    <UiLibraryTabs v-model="activeUi" />

    <section class="demo-grid">
      <article v-if="activeUi === 'element'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Element Plus</h2>
          <span class="muted">已选 {{ elementSelected }} 项</span>
        </header>
        <p class="demo-log" :title="elementLog">{{ elementLog }}</p>
        <QueryTableElement
          ref="elementTableRef"
          :columns="queryTableColumns"
          :fields="queryTableFields"
          :query="queryDemoUsers"
          :toolbar-align="toolbarAlign"
          :search-columns="3"
          :page-size="20"
          :page-sizes="[10, 20, 50]"
          fit-height
          selectable
          @query-change="(params) => handleQueryChange('element', params)"
          @selection-change="(rows) => handleSelectionChange('element', rows)"
        >
          <template #toolbar>
            <ElButton type="primary" @click="refreshElement">刷新</ElButton>
            <ElButton @click="resetElement">重置</ElButton>
          </template>
          <template #cell-status="{ row }">
            <span
              class="demo-status"
              :class="row.status === 'enabled' ? 'demo-status--enabled' : 'demo-status--disabled'"
            >
              {{ row.status === 'enabled' ? '启用' : '停用' }}
            </span>
          </template>
          <template #cell-amount="{ row }">{{ formatAmount(row.amount) }}</template>
          <template #cell-operate="{ row }">
            <div class="demo-row-actions">
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('element', '查看', row.name)"
              >
                查看
              </button>
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('element', '编辑', row.name)"
              >
                编辑
              </button>
              <button
                type="button"
                class="demo-row-actions__button demo-row-actions__button--danger"
                @click="handleRowAction('element', '删除', row.name)"
              >
                删除
              </button>
            </div>
          </template>
        </QueryTableElement>
      </article>

      <article v-else-if="activeUi === 'ant'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Ant Design Vue</h2>
          <span class="muted">已选 {{ antSelected }} 项</span>
        </header>
        <p class="demo-log" :title="antLog">{{ antLog }}</p>
        <QueryTableAnt
          ref="antTableRef"
          :columns="queryTableColumns"
          :fields="queryTableFields"
          :query="queryDemoUsers"
          :toolbar-align="toolbarAlign"
          :search-columns="3"
          :page-size="20"
          :page-sizes="[10, 20, 50]"
          fit-height
          selectable
          @query-change="(params) => handleQueryChange('ant', params)"
          @selection-change="(rows) => handleSelectionChange('ant', rows)"
        >
          <template #toolbar>
            <AButton type="primary" @click="refreshAnt">刷新</AButton>
            <AButton @click="resetAnt">重置</AButton>
          </template>
          <template #cell-status="{ row }">
            <span
              class="demo-status"
              :class="row.status === 'enabled' ? 'demo-status--enabled' : 'demo-status--disabled'"
            >
              {{ row.status === 'enabled' ? '启用' : '停用' }}
            </span>
          </template>
          <template #cell-amount="{ row }">{{ formatAmount(row.amount) }}</template>
          <template #cell-operate="{ row }">
            <div class="demo-row-actions">
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('ant', '查看', row.name)"
              >
                查看
              </button>
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('ant', '编辑', row.name)"
              >
                编辑
              </button>
              <button
                type="button"
                class="demo-row-actions__button demo-row-actions__button--danger"
                @click="handleRowAction('ant', '删除', row.name)"
              >
                删除
              </button>
            </div>
          </template>
        </QueryTableAnt>
      </article>

      <article v-else class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Naive UI</h2>
          <span class="muted">已选 {{ naiveSelected }} 项</span>
        </header>
        <p class="demo-log" :title="naiveLog">{{ naiveLog }}</p>
        <QueryTableNaive
          ref="naiveTableRef"
          :columns="queryTableColumns"
          :fields="queryTableFields"
          :query="queryDemoUsers"
          :toolbar-align="toolbarAlign"
          :search-columns="3"
          :page-size="20"
          :page-sizes="[10, 20, 50]"
          fit-height
          selectable
          @query-change="(params) => handleQueryChange('naive', params)"
          @selection-change="(rows) => handleSelectionChange('naive', rows)"
        >
          <template #toolbar>
            <button type="button" class="link-button link-button--primary" @click="refreshNaive">
              刷新
            </button>
            <button type="button" class="link-button" @click="resetNaive">重置</button>
          </template>
          <template #cell-status="{ row }">
            <span
              class="demo-status"
              :class="row.status === 'enabled' ? 'demo-status--enabled' : 'demo-status--disabled'"
            >
              {{ row.status === 'enabled' ? '启用' : '停用' }}
            </span>
          </template>
          <template #cell-amount="{ row }">{{ formatAmount(row.amount) }}</template>
          <template #cell-operate="{ row }">
            <div class="demo-row-actions">
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('naive', '查看', row.name)"
              >
                查看
              </button>
              <button
                type="button"
                class="demo-row-actions__button"
                @click="handleRowAction('naive', '编辑', row.name)"
              >
                编辑
              </button>
              <button
                type="button"
                class="demo-row-actions__button demo-row-actions__button--danger"
                @click="handleRowAction('naive', '删除', row.name)"
              >
                删除
              </button>
            </div>
          </template>
        </QueryTableNaive>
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
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  gap: 16px;
}

.demo-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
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

.demo-log {
  margin: 0;
  overflow: hidden;
  font-size: 12px;
  color: var(--vc-color-text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.demo-row-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.demo-row-actions__button {
  padding: 0;
  border: none;
  background: none;
  color: var(--vc-color-primary);
  font-size: 13px;
  line-height: 1.4;
  cursor: pointer;
}

.demo-row-actions__button:hover {
  text-decoration: underline;
}

.demo-row-actions__button--danger {
  color: #d64545;
}

.demo-status {
  display: inline-flex;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.6;
}

.demo-status--enabled {
  color: #1f7a3d;
  background: rgba(47, 158, 68, 0.12);
}

.demo-status--disabled {
  color: #b02a2a;
  background: rgba(214, 69, 69, 0.12);
}

@media (max-width: 900px) {
  .demo-page {
    flex: none;
  }

  .demo-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .demo-card {
    height: 620px;
  }
}
</style>
