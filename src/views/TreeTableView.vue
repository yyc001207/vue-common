<script setup lang="ts">
import TreeTableAnt from '../components/TreeTable/TreeTable.ant.vue'
import TreeTableElement from '../components/TreeTable/TreeTable.element.vue'
import { dfsTree, listToTree, treeToList } from '../utils'
import {
  demoDepartments,
  treeTableColumns,
} from './demo/treeTableConfig'

const treeData = listToTree(demoDepartments)
const restoredList = treeToList(treeData)

/** DFS 收集每个节点的名称与深度，用于演示回调返回值 */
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

/** 以缩进文本展示 DFS 遍历顺序 */
const dfsText = dfsResults
  .map((item) => `${'  '.repeat(item.depth)}${item.depth > 0 ? '└ ' : ''}${item.name}`)
  .join('\n')
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>树形表格</h1>
      <p class="muted">
        源数据是扁平列表，先通过 listToTree 转成树，再交给两套 TreeTable 渲染；treeToList 可还原列表，dfsTree 用于遍历节点。
      </p>
    </header>

    <section class="card">
      <h2 class="card__title">数据转换与遍历</h2>
      <div class="row">
        <span class="tree-stat">原始列表 {{ demoDepartments.length }} 条</span>
        <span class="tree-stat">根节点 {{ treeData.length }} 个</span>
        <span class="tree-stat">treeToList {{ restoredList.length }} 条</span>
        <span class="tree-stat">DFS {{ dfsResults.length }} 个节点</span>
        <span class="tree-stat">最大深度 {{ maxDepth }}</span>
      </div>
      <p class="muted">{{ depthSummary }}</p>
    </section>

    <section class="tree-grid">
      <article class="card">
        <h2 class="card__title">Element Plus 实现</h2>
        <p class="card__desc">
          ElTable 通过 row-key 与 tree-props 识别树形数据，默认展开全部节点。
        </p>
        <TreeTableElement :data="treeData" :columns="treeTableColumns" border />
      </article>

      <article class="card">
        <h2 class="card__title">Ant Design Vue 实现</h2>
        <p class="card__desc">
          Table 通过 children 字段识别层级，default-expand-all-rows 控制默认展开。
        </p>
        <TreeTableAnt :data="treeData" :columns="treeTableColumns" border />
      </article>
    </section>

    <section class="card">
      <h2 class="card__title">DFS 遍历结果</h2>
      <p class="card__desc">
        dfsTree 按先序返回每个节点，回调中可以读取 depth、parent 与同级 index。
      </p>
      <pre class="code">{{ dfsText }}</pre>
    </section>
  </div>
</template>

<style scoped>
.tree-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.tree-stat {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--vc-color-primary-soft);
  color: var(--vc-color-primary);
  font-size: 13px;
}

@media (max-width: 1000px) {
  .tree-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
