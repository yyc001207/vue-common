/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 16:57:25
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 16:00:00
 * @Description:
 */
import type { QueryTableColumn } from '../../components/QueryTable/types'
import type { SearchField } from '../../components/SearchForm/types'

/** 组织架构搜索字段配置 */
export const treeSearchFields: SearchField[] = [
  {
    name: 'keyword',
    label: '部门名称',
    type: 'input',
    placeholder: '请输入部门名称',
  },
  {
    name: 'owner',
    label: '负责人',
    type: 'input',
    placeholder: '请输入负责人',
  },
]

/** 组织架构表格列配置 */
export const treeTableColumns: QueryTableColumn[] = [
  {
    key: 'name',
    title: '部门名称',
    dataIndex: 'name',
    minWidth: 220,
  },
  {
    key: 'owner',
    title: '负责人',
    dataIndex: 'owner',
    width: 120,
  },
  {
    key: 'headcount',
    title: '人数',
    dataIndex: 'headcount',
    width: 100,
    align: 'right',
  },
]
