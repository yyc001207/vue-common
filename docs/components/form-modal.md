# FormModal 表单提交弹框

在 [Modal](./modal.md) 与 [Form](./form.md) 之上派生的函数式弹框：调用 `openFormModal(options)` 打开弹框并渲染配置式表单，点击提交后自动校验，校验通过执行 `onSubmit`，异步提交期间提交按钮保持 loading，成功后关闭弹框并把提交结果 resolve 给调用方。底部默认渲染「取消 / 重置 / 提交」三个按钮，表单场景点击遮罩默认不关闭。

- Element Plus 实现：[FormModal.element.ts](../../src/components/FormModal/FormModal.element.ts)（组合 [Modal.element.ts](../../src/components/Modal/Modal.element.ts) 与 [Form.element.vue](../../src/components/Form/Form.element.vue)）
- Ant Design Vue 实现：[FormModal.ant.ts](../../src/components/FormModal/FormModal.ant.ts)（组合 [Modal.ant.ts](../../src/components/Modal/Modal.ant.ts) 与 [Form.ant.vue](../../src/components/Form/Form.ant.vue)）
- Naive UI 实现：[FormModal.naive.ts](../../src/components/FormModal/FormModal.naive.ts)（组合 [Modal.naive.ts](../../src/components/Modal/Modal.naive.ts) 与 [Form.naive.vue](../../src/components/Form/Form.naive.vue)）
- 共享类型：[types.ts](../../src/components/FormModal/types.ts)（复用 Form 的 `FormField` 与 `FormValues`，返回值复用 Modal 的 `ModalHandle`）

## 返回值

返回 `FormModalHandle<T>`，与 Modal 的 `ModalHandle<T>` 完全一致：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `then` / `await` | `Promise<T>` | 提交成功后 resolve，取消或关闭后 reject |
| `close(result?)` | `(result?: T) => void` | 手动关闭并 resolve(result) |
| `cancel()` | `() => void` | 手动取消，reject `ModalCancelError('cancel')` |
| `setConfirmLoading(loading)` | `(loading: boolean) => void` | 手动切换提交按钮加载状态 |

取消或关闭时 reject 的是 `ModalCancelError`（定义见 [Modal types.ts](../../src/components/Modal/types.ts)），`reason` 为 `cancel` 表示点击取消按钮，为 `close` 表示关闭按钮、遮罩或 ESC。

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | - | 弹框标题 |
| fields | FormField[] | - | 表单字段配置，必填，复用 Form 的字段类型与校验规则 |
| initialValues | FormValues | {} | 表单初始值，重置按钮恢复为这份数据 |
| width | number \| string | 560 | 弹框宽度 |
| centered | boolean | false | 是否垂直居中 |
| className | string | - | 自定义类名，作用于弹框外层容器 |
| maskClosable | boolean | false | 点击遮罩是否关闭，表单场景默认不关闭避免误触丢失输入 |
| closeOnEsc | boolean | true | 按 ESC 是否关闭 |
| columnCount | number | 1 | 每行展示的字段数，透传给 Form，支持 1-4 |
| rowGap | number | 24 | 字段行之间的垂直间距，透传给 Form |
| labelPosition | left \| right \| top | right | 标签位置，透传给 Form |
| labelWidth | string | auto | 标签宽度，透传给 Form |
| disabled | boolean | false | 是否禁用整个表单 |
| confirmText | string | 提交 | 提交按钮文案 |
| cancelText | string | 取消 | 取消按钮文案 |
| showReset | boolean | true | 是否显示底部重置按钮 |
| resetText | string | 重置 | 重置按钮文案 |
| onSubmit | (values) => T \| Promise\<T\> | - | 校验通过后执行提交，必填 |
| onInvalid | () => void | - | 表单校验未通过时触发，弹框保持打开 |
| onError | (error) => void | - | onSubmit 抛错或 Promise reject 时触发 |

## 提交流程

1. 点击提交：调用 Form 的 `validate()` 校验全部字段。
2. 校验失败：触发 `onInvalid`，弹框保持打开，不执行 `onSubmit`，错误提示由 Form 渲染。
3. 校验通过：执行 `onSubmit(values)`，提交按钮进入 loading。
4. 提交成功：`onSubmit` 的返回值作为弹框 Promise 的 resolve 值，弹框自动关闭。
5. 提交失败：`onSubmit` 抛错或 Promise reject，弹框保持打开、loading 结束，并触发 `onError`。
6. 点击重置：调用 Form 的 `reset()` 恢复 `initialValues` 并清空校验提示，弹框保持打开。
7. 点击取消、关闭按钮或 ESC：弹框关闭，Promise reject `ModalCancelError`；点击遮罩默认不关闭，需要关闭时把 `maskClosable` 设为 true。

## 用法

```ts
import { ModalCancelError } from '@/components/Modal/types'
import { openFormModal } from '@/components/FormModal/FormModal.element'
import type { FormField, FormValues } from '@/components/Form/types'

const fields: FormField[] = [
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

try {
  const data = await openFormModal<FormValues>({
    title: '新建用户',
    fields,
    initialValues: { department: 'rd', enabled: true },
    onSubmit: async (values) => {
      const response = await createUser(values)
      return response
    },
    onInvalid: () => {
      // 展示「请检查表单提示」等提示
    },
    onError: (error) => {
      // 展示接口错误
    },
  })
  // 提交成功，data 为 onSubmit 的返回值
} catch (error) {
  if (error instanceof ModalCancelError) {
    // 用户取消或关闭弹框
  }
}
```

Ant Design Vue 版本只需把导入路径换成 `FormModal.ant.ts`，其余用法完全一致。

## 字段配置

`fields` 直接复用 Form 的 `FormField`，十五类字段、内置校验规则、`visible` / `disabled` / `onChange` 联动、`loadOptions` / `reloadOn` / `onOptionsLoaded` 异步选项均可用，详见 [Form 字段配置](./form.md#字段配置)。

字段值变化后由 Form 内部维护并持续同步给弹框，`onSubmit` 收到的是提交时的完整表单值快照，调用方不需要额外维护 `v-model`。

## 与直接组合 Modal + Form 的区别

- `openFormModal` 把弹框标题、宽度、底部按钮、校验与提交串成一次调用，适合标准的新建 / 编辑表单场景。
- 需要从侧边展示、保留页面上下文时使用 [FormDrawer](./form-drawer.md)，字段配置与提交流程完全一致。
- 需要字段插槽（上传、富文本等自定义控件）时，继续使用 `openModal` 的 `contentComponent` + `contentRef` 直接组合 Form，用法见 [Modal 场景三：嵌入表单](./modal.md#场景三嵌入表单) 与 [Form 字段插槽](./form.md#字段插槽)。

## 复制到其他项目

1. 复制 `src/components/Form` 下的 `types.ts` 与目标 UI 库实现，例如 `Form.element.vue`。
2. 复制 `src/components/Modal` 下的 `types.ts` 与目标 UI 库实现，例如 `Modal.element.ts`。
3. 复制 `src/components/FormModal` 下的 `types.ts` 与对应的 `FormModal.element.ts`。
4. 保持三个目录相邻，`FormModal` 中的 `../Form/...`、`../Modal/...` 相对路径无需调整。
5. 目标项目安装并注册对应 UI 库、引入样式即可；组件不依赖 store、路由或本工程的路径别名。
