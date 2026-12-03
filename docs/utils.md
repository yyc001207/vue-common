# 工具方法移植

`src/utils/index.ts` 提供日期格式化、有效性判断，并统一导出 `debounce`、`throttle`、`cloneDeep` 与树工具方法。

树工具位于 `src/utils/tree.ts`：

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
import { dfsTree, listToTree, treeToList } from '@/utils'

const tree = listToTree(list)
const flat = treeToList(tree)

// 回调可以读取 parent、depth 与同级 index
const names = dfsTree(tree, (node, { depth }) => `${'-'.repeat(depth)}${node.name}`)
```

- 复制时需同步安装 `dayjs` 与 `lodash-es`，或把实现替换为目标项目已有的工具库。
- 工具方法不依赖 Vue、UI 库与项目状态，可以整文件直接复制。
- 日期插件（如 `relativeTime`）如需启用，在复制后的文件内统一 `dayjs.extend`。
