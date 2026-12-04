<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:43:04
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts" generic="Row extends object">
import { Divider, Pagination, Table } from 'ant-design-vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { TableColumnsType, TableProps } from 'ant-design-vue'
import SearchFormAnt from '../SearchForm/SearchForm.ant.vue'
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

defineOptions({ name: 'QueryTableAnt' })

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
const isNarrow = ref(false)
const tableWrapRef = ref<HTMLElement | null>(null)
/** 跟随父容器时的表体滚动高度，未开启 fitHeight 时为 undefined */
const tableScrollY = ref<number>()
/** 树形数据展开的行主键，defaultExpandAll 时在数据加载后同步 */
const expandedRowKeys = ref<(string | number)[]>([])
let tableResizeObserver: ResizeObserver | null = null

/** 固定表头并保留横向滚动，y 未设置时表体自然展开 */
const tableScroll = computed(() => ({
  x: 'max-content' as const,
  y: tableScrollY.value,
}))

/** 把外部列配置转换为 Ant Design Vue 的列定义，排序与筛选均交给服务端 */
const antColumns = computed<TableColumnsType<Row>>(() =>
  props.columns.map((column) => ({
    key: column.key,
    dataIndex: column.dataIndex ?? column.key,
    title: column.title,
    width: column.width,
    minWidth: column.minWidth,
    align: column.align,
    fixed: column.fixed,
    ellipsis: column.ellipsis,
    sorter: column.sortable === true,
    filters: column.filters,
    filterMultiple: column.filterMultiple ?? false,
    filteredValue: column.filters ? filters.value[column.key] ?? [] : undefined,
  })),
)

/** 行选择配置，selectable 为 false 时不渲染选择列 */
const rowSelection = computed<TableProps<Row>['rowSelection']>(() => {
  if (!props.selectable) return undefined
  return {
    selectedRowKeys: selectedKeys.value,
    preserveSelectedRowKeys: true,
    fixed: true,
    onChange(keys, rows) {
      selectedKeys.value = [...keys]
      emit('selection-change', rows)
    },
  }
})

/** 窄屏下隐藏每页条数、快速跳转与总条数，避免分页控件溢出 */
const paginationConfig = computed(() => ({
  showSizeChanger: !isNarrow.value,
  showQuickJumper: !isNarrow.value,
  showLessItems: isNarrow.value,
}))

/** 工具栏类名，由 toolbarAlign 控制左右对齐 */
const toolbarClass = computed(() => [
  'query-table__toolbar',
  `query-table__toolbar--${props.toolbarAlign}`,
])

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
function handleExpandedRowsChange(keys: (string | number)[]) {
  expandedRowKeys.value = [...keys]
}

/** 按容器真实高度减去表头高度设置表体滚动区域，表头固定 */
function syncTableHeight() {
  const wrap = tableWrapRef.value
  if (!props.fitHeight || !wrap) {
    tableScrollY.value = undefined
    return
  }
  const header = wrap.querySelector<HTMLElement>('.ant-table-thead')
  const headerHeight = header?.getBoundingClientRect().height ?? 0
  const height = Math.floor(wrap.getBoundingClientRect().height) - Math.round(headerHeight)
  tableScrollY.value = height > 0 ? height : undefined
}

/** 监听表格容器尺寸变化，窗口或布局变化时实时更新滚动高度 */
function observeTableSize() {
  tableResizeObserver?.disconnect()
  tableResizeObserver = null
  if (!props.fitHeight) {
    syncTableHeight()
    return
  }
  const wrap = tableWrapRef.value
  if (!wrap) return
  tableResizeObserver = new ResizeObserver(syncTableHeight)
  tableResizeObserver.observe(wrap)
  syncTableHeight()
}

watch(
  () => props.fitHeight,
  () => {
    observeTableSize()
  },
)

watch(tableScrollY, () => {
  void nextTick(syncTableHeight)
})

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
 * 判断两次筛选状态是否一致，避免 Ant Design Vue 在排序时重复触发筛选事件。
 *
 * @param left 上一次筛选状态
 * @param right 本次筛选状态
 * @returns 是否一致
 */
function isSameFilters(left: Record<string, string[]>, right: Record<string, string[]>) {
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  if (leftKeys.length !== rightKeys.length) return false
  return leftKeys.every((key) => {
    const leftValues = left[key] ?? []
    const rightValues = right[key] ?? []
    return (
      leftValues.length === rightValues.length
      && leftValues.every((value) => rightValues.includes(value))
    )
  })
}

/**
 * 判断两次排序状态是否一致。
 *
 * @param left 上一次排序状态
 * @param right 本次排序状态
 * @returns 是否一致
 */
function isSameSort(left: QueryTableSort | undefined, right: QueryTableSort | undefined) {
  if (!left || !right) return left === right
  return left.field === right.field && left.order === right.order
}

/** Ant Design Vue 的排序与筛选统一通过 change 事件回传，这里按差异分发事件 */
function handleTableChange(
  _pagination: Parameters<NonNullable<TableProps<Row>['onChange']>>[0],
  nextFilters: Parameters<NonNullable<TableProps<Row>['onChange']>>[1],
  sorter: Parameters<NonNullable<TableProps<Row>['onChange']>>[2],
) {
  const filterState: Record<string, string[]> = {}
  Object.entries(nextFilters).forEach(([key, values]) => {
    if (!values || values.length === 0) return
    filterState[key] = values.map((value) => String(value))
  })
  const filterChanged = !isSameFilters(filters.value, filterState)
  filters.value = filterState
  if (filterChanged) {
    syncSearchFromFilters(filterState)
  }

  const sorterResult = Array.isArray(sorter) ? sorter[0] : sorter
  const field = sorterResult?.columnKey
    ?? (Array.isArray(sorterResult?.field) ? sorterResult.field[0] : sorterResult?.field)
  const nextSort: QueryTableSort | undefined =
    sorterResult?.order && field !== undefined && field !== null
      ? {
          field: String(field),
          order: sorterResult.order === 'ascend' ? 'asc' : 'desc',
        }
      : undefined
  const sortChanged = !isSameSort(sort.value, nextSort)
  sort.value = nextSort

  if (!filterChanged && !sortChanged) return
  page.value = 1
  scheduleQuery()
  if (sortChanged) emit('sort-change', buildParams())
  if (filterChanged) emit('filter-change', buildParams())
}

/**
 * 页码变化。
 *
 * @param nextPage 目标页码
 * @param nextSize 当前每页条数
 */
function handlePageChange(nextPage: number, nextSize: number) {
  page.value = nextPage
  pageSize.value = nextSize
  scheduleQuery()
  emit('page-change', buildParams())
}

/**
 * 每页条数变化，回到第一页。
 *
 * @param _current 切换条数后的当前页，组件统一回到第一页
 * @param nextSize 目标每页条数
 */
function handlePageSizeChange(_current: number, nextSize: number) {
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

let narrowQuery: MediaQueryList | null = null

onMounted(() => {
  narrowQuery = window.matchMedia('(max-width: 768px)')
  handleNarrowChange(narrowQuery)
  narrowQuery.addEventListener('change', handleNarrowChange)
  observeTableSize()
  void fetchData()
})

onBeforeUnmount(() => {
  cancelPendingQuery()
  tableResizeObserver?.disconnect()
  tableResizeObserver = null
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
      <SearchFormAnt
        v-model="searchValues"
        :fields="fields"
        :columns="searchColumns"
        :label-width="labelWidth"
        @search="handleSearch"
        @reset="handleSearchReset"
      />
    </div>

    <Divider v-if="showSearch && fields.length > 0" class="query-table__divider" />

    <div v-if="$slots.toolbar" :class="toolbarClass">
      <slot name="toolbar" />
    </div>

    <Divider v-if="$slots.toolbar" class="query-table__divider" />

    <div ref="tableWrapRef" class="query-table__table">
      <Table
        :columns="antColumns"
        :data-source="list"
        :row-key="rowKey"
        :children-column-name="childrenKey"
        :expanded-row-keys="tree ? expandedRowKeys : undefined"
        :indent-size="tree ? treeIndent : undefined"
        :loading="loading"
        :bordered="border"
        :pagination="false"
        :row-selection="rowSelection"
        :scroll="tableScroll"
        @change="handleTableChange"
        @expanded-rows-change="handleExpandedRowsChange"
      >
        <template #bodyCell="{ column, record, index, text }">
          <slot
            v-if="column && $slots[`cell-${String(column.key)}`]"
            :name="`cell-${String(column.key)}`"
            :row="record"
            :index="index"
          />
          <template v-else>{{ text }}</template>
        </template>

        <template #emptyText>
          <slot name="empty">{{ emptyText }}</slot>
        </template>
      </Table>
    </div>

    <div v-if="showPagination" class="query-table__pagination">
      <Pagination
        :current="page"
        :page-size="pageSize"
        :total="total"
        :page-size-options="pageSizes"
        :show-total="(value: number) => `共 ${value} 条`"
        :show-size-changer="paginationConfig.showSizeChanger"
        :show-quick-jumper="paginationConfig.showQuickJumper"
        :show-less-items="paginationConfig.showLessItems"
        responsive
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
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
  border-top-color: rgba(5, 5, 5, 0.04);
}

.query-table__table {
  width: 100%;
  overflow-x: auto;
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

.query-table__pagination {
  display: flex;
  justify-content: flex-end;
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
