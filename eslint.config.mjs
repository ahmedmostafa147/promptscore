import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'coverage/**', '.agents/**'] },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      // `console.log` is noise in production; warnings and errors are signal.
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
];

export default config;
