/** 搜索表单支持的字段类型 */
export type SearchFieldType =
  | 'input'
  | 'textarea'
  | 'number'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'dateRange'

/** 下拉、单选、多选共用的选项 */
export interface SearchFieldOption {
  label: string
  value: string
}

/** 单个搜索字段的配置 */
export interface SearchField {
  /** 字段名，对应 modelValue 的 key */
  name: string
  /** 标签文案 */
  label: string
  /** 控件类型 */
  type: SearchFieldType
  /** 占位提示，未设置时按类型自动生成 */
  placeholder?: string
  /** 静态选项，select / radio / checkbox 使用 */
  options?: SearchFieldOption[]
  /** 异步加载选项，结果会覆盖 options，select / radio / checkbox 使用 */
  loadOptions?: () => Promise<SearchFieldOption[]>
  /** 异步加载选项失败时触发 */
  onOptionsError?: (error: unknown) => void
}

export type SearchFormValue = string | number | string[]

export type SearchFormValues = Record<string, SearchFormValue | undefined>

export interface SearchFormProps {
  /** 字段配置 */
  fields: SearchField[]
  /** 当前表单值，支持 v-model */
  modelValue?: SearchFormValues
  /** 每行展示的字段数 @default 3 */
  columns?: number
  /** 标签宽度，auto 表示按最长标签自适应 @default auto */
  labelWidth?: string
  /** 是否显示重置按钮 @default true */
  showReset?: boolean
  /** 搜索按钮文案 @default 搜索 */
  searchText?: string
  /** 重置按钮文案 @default 重置 */
  resetText?: string
}
