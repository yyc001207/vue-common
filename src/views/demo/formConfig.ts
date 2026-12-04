/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 11:27:06
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type { FormField, FormValues } from '../../components/Form/types'

/** 配置式表单展示页的初始值 */
export const formInitialValues: FormValues = {
  name: '',
  type: 'personal',
  province: '',
  city: '',
  companyName: '',
  department: '',
  enabled: true,
  joinDate: '',
  employeeNo: '',
  attachments: ['示例附件.pdf'],
  reportTime: '',
  remindTime: '',
  office: [],
  org: '',
  satisfaction: 60,
  score: 4,
  budget: 50,
}

/** 配置式表单展示页的字段配置 */
export const formFields: FormField[] = [
  {
    name: 'name',
    label: '姓名',
    type: 'input',
    rules: [{ required: true }, { min: 2 }, { max: 10 }],
  },
  {
    name: 'type',
    label: '客户类型',
    type: 'select',
    options: [
      { label: '个人', value: 'personal' },
      { label: '企业', value: 'enterprise' },
    ],
    rules: [{ required: true }],
  },
  {
    name: 'province',
    label: '省份',
    type: 'select',
    // 省份变化时先清空城市，等城市选项加载完成后再选中默认项
    onChange: () => ({ city: undefined }),
  },
  {
    name: 'city',
    label: '城市',
    type: 'select',
    reloadOn: ['province'],
    onOptionsLoaded: (options) => ({ city: options[0]?.value }),
    disabled: (values) => !values.province,
  },
  {
    name: 'companyName',
    label: '企业名称',
    type: 'input',
    visible: (values) => values.type === 'enterprise',
    rules: [
      {
        validator: (value) => {
          if (!value) throw new Error('请输入企业名称')
        },
      },
    ],
  },
  {
    name: 'level',
    label: '客户等级',
    type: 'select',
    options: [
      { label: '核心客户', value: 'vip' },
      { label: '普通客户', value: 'normal' },
    ],
    disabled: (values) => values.type === 'personal',
  },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    rules: [{ required: true }],
  },
  {
    name: 'enabled',
    label: '启用状态',
    type: 'switch',
  },
  {
    name: 'joinDate',
    label: '入职日期',
    type: 'date',
    rules: [{ required: true }],
  },
  {
    name: 'employeeNo',
    label: '工号（插槽）',
    type: 'input',
    placeholder: '由字段插槽渲染',
  },
  {
    name: 'attachments',
    label: '附件（插槽）',
    type: 'input',
    placeholder: '由字段插槽渲染上传控件',
  },
  {
    name: 'reportTime',
    label: '报到时间',
    type: 'datetime',
  },
  {
    name: 'remindTime',
    label: '每日提醒',
    type: 'time',
  },
  {
    name: 'office',
    label: '办公地点',
    type: 'cascader',
    options: [
      {
        label: '浙江省',
        value: 'zhejiang',
        children: [
          { label: '杭州市', value: 'hangzhou' },
          { label: '宁波市', value: 'ningbo' },
        ],
      },
      {
        label: '江苏省',
        value: 'jiangsu',
        children: [
          { label: '南京市', value: 'nanjing' },
          { label: '苏州市', value: 'suzhou' },
        ],
      },
    ],
  },
  {
    name: 'org',
    label: '所属组织',
    type: 'treeSelect',
    options: [
      {
        label: '总部',
        value: 'headquarters',
        children: [
          {
            label: '研发中心',
            value: 'rd-center',
            children: [
              { label: '前端组', value: 'frontend' },
              { label: '后端组', value: 'backend' },
            ],
          },
          {
            label: '产品中心',
            value: 'product-center',
            children: [{ label: '产品组', value: 'product-team' }],
          },
        ],
      },
    ],
  },
  {
    name: 'satisfaction',
    label: '满意度',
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
    label: '预算（万元）',
    type: 'number',
    min: 0,
    max: 1000,
    step: 10,
    placeholder: '请输入预算',
  },
]
