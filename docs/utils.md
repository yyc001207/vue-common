# 工具方法移植

`src/utils` 按职责拆分为独立文件，业务侧直接从具体文件引入，不经过 `index.ts` 统一出口。

## 日期：dayjs.ts

`src/utils/dayjs.ts` 统一引入 dayjs 并封装：

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| setupDayjsLocale | () => void | 设置 dayjs 中文语言包，供 Ant Design Vue 日期面板使用 |
| formatDate | (value, pattern?) => string | 按指定格式输出时间，默认 `YYYY-MM-DD HH:mm:ss` |
| isValidDate | (value) => boolean | 判断是否为有效日期值 |

```ts
import { formatDate, isValidDate } from '@/utils/dayjs'

const text = formatDate(new Date(), 'YYYY-MM-DD')
const valid = isValidDate('2026-12-03')
```

## lodash：lodash.ts

`src/utils/lodash.ts` 统一引入 lodash-es 并按需导出：

| 方法 | 说明 |
| --- | --- |
| debounce | 防抖 |
| throttle | 节流 |
| cloneDeep | 深拷贝 |

```ts
import { debounce } from '@/utils/lodash'

const handleInput = debounce((value: string) => {
  // 发起查询
}, 300)
```

业务代码不要直接依赖 lodash-es，后续替换实现时只需要改这一个文件。

## 树工具：tree.ts

`src/utils/tree.ts` 提供树与扁平列表互转、深度优先遍历：

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| listToTree | (list, options?) => TreeNode[] | 扁平列表转树，找不到父节点的节点作为根节点，保持原始兄弟顺序 |
| treeToList | (tree, options?) => T[] | 深度优先先序转回扁平列表，返回值不包含 children |
| dfsTree | (tree, callback, options?) => R[] | 深度优先先序遍历，回调返回值按遍历顺序收集为数组 |

以上方法均使用迭代实现（显式栈），避免层级过深时递归调用栈溢出。

字段配置：

```ts
interface TreeFieldOptions {
  idKey?: string        // 默认 id
  parentKey?: string    // 默认 parentId
  childrenKey?: string  // 默认 children
}
```

示例：

```ts
import { dfsTree, listToTree, treeToList } from '@/utils/tree'

const tree = listToTree(list)
const flat = treeToList(tree)

// 回调可以读取 parent、depth 与同级 index
const names = dfsTree(tree, (node, { depth }) => `${'-'.repeat(depth)}${node.name}`)
```

## 复制到其他项目

- 按需复制具体文件即可，不依赖 `src/utils/index.ts`；引用方把 `@/utils/xxx` 调整为实际路径。
- 复制 `dayjs.ts` 需安装 `dayjs`，复制 `lodash.ts` 需安装 `lodash-es`；不需要的函数可以删掉。
- 工具方法不依赖 Vue、UI 库与项目状态，可以整文件直接复制。
- 日期插件（如 `relativeTime`）如需启用，在复制后的 `dayjs.ts` 内统一 `dayjs.extend`。
