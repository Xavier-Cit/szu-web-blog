import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import prettierConfig from 'eslint-config-prettier'

// ESLint 9 扁平配置（负责人：C）
// 分工约定：类型正确性由 `npm run typecheck`（tsc --noEmit）负责，
// 本文件只负责语法规范、Hooks 规则与 React 约定，避免两套工具重复报同一类问题。
export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', '*.tsbuildinfo'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // Hooks 调用顺序与依赖完整性
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Vite 热更新要求组件文件只导出组件
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // 契约要求：禁止用 any 绕过类型
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['*.config.js', 'eslint.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
  // 必须放在最后：关闭与 Prettier 冲突的格式类规则
  prettierConfig,
)
