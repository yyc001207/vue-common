<script setup lang="ts" generic="Row extends object">
import { ElLoading, ElTable, ElTableColumn } from 'element-plus'
import { computed } from 'vue'
import type { TreeTableColumn, TreeTableProps } from './types'

defineOptions({ name: 'TreeTableElement' })

const props = withDefaults(defineProps<TreeTableProps<Row>>(), {
  rowKey: 'id',
  childrenKey: 'children',
  defaultExpandAll: true,
  indent: 16,
  border: false,
  loading: false,
  emptyText: '暂无数据',
})

/** 本地注册 loading 指令，避免依赖使用方是否全量注册 Element Plus */
const vLoading = ElLoading.directive

/** 树形结构配置，指定子节点字段 */
const treeProps = computed(() => ({ children: props.childrenKey }))

/**
 * 获取默认单元格文本。
 *
 * @param column 列配置
 * @param row 行数据
 * @returns 字段值转换后的文本
 */
function cellText(column: TreeTableColumn, row: Row): string {
  const record = row as unknown as Record<string, unknown>
  const value = record[column.dataIndex ?? column.key]
  return value === null || value === undefined ? '' : String(value)
}
</script>

<template>
  <div class="tree-table">
    <ElTable
      v-loading="loading"
      element-loading-text="加载中"
      :data="data"
      :row-key="rowKey"
      :tree-props="treeProps"
      :default-expand-all="defaultExpandAll"
      :indent="indent"
      :border="border"
      :empty-text="emptyText"
    >
      <ElTableColumn
        v-for="column in columns"
        :key="column.key"
        :prop="column.dataIndex ?? column.key"
        :label="column.title"
        :width="column.width"
        :min-width="column.minWidth"
        :align="column.align"
        :fixed="column.fixed"
        :show-overflow-tooltip="column.ellipsis ?? false"
      >
        <template #default="{ row, $index }">
          <slot
            v-if="$slots[`cell-${column.key}`]"
            :name="`cell-${column.key}`"
            :row="row"
            :index="$index"
          />
          <template v-else>{{ cellText(column, row) }}</template>
        </template>
      </ElTableColumn>

      <template #empty>
        <slot name="empty">{{ emptyText }}</slot>
      </template>
    </ElTable>
  </div>
</template>

<style scoped>
.tree-table {
  width: 100%;
}
</style>
