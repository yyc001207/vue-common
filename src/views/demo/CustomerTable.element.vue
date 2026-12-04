<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 16:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
-->
<script setup lang="ts">
import { ElTable, ElTableColumn } from 'element-plus'
import type { DemoCustomer } from './businessData'

defineOptions({ name: 'CustomerTableElement' })

defineProps<{
  /** 客户数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoCustomer[]
}>()
</script>

<template>
  <ElTable :data="rows" border stripe class="customer-table">
    <ElTableColumn prop="name" label="客户名称" min-width="200" show-overflow-tooltip />
    <ElTableColumn prop="industry" label="所属行业" width="100" />
    <ElTableColumn prop="department" label="所属部门" width="110" />
    <ElTableColumn prop="owner" label="客户经理" width="100" />
    <ElTableColumn prop="status" label="合作状态" width="100" />
    <ElTableColumn prop="createdAt" label="创建时间" width="170" />
  </ElTable>
</template>

<style scoped>
.customer-table {
  width: 100%;
}
</style>
