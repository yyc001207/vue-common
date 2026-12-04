<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 16:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
-->
<script setup lang="ts">
import { NDataTable } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import type { DemoCustomer } from './businessData'

defineOptions({ name: 'CustomerTableNaive' })

defineProps<{
  /** 客户数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoCustomer[]
}>()

/** 表格列配置 */
const columns: DataTableColumns<DemoCustomer> = [
  { title: '客户名称', key: 'name', minWidth: 200, ellipsis: { tooltip: true } },
  { title: '所属行业', key: 'industry', width: 100 },
  { title: '所属部门', key: 'department', width: 110 },
  { title: '客户经理', key: 'owner', width: 100 },
  { title: '合作状态', key: 'status', width: 100 },
  { title: '创建时间', key: 'createdAt', width: 170 },
]

/**
 * 行主键取值函数，Naive UI 的 row-key 只接受函数。
 *
 * @param row 行数据
 * @returns 行主键
 */
function rowKey(row: DemoCustomer): number {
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
