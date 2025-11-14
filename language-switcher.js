#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 创建语言切换功能
function createLanguageSwitcher() {
  const i18nPath = path.join(__dirname, 'packages/frontend/@n8n/i18n/src');
  const typesPath = path.join(i18nPath, 'types.ts');

  // 更新类型定义以支持中文
  const typesContent = `import type { MessageFunction, TranslateResult } from '@intlify/core-base';

export interface LocaleMessages {
	[key: string]: string | LocaleMessages | MessageFunction;
}

export interface BaseTextKey extends string {}

export interface INodeTranslationHeaders {
	description: string;
	displayName: string;
	documentationUrl?: string;
	group: string[]; // groups the node appears in in node menu
	name: string;
	nameDefault: string;
	version: number;
}

export interface INodeTranslation {
	[displayName: string]: {
		displayName: string;
		description: string;
		group: string[];
		[name: string]: string;
	};
}

export type SupportedLocale = 'en' | 'zh-CN';

export type LocaleData = Record<SupportedLocale, LocaleMessages>;
`;

  // 写入更新的类型定义
  fs.writeFileSync(typesPath, typesContent, 'utf8');
  console.log('✓ 更新类型定义以支持中文语言');

  // 创建语言切换组件配置
  const languageConfig = {
    supportedLanguages: [
      {
        code: 'en',
        name: 'English',
        flag: '🇺🇸'
      },
      {
        code: 'zh-CN',
        name: '简体中文',
        flag: '🇨🇳'
      }
    ],
    defaultLanguage: 'zh-CN',
    fallbackLanguage: 'en'
  };

  const configPath = path.join(__dirname, 'language-config.json');
  fs.writeFileSync(configPath, JSON.stringify(languageConfig, null, 2), 'utf8');
  console.log('✓ 创建语言配置文件');

  return languageConfig;
}

// 创建语言包验证器
function createLanguageValidator() {
  const validatorCode = `#!/usr/bin/env node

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

  console.log(\`📊 语言包验证结果:
   - 中文语言包条目: \${zhCNKeys.length}
   - 英文语言包条目: \${enKeys.length}
   - 翻译覆盖率: \${((zhCNKeys.length / enKeys.length) * 100).toFixed(1)}%\`);

  if (missingKeys.length > 0) {
    console.log(\`\\n⚠️  缺失的翻译 (\${missingKeys.length}):\\n\${missingKeys.slice(0, 10).join('\\n')}\${missingKeys.length > 10 ? '\\n...' : ''}\`);
  }

  if (extraKeys.length > 0) {
    console.log(\`\\n⚠️  多余的翻译 (\${extraKeys.length}):\\n\${extraKeys.slice(0, 10).join('\\n')}\${extraKeys.length > 10 ? '\\n...' : ''}\`);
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
  console.log('\\n✅ 中文语言包验证通过！');
  process.exit(0);
} else {
  console.log('\\n❌ 中文语言包验证失败，请检查上述问题');
  process.exit(1);
}
`;

  const validatorPath = path.join(__dirname, 'validate-language.js');
  fs.writeFileSync(validatorPath, validatorCode, 'utf8');
  console.log('✓ 创建语言包验证器');

  return validatorPath;
}

// 创建构建脚本
function createBuildScript() {
  const buildScript = `#!/usr/bin/env node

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
  console.log(\`📦 语言包大小: \${Math.round(fs.statSync(zhCNPath).size / 1024)}KB\`);

  return true;
}

// 执行构建
if (buildChineseLanguagePack()) {
  console.log('\\n🎉 构建成功！现在可以提交中文语言包了。');
}
`;

  const buildPath = path.join(__dirname, 'build-language.js');
  fs.writeFileSync(buildPath, buildScript, 'utf8');
  console.log('✓ 创建构建脚本');

  return buildPath;
}

// 执行所有创建步骤
console.log('🚀 创建n8n中文语言包工具...');

const languageConfig = createLanguageSwitcher();
const validatorPath = createLanguageValidator();
const buildPath = createBuildScript();

console.log('\\n📋 创建的工具:');
console.log('  - 语言配置文件');
console.log('  - 类型定义更新');
console.log('  - 语言包验证器');
console.log('  - 构建脚本');

console.log('\\n🔧 下一步操作:');
console.log('  1. 运行验证: node validate-language.js');
console.log('  2. 运行构建: node build-language.js');
console.log('  3. 测试语言包功能');
console.log('  4. 提交到仓库');
console.log('  5. 创建Pull Request到n8n官方仓库');

console.log('\\n🎯 工具使用说明:');
console.log(`  - 支持的语言: ${languageConfig.supportedLanguages.map(l => l.name).join(', ')}`);
console.log(`  - 默认语言: ${languageConfig.defaultLanguage}`);
console.log(`  - 回退语言: ${languageConfig.fallbackLanguage}`);

process.exit(0);