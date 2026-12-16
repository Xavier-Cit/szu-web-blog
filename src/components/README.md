# 公共组件目录

负责人：C。所有组件使用 **CSS Modules + `src/styles/variables.css` 中的变量**，不允许在组件里写死色值。

## 组件清单

| 组件 | 用途 | 关键约定 |
| --- | --- | --- |
| `Loading` | 转圈加载提示，支持 `block` 撑满容器 | 带 `role="status"`，读屏可感知 |
| `Skeleton` | 列表首屏骨架占位 | 纯装饰，对读屏隐藏，避免页面高度跳动 |
| `Empty` | 请求成功但无数据 | 契约要求空数据走空状态，不能当错误 |
| `ErrorState` | `status === 'error'` 时展示，带「重试」 | 只在 error 态使用，禁止用 `data === null` 判断失败 |
| `Modal` | 通用弹窗 | Esc 关闭、点击遮罩关闭、焦点移入并归还、锁定背景滚动 |
| `ToastProvider` + `useToast` | 全局轻提示 | 需在 `AppProviders` 挂载；`showToast(msg, { variant })` |

## 使用示例

```tsx
import Modal from '../../components/Modal'
import { useToast } from '../../components/useToast'

const { showToast } = useToast()

showToast('已保存', { variant: 'success' })

<Modal open={open} title="确认删除" onClose={() => setOpen(false)} footer={<>…</>}>
  …
</Modal>
```

`PlaceholderPage.tsx` 由 A 提供，仅服务基础工程阶段的占位页；A、B、D 的模块逐步实现后即可不再引用，C 的四个页面已全部替换为真实实现。