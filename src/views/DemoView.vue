<script setup lang="ts">
import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, onScopeDispose, ref } from 'vue'
import { openModal as openModalAnt } from '../components/Modal/Modal.ant'
import { openModal as openModalElement } from '../components/Modal/Modal.element'
import { ModalCancelError } from '../components/Modal/types'
import type { ModalHandle, ModalOptions } from '../components/Modal/types'
import { useCounterStore } from '../stores/counter'
import { debounce, formatDate } from '../utils'
import UserForm from './demo/UserForm.vue'

type DemoUi = 'element' | 'ant'

interface UserFormData {
  name: string
  department: string
}

interface UserFormExpose {
  validate: () => Promise<UserFormData>
  reset: () => void
}

const counter = useCounterStore()

const textResult = ref('尚未调用')
const deleteResult = ref('尚未调用')
const formResult = ref('尚未调用')
const userFormRef = ref<UserFormExpose | null>(null)

/** 返回 UI 库的展示名称 */
function uiLabel(ui: DemoUi): string {
  return ui === 'ant' ? 'Ant Design Vue' : 'Element Plus'
}

/** 根据 UI 库选择对应的 openModal 实现 */
function openFor<T = unknown>(ui: DemoUi, options: ModalOptions<T>): ModalHandle<T> {
  return ui === 'ant' ? openModalAnt(options) : openModalElement(options)
}

/** 将弹框取消或关闭异常转换为页面提示文案 */
function describeCancel(ui: DemoUi, error: unknown): string {
  if (error instanceof ModalCancelError) {
    return error.reason === 'cancel' ? `${uiLabel(ui)}：已取消` : `${uiLabel(ui)}：已关闭`
  }
  return `${uiLabel(ui)}：打开失败`
}

/** 打开文本提示弹框，确认后记录已确认，取消或关闭时记录原因 */
async function handleTextModal(ui: DemoUi) {
  textResult.value = `${uiLabel(ui)}：等待操作`
  try {
    await openFor(ui, {
      title: '文本提示',
      content: '这是一个通过函数调用打开的弹框，确认或取消后会自动卸载。',
    })
    textResult.value = `${uiLabel(ui)}：已确认`
  } catch (error) {
    textResult.value = describeCancel(ui, error)
  }
}

/** 打开删除确认弹框，用 800ms 异步任务模拟删除并展示 loading */
async function handleDeleteModal(ui: DemoUi) {
  deleteResult.value = `${uiLabel(ui)}：等待确认`
  try {
    await openFor(ui, {
      title: '删除确认',
      content: '删除后不可恢复，确定继续吗？',
      confirmText: '删除',
      cancelText: '取消',
      onConfirm: () => new Promise<void>((resolve) => {
        setTimeout(resolve, 800)
      }),
    })
    deleteResult.value = `${uiLabel(ui)}：删除成功`
  } catch (error) {
    deleteResult.value = describeCancel(ui, error)
  }
}

/** 打开内嵌表单弹框，通过 contentRef 调用表单校验，校验通过后模拟提交并返回数据 */
async function handleFormModal(ui: DemoUi) {
  userFormRef.value = null
  formResult.value = `${uiLabel(ui)}：请在弹框内填写`
  try {
    const data = await openFor<UserFormData>(ui, {
      title: '新建用户',
      contentComponent: UserForm,
      contentRef: userFormRef,
      contentProps: { defaultName: ui === 'ant' ? '李四' : '张三' },
      confirmText: '提交',
      extraFooterButtons: [
        {
          text: '重置',
          onClick: () => {
            userFormRef.value?.reset()
          },
        },
      ],
      onConfirm: async () => {
        if (!userFormRef.value) {
          throw new Error('表单尚未初始化')
        }
        const data = await userFormRef.value.validate()
        // 模拟提交接口，成功后才会关闭弹框并返回数据
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 800)
        })
        return data
      },
      onError: (error) => {
        formResult.value = `${uiLabel(ui)}：${error instanceof Error ? error.message : '校验未通过'}`
      },
    })
    formResult.value = `${uiLabel(ui)}：提交成功，${data.name} / ${data.department}`
  } catch (error) {
    formResult.value = describeCancel(ui, error)
  }
}

const now = useNow({ scheduler: (update) => useIntervalFn(update, 1000) })
const currentTime = computed(() => formatDate(now.value))

const debouncedClicks = ref(0)
const debouncedClick = debounce(() => {
  debouncedClicks.value += 1
}, 500)
onScopeDispose(() => debouncedClick.cancel())

/** 防抖点击处理，500ms 内的连续点击只累计一次 */
function handleDebouncedClick() {
  debouncedClick()
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>组件与生态示例</h1>
      <p class="muted">本页同时安装 Element Plus 与 Ant Design Vue，所有示例都可以直接调用。</p>
    </header>

    <section class="card">
      <h2 class="card__title">Modal · 文本提示</h2>
      <p class="card__desc">调用 openModal 打开文本弹框，确认 resolve，取消或关闭 reject。</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleTextModal('element')">
          Element Plus 文本弹框
        </button>
        <button type="button" class="link-button link-button--primary" @click="handleTextModal('ant')">
          Ant Design Vue 文本弹框
        </button>
      </div>
      <p class="muted">调用结果：{{ textResult }}</p>
    </section>

    <section class="card">
      <h2 class="card__title">Modal · 删除确认</h2>
      <p class="card__desc">onConfirm 返回异步任务，任务完成前确认按钮保持加载状态，成功后关闭并 resolve。</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleDeleteModal('element')">
          Element Plus 删除确认
        </button>
        <button type="button" class="link-button link-button--primary" @click="handleDeleteModal('ant')">
          Ant Design Vue 删除确认
        </button>
      </div>
      <p class="muted">调用结果：{{ deleteResult }}</p>
    </section>

    <section class="card">
      <h2 class="card__title">Modal · 嵌入表单</h2>
      <p class="card__desc">contentComponent 传入 Vue 组件，contentRef 获取 validate 与 reset 方法；底部通过 extraFooterButtons 在取消与提交之间追加重置按钮，校验通过后模拟 800ms 提交接口，成功才关闭弹框。</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleFormModal('element')">
          Element Plus 表单弹框
        </button>
        <button type="button" class="link-button link-button--primary" @click="handleFormModal('ant')">
          Ant Design Vue 表单弹框
        </button>
      </div>
      <p class="muted">调用结果：{{ formResult }}</p>
    </section>

    <section class="card">
      <h2 class="card__title">Pinia 状态</h2>
      <p class="card__desc">计数器：{{ counter.count }}，双倍值：{{ counter.doubled }}</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="counter.increment">
          加一
        </button>
        <button type="button" class="link-button" @click="counter.reset">重置</button>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">工具方法与 VueUse</h2>
      <p class="card__desc">当前时间：{{ currentTime }}</p>
      <p class="card__desc">防抖点击次数：{{ debouncedClicks }}</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleDebouncedClick">
          500ms 防抖点击
        </button>
      </div>
    </section>
  </div>
</template>
