/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 16:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description: 客户管理系统演示所需的统一业务数据，各演示页共用同一份客户、部门与选项配置
 */
import type { FormFieldOption } from '../../components/Form/types'

/** 客户合作状态选项，直接使用中文作为值，便于筛选与列表展示复用 */
export const customerStatusOptions: FormFieldOption[] = [
  { label: '合作中', value: '合作中' },
  { label: '已暂停', value: '已暂停' },
]

/** 客户类型选项 */
export const customerTypeOptions: FormFieldOption[] = [
  { label: '企业客户', value: 'enterprise' },
  { label: '个人客户', value: 'personal' },
]

/** 客户等级选项 */
export const customerLevelOptions: FormFieldOption[] = [
  { label: '核心客户', value: 'vip' },
  { label: '普通客户', value: 'normal' },
  { label: '潜在客户', value: 'potential' },
]

/** 客户所属行业选项 */
export const industryOptions: FormFieldOption[] = [
  { label: '互联网', value: '互联网' },
  { label: '制造业', value: '制造业' },
  { label: '金融', value: '金融' },
  { label: '教育', value: '教育' },
  { label: '医疗', value: '医疗' },
]

/** 客户来源渠道选项 */
export const sourceOptions: FormFieldOption[] = [
  { label: '官网咨询', value: '官网咨询' },
  { label: '老客户推荐', value: '老客户推荐' },
  { label: '线上广告', value: '线上广告' },
  { label: '行业展会', value: '行业展会' },
  { label: '其他渠道', value: '其他渠道' },
]

/** 省份选项，同时用于配置式表单的异步省份与级联服务区域 */
export const provinceOptions: FormFieldOption[] = [
  { label: '浙江省', value: 'zhejiang' },
  { label: '江苏省', value: 'jiangsu' },
  { label: '上海市', value: 'shanghai' },
]

/** 省份对应的城市选项 */
export const provinceCityMap: Record<string, FormFieldOption[]> = {
  zhejiang: [
    { label: '杭州市', value: 'hangzhou' },
    { label: '宁波市', value: 'ningbo' },
    { label: '温州市', value: 'wenzhou' },
  ],
  jiangsu: [
    { label: '南京市', value: 'nanjing' },
    { label: '苏州市', value: 'suzhou' },
    { label: '无锡市', value: 'wuxi' },
  ],
  shanghai: [
    { label: '浦东新区', value: 'pudong' },
    { label: '徐汇区', value: 'xuhui' },
    { label: '静安区', value: 'jingan' },
  ],
}

/** 服务区域级联选项，由省份与城市数据组合而成 */
export const serviceAreaOptions: FormFieldOption[] = provinceOptions.map((province) => ({
  ...province,
  children: provinceCityMap[province.value] ?? [],
}))

/** 归属大区树形选项，用于配置式表单的树选择 */
export const regionOptions: FormFieldOption[] = [
  {
    label: '华东大区',
    value: 'east-china',
    children: [
      { label: '上海分公司', value: 'shanghai-branch' },
      { label: '杭州分公司', value: 'hangzhou-branch' },
      { label: '南京分公司', value: 'nanjing-branch' },
    ],
  },
  {
    label: '华南大区',
    value: 'south-china',
    children: [
      { label: '广州分公司', value: 'guangzhou-branch' },
      { label: '深圳分公司', value: 'shenzhen-branch' },
    ],
  },
]

/** 组织架构平铺数据，parentId 指向父级 id */
export interface DemoDepartment {
  id: number
  parentId: number | null
  name: string
  owner: string
  headcount: number
}

/** 公司组织架构，树形表格直接使用，部门选项也由一级中心派生 */
export const departmentRows: DemoDepartment[] = [
  { id: 1, parentId: null, name: '总部', owner: '王总', headcount: 120 },
  { id: 2, parentId: 1, name: '研发中心', owner: '张伟', headcount: 60 },
  { id: 3, parentId: 2, name: '前端组', owner: '李娜', headcount: 18 },
  { id: 4, parentId: 2, name: '后端组', owner: '刘洋', headcount: 24 },
  { id: 5, parentId: 2, name: '测试组', owner: '陈静', headcount: 12 },
  { id: 6, parentId: 1, name: '产品中心', owner: '王芳', headcount: 30 },
  { id: 7, parentId: 6, name: '产品组', owner: '杨磊', headcount: 15 },
  { id: 8, parentId: 6, name: '设计组', owner: '赵敏', headcount: 10 },
  { id: 9, parentId: 1, name: '市场中心', owner: '黄鹏', headcount: 25 },
  { id: 10, parentId: 9, name: '品牌组', owner: '周欣', headcount: 8 },
  { id: 11, parentId: 9, name: '渠道组', owner: '吴昊', headcount: 12 },
  { id: 12, parentId: 1, name: '职能中心', owner: '徐薇', headcount: 5 },
  { id: 13, parentId: 12, name: '财务组', owner: '孙浩', headcount: 3 },
  { id: 14, parentId: 12, name: '人力组', owner: '马颖', headcount: 2 },
]

/** 客户所属部门选项，直接取组织架构中的一级中心，避免部门名称维护多份 */
export const departmentOptions: FormFieldOption[] = departmentRows
  .filter((row) => row.parentId === 1)
  .map((row) => ({ label: row.name, value: row.name }))

/** 客户数据行，客户列表与查询表格共用 */
export interface DemoCustomer {
  id: number
  name: string
  industry: string
  department: string
  owner: string
  status: '合作中' | '已暂停'
  amount: number
  createdAt: string
}

const customerNames = [
  '杭州云启科技有限公司',
  '苏州恒远精密制造有限公司',
  '上海鼎盛金融服务有限公司',
  '南京启明教育科技有限公司',
  '宁波康泰医疗器械有限公司',
  '无锡新程互联网有限公司',
  '合肥智联汽车零部件有限公司',
  '杭州墨白文化传媒有限公司',
  '苏州澜庭酒店管理有限公司',
  '上海数联云计算有限公司',
  '南京博远生物科技有限公司',
  '宁波海川物流有限公司',
  '温州华锐电气有限公司',
  '杭州青禾农业发展有限公司',
  '苏州璟程新能源有限公司',
  '上海禾木建筑设计有限公司',
  '南京星瀚软件有限公司',
  '宁波甬信会计事务有限公司',
  '无锡嘉禾食品有限公司',
  '合肥蔚蓝环保科技有限公司',
  '杭州知行网络有限公司',
  '苏州昭华纺织有限公司',
  '上海云帆供应链有限公司',
  '南京润泽医药有限公司',
  '宁波东篱旅游发展有限公司',
  '温州瓯越智能装备有限公司',
]

const customerOwners = ['张伟', '王芳', '李娜', '刘洋', '陈静', '杨磊', '赵敏', '黄鹏']

/** 客户列表数据，26 条固定数据保证演示可复现 */
export const demoCustomers: DemoCustomer[] = customerNames.map((name, index) => ({
  id: index + 1,
  name,
  industry: industryOptions[index % industryOptions.length].value,
  department: departmentOptions[index % departmentOptions.length].value,
  owner: customerOwners[index % customerOwners.length],
  status: index % 5 === 0 ? '已暂停' : '合作中',
  amount: 120000 + index * 35000,
  createdAt: `2026-${String((index % 9) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')} 10:${String(index % 60).padStart(2, '0')}:00`,
}))

/** 客户名称自动填入选项，与客户列表共用同一份名称 */
export const customerNameOptions: FormFieldOption[] = customerNames.map((name) => ({
  label: name,
  value: name,
}))

/** 协作人提及选项，复用客户经理名单 */
export const mentionOptions: FormFieldOption[] = Array.from(new Set(customerOwners)).map((owner) => ({
  label: owner,
  value: owner,
}))
