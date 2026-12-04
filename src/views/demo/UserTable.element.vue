<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 16:53:56
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ElTable, ElTableColumn } from 'element-plus'
import type { DemoUserRow } from './userTableData'

defineOptions({ name: 'UserTableElement' })

defineProps<{
  /** 表格数据，由弹框或抽屉的 contentProps 传入 */
  rows: DemoUserRow[]
}>()
</script>

<template>
  <ElTable :data="rows" border stripe class="user-table">
    <ElTableColumn prop="name" label="姓名" width="110" />
    <ElTableColumn prop="department" label="部门" width="120" />
    <ElTableColumn prop="role" label="职位" min-width="140" show-overflow-tooltip />
    <ElTableColumn prop="status" label="状态" width="100" />
    <ElTableColumn prop="joinDate" label="入职日期" width="130" />
  </ElTable>
</template>

<style scoped>
.user-table {
  width: 100%;
}
</style>
