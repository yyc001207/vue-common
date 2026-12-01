export type VcButtonType = 'primary' | 'default' | 'danger' | 'text'

export type VcButtonSize = 'small' | 'default' | 'large'

/** VcButton 对外统一入参，两套 UI 实现必须保持一致 */
export interface VcButtonProps {
  /** 按钮风格 */
  type?: VcButtonType
  /** 按钮尺寸 */
  size?: VcButtonSize
  /** 是否禁用 */
  disabled?: boolean
  /** 是否加载中 */
  loading?: boolean
  /** 是否占满父容器宽度 */
  block?: boolean
}
