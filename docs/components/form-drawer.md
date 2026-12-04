# FormDrawer 表单提交抽屉

在 [Drawer](./drawer.md) 与 [Form](./form.md) 之上派生的函数式抽屉：调用 `openFormDrawer(options)` 打开抽屉并渲染配置式表单，点击提交后自动校验，校验通过执行 `onSubmit`，异步提交期间提交按钮保持 loading，成功后关闭抽屉并把提交结果 resolve 给调用方。底部默认渲染「取消 / 重置 / 提交」三个按钮，点击遮罩默认不关闭。

- Element Plus 实现：[FormDrawer.element.ts](../../src/components/FormDrawer/FormDrawer.element.ts)（组合 [Drawer.element.ts](../../src/components/Drawer/Drawer.element.ts) 与 [Form.element.vue](../../src/components/Form/Form.element.vue)）
- Ant Design Vue 实现：[FormDrawer.ant.ts](../../src/components/FormDrawer/FormDrawer.ant.ts)（组合 [Drawer.ant.ts](../../src/components/Drawer/Drawer.ant.ts) 与 [Form.ant.vue](../../src/components/Form/Form.ant.vue)）
- Naive UI 实现：[FormDrawer.naive.ts](../../src/components/FormDrawer/FormDrawer.naive.ts)（组合 [Drawer.naive.ts](../../src/components/Drawer/Drawer.naive.ts) 与 [Form.naive.vue](../../src/components/Form/Form.naive.vue)）
- 共享类型：[types.ts](../../src/components/FormDrawer/types.ts)（复用 Form 的 `FormField` 与 `FormValues`，返回值复用 Drawer 的 `DrawerHandle`）

## 返回值

返回 `FormDrawerHandle<T>`，与 Drawer 的 `DrawerHandle<T>` 完全一致：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `then` / `await` | `Promise<T>` | 提交成功后 resolve，取消或关闭后 reject |
| `close(result?)` | `(result?: T) => void` | 手动关闭并 resolve(result) |
| `cancel()` | `() => void` | 手动取消，reject `DrawerCancelError('cancel')` |
| `setConfirmLoading(loading)` | `(loading: boolean) => void` | 手动切换提交按钮加载状态 |

取消或关闭时 reject 的是 `DrawerCancelError`（定义见 [Drawer types.ts](../../src/components/Drawer/types.ts)），`reason` 为 `cancel` 表示点击取消按钮，为 `close` 表示关闭按钮、遮罩或 ESC。

## props

| props | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | string | - | 抽屉标题 |
| fields | FormField[] | - | 表单字段配置，必填，复用 Form 的字段类型与校验规则 |
| initialValues | FormValues | {} | 表单初始值，重置按钮恢复为这份数据 |
| size | number \| string | 480 | 抽屉尺寸，left / right 作为宽度，top / bottom 作为高度 |
| placement | right \| left \| top \| bottom | right | 弹出方向 |
| maskClosable | boolean | false | 点击遮罩是否关闭，默认不关闭避免误触丢失输入 |
| closeOnEsc | boolean | true | 按 ESC 是否关闭 |
| className | string | - | 自定义类名，作用于抽屉外层容器 |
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
| onInvalid | () => void | - | 表单校验未通过时触发，抽屉保持打开 |
| onError | (error) => void | - | onSubmit 抛错或 Promise reject 时触发 |

## 提交流程

1. 点击提交：调用 Form 的 `validate()` 校验全部字段。
2. 校验失败：触发 `onInvalid`，抽屉保持打开，不执行 `onSubmit`，错误提示由 Form 渲染。
3. 校验通过：执行 `onSubmit(values)`，提交按钮进入 loading。
4. 提交成功：`onSubmit` 的返回值作为抽屉 Promise 的 resolve 值，抽屉自动关闭。
5. 提交失败：`onSubmit` 抛错或 Promise reject，抽屉保持打开、loading 结束，并触发 `onError`。
6. 点击重置：调用 Form 的 `reset()` 恢复 `initialValues` 并清空校验提示，抽屉保持打开。
7. 点击取消、关闭按钮或 ESC：抽屉关闭，Promise reject `DrawerCancelError`；点击遮罩默认不关闭，需要关闭时把 `maskClosable` 设为 true。

## 用法

```ts
import { DrawerCancelError } from '@/components/Drawer/types'
import { openFormDrawer } from '@/components/FormDrawer/FormDrawer.element'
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
  const data = await openFormDrawer<FormValues>({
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
  if (error instanceof DrawerCancelError) {
    // 用户取消或关闭抽屉
  }
}
```

Ant Design Vue 版本只需把导入路径换成 `FormDrawer.ant.ts`，其余用法完全一致。

## 字段配置

`fields` 直接复用 Form 的 `FormField`，十五类字段、内置校验规则、`visible` / `disabled` / `onChange` 联动、`loadOptions` / `reloadOn` / `onOptionsLoaded` 异步选项均可用，详见 [Form 字段配置](./form.md#字段配置)。

字段值变化后由 Form 内部维护并持续同步给抽屉，`onSubmit` 收到的是提交时的完整表单值快照，调用方不需要额外维护 `v-model`。

## 与 FormModal 的区别

- `FormDrawer` 从侧边滑出，适合字段较多、需要保留页面上下文的编辑场景；`FormModal` 居中展示，适合字段较少的确认型表单。
- 两者字段配置、校验规则、提交流程与返回值完全一致，仅容器与默认尺寸不同；表单类弹框与抽屉点击遮罩都默认不关闭。
- 需要字段插槽（上传、富文本等自定义控件）时，继续使用 `openDrawer` 的 `contentComponent` + `contentRef` 直接组合 Form，见 [Drawer 场景三：嵌入表单或其他组件](./drawer.md#场景三嵌入表单或其他组件) 与 [Form 字段插槽](./form.md#字段插槽)。

## 复制到其他项目

1. 复制 `src/components/Form` 下的 `types.ts` 与目标 UI 库实现，例如 `Form.element.vue`。
2. 复制 `src/components/Drawer` 下的 `types.ts` 与目标 UI 库实现，例如 `Drawer.element.ts`。
3. 复制 `src/components/FormDrawer` 下的 `types.ts` 与对应的 `FormDrawer.element.ts`。
4. 保持三个目录相邻，`FormDrawer` 中的 `../Form/...`、`../Drawer/...` 相对路径无需调整。
5. 目标项目安装并注册对应 UI 库、引入样式即可；组件不依赖 store、路由或本工程的路径别名。
