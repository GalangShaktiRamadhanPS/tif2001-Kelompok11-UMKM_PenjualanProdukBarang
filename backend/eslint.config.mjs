import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules', 'data'] },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: globals.node,
    },
    rules: {
      ...js.configs.recommended.rules,
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // server.js is the process entry point: its startup message and the
    // local-only password-reset link are intentional operational output.
    files: ['src/server.js'],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error', 'info', 'log'] }],
    },
  },
];
