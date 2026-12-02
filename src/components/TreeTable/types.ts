/** 树形表格行数据的基础类型 */
export type TreeTableRow = Record<string, unknown>

/** 列内容对齐方式 */
export type TreeTableAlign = 'left' | 'center' | 'right'

/** 表格列配置 */
export interface TreeTableColumn {
  /** 列的稳定标识，同时用于单元格插槽名 cell-列key */
  key: string
  /** 表头文案 */
  title: string
  /** 取值字段，未设置时使用 key */
  dataIndex?: string
  /** 固定列宽 */
  width?: number | string
  /** 最小列宽 */
  minWidth?: number
  /** 内容对齐方式 @default left */
  align?: TreeTableAlign
  /** 固定列位置 */
  fixed?: 'left' | 'right'
  /** 内容超出时是否省略并显示提示 */
  ellipsis?: boolean
}

/** 组件 props */
export interface TreeTableProps<Row = TreeTableRow> {
  /** 树形数据，children 字段存放子节点 */
  data: Row[]
  /** 列配置 */
  columns: TreeTableColumn[]
  /** 行数据主键字段名 @default id */
  rowKey?: string
  /** 子节点字段名 @default children */
  childrenKey?: string
  /** 是否默认展开全部节点 @default true */
  defaultExpandAll?: boolean
  /** 树形层级缩进，单位像素 @default 16 */
  indent?: number
  /** 是否显示表格边框 @default false */
  border?: boolean
  /** 是否显示加载状态 @default false */
  loading?: boolean
  /** 空状态文案 @default 暂无数据 */
  emptyText?: string
}
