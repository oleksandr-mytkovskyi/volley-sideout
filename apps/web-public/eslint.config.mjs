import nextVitals from 'eslint-config-next/core-web-vitals';
import baseConfig from '../../eslint.config.mjs';

const eslintConfig = [...nextVitals, ...baseConfig];

export default eslintConfig;
