/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 16:53:55
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
/** 嵌入表格演示的数据行 */
export interface DemoUserRow {
  id: number
  name: string
  department: string
  role: string
  status: string
  joinDate: string
}

/** 嵌入表格演示数据，弹框与抽屉共用 */
export const demoUsers: DemoUserRow[] = [
  { id: 1, name: '张三', department: '研发部', role: '前端工程师', status: '启用', joinDate: '2023-03-12' },
  { id: 2, name: '李四', department: '产品部', role: '产品经理', status: '启用', joinDate: '2022-08-01' },
  { id: 3, name: '王五', department: '设计部', role: '交互设计师', status: '停用', joinDate: '2024-01-15' },
  { id: 4, name: '赵六', department: '研发部', role: '后端工程师', status: '启用', joinDate: '2021-11-20' },
  { id: 5, name: '钱七', department: '运营部', role: '运营专员', status: '启用', joinDate: '2023-06-08' },
  { id: 6, name: '孙八', department: '财务部', role: '财务主管', status: '停用', joinDate: '2020-05-26' },
  { id: 7, name: '周九', department: '研发部', role: '测试工程师', status: '启用', joinDate: '2022-12-03' },
  { id: 8, name: '吴十', department: '人事部', role: '招聘专员', status: '启用', joinDate: '2024-04-18' },
]
