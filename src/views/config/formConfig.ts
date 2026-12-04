/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 11:27:06
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
 */
import type { FormField, FormValues } from '../../components/Form/types'
import {
  customerLevelOptions,
  customerNameOptions,
  customerTypeOptions,
  departmentOptions,
  mentionOptions,
  regionOptions,
  serviceAreaOptions,
} from './businessData'

/** 客户管理系统的配置式表单初始值 */
export const formInitialValues: FormValues = {
  name: '',
  relatedCustomer: '',
  type: 'personal',
  province: '',
  city: '',
  companyName: '',
  level: '',
  department: '',
  collaborators: '请 @王芳 协助对接',
  keyAccount: true,
  signDate: '',
  customerNo: '',
  attachments: ['框架合同.pdf'],
  firstContactTime: '',
  remindTime: '',
  serviceArea: [],
  region: '',
  visibleDepartments: ['研发中心'],
  satisfaction: 60,
  score: 4,
  budget: 50,
}

/** 客户管理系统的配置式表单字段配置 */
export const formFields: FormField[] = [
  {
    name: 'name',
    label: '客户名称',
    type: 'input',
    rules: [{ required: true }, { min: 2 }, { max: 30 }],
  },
  {
    name: 'relatedCustomer',
    label: '关联客户',
    type: 'autocomplete',
    options: customerNameOptions,
    placeholder: '输入关键词带出客户名称',
  },
  {
    name: 'type',
    label: '客户类型',
    type: 'select',
    options: customerTypeOptions,
    rules: [{ required: true }],
  },
  {
    name: 'province',
    label: '所在省份',
    type: 'select',
    // 省份变化时先清空城市，等城市选项加载完成后再选中默认项
    onChange: () => ({ city: undefined }),
  },
  {
    name: 'city',
    label: '所在城市',
    type: 'select',
    reloadOn: ['province'],
    onOptionsLoaded: (options) => ({ city: options[0]?.value }),
    disabled: (values) => !values.province,
  },
  {
    name: 'companyName',
    label: '企业全称',
    type: 'input',
    visible: (values) => values.type === 'enterprise',
    rules: [
      {
        validator: (value) => {
          if (!value) throw new Error('请输入企业全称')
        },
      },
    ],
  },
  {
    name: 'level',
    label: '客户等级',
    type: 'select',
    options: customerLevelOptions,
    disabled: (values) => values.type === 'personal',
  },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    options: departmentOptions,
    rules: [{ required: true }],
  },
  {
    name: 'collaborators',
    label: '协作人提及',
    type: 'mention',
    options: mentionOptions,
    placeholder: '输入 @ 选择协作人',
  },
  {
    name: 'keyAccount',
    label: '重点客户',
    type: 'switch',
  },
  {
    name: 'signDate',
    label: '签约日期',
    type: 'date',
    rules: [{ required: true }],
  },
  {
    name: 'customerNo',
    label: '客户编号（插槽）',
    type: 'input',
    placeholder: '由字段插槽渲染',
  },
  {
    name: 'attachments',
    label: '合同附件（插槽）',
    type: 'input',
    placeholder: '由字段插槽渲染上传控件',
  },
  {
    name: 'firstContactTime',
    label: '首次沟通时间',
    type: 'datetime',
  },
  {
    name: 'remindTime',
    label: '回访提醒',
    type: 'time',
  },
  {
    name: 'serviceArea',
    label: '服务区域',
    type: 'cascader',
    options: serviceAreaOptions,
  },
  {
    name: 'region',
    label: '归属大区',
    type: 'treeSelect',
    options: regionOptions,
  },
  {
    name: 'satisfaction',
    label: '客户满意度',
    type: 'slider',
    min: 0,
    max: 100,
    step: 5,
  },
  {
    name: 'score',
    label: '综合评分',
    type: 'rate',
    max: 5,
  },
  {
    name: 'budget',
    label: '年度预算（万元）',
    type: 'number',
    min: 0,
    max: 1000,
    step: 10,
    placeholder: '请输入年度预算',
  },
  {
    name: 'visibleDepartments',
    label: '可见部门',
    type: 'transfer',
    options: departmentOptions,
    span: 24,
  },
]
