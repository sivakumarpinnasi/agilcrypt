import { CryptoRule } from '../types.js';
import { jsTsRules } from './jsTsRules.js';
import { pythonRules } from './pythonRules.js';
import { javaGoCsharpRules } from './javaGoCsharpRules.js';
import { configCertRules } from './configCertRules.js';

export const allRules: CryptoRule[] = [
  ...jsTsRules,
  ...pythonRules,
  ...javaGoCsharpRules,
  ...configCertRules
];

export { jsTsRules, pythonRules, javaGoCsharpRules, configCertRules };
