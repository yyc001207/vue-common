import dayjs from 'dayjs'
import { cloneDeep, debounce, throttle } from 'lodash-es'

/** 常用工具方法统一从这里导出，业务侧禁止直接依赖 lodash-es 与 dayjs */
export { cloneDeep, debounce, throttle }
export { setupDayjsLocale } from './dayjs'
export { dfsTree, listToTree, treeToList } from './tree'
export type { TreeFieldOptions, TreeNode, TreeVisitCallback, TreeVisitContext } from './tree'

/** 按指定格式输出时间，默认 YYYY-MM-DD HH:mm:ss */
export function formatDate(value: string | number | Date, pattern = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(value).format(pattern)
}

/** 是否为有效的日期值 */
export function isValidDate(value: string | number | Date): boolean {
  return dayjs(value).isValid()
}
