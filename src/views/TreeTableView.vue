<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 16:57:34
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ref } from 'vue'
import QueryTableAnt from '../components/QueryTable/QueryTable.ant.vue'
import QueryTableElement from '../components/QueryTable/QueryTable.element.vue'
import QueryTableNaive from '../components/QueryTable/QueryTable.naive.vue'
import type {
  QueryTableExpose,
  QueryTableParams,
  QueryTableResult,
} from '../components/QueryTable/types'
import type { SearchFormValues } from '../components/SearchForm/types'
import { dfsTree, listToTree, treeToList } from '../utils/tree'
import type { TreeNode } from '../utils/tree'
import { departmentRows } from './config/businessData'
import type { DemoDepartment } from './config/businessData'
import { treeSearchFields, treeTableColumns } from './config/treeTableConfig'
import UiLibraryTabs from './components/UiLibraryTabs.vue'

type DemoUi = 'element' | 'ant' | 'naive'

const activeUi = ref<DemoUi>('element')
const toolbarAlign = ref<'left' | 'right'>('left')
const elementTableRef = ref<QueryTableExpose | null>(null)
const antTableRef = ref<QueryTableExpose | null>(null)
const naiveTableRef = ref<QueryTableExpose | null>(null)
const elementLog = ref('尚未发起查询')
const antLog = ref('尚未发起查询')
const naiveLog = ref('尚未发起查询')

const treeData = listToTree(departmentRows)
const restoredList = treeToList(treeData)

/** DFS 收集节点名称与深度，用于展示遍历结果统计 */
const dfsResults = dfsTree(treeData, (node, context) => ({
  name: node.name,
  depth: context.depth,
}))

const maxDepth = dfsResults.reduce((max, item) => Math.max(max, item.depth), 0)

const depthSummary = (() => {
  const counts = new Map<number, number>()
  dfsResults.forEach((item) => {
    counts.set(item.depth, (counts.get(item.depth) ?? 0) + 1)
  })
  return [...counts.entries()]
    .sort(([left], [right]) => left - right)
    .map(([depth, count]) => `深度 ${depth}：${count} 个`)
    .join('，')
})()

/**
 * 按搜索条件过滤树：保留命中节点及其子树，并补齐祖先节点。
 *
 * @param search 搜索表单值
 * @returns 过滤后的树形数据
 */
function filterTreeData(search: SearchFormValues): TreeNode<DemoDepartment>[] {
  const keyword = typeof search.keyword === 'string' ? search.keyword.trim() : ''
  const owner = typeof search.owner === 'string' ? search.owner.trim() : ''
  if (!keyword && !owner) return treeData

  const flat = treeToList(treeData)
  const parentMap = new Map<string, string>()
  const childrenMap = new Map<string, string[]>()

  flat.forEach((item) => {
    const id = String(item.id)
    const parentId = item.parentId
    if (parentId === null || parentId === undefined) return
    const parentKey = String(parentId)
    parentMap.set(id, parentKey)
    const children = childrenMap.get(parentKey) ?? []
    children.push(id)
    childrenMap.set(parentKey, children)
  })

  const visible = new Set<string>()
  flat.forEach((item) => {
    const matchesKeyword = !keyword || item.name.includes(keyword)
    const matchesOwner = !owner || item.owner.includes(owner)
    if (matchesKeyword && matchesOwner) visible.add(String(item.id))
  })

  // 命中节点的子树一并保留
  const childStack = [...visible]
  while (childStack.length > 0) {
    const id = childStack.pop()
    if (!id) continue
    const children = childrenMap.get(id) ?? []
    children.forEach((childId) => {
      if (visible.has(childId)) return
      visible.add(childId)
      childStack.push(childId)
    })
  }

  // 补齐命中节点与子树节点的祖先，保证树结构完整
  const withAncestors = new Set(visible)
  const ancestorStack = [...visible]
  while (ancestorStack.length > 0) {
    const id = ancestorStack.pop()
    if (!id) continue
    const parentId = parentMap.get(id)
    if (!parentId || withAncestors.has(parentId)) continue
    withAncestors.add(parentId)
    ancestorStack.push(parentId)
  }

  return listToTree(flat.filter((item) => withAncestors.has(String(item.id))))
}

/**
 * 模拟服务端查询：按搜索条件过滤树后返回根节点列表。
 *
 * @param params 组件内部维护的查询参数
 * @returns 过滤后的树形列表与节点总数
 */
async function queryDepartments(
  params: QueryTableParams,
): Promise<QueryTableResult<TreeNode<DemoDepartment>>> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 300)
  })
  const list = filterTreeData(params.search)
  return {
    list,
    total: treeToList(list).length,
  }
}

/**
 * 记录最近一次查询条件。
 *
 * @param ui 当前实现
 * @param params 最终查询参数
 */
function handleQueryChange(ui: DemoUi, params: QueryTableParams) {
  const text = `search=${JSON.stringify(params.search)}`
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
      <h1>树形表格</h1>
      <p class="muted">
        扁平列表经 listToTree 转成树后交给 QueryTable 的 tree 模式；搜索区、工具栏与列表页一致，通过标签切换查看三套实现，表体按卡片真实高度滚动。
      </p>
      <p class="muted demo-summary">
        平铺 {{ departmentRows.length }} 条 · 根节点 {{ treeData.length }} 个 · treeToList {{ restoredList.length }} 条 · DFS {{ dfsResults.length }} 个节点 · 最大深度 {{ maxDepth }}（{{ depthSummary }}）
      </p>
    </header>

    <section class="card demo-toolbar">
      <div class="demo-toolbar__info">
        <h2 class="card__title">工具栏对齐与公共方法</h2>
        <p class="muted">
          toolbar-align 控制左右对齐；刷新、重置通过 ref 调用组件方法。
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
        </header>
        <p class="demo-log" :title="elementLog">{{ elementLog }}</p>
        <QueryTableElement
          ref="elementTableRef"
          :columns="treeTableColumns"
          :fields="treeSearchFields"
          :query="queryDepartments"
          :toolbar-align="toolbarAlign"
          :search-columns="2"
          :show-pagination="false"
          fit-height
          tree
          border
          @query-change="(params) => handleQueryChange('element', params)"
        >
          <template #toolbar>
            <ElButton type="primary" @click="refreshElement">刷新</ElButton>
            <ElButton @click="resetElement">重置</ElButton>
          </template>
        </QueryTableElement>
      </article>

      <article v-else-if="activeUi === 'ant'" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Ant Design Vue</h2>
        </header>
        <p class="demo-log" :title="antLog">{{ antLog }}</p>
        <QueryTableAnt
          ref="antTableRef"
          :columns="treeTableColumns"
          :fields="treeSearchFields"
          :query="queryDepartments"
          :toolbar-align="toolbarAlign"
          :search-columns="2"
          :show-pagination="false"
          fit-height
          tree
          border
          @query-change="(params) => handleQueryChange('ant', params)"
        >
          <template #toolbar>
            <AButton type="primary" @click="refreshAnt">刷新</AButton>
            <AButton @click="resetAnt">重置</AButton>
          </template>
        </QueryTableAnt>
      </article>

      <article v-else class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Naive UI</h2>
        </header>
        <p class="demo-log" :title="naiveLog">{{ naiveLog }}</p>
        <QueryTableNaive
          ref="naiveTableRef"
          :columns="treeTableColumns"
          :fields="treeSearchFields"
          :query="queryDepartments"
          :toolbar-align="toolbarAlign"
          :search-columns="2"
          :show-pagination="false"
          fit-height
          tree
          border
          @query-change="(params) => handleQueryChange('naive', params)"
        >
          <template #toolbar>
            <button type="button" class="link-button link-button--primary" @click="refreshNaive">
              刷新
            </button>
            <button type="button" class="link-button" @click="resetNaive">重置</button>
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

.demo-summary {
  flex-basis: 100%;
  font-size: 12px;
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
