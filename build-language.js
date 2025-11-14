#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 构建中文语言包
function buildChineseLanguagePack() {
  console.log('🔨 开始构建中文语言包...');

  // 验证语言包
  console.log('🔍 验证语言包完整性...');
  const { execSync } = require('child_process');
  try {
    execSync('node validate-language.js', { stdio: 'inherit' });
  } catch (error) {
    console.error('❌ 语言包验证失败，构建停止');
    process.exit(1);
  }

  // 优化中文语言包
  console.log('⚡ 优化语言包...');
  const zhCNPath = path.join(__dirname, 'packages/frontend/@n8n/i18n/src/locales/zh-CN.json');
  const zhCNContent = JSON.parse(fs.readFileSync(zhCNPath, 'utf8'));

  // 压缩空白字符以减小文件大小
  const optimizedContent = JSON.stringify(zhCNContent, null, 0);
  fs.writeFileSync(zhCNPath, optimizedContent, 'utf8');

  console.log('✅ 中文语言包构建完成！');
  console.log(`📦 语言包大小: ${Math.round(fs.statSync(zhCNPath).size / 1024)}KB`);

  return true;
}

// 执行构建
if (buildChineseLanguagePack()) {
  console.log('\n🎉 构建成功！现在可以提交中文语言包了。');
}
