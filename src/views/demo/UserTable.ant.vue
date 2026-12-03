<script setup lang="ts">
import { Table } from 'ant-design-vue'
import type { DemoUserRow } from './userTableData'

defineOptions({ name: 'UserTableAnt' })

defineProps<{
  /** 表格数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoUserRow[]
}>()

/** 表格列配置 */
const columns = [
  { title: '姓名', dataIndex: 'name', key: 'name', width: 110 },
  { title: '部门', dataIndex: 'department', key: 'department', width: 120 },
  { title: '职位', dataIndex: 'role', key: 'role', width: 160 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '入职日期', dataIndex: 'joinDate', key: 'joinDate', width: 130 },
]
</script>

<template>
  <Table
    :data-source="rows"
    :columns="columns"
    :pagination="false"
    row-key="id"
    size="middle"
  />
</template>
