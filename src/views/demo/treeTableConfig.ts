/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 16:57:25
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type { QueryTableColumn } from '../../components/QueryTable/types'
import type { SearchField } from '../../components/SearchForm/types'

/** 演示页使用的部门平铺数据 */
export type DemoDepartment = {
  id: number
  parentId: number | null
  name: string
  owner: string
  headcount: number
}

/** 源数据为扁平列表，parentId 指向父级 id */
export const demoDepartments: DemoDepartment[] = [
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

/** 树形表格搜索字段配置 */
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

/** 树形表格列配置 */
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
