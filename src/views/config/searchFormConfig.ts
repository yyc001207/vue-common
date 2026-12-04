/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:09:31
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
 */
import type { SearchField } from '../../components/SearchForm/types'
import {
  customerStatusOptions,
  departmentOptions,
  sourceOptions,
} from './businessData'

/** 客户管理系统的搜索字段配置 */
export const searchFormFields: SearchField[] = [
  {
    name: 'keyword',
    label: '客户关键词',
    type: 'input',
    placeholder: '请输入客户名称或客户经理',
  },
  {
    name: 'status',
    label: '合作状态',
    type: 'select',
    options: customerStatusOptions,
  },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    options: departmentOptions,
  },
  {
    name: 'owner',
    label: '客户经理手机号',
    type: 'input',
    placeholder: '请输入手机号',
  },
  {
    name: 'industry',
    label: '所属行业',
    type: 'select',
  },
  {
    name: 'source',
    label: '来源渠道',
    type: 'select',
    options: sourceOptions,
  },
  {
    name: 'amount',
    label: '合同金额',
    type: 'number',
    placeholder: '请输入金额',
  },
  {
    name: 'signedAt',
    label: '签约日期',
    type: 'date',
  },
  {
    name: 'period',
    label: '签约时间范围',
    type: 'dateRange',
  },
  {
    name: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注',
  },
]

/** 展示页可切换的每行列数 */
export const searchFormColumnOptions = [2, 3, 4]
