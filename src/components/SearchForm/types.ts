/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 11:37:34
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type { FormField, FormFieldOption, FormValue, FormValues } from '../Form/types'

/** 搜索字段类型，直接复用 Form 的字段类型 */
export type SearchFieldType = FormField['type']

/** 下拉、单选、多选共用的选项 */
export type SearchFieldOption = FormFieldOption

/** 单个搜索字段的配置，直接复用 Form 的字段配置 */
export type SearchField = FormField

export type SearchFormValue = FormValue

export type SearchFormValues = FormValues

export interface SearchFormProps {
  /** 字段配置 */
  fields: SearchField[]
  /** 当前表单值，支持 v-model */
  modelValue?: SearchFormValues
  /** 每行展示的字段数，映射到 Form 的 columnCount @default 3 */
  columns?: number
  /** 字段行之间的垂直间距，透传给 Form @default 24 */
  rowGap?: number
  /** 标签宽度，auto 表示按最长标签自适应 @default auto */
  labelWidth?: string
  /** 是否显示重置按钮 @default true */
  showReset?: boolean
  /** 搜索按钮文案 @default 搜索 */
  searchText?: string
  /** 重置按钮文案 @default 重置 */
  resetText?: string
}
