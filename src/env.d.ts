/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 当前启用的 UI 组件库，默认 element-plus */
  readonly VITE_UI_LIBRARY?: 'element-plus' | 'ant-design-vue'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
