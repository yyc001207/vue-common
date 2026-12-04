/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:43:26
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
 */
import type {
  QueryTableColumn,
  QueryTableParams,
  QueryTableResult,
} from '../../components/QueryTable/types'
import type { SearchField } from '../../components/SearchForm/types'
import {
  customerStatusOptions,
  demoCustomers,
  departmentOptions,
} from './businessData'
import type { DemoCustomer } from './businessData'

const departmentFilters = departmentOptions.map((option) => ({
  text: option.label,
  value: option.value,
}))

const statusFilters = customerStatusOptions.map((option) => ({
  text: option.label,
  value: option.value,
}))

/** 搜索区字段配置，直接复用 SearchForm 的字段类型 */
export const queryTableFields: SearchField[] = [
  {
    name: 'keyword',
    label: '客户关键词',
    type: 'input',
    placeholder: '请输入客户名称或客户经理',
  },
  {
    name: 'department',
    label: '所属部门',
    type: 'select',
    options: departmentOptions,
  },
  {
    name: 'status',
    label: '合作状态',
    type: 'select',
    options: customerStatusOptions,
  },
]

/** 表格列配置，演示单元格插槽、排序以及表头筛选与搜索区联动 */
export const queryTableColumns: QueryTableColumn[] = [
  {
    key: 'name',
    title: '客户名称',
    dataIndex: 'name',
    minWidth: 200,
    sortable: true,
    ellipsis: true,
  },
  {
    key: 'industry',
    title: '所属行业',
    dataIndex: 'industry',
    minWidth: 100,
  },
  {
    key: 'department',
    title: '所属部门',
    dataIndex: 'department',
    minWidth: 110,
    filters: departmentFilters,
    filterField: 'department',
  },
  {
    key: 'owner',
    title: '客户经理',
    dataIndex: 'owner',
    minWidth: 100,
  },
  {
    key: 'status',
    title: '合作状态',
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

/** 弹框与抽屉内嵌表格使用的列，去掉行内操作列，只保留纯展示字段 */
export const modalCustomerColumns: QueryTableColumn[] = queryTableColumns.filter(
  (column) => column.key !== 'operate',
)

/**
 * 比较两个字段值，数字按大小、其余按中文顺序。
 *
 * @param left 左行数据
 * @param right 右行数据
 * @param field 排序字段
 * @returns 比较结果
 */
function compareField(left: DemoCustomer, right: DemoCustomer, field: string): number {
  const leftValue = left[field as keyof DemoCustomer]
  const rightValue = right[field as keyof DemoCustomer]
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
export async function queryDemoCustomers(
  params: QueryTableParams,
): Promise<QueryTableResult<DemoCustomer>> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 400)
  })

  const keyword = typeof params.search.keyword === 'string' ? params.search.keyword.trim() : ''
  const department = typeof params.search.department === 'string' ? params.search.department : ''
  const status = typeof params.search.status === 'string' ? params.search.status : ''
  const departmentFilter = params.filters.department ?? []
  const statusFilter = params.filters.status ?? []

  let rows = demoCustomers.filter((item) => {
    if (keyword && !item.name.includes(keyword) && !item.owner.includes(keyword)) return false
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
