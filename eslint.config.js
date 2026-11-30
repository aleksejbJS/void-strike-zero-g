// ESLint 9 flat config: the rules of the former .eslintrc.json, unchanged in intent.
// Rules that already had violations when the gate was introduced are warnings for now
// (see docs/plans/2026-11-30-quality-gate-spec.md); turn them back into errors one by one.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

/**
 * Preset rules that already had violations when lint was switched on, with their current count.
 * Cleared since (now errors): no-floating-promises, no-misused-promises (0.5.4).
 * Counts dropped sharply in 0.5.6: with React types and strict mode most values are no longer `any`.
 */
const BASELINE_VIOLATIONS = {
  '@typescript-eslint/no-unsafe-member-access': 251,
  '@typescript-eslint/no-unsafe-call': 58,
  '@typescript-eslint/no-unsafe-assignment': 137,
  '@typescript-eslint/no-unnecessary-type-assertion': 51,
  '@typescript-eslint/no-unsafe-argument': 174,
  '@typescript-eslint/no-unsafe-return': 21,
  '@typescript-eslint/require-await': 105,
  '@typescript-eslint/unbound-method': 54,
  '@typescript-eslint/no-base-to-string': 13,
  '@typescript-eslint/no-unsafe-enum-comparison': 5,
  '@typescript-eslint/prefer-promise-reject-errors': 2,
  'no-control-regex': 1,
};

export default tseslint.config(
  { ignores: ['dist/**', 'server/**', '.claude/**', 'public/**', 'scripts/**', 'art/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { react, 'react-hooks': reactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/prefer-nullish-coalescing': 'warn',
      '@typescript-eslint/prefer-optional-chain': 'warn',
      'prefer-const': 'warn',
      'no-var': 'error',
      // Violations that existed on 2026-11-30 (counts then). Errors again once their count reaches zero.
      ...Object.fromEntries(Object.entries(BASELINE_VIOLATIONS).map(([rule]) => [rule, 'warn'])),
    },
  },
);
