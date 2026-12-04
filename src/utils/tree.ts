/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 16:56:36
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
/** 树节点：在原数据基础上追加 children 字段 */
export type TreeNode<T> = T & { children?: TreeNode<T>[] }

/** 列表转树、树转列表与遍历的字段配置 */
export interface TreeFieldOptions {
  /** 唯一标识字段 @default id */
  idKey?: string
  /** 父级标识字段 @default parentId */
  parentKey?: string
  /** 子节点字段 @default children */
  childrenKey?: string
}

/** DFS 遍历上下文 */
export interface TreeVisitContext<T> {
  /** 父节点，根节点为 undefined */
  parent?: TreeNode<T>
  /** 当前深度，根节点为 0 */
  depth: number
  /** 在当前层级中的下标，从 0 开始 */
  index: number
}

/** DFS 遍历回调，返回值会被收集为数组 */
export type TreeVisitCallback<T, R> = (node: TreeNode<T>, context: TreeVisitContext<T>) => R

/**
 * 清理空的 children，避免表格为叶子节点渲染无意义的展开图标。
 *
 * @param nodes 树节点
 * @param childrenKey 子节点字段
 */
function stripEmptyChildren<T extends object>(nodes: TreeNode<T>[], childrenKey: string) {
  const stack = [...nodes]
  while (stack.length > 0) {
    const node = stack.pop()
    if (!node) continue
    const record = node as Record<string, unknown>
    const children = record[childrenKey]
    if (!Array.isArray(children) || children.length === 0) {
      delete record[childrenKey]
      continue
    }
    stack.push(...(children as TreeNode<T>[]))
  }
}

/**
 * 扁平列表转树，保持原始列表中的兄弟节点顺序。
 * 找不到父节点的节点会作为根节点返回，节点自身不会修改。
 *
 * @typeParam T 列表项类型
 * @param list 扁平列表
 * @param options 字段配置，默认 id / parentId / children
 * @returns 树形数据
 *
 * @example
 * const tree = listToTree([
 *   { id: 1, parentId: null, name: '总部' },
 *   { id: 2, parentId: 1, name: '研发部' },
 * ])
 */
export function listToTree<T extends object>(
  list: T[],
  options: TreeFieldOptions = {},
): TreeNode<T>[] {
  const { idKey = 'id', parentKey = 'parentId', childrenKey = 'children' } = options
  const nodes: TreeNode<T>[] = list.map((item) => ({ ...item }))
  const nodeMap = new Map<string, TreeNode<T>>()

  nodes.forEach((node) => {
    const record = node as Record<string, unknown>
    const id = record[idKey]
    if (id === undefined || id === null) return
    nodeMap.set(String(id), node)
    record[childrenKey] = []
  })

  const roots: TreeNode<T>[] = []
  nodes.forEach((node) => {
    const record = node as Record<string, unknown>
    const parentId = record[parentKey]
    const parent = parentId === undefined || parentId === null
      ? undefined
      : nodeMap.get(String(parentId))
    if (!parent || parent === node) {
      roots.push(node)
      return
    }
    const parentRecord = parent as unknown as Record<string, unknown>
    const children = parentRecord[childrenKey] as TreeNode<T>[]
    children.push(node)
  })

  stripEmptyChildren(roots, childrenKey)
  return roots
}

/**
 * 树转扁平列表，按深度优先先序遍历，返回的节点不包含 children 字段。
 *
 * @typeParam T 节点类型
 * @param tree 树形数据
 * @param options 字段配置，仅使用 childrenKey
 * @returns 扁平列表
 */
export function treeToList<T extends object>(
  tree: TreeNode<T>[],
  options: Pick<TreeFieldOptions, 'childrenKey'> = {},
): T[] {
  const childrenKey = options.childrenKey ?? 'children'
  const list: T[] = []
  const stack = [...tree].reverse()

  while (stack.length > 0) {
    const node = stack.pop()
    if (!node) continue
    const record = { ...(node as Record<string, unknown>) }
    delete record[childrenKey]
    list.push(record as T)

    const children = (node as Record<string, unknown>)[childrenKey]
    if (Array.isArray(children)) {
      for (let index = children.length - 1; index >= 0; index -= 1) {
        stack.push(children[index] as TreeNode<T>)
      }
    }
  }
  return list
}

/** DFS 遍历栈帧，保存节点及其上下文 */
interface TreeVisitFrame<T> {
  node: TreeNode<T>
  parent?: TreeNode<T>
  depth: number
  index: number
}

/**
 * 深度优先先序遍历树，每个节点都会调用一次回调，回调返回值按遍历顺序收集。
 * 使用显式栈实现，避免层级过深时递归调用栈溢出。
 *
 * @typeParam T 节点类型
 * @typeParam R 回调返回值类型
 * @param tree 树形数据
 * @param callback 节点处理回调，可读取 parent、depth 与同级 index
 * @param options 字段配置，仅使用 childrenKey
 * @returns 所有回调返回值组成的数组
 *
 * @example
 * const names = dfsTree(tree, (node, { depth }) => `${'-'.repeat(depth)}${node.name}`)
 */
export function dfsTree<T extends object, R = void>(
  tree: TreeNode<T>[],
  callback: TreeVisitCallback<T, R>,
  options: Pick<TreeFieldOptions, 'childrenKey'> = {},
): R[] {
  const childrenKey = options.childrenKey ?? 'children'
  const results: R[] = []
  const stack: TreeVisitFrame<T>[] = []

  for (let index = tree.length - 1; index >= 0; index -= 1) {
    stack.push({ node: tree[index], depth: 0, index })
  }

  while (stack.length > 0) {
    const frame = stack.pop()
    if (!frame) continue
    results.push(
      callback(frame.node, {
        parent: frame.parent,
        depth: frame.depth,
        index: frame.index,
      }),
    )

    const children = (frame.node as Record<string, unknown>)[childrenKey]
    if (!Array.isArray(children) || children.length === 0) continue
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push({
        node: children[index] as TreeNode<T>,
        parent: frame.node,
        depth: frame.depth + 1,
        index,
      })
    }
  }

  return results
}
