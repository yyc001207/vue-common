<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 16:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
-->
<script setup lang="ts">
import { Table } from 'ant-design-vue'
import type { DemoCustomer } from './businessData'

defineOptions({ name: 'CustomerTableAnt' })

defineProps<{
  /** 客户数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoCustomer[]
}>()

/** 表格列配置 */
const columns = [
  { title: '客户名称', dataIndex: 'name', key: 'name', width: 220, ellipsis: true },
  { title: '所属行业', dataIndex: 'industry', key: 'industry', width: 100 },
  { title: '所属部门', dataIndex: 'department', key: 'department', width: 110 },
  { title: '客户经理', dataIndex: 'owner', key: 'owner', width: 100 },
  { title: '合作状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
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
