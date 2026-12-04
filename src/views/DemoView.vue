<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 18:10:56
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
-->
<script setup lang="ts">
import { reactive } from 'vue'
import type { Component } from 'vue'
import { openDrawer as openDrawerAnt } from '../components/Drawer/Drawer.ant'
import { openDrawer as openDrawerElement } from '../components/Drawer/Drawer.element'
import { openDrawer as openDrawerNaive } from '../components/Drawer/Drawer.naive'
import { DrawerCancelError } from '../components/Drawer/types'
import type { DrawerHandle, DrawerOptions } from '../components/Drawer/types'
import type { FormField, FormValues } from '../components/Form/types'
import { openFormDrawer as openFormDrawerAnt } from '../components/FormDrawer/FormDrawer.ant'
import { openFormDrawer as openFormDrawerElement } from '../components/FormDrawer/FormDrawer.element'
import { openFormDrawer as openFormDrawerNaive } from '../components/FormDrawer/FormDrawer.naive'
import type { FormDrawerHandle, FormDrawerOptions } from '../components/FormDrawer/types'
import { openFormModal as openFormModalAnt } from '../components/FormModal/FormModal.ant'
import { openFormModal as openFormModalElement } from '../components/FormModal/FormModal.element'
import { openFormModal as openFormModalNaive } from '../components/FormModal/FormModal.naive'
import type { FormModalHandle, FormModalOptions } from '../components/FormModal/types'
import { openModal as openModalAnt } from '../components/Modal/Modal.ant'
import { openModal as openModalElement } from '../components/Modal/Modal.element'
import { openModal as openModalNaive } from '../components/Modal/Modal.naive'
import { ModalCancelError } from '../components/Modal/types'
import type { ModalHandle, ModalOptions } from '../components/Modal/types'
import QueryTableAnt from '../components/QueryTable/QueryTable.ant.vue'
import QueryTableElement from '../components/QueryTable/QueryTable.element.vue'
import QueryTableNaive from '../components/QueryTable/QueryTable.naive.vue'
import { departmentOptions } from './config/businessData'
import {
  modalCustomerColumns,
  queryDemoCustomers,
} from './config/queryTableConfig'

type DemoUi = 'element' | 'ant' | 'naive'

interface DemoResult {
  text: string
  delete: string
  table: string
  configForm: string
}

interface DrawerDemoResult {
  text: string
  table: string
  configForm: string
}

/** 并排展示的三套实现，弹框与抽屉入口共用同一组客户业务场景 */
const panels = [
  { ui: 'element' as const, title: 'Element Plus' },
  { ui: 'ant' as const, title: 'Ant Design Vue' },
  { ui: 'naive' as const, title: 'Naive UI' },
]

/** 弹框三套实现各自的操作结果 */
const results = reactive<Record<DemoUi, DemoResult>>({
  element: { text: '尚未调用', delete: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
  ant: { text: '尚未调用', delete: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
  naive: { text: '尚未调用', delete: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
})

/** 抽屉三套实现各自的操作结果 */
const drawerResults = reactive<Record<DemoUi, DrawerDemoResult>>({
  element: { text: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
  ant: { text: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
  naive: { text: '尚未调用', table: '尚未调用', configForm: '尚未调用' },
})

/** 新建客户弹框与抽屉共用的字段配置 */
const configFormFields: FormField[] = [
  { name: 'name', label: '客户名称', type: 'input', rules: [{ required: true }, { max: 30 }] },
  { name: 'department', label: '所属部门', type: 'select', options: departmentOptions, rules: [{ required: true }] },
  { name: 'signDate', label: '签约日期', type: 'date', rules: [{ required: true }] },
  { name: 'keyAccount', label: '重点客户', type: 'switch' },
  { name: 'remark', label: '备注', type: 'textarea' },
]

/** 新建客户弹框与抽屉共用的初始值，重置按钮会恢复为这份数据 */
const configFormInitialValues: FormValues = { department: '研发中心', keyAccount: true }

/** 根据 UI 库选择对应的 openModal 实现 */
function openFor<T = unknown>(ui: DemoUi, options: ModalOptions<T>): ModalHandle<T> {
  if (ui === 'naive') return openModalNaive(options)
  return ui === 'ant' ? openModalAnt(options) : openModalElement(options)
}

/** 根据 UI 库选择对应的 openDrawer 实现 */
function openDrawerFor<T = unknown>(ui: DemoUi, options: DrawerOptions<T>): DrawerHandle<T> {
  if (ui === 'naive') return openDrawerNaive(options)
  return ui === 'ant' ? openDrawerAnt(options) : openDrawerElement(options)
}

/** 根据 UI 库选择对应的 openFormModal 实现 */
function openFormModalFor<T = unknown>(ui: DemoUi, options: FormModalOptions<T>): FormModalHandle<T> {
  if (ui === 'naive') return openFormModalNaive(options)
  return ui === 'ant' ? openFormModalAnt(options) : openFormModalElement(options)
}

/** 根据 UI 库选择对应的 openFormDrawer 实现 */
function openFormDrawerFor<T = unknown>(ui: DemoUi, options: FormDrawerOptions<T>): FormDrawerHandle<T> {
  if (ui === 'naive') return openFormDrawerNaive(options)
  return ui === 'ant' ? openFormDrawerAnt(options) : openFormDrawerElement(options)
}

/**
 * 根据 UI 库选择内嵌的查询表格组件。
 * QueryTable 是泛型组件，插槽类型比 ModalOptions 的 Component 更具体，这里统一声明为 Component。
 *
 * @param ui 当前实现
 * @returns 对应 UI 库的 QueryTable 实现
 */
function queryTableFor(ui: DemoUi): Component {
  if (ui === 'naive') return QueryTableNaive as Component
  return ui === 'ant' ? (QueryTableAnt as Component) : (QueryTableElement as Component)
}

/** 弹框与抽屉内嵌表格共用的 props，只保留表格区域 */
const embeddedTableProps = {
  columns: modalCustomerColumns,
  query: queryDemoCustomers,
  showSearch: false,
  showPagination: false,
  pageSize: 5,
  border: true,
}

/** 将弹框或抽屉的取消、关闭异常转换为页面提示文案 */
function describeCancel(error: unknown): string {
  if (error instanceof ModalCancelError || error instanceof DrawerCancelError) {
    return error.reason === 'cancel' ? '已取消' : '已关闭'
  }
  return '打开失败'
}

/** 打开合同到期提醒弹框，确认后记录已确认，取消或关闭时记录原因 */
async function handleTextModal(ui: DemoUi) {
  results[ui].text = '等待操作'
  try {
    await openFor(ui, {
      title: '合同到期提醒',
      content: '客户「杭州云启科技」的年度合同将在 7 天后到期，请及时跟进续约。',
      confirmText: '去跟进',
    })
    results[ui].text = '已确认'
  } catch (error) {
    results[ui].text = describeCancel(error)
  }
}

/** 打开合同到期提醒抽屉，确认后记录已确认，取消或关闭时记录原因 */
async function handleTextDrawer(ui: DemoUi) {
  drawerResults[ui].text = '等待操作'
  try {
    await openDrawerFor(ui, {
      title: '合同到期提醒',
      content: '客户「杭州云启科技」的年度合同将在 7 天后到期，请及时跟进续约。',
      confirmText: '去跟进',
    })
    drawerResults[ui].text = '已确认'
  } catch (error) {
    drawerResults[ui].text = describeCancel(error)
  }
}

/** 打开删除客户弹框，用 800ms 异步任务模拟删除并展示确认按钮 loading */
async function handleDeleteModal(ui: DemoUi) {
  results[ui].delete = '等待确认'
  try {
    await openFor(ui, {
      title: '删除客户',
      content: '删除客户「苏州恒远精密制造」后不可恢复，确定继续吗？',
      confirmText: '删除',
      onConfirm: () =>
        new Promise<void>(resolve => {
          setTimeout(resolve, 800)
        }),
    })
    results[ui].delete = '删除成功'
  } catch (error) {
    results[ui].delete = describeCancel(error)
  }
}

/** 打开客户列表弹框，内嵌 QueryTable，只保留表格区域 */
async function handleTableModal(ui: DemoUi) {
  results[ui].table = '等待操作'
  try {
    await openFor(ui, {
      title: '客户列表',
      width: 880,
      contentComponent: queryTableFor(ui),
      contentProps: embeddedTableProps,
      confirmText: '关闭',
      showCancel: false,
    })
    results[ui].table = '已关闭'
  } catch (error) {
    results[ui].table = describeCancel(error)
  }
}

/** 打开客户列表抽屉，同样内嵌 QueryTable，可用空间更大 */
async function handleTableDrawer(ui: DemoUi) {
  drawerResults[ui].table = '等待操作'
  try {
    await openDrawerFor(ui, {
      title: '客户列表',
      size: 880,
      contentComponent: queryTableFor(ui),
      contentProps: embeddedTableProps,
      confirmText: '关闭',
      showCancel: false,
    })
    drawerResults[ui].table = '已关闭'
  } catch (error) {
    drawerResults[ui].table = describeCancel(error)
  }
}

/** 打开新建客户弹框，校验通过后模拟提交并返回表单数据 */
async function handleConfigFormModal(ui: DemoUi) {
  results[ui].configForm = '请在弹框内填写'
  try {
    const data = await openFormModalFor<FormValues>(ui, {
      title: '新建客户',
      fields: configFormFields,
      initialValues: configFormInitialValues,
      onSubmit: async values => {
        // 模拟提交接口，完成后关闭弹框并把表单数据返回给调用方
        await new Promise<void>(resolve => {
          setTimeout(resolve, 800)
        })
        return values
      },
      onInvalid: () => {
        results[ui].configForm = '校验未通过，请检查表单提示'
      },
      onError: error => {
        results[ui].configForm = error instanceof Error ? error.message : '提交失败'
      },
    })
    results[ui].configForm = `已创建，${String(data.name)} / ${String(data.department)}`
  } catch (error) {
    results[ui].configForm = describeCancel(error)
  }
}

/** 打开新建客户抽屉，校验通过后模拟提交并返回表单数据 */
async function handleConfigFormDrawer(ui: DemoUi) {
  drawerResults[ui].configForm = '请在抽屉内填写'
  try {
    const data = await openFormDrawerFor<FormValues>(ui, {
      title: '新建客户',
      fields: configFormFields,
      initialValues: configFormInitialValues,
      onSubmit: async values => {
        // 模拟提交接口，完成后关闭抽屉并把表单数据返回给调用方
        await new Promise<void>(resolve => {
          setTimeout(resolve, 800)
        })
        return values
      },
      onInvalid: () => {
        drawerResults[ui].configForm = '校验未通过，请检查表单提示'
      },
      onError: error => {
        drawerResults[ui].configForm = error instanceof Error ? error.message : '提交失败'
      },
    })
    drawerResults[ui].configForm = `已创建，${String(data.name)} / ${String(data.department)}`
  } catch (error) {
    drawerResults[ui].configForm = describeCancel(error)
  }
}
</script>

<template>
  <div class="page demo-page">
    <header class="demo-head">
      <h1>弹框抽屉</h1>
      <p class="muted">
        同一组客户业务场景分别用三套 UI 实现；客户列表直接复用 QueryTable，关闭搜索、工具栏与分页，只保留表格区域；表单类默认点击遮罩不关闭。
      </p>
    </header>

    <section class="demo-grid">
      <article v-for="panel in panels" :key="panel.ui" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">{{ panel.title }}</h2>
        </header>

        <div class="demo-scene">
          <div class="demo-scene__head">
            <h3 class="demo-scene__title">合同到期提醒</h3>
            <div class="row">
              <button type="button" class="link-button link-button--primary" @click="handleTextModal(panel.ui)">弹框</button>
              <button type="button" class="link-button" @click="handleTextDrawer(panel.ui)">抽屉</button>
            </div>
          </div>
          <p class="demo-result">
            <span :title="results[panel.ui].text">弹框：{{ results[panel.ui].text }}</span>
            <span :title="drawerResults[panel.ui].text">抽屉：{{ drawerResults[panel.ui].text }}</span>
          </p>
        </div>

        <div class="demo-scene">
          <div class="demo-scene__head">
            <h3 class="demo-scene__title">删除客户（异步）</h3>
            <div class="row">
              <button type="button" class="link-button link-button--primary" @click="handleDeleteModal(panel.ui)">弹框</button>
            </div>
          </div>
          <p class="demo-result">
            <span :title="results[panel.ui].delete">弹框：{{ results[panel.ui].delete }}</span>
          </p>
        </div>

        <div class="demo-scene">
          <div class="demo-scene__head">
            <h3 class="demo-scene__title">客户列表</h3>
            <div class="row">
              <button type="button" class="link-button link-button--primary" @click="handleTableModal(panel.ui)">弹框</button>
              <button type="button" class="link-button" @click="handleTableDrawer(panel.ui)">抽屉</button>
            </div>
          </div>
          <p class="demo-result">
            <span :title="results[panel.ui].table">弹框：{{ results[panel.ui].table }}</span>
            <span :title="drawerResults[panel.ui].table">抽屉：{{ drawerResults[panel.ui].table }}</span>
          </p>
        </div>

        <div class="demo-scene">
          <div class="demo-scene__head">
            <h3 class="demo-scene__title">新建客户</h3>
            <div class="row">
              <button type="button" class="link-button link-button--primary" @click="handleConfigFormModal(panel.ui)">弹框</button>
              <button type="button" class="link-button" @click="handleConfigFormDrawer(panel.ui)">抽屉</button>
            </div>
          </div>
          <p class="demo-result">
            <span :title="results[panel.ui].configForm">弹框：{{ results[panel.ui].configForm }}</span>
            <span :title="drawerResults[panel.ui].configForm">抽屉：{{ drawerResults[panel.ui].configForm }}</span>
          </p>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.demo-page {
  flex: 1;
  min-height: 0;
  gap: 12px;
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

.demo-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.demo-card {
  gap: 10px;
  min-width: 0;
  min-height: 0;
  padding: 14px 16px;
  overflow-y: auto;
}

.demo-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.demo-card__head .card__title {
  font-size: 15px;
}

.demo-scene {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.demo-scene + .demo-scene {
  padding-top: 10px;
  border-top: 1px solid var(--vc-color-border);
}

.demo-scene__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.demo-scene__title {
  font-size: 14px;
  line-height: 1.4;
  white-space: nowrap;
}

.demo-scene .row {
  flex-wrap: nowrap;
  gap: 6px;
}

.demo-scene .link-button {
  padding: 4px 12px;
  font-size: 12px;
  line-height: 1.5;
}

.demo-result {
  display: flex;
  gap: 12px;
  min-width: 0;
  font-size: 12px;
  color: var(--vc-color-text-secondary);
}

.demo-result span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1200px) {
  .demo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .demo-page {
    flex: none;
  }

  .demo-grid {
    flex: none;
    grid-template-columns: minmax(0, 1fr);
  }

  .demo-card {
    overflow: visible;
  }
}
</style>
