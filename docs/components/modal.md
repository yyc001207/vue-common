# Modal 弹框

函数式弹框，调用 `openModal(options)` 后在 body 中自动创建弹框，关闭后自动卸载，无需在模板中声明组件。函数名、参数、返回值与异常行为在 Element Plus、Ant Design Vue 与 Naive UI 三份实现中保持一致。

- Element Plus 实现：[Modal.element.ts](../../src/components/Modal/Modal.element.ts)，基于 `ElDialog`
- Ant Design Vue 实现：[Modal.ant.ts](../../src/components/Modal/Modal.ant.ts)，基于 Ant Design Vue 的 `Modal`
- Naive UI 实现：[Modal.naive.ts](../../src/components/Modal/Modal.naive.ts)，基于 `NModal` 的 card 预设
- 共享类型：[types.ts](../../src/components/Modal/types.ts)

## 返回值

返回 `ModalHandle<T>`，既是 Promise，也带实例方法：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `then` / `await` | `Promise<T>` | 确认后 resolve，取消或关闭后 reject |
| `close(result?)` | `(result?: T) => void` | 手动关闭并 resolve(result) |
| `cancel()` | `() => void` | 手动取消，reject `ModalCancelError('cancel')` |
| `setConfirmLoading(loading)` | `(loading: boolean) => void` | 手动切换确认按钮加载状态 |

Promise 行为：

- 点击确认：执行 `onConfirm`，同步返回值或 Promise 结果作为 resolve 值。
- `onConfirm` 返回 Promise 时，确认按钮自动进入加载状态，完成后关闭弹框。
- 点击取消：reject `ModalCancelError`，`reason` 为 `cancel`。
- 关闭按钮、点击遮罩、按 ESC：reject `ModalCancelError`，`reason` 为 `close`。
- `onConfirm` 抛错：弹框保持打开，加载状态结束，并触发 `onError`。

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | - | 弹框标题 |
| content | string \| VNode | - | 基础内容：文本或 VNode |
| contentComponent | Component | - | 组件内容：传入后优先于 content 渲染 |
| contentProps | Record<string, unknown> | - | contentComponent 透传的 props |
| contentRef | Ref\<unknown\> | - | 获取 contentComponent 通过 defineExpose 暴露的方法 |
| width | number \| string | 520 | 弹框宽度 |
| centered | boolean | false | 是否垂直居中 |
| mask | boolean | true | 是否显示遮罩层 |
| maskClosable | boolean | true | 点击遮罩是否关闭 |
| closeOnEsc | boolean | true | 按 ESC 是否关闭 |
| showClose | boolean | true | 是否显示右上角关闭按钮 |
| footer | boolean \| (actions) => VNode | - | false 隐藏底部，函数用于完全自定义 |
| confirmText | string | 确定 | 确认按钮文案 |
| cancelText | string | 取消 | 取消按钮文案 |
| showCancel | boolean | true | 是否显示取消按钮 |
| extraFooterButtons | ModalFooterButton[] | - | 额外底部按钮，渲染在取消与确认之间 |
| className | string | - | 自定义类名，作用于弹框外层容器 |
| onConfirm | (instance) => T \| Promise\<T\> | - | 点击确认时执行 |
| onError | (error) => void | - | onConfirm 抛错时触发 |

## 额外底部按钮

只需要在默认底部追加按钮时，使用 `extraFooterButtons`，无需重写 `footer`。按钮由对应 UI 库渲染，顺序为取消、额外按钮、确认。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| text | string | - | 按钮文案，同时作为列表 key，需保持唯一 |
| type | default \| primary \| danger | default | 按钮类型，三套实现分别映射到组件库对应样式 |
| disabled | boolean | false | 是否禁用 |
| onClick | (actions) => void | - | 点击回调，可复用 confirm、cancel 与 confirmLoading |

## 内容形式

```ts
import { h } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'

// 字符串
openModal({ title: '提示', content: '操作已完成' })

// VNode（JSX 编译结果同样是 VNode，需项目开启 JSX 支持）
openModal({ title: '自定义内容', content: h('p', { style: 'color: #d64545' }, '红色文本') })

// Vue 组件 + 透传 props
openModal({ title: '用户信息', contentComponent: UserInfo, contentProps: { userId: 1 } })
```

## 场景一：文本提示

```ts
import { ModalCancelError, openModal } from '@/components/Modal/Modal.element'

try {
  await openModal({
    title: '操作提示',
    content: '数据已保存，是否继续下一步？',
  })
  // 点击确认
} catch (error) {
  if (error instanceof ModalCancelError) {
    // 取消或关闭
  }
}
```

## 场景二：删除确认（异步 loading）

```ts
import { ModalCancelError, openModal } from '@/components/Modal/Modal.element'

try {
  await openModal({
    title: '删除确认',
    content: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    onConfirm: async () => {
      await deleteUser(userId)
    },
  })
  // 删除成功且弹框已关闭
} catch (error) {
  if (error instanceof ModalCancelError) return
  // 其他异常
}
```

`onConfirm` 执行期间确认按钮显示加载状态，删除成功后关闭弹框并 resolve；删除失败时弹框保持打开，错误通过 `onError` 处理。

## 场景三：嵌入表单

```ts
import { ref } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'
import UserForm from '@/views/components/UserForm.vue'

const formRef = ref<{
  validate: () => Promise<{ name: string; department: string }>
  reset: () => void
} | null>(null)

const data = await openModal({
  title: '新建用户',
  contentComponent: UserForm,
  contentRef: formRef,
  contentProps: { defaultName: '张三' },
  confirmText: '提交',
  extraFooterButtons: [
    {
      text: '重置',
      onClick: () => {
        formRef.value?.reset()
      },
    },
  ],
  onConfirm: async () => {
    const data = await formRef.value!.validate()
    // 模拟提交接口，成功后才会关闭弹框
    await new Promise((resolve) => {
      setTimeout(resolve, 800)
    })
    return data
  },
  onError: (error) => {
    // 展示校验失败信息
  },
})
```

表单组件通过 `defineExpose({ validate, reset })` 暴露校验与重置方法。重置按钮通过 `extraFooterButtons` 追加在取消与确认之间，点击时通过 `contentRef` 调用 `reset()`，弹框保持打开；校验失败时 `validate` 抛错，弹框保持打开，错误交给 `onError` 展示。校验通过后继续执行模拟提交，接口完成才关闭弹框，并把表单数据作为 resolve 值。

## 自定义底部与手动关闭

```ts
import { h } from 'vue'
import { openModal } from '@/components/Modal/Modal.element'

const handle = openModal({
  title: '自定义底部',
  content: '点击下方按钮继续',
  footer: ({ confirm, cancel, confirmLoading }) =>
    h('div', { style: 'display: flex; gap: 8px; justify-content: flex-end' }, [
      h('button', { onClick: cancel }, '返回'),
      h('button', { disabled: confirmLoading, onClick: confirm }, confirmLoading ? '处理中...' : '继续'),
    ]),
})

// 手动关闭并 resolve 数据
handle.close({ id: 1 })

// 手动取消
handle.cancel()
```

## 与组件库 props 对应

| 本组件 | Element Plus | Ant Design Vue | Naive UI |
| --- | --- | --- | --- |
| title | title | title | title（card 预设） |
| width | width | width | style width |
| centered | center | centered | 默认居中；false 时顶部对齐 |
| mask | modal | mask | showMask |
| maskClosable | closeOnClickModal | maskClosable | maskClosable |
| closeOnEsc | closeOnPressEscape | keyboard | closeOnEsc |
| showClose | showClose | closable | closable |
| className | class | wrapClassName | class |
| footer | footer 插槽 | footer 插槽 | footer 插槽 |

Naive UI 的弹框默认垂直居中，`centered` 为 false 时实现通过顶部对齐模拟常见弹框位置；该差异属于组件库原生行为，不做进一步对齐。

## 复制到其他项目

从 `src/components/Modal` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，按目标项目路径调整 `import` 即可；无需复制 `src/main.ts`、`src/views` 或演示页面。Naive UI 实现还依赖 `naive-ui` 提供的 `NConfigProvider`，目标项目已安装 `naive-ui` 即可。
