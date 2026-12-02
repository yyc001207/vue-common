<script setup lang="ts" generic="Row extends object">
import { Table } from 'ant-design-vue'
import { computed } from 'vue'
import type { TableColumnsType } from 'ant-design-vue'
import type { TreeTableProps } from './types'

defineOptions({ name: 'TreeTableAnt' })

const props = withDefaults(defineProps<TreeTableProps<Row>>(), {
  rowKey: 'id',
  childrenKey: 'children',
  defaultExpandAll: true,
  indent: 16,
  border: false,
  loading: false,
  emptyText: '暂无数据',
})

/** 把外部列配置转换为 Ant Design Vue 的列定义 */
const antColumns = computed<TableColumnsType<Row>>(() =>
  props.columns.map((column) => ({
    key: column.key,
    dataIndex: column.dataIndex ?? column.key,
    title: column.title,
    width: column.width,
    minWidth: column.minWidth,
    align: column.align,
    fixed: column.fixed,
    ellipsis: column.ellipsis,
  })),
)
</script>

<template>
  <div class="tree-table">
    <Table
      :columns="antColumns"
      :data-source="data"
      :row-key="rowKey"
      :children-column-name="childrenKey"
      :default-expand-all-rows="defaultExpandAll"
      :indent-size="indent"
      :loading="loading"
      :bordered="border"
      :pagination="false"
      :scroll="{ x: 'max-content' }"
    >
      <template #bodyCell="{ column, record, index, text }">
        <slot
          v-if="column && $slots[`cell-${String(column.key)}`]"
          :name="`cell-${String(column.key)}`"
          :row="record"
          :index="index"
        />
        <template v-else>{{ text }}</template>
      </template>

      <template #emptyText>
        <slot name="empty">{{ emptyText }}</slot>
      </template>
    </Table>
  </div>
</template>

<style scoped>
.tree-table {
  width: 100%;
}
</style>
