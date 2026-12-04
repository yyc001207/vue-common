/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:09:31
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type { SearchField } from '../../components/SearchForm/types'

/** 搜索表单展示页的字段配置 */
export const searchFormFields: SearchField[] = [
  {
    name: 'keyword',
    label: '关键词',
    type: 'input',
    placeholder: '请输入姓名或手机号',
  },
  {
    name: 'status',
    label: '客户状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' },
    ],
  },
  {
    name: 'department',
    label: '所属业务部门',
    type: 'select',
    options: [
      { label: '研发部', value: 'rd' },
      { label: '产品部', value: 'product' },
      { label: '设计部', value: 'design' },
    ],
  },
  {
    name: 'owner',
    label: '负责人手机号码',
    type: 'input',
    placeholder: '请输入手机号',
  },
  {
    name: 'industry',
    label: '客户所属行业',
    type: 'select',
  },
  {
    name: 'source',
    label: '客户来源渠道',
    type: 'select',
    options: [
      { label: '官网', value: 'website' },
      { label: '推荐', value: 'referral' },
      { label: '广告', value: 'advertisement' },
      { label: '其他', value: 'other' },
    ],
  },
  {
    name: 'amount',
    label: '合同金额',
    type: 'number',
    placeholder: '请输入金额',
  },
  {
    name: 'createdAt',
    label: '创建日期',
    type: 'date',
  },
  {
    name: 'period',
    label: '创建时间范围',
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
