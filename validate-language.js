#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 验证中文语言包
function validateChineseLanguagePack() {
  const zhCNPath = path.join(__dirname, 'packages/frontend/@n8n/i18n/src/locales/zh-CN.json');
  const enPath = path.join(__dirname, 'packages/frontend/@n8n/i18n/src/locales/en.json');

  if (!fs.existsSync(zhCNPath)) {
    console.error('❌ 中文语言包文件不存在');
    return false;
  }

  const zhCNContent = JSON.parse(fs.readFileSync(zhCNPath, 'utf8'));
  const enContent = JSON.parse(fs.readFileSync(enPath, 'utf8'));

  // 检查结构一致性
  const zhCNKeys = Object.keys(flattenObject(zhCNContent)).sort();
  const enKeys = Object.keys(flattenObject(enContent)).sort();

  const missingKeys = enKeys.filter(key => !zhCNKeys.includes(key));
  const extraKeys = zhCNKeys.filter(key => !enKeys.includes(key));

  console.log(`📊 语言包验证结果:
   - 中文语言包条目: ${zhCNKeys.length}
   - 英文语言包条目: ${enKeys.length}
   - 翻译覆盖率: ${((zhCNKeys.length / enKeys.length) * 100).toFixed(1)}%`);

  if (missingKeys.length > 0) {
    console.log(`\n⚠️  缺失的翻译 (${missingKeys.length}):\n${missingKeys.slice(0, 10).join('\n')}${missingKeys.length > 10 ? '\n...' : ''}`);
  }

  if (extraKeys.length > 0) {
    console.log(`\n⚠️  多余的翻译 (${extraKeys.length}):\n${extraKeys.slice(0, 10).join('\n')}${extraKeys.length > 10 ? '\n...' : ''}`);
  }

  return missingKeys.length === 0 && extraKeys.length === 0;
}

// 扁平化JSON对象用于比较
function flattenObject(obj, prefix = '') {
  return Object.keys(obj).reduce((acc, k) => {
    const pre = prefix.length ? prefix + '.' : '';
    if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
      Object.assign(acc, flattenObject(obj[k], pre + k));
    } else {
      acc[pre + k] = obj[k];
    }
    return acc;
  }, {});
}

// 执行验证
if (validateChineseLanguagePack()) {
  console.log('\n✅ 中文语言包验证通过！');
  process.exit(0);
} else {
  console.log('\n❌ 中文语言包验证失败，请检查上述问题');
  process.exit(1);
}
