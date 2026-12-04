# Drawer 抽屉

函数式抽屉，调用 `openDrawer(options)` 后在 body 中自动创建抽屉，关闭后自动卸载，无需在模板中声明组件。函数名、参数、返回值与异常行为在 Element Plus、Ant Design Vue 与 Naive UI 三份实现中保持一致。

抽屉空间较大，适合承载表格、详情等较多展示内容或表单；删除确认这类轻量交互建议使用 [Modal](./modal.md)。

- Element Plus 实现：[Drawer.element.ts](../../src/components/Drawer/Drawer.element.ts)，基于 `ElDrawer`
- Ant Design Vue 实现：[Drawer.ant.ts](../../src/components/Drawer/Drawer.ant.ts)，基于 Ant Design Vue 的 `Drawer`
- Naive UI 实现：[Drawer.naive.ts](../../src/components/Drawer/Drawer.naive.ts)，基于 `NDrawer` + `NDrawerContent`
- 共享类型：[types.ts](../../src/components/Drawer/types.ts)

## 返回值

返回 `DrawerHandle<T>`，既是 Promise，也带实例方法：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `then` / `await` | `Promise<T>` | 确认后 resolve，取消或关闭后 reject |
| `close(result?)` | `(result?: T) => void` | 手动关闭并 resolve(result) |
| `cancel()` | `() => void` | 手动取消，reject `DrawerCancelError('cancel')` |
| `setConfirmLoading(loading)` | `(loading: boolean) => void` | 手动切换确认按钮加载状态 |

Promise 行为：

- 点击确认：执行 `onConfirm`，同步返回值或 Promise 结果作为 resolve 值。
- `onConfirm` 返回 Promise 时，确认按钮自动进入加载状态，完成后关闭抽屉。
- 点击取消：reject `DrawerCancelError`，`reason` 为 `cancel`。
- 关闭按钮、点击遮罩、按 ESC：reject `DrawerCancelError`，`reason` 为 `close`。
- `onConfirm` 抛错：抽屉保持打开，加载状态结束，并触发 `onError`。

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | - | 抽屉标题 |
| content | string \| VNode | - | 基础内容：文本或 VNode |
| contentComponent | Component | - | 组件内容：传入后优先于 content 渲染 |
| contentProps | Record<string, unknown> | - | contentComponent 透传的 props |
| contentRef | Ref\<unknown\> | - | 获取 contentComponent 通过 defineExpose 暴露的方法 |
| size | number \| string | 400 | 抽屉尺寸，left / right 作为宽度，top / bottom 作为高度 |
| placement | right \| left \| top \| bottom | right | 弹出方向 |
| mask | boolean | true | 是否显示遮罩层 |
| maskClosable | boolean | true | 点击遮罩是否关闭 |
| closeOnEsc | boolean | true | 按 ESC 是否关闭 |
| showClose | boolean | true | 是否显示右上角关闭按钮 |
| footer | boolean \| (actions) => VNode | - | false 隐藏底部，函数用于完全自定义 |
| confirmText | string | 确定 | 确认按钮文案 |
| cancelText | string | 取消 | 取消按钮文案 |
| showCancel | boolean | true | 是否显示取消按钮 |
| extraFooterButtons | DrawerFooterButton[] | - | 额外底部按钮，渲染在取消与确认之间 |
| className | string | - | 自定义类名，作用于抽屉外层容器 |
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
import { openDrawer } from '@/components/Drawer/Drawer.element'

// 字符串
openDrawer({ title: '提示', content: '操作已完成' })

// VNode
openDrawer({ title: '自定义内容', content: h('p', { style: 'color: #d64545' }, '红色文本') })

// Vue 组件 + 透传 props
openDrawer({ title: '用户信息', contentComponent: UserInfo, contentProps: { userId: 1 } })
```

## 场景一：文本提示

```ts
import { DrawerCancelError } from '@/components/Drawer/types'
import { openDrawer } from '@/components/Drawer/Drawer.element'

try {
  await openDrawer({
    title: '操作提示',
    content: '数据已保存，是否继续下一步？',
  })
  // 点击确认
} catch (error) {
  if (error instanceof DrawerCancelError) {
    // 取消或关闭
  }
}
```

## 场景二：删除确认（异步 loading）

```ts
import { openDrawer } from '@/components/Drawer/Drawer.element'

try {
  await openDrawer({
    title: '删除确认',
    content: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    onConfirm: async () => {
      await deleteUser(userId)
    },
  })
  // 删除成功且抽屉已关闭
} catch {
  // 取消或关闭
}
```

## 场景三：嵌入表单或其他组件

`contentComponent` 可以传入表单、表格、详情等任意组件，通过 `contentProps` 透传数据。下面以表单为例：

```ts
import { ref } from 'vue'
import { openDrawer } from '@/components/Drawer/Drawer.element'
import UserForm from '@/views/components/UserForm.vue'

const formRef = ref<{
  validate: () => Promise<{ name: string; department: string }>
  reset: () => void
} | null>(null)

const data = await openDrawer({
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
    // 模拟提交接口，成功后才会关闭抽屉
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

标准的新建 / 编辑表单场景推荐直接使用 [FormDrawer](./form-drawer.md)，不需要手动组合表单与校验流程。

## 自定义底部与手动关闭

```ts
import { h } from 'vue'
import { openDrawer } from '@/components/Drawer/Drawer.element'

const handle = openDrawer({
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
| title | title | title | NDrawerContent title |
| size | size | width / height | width / height |
| placement | direction（right → rtl、left → ltr、top → ttb、bottom → btt） | placement | placement |
| mask | modal | mask | showMask |
| maskClosable | closeOnClickModal | maskClosable | maskClosable |
| closeOnEsc | closeOnPressEscape | keyboard | closeOnEsc |
| showClose | showClose | closable | NDrawerContent closable |
| className | class | rootClassName | class |
| footer | footer 插槽 | footer 插槽 | NDrawerContent footer 插槽 |

Naive UI 抽屉的内容区域由 `NDrawerContent` 承载，标题、关闭按钮与底部都需要放在该组件内；函数式实现已自动完成这一层组合，调用方无需感知。

## 复制到其他项目

从 `src/components/Drawer` 复制 `types.ts` 与目标 UI 库对应的一个实现文件，按目标项目路径调整 `import` 即可；无需复制 `src/main.ts`、`src/views` 或演示页面。Naive UI 实现还依赖 `naive-ui` 提供的 `NDrawerContent` 与 `NConfigProvider`，目标项目已安装 `naive-ui` 即可。
