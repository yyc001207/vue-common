<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 14:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 14:00:00
 * @Description:
-->
<script setup lang="ts" generic="Row extends object">
import { NDataTable, NDivider, NPagination } from 'naive-ui'
import type { DataTableColumns, DataTableFilterState, DataTableSortState } from 'naive-ui'
import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
} from 'vue'
import SearchFormNaive from '../SearchForm/SearchForm.naive.vue'
import type {
  QueryTableColumn,
  QueryTableEmits,
  QueryTableExpose,
  QueryTableParams,
  QueryTableProps,
  QueryTableSort,
  SearchField,
  SearchFormValues,
} from './types'

defineOptions({ name: 'QueryTableNaive' })

defineSlots<{
  /** 工具栏，由父组件提供刷新、重置等操作 */
  toolbar?: () => unknown
  /** 空状态内容 */
  empty?: () => unknown
  /** 单元格插槽，名称为 cell-列key */
  [key: `cell-${string}`]: (props: { row: Row; index: number }) => unknown
}>()

const props = withDefaults(defineProps<QueryTableProps<Row>>(), {
  fields: () => [],
  initialSearch: () => ({}),
  searchColumns: 3,
  labelWidth: 'auto',
  showSearch: true,
  toolbarAlign: 'left',
  rowKey: 'id',
  selectable: false,
  pageSize: 10,
  pageSizes: () => [10, 20, 50, 100],
  showPagination: true,
  emptyText: '暂无数据',
  border: false,
  tree: false,
  childrenKey: 'children',
  defaultExpandAll: true,
  treeIndent: 16,
  fitHeight: false,
  debounce: 300,
})

const emit = defineEmits<QueryTableEmits<Row>>()

/** 当前组件实例，用于在单元格渲染时读取最新的父组件插槽 */
const currentInstance = getCurrentInstance()

const searchValues = ref<SearchFormValues>({ ...props.initialSearch })
/** 已生效的搜索值，只有点击搜索、重置或表头筛选联动时才会更新 */
const appliedSearch = ref<SearchFormValues>({ ...props.initialSearch })
const list = shallowRef<Row[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const pageSize = ref(props.pageSize)
const sort = ref<QueryTableSort>()
const filters = ref<Record<string, string[]>>({})
const selectedKeys = ref<(string | number)[]>([])
/** 树形数据展开的行主键，defaultExpandAll 时在数据加载后同步 */
const expandedRowKeys = ref<(string | number)[]>([])
const isNarrow = ref(false)
let narrowQuery: MediaQueryList | null = null

/** 工具栏类名，由 toolbarAlign 控制左右对齐 */
const toolbarClass = computed(() => [
  'query-table__toolbar',
  `query-table__toolbar--${props.toolbarAlign}`,
])

/** Naive UI 的单元格只能通过 render 函数渲染，这里统一转发到父组件插槽 */
function renderCell(column: QueryTableColumn, row: Row, index: number) {
  const slot = currentInstance?.slots[`cell-${column.key}`]
  if (slot) return slot({ row, index })
  return cellText(column, row)
}

/** 把外部列配置转换为 Naive UI 的列定义，排序与筛选均交给服务端 */
const naiveColumns = computed<DataTableColumns<Row>>(() => {
  const columns: DataTableColumns<Row> = []
  if (props.selectable) {
    columns.push({ type: 'selection', fixed: 'left' })
  }
  props.columns.forEach((column) => {
    columns.push({
      key: column.key,
      title: column.title,
      // Naive UI 的 col 只认 width，minWidth 在自动布局下不生效，这里用 minWidth 兜底
      width: column.width ?? column.minWidth,
      minWidth: column.minWidth,
      align: column.align,
      fixed: column.fixed,
      ellipsis: column.ellipsis ? { tooltip: true } : undefined,
      sorter: column.sortable === true,
      sortOrder: sort.value?.field === column.key
        ? (sort.value.order === 'asc' ? 'ascend' : 'descend')
        : false,
      filter: column.filters ? true : undefined,
      filterOptions: column.filters?.map((option) => ({
        label: option.text,
        value: option.value,
      })),
      filterMultiple: column.filterMultiple ?? false,
      filterOptionValues: column.filters ? filters.value[column.key] ?? null : undefined,
      render: (row: Row, index: number) => renderCell(column, row, index),
    })
  })
  return columns
})

/**
 * 计算表格横向滚动宽度。
 * Naive UI 未设置 scroll-x 时不会出现横向滚动条，窄容器内会强行压缩列宽；
 * 按列宽与最小宽度累加后交给 scroll-x，容器足够宽时表格仍会占满 100%。
 */
const tableScrollX = computed(() => {
  const width = props.columns.reduce((total, column) => {
    if (typeof column.width === 'number') return total + column.width
    if (typeof column.width === 'string') {
      const parsed = Number.parseFloat(column.width)
      return total + (Number.isNaN(parsed) ? 120 : parsed)
    }
    return total + (column.minWidth ?? 120)
  }, props.selectable ? 40 : 0)
  return width
})

let queryTimer: ReturnType<typeof setTimeout> | null = null
let requestSeq = 0

/** 取消尚未执行的防抖请求 */
function cancelPendingQuery() {
  if (queryTimer === null) return
  clearTimeout(queryTimer)
  queryTimer = null
}

/** 防抖调度查询，搜索、重置、翻页、排序与筛选统一走这里 */
function scheduleQuery() {
  cancelPendingQuery()
  queryTimer = setTimeout(() => {
    queryTimer = null
    void fetchData()
  }, Math.max(0, props.debounce))
}

/** 生成当前最终查询参数的快照，对外事件与 expose 都使用同一份结构 */
function buildParams(): QueryTableParams {
  return {
    page: page.value,
    pageSize: pageSize.value,
    sort: sort.value ? { ...sort.value } : undefined,
    filters: { ...filters.value },
    search: { ...appliedSearch.value },
  }
}

/**
 * 查找列关联的搜索字段。
 *
 * @param column 列配置
 * @returns 关联字段，未配置 filterField 或字段类型不支持同步时返回 undefined
 */
function linkedField(column: QueryTableColumn): SearchField | undefined {
  if (!column.filters || !column.filterField) return undefined
  return props.fields.find(
    (field) =>
      field.name === column.filterField
      && (field.type === 'select' || field.type === 'radio' || field.type === 'checkbox'),
  )
}

/**
 * 把搜索值转换为列筛选状态，未关联的列筛选保持不变。
 *
 * @param values 搜索表单值
 * @returns 新的筛选状态
 */
function filtersFromSearch(values: SearchFormValues): Record<string, string[]> {
  const next = { ...filters.value }
  props.columns.forEach((column) => {
    const field = linkedField(column)
    if (!field) return
    const raw = values[field.name]
    const list = Array.isArray(raw)
      ? raw
      : raw === undefined || raw === ''
        ? []
        : [String(raw)]
    if (list.length === 0) {
      delete next[column.key]
    } else {
      next[column.key] = [...list]
    }
  })
  return next
}

/**
 * 把列筛选状态回写到关联的搜索字段，同时更新表单展示值与已生效值。
 *
 * @param nextFilters 最新筛选状态
 */
function syncSearchFromFilters(nextFilters: Record<string, string[]>) {
  const nextSearch = { ...searchValues.value }
  const nextApplied = { ...appliedSearch.value }
  props.columns.forEach((column) => {
    const field = linkedField(column)
    if (!field) return
    const values = nextFilters[column.key] ?? []
    const value = field.type === 'checkbox'
      ? (values.length > 0 ? [...values] : undefined)
      : values[0]
    nextSearch[field.name] = value
    nextApplied[field.name] = value
  })
  searchValues.value = nextSearch
  appliedSearch.value = nextApplied
}

/** 初始化筛选状态，保证 initialSearch 与表头筛选高亮一致 */
filters.value = filtersFromSearch(props.initialSearch)

/** 调用父组件传入的 query 方法；用序号丢弃过期响应，避免快速切换时数据错乱 */
async function fetchData() {
  const seq = ++requestSeq
  const params = buildParams()
  loading.value = true
  emit('query-change', params)
  try {
    const result = await props.query(params)
    if (seq !== requestSeq) return
    list.value = result.list
    total.value = result.total
    syncTreeExpandedKeys()
    emit('loaded', result)
  } catch (error) {
    if (seq !== requestSeq) return
    list.value = []
    total.value = 0
    expandedRowKeys.value = []
    emit('error', error)
  } finally {
    if (seq === requestSeq) {
      loading.value = false
    }
  }
}

/** 收集所有含子节点的行主键，用于树形数据默认展开 */
function collectExpandedKeys(rows: Row[]): (string | number)[] {
  const keys: (string | number)[] = []
  const stack = [...rows]
  while (stack.length > 0) {
    const row = stack.pop()
    if (!row) continue
    const record = row as unknown as Record<string, unknown>
    const children = record[props.childrenKey]
    if (!Array.isArray(children) || children.length === 0) continue
    const key = record[props.rowKey]
    if (typeof key === 'string' || typeof key === 'number') keys.push(key)
    stack.push(...(children as Row[]))
  }
  return keys
}

/** 数据加载后同步树形展开状态；非树形模式保持收起 */
function syncTreeExpandedKeys() {
  expandedRowKeys.value = props.tree && props.defaultExpandAll
    ? collectExpandedKeys(list.value)
    : []
}

/**
 * 用户手动展开或收起后同步受控的展开主键。
 *
 * @param keys 当前展开的行主键
 */
function handleExpandedRowKeysChange(keys: (string | number)[]) {
  expandedRowKeys.value = [...keys]
}

/**
 * 行主键取值函数，Naive UI 的 row-key 只接受函数。
 *
 * @param row 行数据
 * @returns 行主键
 */
function resolveRowKey(row: Row): string | number {
  const record = row as unknown as Record<string, unknown>
  const value = record[props.rowKey]
  return typeof value === 'number' ? value : String(value ?? '')
}

/**
 * 搜索：记录最新条件并回到第一页。
 *
 * @param values 搜索表单快照
 */
function handleSearch(values: SearchFormValues) {
  searchValues.value = { ...values }
  appliedSearch.value = { ...values }
  filters.value = filtersFromSearch(values)
  page.value = 1
  scheduleQuery()
  emit('search', buildParams())
}

/** 清空搜索条件与关联的列筛选，回到第一页并清空行选择 */
function clearSearchState() {
  const emptySearch: SearchFormValues = {}
  searchValues.value = emptySearch
  appliedSearch.value = { ...emptySearch }
  filters.value = filtersFromSearch(emptySearch)
  page.value = 1
  clearSelection()
}

/** 搜索区重置：保持防抖，避免与搜索按钮的连续操作重复请求 */
function handleSearchReset() {
  clearSearchState()
  scheduleQuery()
  emit('reset', buildParams())
}

/**
 * 判断两次排序状态是否一致，避免重复请求。
 *
 * @param left 上一次排序状态
 * @param right 本次排序状态
 * @returns 是否一致
 */
function isSameSort(left: QueryTableSort | undefined, right: QueryTableSort | undefined) {
  if (!left || !right) return left === right
  return left.field === right.field && left.order === right.order
}

/**
 * 排序变化：总表只允许单列排序，取消排序时 sort 为 undefined。
 *
 * @param sortState Naive UI 回传的排序状态
 */
function handleSorterChange(sortState: DataTableSortState | DataTableSortState[] | null) {
  const state = Array.isArray(sortState) ? sortState[0] : sortState
  const nextSort: QueryTableSort | undefined =
    state?.order
      ? {
          field: String(state.columnKey),
          order: state.order === 'ascend' ? 'asc' : 'desc',
        }
      : undefined
  if (isSameSort(sort.value, nextSort)) return
  sort.value = nextSort
  page.value = 1
  scheduleQuery()
  emit('sort-change', buildParams())
}

/**
 * 把 Naive UI 的筛选状态归一化为统一的字符串数组结构。
 * 单选列按 Naive UI 的受控约定同样可能回传数组。
 *
 * @param state Naive UI 回传的筛选状态
 * @returns 归一化后的筛选状态
 */
function normalizeFilters(state: DataTableFilterState): Record<string, string[]> {
  const next: Record<string, string[]> = {}
  Object.entries(state).forEach(([key, value]) => {
    if (value === null || value === undefined) return
    const values = Array.isArray(value) ? value : [value]
    const normalized = values.map((item) => String(item))
    if (normalized.length > 0) next[key] = normalized
  })
  return next
}

/**
 * 列筛选变化：同步到筛选状态与关联的搜索字段。
 *
 * @param state Naive UI 回传的筛选状态
 */
function handleFiltersChange(state: DataTableFilterState) {
  const next = normalizeFilters(state)
  filters.value = next
  syncSearchFromFilters(next)
  page.value = 1
  scheduleQuery()
  emit('filter-change', buildParams())
}

/**
 * 行选择变化，直接向父组件透传当前选中行。
 *
 * @param keys 选中的行主键
 * @param rows 选中的行数据
 */
function handleCheckedRowKeysChange(
  keys: (string | number)[],
  rows: Record<string, unknown>[],
) {
  selectedKeys.value = [...keys]
  emit('selection-change', rows as Row[])
}

/**
 * 页码变化。
 *
 * @param nextPage 目标页码
 */
function handlePageChange(nextPage: number) {
  page.value = nextPage
  scheduleQuery()
  emit('page-change', buildParams())
}

/**
 * 每页条数变化，回到第一页。
 *
 * @param nextSize 目标每页条数
 */
function handlePageSizeChange(nextSize: number) {
  pageSize.value = nextSize
  page.value = 1
  scheduleQuery()
  emit('page-change', buildParams())
}

/** 清空行选择，只有存在选中项时才通知父组件 */
function clearSelection() {
  if (selectedKeys.value.length === 0) return
  selectedKeys.value = []
  emit('selection-change', [])
}

/**
 * 获取默认单元格文本。
 *
 * @param column 列配置
 * @param row 行数据
 * @returns 字段值转换后的文本
 */
function cellText(column: QueryTableColumn, row: Row): string {
  const record = row as unknown as Record<string, unknown>
  const value = record[column.dataIndex ?? column.key]
  return value === null || value === undefined ? '' : String(value)
}

/** 使用当前参数立即刷新，并取消尚未执行的防抖请求 */
async function refresh() {
  cancelPendingQuery()
  await fetchData()
}

/** 清空搜索条件、回到第一页并立即刷新 */
async function reset() {
  clearSearchState()
  cancelPendingQuery()
  emit('reset', buildParams())
  await fetchData()
}

/**
 * 监听窄屏断点，精简分页控件。
 *
 * @param event matchMedia 结果或变化事件
 */
function handleNarrowChange(event: MediaQueryList | MediaQueryListEvent) {
  isNarrow.value = event.matches
}

onMounted(() => {
  narrowQuery = window.matchMedia('(max-width: 768px)')
  handleNarrowChange(narrowQuery)
  narrowQuery.addEventListener('change', handleNarrowChange)
  void fetchData()
})

onBeforeUnmount(() => {
  cancelPendingQuery()
  narrowQuery?.removeEventListener('change', handleNarrowChange)
  narrowQuery = null
})

defineExpose<QueryTableExpose>({
  refresh,
  reset,
  getParams: buildParams,
  clearSelection,
})
</script>

<template>
  <div class="query-table" :class="{ 'query-table--fit-height': fitHeight }">
    <div v-if="showSearch && fields.length > 0" class="query-table__search">
      <SearchFormNaive
        v-model="searchValues"
        :fields="fields"
        :columns="searchColumns"
        :label-width="labelWidth"
        @search="handleSearch"
        @reset="handleSearchReset"
      />
    </div>

    <NDivider v-if="showSearch && fields.length > 0" class="query-table__divider" />

    <div v-if="$slots.toolbar" :class="toolbarClass">
      <slot name="toolbar" />
    </div>

    <NDivider v-if="$slots.toolbar" class="query-table__divider" />

    <div class="query-table__table">
      <NDataTable
        class="query-table__naive-table"
        :columns="naiveColumns"
        :data="list"
        :row-key="resolveRowKey"
        :children-key="childrenKey"
        :expanded-row-keys="tree ? expandedRowKeys : undefined"
        :indent="tree ? treeIndent : undefined"
        :loading="loading"
        :bordered="border"
        :flex-height="fitHeight"
        :scroll-x="tableScrollX"
        :checked-row-keys="selectable ? selectedKeys : undefined"
        @update:checked-row-keys="(keys, rows) => handleCheckedRowKeysChange(keys, rows)"
        @update:expanded-row-keys="(keys) => handleExpandedRowKeysChange(keys)"
        @update:sorter="(state) => handleSorterChange(state)"
        @update:filters="(state) => handleFiltersChange(state)"
      >
        <template #empty>
          <slot name="empty">{{ emptyText }}</slot>
        </template>
      </NDataTable>
    </div>

    <div v-if="showPagination" class="query-table__pagination">
      <NPagination
        :page="page"
        :page-size="pageSize"
        :item-count="total"
        :page-sizes="pageSizes"
        :page-slot="isNarrow ? 5 : 7"
        :show-size-picker="!isNarrow"
        :show-quick-jumper="!isNarrow"
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      >
        <template #prefix>
          <span v-if="!isNarrow" class="query-table__total">共 {{ total }} 条</span>
        </template>
      </NPagination>
    </div>
  </div>
</template>

<style scoped>
.query-table {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.query-table__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.query-table__toolbar--right {
  justify-content: flex-end;
}

.query-table__divider {
  margin: 0;
}

.query-table__table {
  width: 100%;
}

.query-table__naive-table {
  width: 100%;
}

/* 跟随父容器高度时，表体占满剩余空间并在内部滚动 */
.query-table--fit-height {
  flex: 1;
  min-height: 0;
}

.query-table--fit-height .query-table__table {
  flex: 1;
  min-height: 160px;
  overflow: hidden;
}

.query-table--fit-height .query-table__naive-table {
  height: 100%;
}

.query-table__pagination {
  display: flex;
  justify-content: flex-end;
}

.query-table__total {
  font-size: 13px;
  color: var(--vc-color-text-secondary);
}

@media (max-width: 768px) {
  .query-table {
    gap: 12px;
  }

  .query-table__pagination {
    justify-content: center;
  }
}
</style>
