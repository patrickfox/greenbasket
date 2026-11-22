import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';

// Files under variants/*/inaccessible/ are intentionally inaccessible teaching
// examples. Their a11y lint failures are the point, so jsx-a11y is switched off
// there instead of suppressed line by line.
const jsxA11yOff = Object.fromEntries(
  Object.keys(jsxA11y.rules).map((rule) => [`jsx-a11y/${rule}`, 'off']),
);

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    files: ['src/**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // TODO(phase 3): placeholder href="#" links get real routes once the
      // category and product pages exist. Then set this back to 'error'.
      'jsx-a11y/anchor-is-valid': 'warn',
    },
  },
  {
    files: ['src/variants/*/inaccessible/**/*.tsx'],
    rules: jsxA11yOff,
  },
);
