<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 18:10:56
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:48:59
 * @Description:
-->
<script setup lang="ts">
import { reactive } from 'vue'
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
import UserTableAnt from './demo/UserTable.ant.vue'
import UserTableElement from './demo/UserTable.element.vue'
import UserTableNaive from './demo/UserTable.naive.vue'
import { demoUsers } from './demo/userTableData'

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

/** 并排展示的三套实现，弹框与抽屉入口共用同一组场景 */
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

/** 配置式表单弹框与抽屉共用的字段配置 */
const configFormFields: FormField[] = [
  { name: 'name', label: '姓名', type: 'input', rules: [{ required: true }, { max: 10 }] },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    options: [
      { label: '研发部', value: 'rd' },
      { label: '产品部', value: 'product' },
    ],
    rules: [{ required: true }],
  },
  { name: 'joinDate', label: '入职日期', type: 'date', rules: [{ required: true }] },
  { name: 'enabled', label: '启用状态', type: 'switch' },
  { name: 'remark', label: '备注', type: 'textarea' },
]

/** 配置式表单弹框与抽屉共用的初始值，重置按钮会恢复为这份数据 */
const configFormInitialValues: FormValues = { department: 'rd', enabled: true }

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
 * 根据 UI 库选择嵌入表格组件。
 *
 * @param ui 当前实现
 * @returns 对应 UI 库的表格组件
 */
function userTableFor(ui: DemoUi) {
  if (ui === 'naive') return UserTableNaive
  return ui === 'ant' ? UserTableAnt : UserTableElement
}

/** 将弹框或抽屉的取消、关闭异常转换为页面提示文案 */
function describeCancel(error: unknown): string {
  if (error instanceof ModalCancelError || error instanceof DrawerCancelError) {
    return error.reason === 'cancel' ? '已取消' : '已关闭'
  }
  return '打开失败'
}

/** 打开文本提示弹框，确认后记录已确认，取消或关闭时记录原因 */
async function handleTextModal(ui: DemoUi) {
  results[ui].text = '等待操作'
  try {
    await openFor(ui, {
      title: '文本提示',
      content: '这是一个通过函数调用打开的弹框，确认或取消后会自动卸载。',
    })
    results[ui].text = '已确认'
  } catch (error) {
    results[ui].text = describeCancel(error)
  }
}

/** 打开文本提示抽屉，确认后记录已确认，取消或关闭时记录原因 */
async function handleTextDrawer(ui: DemoUi) {
  drawerResults[ui].text = '等待操作'
  try {
    await openDrawerFor(ui, {
      title: '文本提示',
      content: '这是一个通过函数调用打开的抽屉，确认或取消后会自动卸载。',
    })
    drawerResults[ui].text = '已确认'
  } catch (error) {
    drawerResults[ui].text = describeCancel(error)
  }
}

/** 打开删除确认弹框，用 800ms 异步任务模拟删除并展示确认按钮 loading */
async function handleDeleteModal(ui: DemoUi) {
  results[ui].delete = '等待确认'
  try {
    await openFor(ui, {
      title: '删除确认',
      content: '删除后不可恢复，确定继续吗？',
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

/** 打开嵌入表格的弹框，contentComponent 传入对应 UI 库的表格组件 */
async function handleTableModal(ui: DemoUi) {
  results[ui].table = '等待操作'
  try {
    await openFor(ui, {
      title: '用户列表',
      width: 720,
      contentComponent: userTableFor(ui),
      contentProps: { rows: demoUsers },
      confirmText: '关闭',
      showCancel: false,
    })
    results[ui].table = '已关闭'
  } catch (error) {
    results[ui].table = describeCancel(error)
  }
}

/** 打开嵌入表格的抽屉，与弹框共用同一份表格数据，可用空间更大 */
async function handleTableDrawer(ui: DemoUi) {
  drawerResults[ui].table = '等待操作'
  try {
    await openDrawerFor(ui, {
      title: '用户列表',
      size: 720,
      contentComponent: userTableFor(ui),
      contentProps: { rows: demoUsers },
      confirmText: '关闭',
      showCancel: false,
    })
    drawerResults[ui].table = '已关闭'
  } catch (error) {
    drawerResults[ui].table = describeCancel(error)
  }
}

/** 打开配置式表单弹框，校验通过后模拟提交并返回表单数据 */
async function handleConfigFormModal(ui: DemoUi) {
  results[ui].configForm = '请在弹框内填写'
  try {
    const data = await openFormModalFor<FormValues>(ui, {
      title: '新建用户',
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
    results[ui].configForm = `提交成功，${String(data.name)} / ${String(data.department)}`
  } catch (error) {
    results[ui].configForm = describeCancel(error)
  }
}

/** 打开配置式表单抽屉，校验通过后模拟提交并返回表单数据 */
async function handleConfigFormDrawer(ui: DemoUi) {
  drawerResults[ui].configForm = '请在抽屉内填写'
  try {
    const data = await openFormDrawerFor<FormValues>(ui, {
      title: '新建用户',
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
    drawerResults[ui].configForm = `提交成功，${String(data.name)} / ${String(data.department)}`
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
        Modal 与 Drawer 的 Element Plus / Ant Design Vue / Naive UI
        三套实现并排展示，每个场景的弹框与抽屉入口放在一起；抽屉空间更大，适合承载表格等较多内容或表单，表单类默认点击遮罩不关闭。
      </p>
    </header>

    <section class="demo-grid">
      <article v-for="panel in panels" :key="panel.ui" class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">{{ panel.title }}</h2>
        </header>

        <div class="demo-block">
          <h3 class="demo-block__title">文本提示</h3>
          <p class="card__desc">openModal / openDrawer 的调用方式一致，确认 resolve，取消或关闭 reject，可直接对比两种容器的交互差异。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleTextModal(panel.ui)">打开文本弹框</button>
            <button type="button" class="link-button link-button--primary" @click="handleTextDrawer(panel.ui)">打开文本抽屉</button>
          </div>
          <p class="demo-result" :title="results[panel.ui].text">弹框：{{ results[panel.ui].text }}</p>
          <p class="demo-result" :title="drawerResults[panel.ui].text">抽屉：{{ drawerResults[panel.ui].text }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">删除确认（异步）</h3>
          <p class="card__desc">
            删除属于轻量确认，使用弹框而非抽屉；onConfirm 返回 800ms 异步任务，完成前确认按钮保持 loading，成功后关闭并 resolve。
          </p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleDeleteModal(panel.ui)">打开删除弹框</button>
          </div>
          <p class="demo-result" :title="results[panel.ui].delete">弹框：{{ results[panel.ui].delete }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">嵌入表格</h3>
          <p class="card__desc">contentComponent 传入表格组件并通过 contentProps 传数据；弹框与抽屉共用同一份表格，抽屉容量更大，适合展示更多列。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleTableModal(panel.ui)">打开表格弹框</button>
            <button type="button" class="link-button link-button--primary" @click="handleTableDrawer(panel.ui)">打开表格抽屉</button>
          </div>
          <p class="demo-result" :title="results[panel.ui].table">弹框：{{ results[panel.ui].table }}</p>
          <p class="demo-result" :title="drawerResults[panel.ui].table">抽屉：{{ drawerResults[panel.ui].table }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">配置式表单</h3>
          <p class="card__desc">openFormModal / openFormDrawer 自动校验、提交 loading 与重置；表单类点击遮罩默认不关闭，避免误触丢失输入。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleConfigFormModal(panel.ui)">打开表单弹框</button>
            <button type="button" class="link-button link-button--primary" @click="handleConfigFormDrawer(panel.ui)">打开表单抽屉</button>
          </div>
          <p class="demo-result" :title="results[panel.ui].configForm">弹框：{{ results[panel.ui].configForm }}</p>
          <p class="demo-result" :title="drawerResults[panel.ui].configForm">抽屉：{{ drawerResults[panel.ui].configForm }}</p>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.demo-page {
  gap: 16px;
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
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.demo-card {
  gap: 12px;
  min-width: 0;
  padding: 16px;
}

.demo-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.demo-card__head .card__title {
  font-size: 16px;
}

.demo-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-block + .demo-block {
  padding-top: 14px;
  border-top: 1px solid var(--vc-color-border);
}

.demo-block__title {
  font-size: 15px;
  line-height: 1.4;
}

.demo-block .card__desc {
  font-size: 13px;
}

.demo-result {
  overflow: hidden;
  font-size: 13px;
  color: var(--vc-color-text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1200px) {
  .demo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
