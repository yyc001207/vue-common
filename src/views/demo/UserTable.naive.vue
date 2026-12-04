<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 14:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 14:00:00
 * @Description:
-->
<script setup lang="ts">
import { NDataTable } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import type { DemoUserRow } from './userTableData'

defineOptions({ name: 'UserTableNaive' })

defineProps<{
  /** 表格数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoUserRow[]
}>()

/** 表格列配置 */
const columns: DataTableColumns<DemoUserRow> = [
  { title: '姓名', key: 'name', width: 110 },
  { title: '部门', key: 'department', width: 120 },
  { title: '职位', key: 'role', minWidth: 140 },
  { title: '状态', key: 'status', width: 100 },
  { title: '入职日期', key: 'joinDate', width: 130 },
]

/**
 * 行主键取值函数，Naive UI 的 row-key 只接受函数。
 *
 * @param row 行数据
 * @returns 行主键
 */
function rowKey(row: DemoUserRow): number {
  return row.id
}
</script>

<template>
  <NDataTable
    :columns="columns"
    :data="rows"
    :row-key="rowKey"
    :bordered="true"
    :single-line="false"
    size="medium"
  />
</template>
