/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:43:26
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type {
  QueryTableColumn,
  QueryTableParams,
  QueryTableResult,
} from '../../components/QueryTable/types'
import type { SearchField } from '../../components/SearchForm/types'

/** 演示页使用的客户数据结构 */
export type DemoUser = {
  id: number
  name: string
  department: string
  role: string
  status: 'enabled' | 'disabled'
  amount: number
  createdAt: string
}

const departmentOptions = [
  { label: '研发部', value: '研发部' },
  { label: '产品部', value: '产品部' },
  { label: '设计部', value: '设计部' },
  { label: '市场部', value: '市场部' },
]

const statusOptions = [
  { label: '启用', value: 'enabled' },
  { label: '停用', value: 'disabled' },
]

const departmentFilters = departmentOptions.map((option) => ({
  text: option.label,
  value: option.value,
}))

const statusFilters = statusOptions.map((option) => ({
  text: option.label,
  value: option.value,
}))

const names = [
  '张伟',
  '王芳',
  '李娜',
  '刘洋',
  '陈静',
  '杨磊',
  '赵敏',
  '黄鹏',
  '周欣',
  '吴昊',
  '徐薇',
  '孙浩',
  '马颖',
  '朱峰',
  '胡月',
  '郭强',
  '何雪',
  '林涛',
  '高洁',
  '罗鑫',
  '郑爽',
  '梁宇',
  '谢婷',
  '宋鹏',
  '唐婉',
  '韩驰',
]

const roles = ['客户经理', '售前顾问', '售后支持', '商务专员']

/** 生成固定可复现的演示数据，避免每次刷新数据变化 */
export const demoUsers: DemoUser[] = names.map((name, index) => ({
  id: index + 1,
  name,
  department: departmentOptions[index % departmentOptions.length].value,
  role: roles[index % roles.length],
  status: index % 4 === 0 ? 'disabled' : 'enabled',
  amount: 12000 + index * 3500,
  createdAt: `2026-${String((index % 9) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')} 10:${String(index % 60).padStart(2, '0')}:00`,
}))

/** 搜索区字段配置，直接复用 SearchForm 的字段类型 */
export const queryTableFields: SearchField[] = [
  {
    name: 'keyword',
    label: '关键词',
    type: 'input',
    placeholder: '请输入客户姓名',
  },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    options: departmentOptions,
  },
  {
    name: 'status',
    label: '客户状态',
    type: 'select',
    options: statusOptions,
  },
]

/** 表格列配置，演示单元格插槽、排序以及表头筛选与搜索区联动 */
export const queryTableColumns: QueryTableColumn[] = [
  {
    key: 'name',
    title: '客户姓名',
    dataIndex: 'name',
    minWidth: 120,
    sortable: true,
    ellipsis: true,
  },
  {
    key: 'department',
    title: '所属部门',
    dataIndex: 'department',
    minWidth: 120,
    filters: departmentFilters,
    filterField: 'department',
  },
  {
    key: 'role',
    title: '角色',
    dataIndex: 'role',
    minWidth: 130,
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 110,
    align: 'center',
    filters: statusFilters,
    filterField: 'status',
  },
  {
    key: 'amount',
    title: '合同金额',
    dataIndex: 'amount',
    minWidth: 140,
    align: 'right',
    sortable: true,
  },
  {
    key: 'createdAt',
    title: '创建时间',
    dataIndex: 'createdAt',
    minWidth: 170,
    sortable: true,
  },
  {
    key: 'operate',
    title: '操作',
    width: 150,
    align: 'center',
    fixed: 'right',
  },
]

/**
 * 比较两个字段值，数字按大小、其余按中文顺序。
 *
 * @param left 左行数据
 * @param right 右行数据
 * @param field 排序字段
 * @returns 比较结果
 */
function compareField(left: DemoUser, right: DemoUser, field: string): number {
  const leftValue = left[field as keyof DemoUser]
  const rightValue = right[field as keyof DemoUser]
  if (typeof leftValue === 'number' && typeof rightValue === 'number') {
    return leftValue - rightValue
  }
  return String(leftValue).localeCompare(String(rightValue), 'zh-CN')
}

/**
 * 模拟服务端查询：过滤、排序、分页都在这里完成，延迟 400ms 用于展示加载遮罩。
 *
 * @param params 组件内部维护的最终查询参数
 * @returns 当前页数据与总条数
 */
export async function queryDemoUsers(
  params: QueryTableParams,
): Promise<QueryTableResult<DemoUser>> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 400)
  })

  const keyword = typeof params.search.keyword === 'string' ? params.search.keyword.trim() : ''
  const department = typeof params.search.department === 'string' ? params.search.department : ''
  const status = typeof params.search.status === 'string' ? params.search.status : ''
  const departmentFilter = params.filters.department ?? []
  const statusFilter = params.filters.status ?? []

  let rows = demoUsers.filter((item) => {
    if (keyword && !item.name.includes(keyword)) return false
    if (department && item.department !== department) return false
    if (status && item.status !== status) return false
    if (departmentFilter.length > 0 && !departmentFilter.includes(item.department)) return false
    if (statusFilter.length > 0 && !statusFilter.includes(item.status)) return false
    return true
  })

  if (params.sort) {
    const { field, order } = params.sort
    rows = [...rows].sort((left, right) => {
      const result = compareField(left, right, field)
      return order === 'asc' ? result : -result
    })
  }

  const total = rows.length
  const start = (params.page - 1) * params.pageSize
  return {
    list: rows.slice(start, start + params.pageSize),
    total,
  }
}
