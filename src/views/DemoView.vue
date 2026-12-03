<script setup lang="ts">
import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, onScopeDispose, reactive, ref } from 'vue'
import { openModal as openModalAnt } from '../components/Modal/Modal.ant'
import { openModal as openModalElement } from '../components/Modal/Modal.element'
import { ModalCancelError } from '../components/Modal/types'
import type { ModalHandle, ModalOptions } from '../components/Modal/types'
import { useCounterStore } from '../stores/counter'
import { debounce, formatDate } from '../utils'
import UserForm from './demo/UserForm.vue'

type DemoUi = 'element' | 'ant'

interface DemoResult {
  text: string
  delete: string
  form: string
}

interface UserFormData {
  name: string
  department: string
}

interface UserFormExpose {
  validate: () => Promise<UserFormData>
  reset: () => void
}

const counter = useCounterStore()

/** 两套实现各自的操作结果 */
const results = reactive<Record<DemoUi, DemoResult>>({
  element: { text: '尚未调用', delete: '尚未调用', form: '尚未调用' },
  ant: { text: '尚未调用', delete: '尚未调用', form: '尚未调用' },
})

const userFormRef = ref<UserFormExpose | null>(null)

/** 根据 UI 库选择对应的 openModal 实现 */
function openFor<T = unknown>(ui: DemoUi, options: ModalOptions<T>): ModalHandle<T> {
  return ui === 'ant' ? openModalAnt(options) : openModalElement(options)
}

/** 将弹框取消或关闭异常转换为页面提示文案 */
function describeCancel(error: unknown): string {
  if (error instanceof ModalCancelError) {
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

/** 打开删除确认弹框，用 800ms 异步任务模拟删除并展示 loading */
async function handleDeleteModal(ui: DemoUi) {
  results[ui].delete = '等待确认'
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
    results[ui].delete = '删除成功'
  } catch (error) {
    results[ui].delete = describeCancel(error)
  }
}

/** 打开内嵌表单弹框，通过 contentRef 调用表单校验，校验通过后模拟提交并返回数据 */
async function handleFormModal(ui: DemoUi) {
  userFormRef.value = null
  results[ui].form = '请在弹框内填写'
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
        results[ui].form = error instanceof Error ? error.message : '校验未通过'
      },
    })
    results[ui].form = `提交成功，${data.name} / ${data.department}`
  } catch (error) {
    results[ui].form = describeCancel(error)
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
  <div class="page demo-page">
    <header class="demo-head">
      <h1>组件示例</h1>
      <p class="muted">
        Modal 与常用生态能力示例，Element Plus 与 Ant Design Vue 两套实现并排展示，可直接操作对比。
      </p>
    </header>

    <section class="demo-grid">
      <article class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Element Plus</h2>
        </header>

        <div class="demo-block">
          <h3 class="demo-block__title">文本提示</h3>
          <p class="card__desc">调用 openModal 打开文本弹框，确认 resolve，取消或关闭 reject。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleTextModal('element')">
              打开文本弹框
            </button>
          </div>
          <p class="demo-result" :title="results.element.text">{{ results.element.text }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">删除确认</h3>
          <p class="card__desc">onConfirm 返回异步任务，完成前确认按钮保持 loading，成功后关闭并 resolve。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleDeleteModal('element')">
              打开删除弹框
            </button>
          </div>
          <p class="demo-result" :title="results.element.delete">{{ results.element.delete }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">嵌入表单</h3>
          <p class="card__desc">contentComponent 传入表单组件，contentRef 调用 validate 与 reset，底部通过 extraFooterButtons 追加重置按钮。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleFormModal('element')">
              打开表单弹框
            </button>
          </div>
          <p class="demo-result" :title="results.element.form">{{ results.element.form }}</p>
        </div>
      </article>

      <article class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Ant Design Vue</h2>
        </header>

        <div class="demo-block">
          <h3 class="demo-block__title">文本提示</h3>
          <p class="card__desc">调用 openModal 打开文本弹框，确认 resolve，取消或关闭 reject。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleTextModal('ant')">
              打开文本弹框
            </button>
          </div>
          <p class="demo-result" :title="results.ant.text">{{ results.ant.text }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">删除确认</h3>
          <p class="card__desc">onConfirm 返回异步任务，完成前确认按钮保持 loading，成功后关闭并 resolve。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleDeleteModal('ant')">
              打开删除弹框
            </button>
          </div>
          <p class="demo-result" :title="results.ant.delete">{{ results.ant.delete }}</p>
        </div>

        <div class="demo-block">
          <h3 class="demo-block__title">嵌入表单</h3>
          <p class="card__desc">contentComponent 传入表单组件，contentRef 调用 validate 与 reset，底部通过 extraFooterButtons 追加重置按钮。</p>
          <div class="row">
            <button type="button" class="link-button link-button--primary" @click="handleFormModal('ant')">
              打开表单弹框
            </button>
          </div>
          <p class="demo-result" :title="results.ant.form">{{ results.ant.form }}</p>
        </div>
      </article>
    </section>

    <section class="demo-grid">
      <article class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">Pinia 状态</h2>
        </header>
        <p class="demo-desc">计数器：{{ counter.count }}，双倍值：{{ counter.doubled }}</p>
        <div class="row">
          <button type="button" class="link-button link-button--primary" @click="counter.increment">
            加一
          </button>
          <button type="button" class="link-button" @click="counter.reset">重置</button>
        </div>
      </article>

      <article class="card demo-card">
        <header class="demo-card__head">
          <h2 class="card__title">工具方法与 VueUse</h2>
        </header>
        <p class="demo-desc">当前时间：{{ currentTime }}</p>
        <p class="demo-desc">防抖点击次数：{{ debouncedClicks }}</p>
        <div class="row">
          <button type="button" class="link-button link-button--primary" @click="handleDebouncedClick">
            500ms 防抖点击
          </button>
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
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

.demo-desc {
  font-size: 13px;
  color: var(--vc-color-text-secondary);
}

.demo-result {
  overflow: hidden;
  font-size: 13px;
  color: var(--vc-color-text-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 900px) {
  .demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
