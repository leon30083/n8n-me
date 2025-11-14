#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// 术语对照表
const translations = {
  // 基础操作
  "cancel": "取消",
  "save": "保存",
  "add": "添加",
  "delete": "删除",
  "edit": "编辑",
  "close": "关闭",
  "open": "打开",
  "clear": "清除",
  "apply": "应用",
  "reset": "重置",
  "submit": "提交",
  "update": "更新",
  "create": "创建",
  "remove": "移除",
  "copy": "复制",
  "move": "移动",
  "rename": "重命名",

  // 状态和类型
  "enabled": "启用",
  "disabled": "禁用",
  "active": "活跃",
  "inactive": "非活跃",
  "success": "成功",
  "error": "错误",
  "warning": "警告",
  "info": "信息",
  "loading": "加载中",
  "processing": "处理中",
  "completed": "已完成",
  "failed": "失败",

  // 用户和权限
  "user": "用户",
  "admin": "管理员",
  "editor": "编辑者",
  "viewer": "查看者",
  "role": "角色",
  "permission": "权限",
  "owner": "所有者",

  // 核心概念
  "workflow": "工作流",
  "node": "节点",
  "trigger": "触发器",
  "execution": "执行",
  "connection": "连接",
  "credential": "凭据",
  "parameter": "参数",
  "value": "值",
  "field": "字段",
  "property": "属性",
  "option": "选项",
  "setting": "设置",
  "configuration": "配置",

  // 界面元素
  "name": "名称",
  "description": "描述",
  "type": "类型",
  "status": "状态",
  "title": "标题",
  "content": "内容",
  "message": "消息",
  "comment": "注释",
  "note": "备注",
  "tag": "标签",

  // 时间和数量
  "date": "日期",
  "time": "时间",
  "duration": "持续时间",
  "count": "计数",
  "total": "总计",
  "size": "大小",
  "length": "长度",
  "width": "宽度",
  "height": "高度",

  // 通用短语
  "yes": "是",
  "no": "否",
  "true": "真",
  "false": "假",
  "all": "全部",
  "none": "无",
  "any": "任何",
  "other": "其他",
  "select": "选择",
  "search": "搜索",
  "filter": "筛选",
  "sort": "排序",
  "export": "导出",
  "import": "导入",
  "download": "下载",
  "upload": "上传",

  // 界面区域
  "sidebar": "侧边栏",
  "header": "头部",
  "footer": "底部",
  "menu": "菜单",
  "toolbar": "工具栏",
  "panel": "面板",
  "dialog": "对话框",
  "modal": "模态框",
  "tooltip": "工具提示",
  "breadcrumb": "面包屑导航",

  // 操作相关
  "start": "开始",
  "stop": "停止",
  "pause": "暂停",
  "resume": "恢复",
  "retry": "重试",
  "skip": "跳过",
  "next": "下一步",
  "previous": "上一步",
  "finish": "完成",
  "back": "返回",
  "continue": "继续",
  "confirm": "确认",
  "cancel": "取消"
};

// 递归翻译JSON对象
function translateJson(obj, depth = 0, maxDepth = 10) {
  if (depth > maxDepth) {
    console.warn(`达到最大递归深度 ${maxDepth}，停止翻译`);
    return obj;
  }

  if (typeof obj === 'string') {
    // 直接翻译字符串
    return translations[obj.toLowerCase()] || obj;
  }

  if (Array.isArray(obj)) {
    // 处理数组
    return obj.map(item => translateJson(item, depth + 1, maxDepth));
  }

  if (obj && typeof obj === 'object') {
    // 处理对象
    const translated = {};
    for (const [key, value] of Object.entries(obj)) {
      // 翻译值
      translated[key] = translateJson(value, depth + 1, maxDepth);
    }
    return translated;
  }

  // 其他类型直接返回
  return obj;
}

// 主翻译函数
function translateLanguagePack(inputFile, outputFile) {
  console.log('开始翻译n8n中文语言包...');

  try {
    // 读取原始文件
    const originalContent = fs.readFileSync(inputFile, 'utf8');
    const jsonData = JSON.parse(originalContent);

    console.log(`原始文件包含 ${JSON.stringify(jsonData).length} 个字符`);

    // 执行翻译
    const translatedData = translateJson(jsonData);

    // 确保目录存在
    const outputDir = path.dirname(outputFile);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // 写入翻译后的文件
    fs.writeFileSync(outputFile, JSON.stringify(translatedData, null, 2), 'utf8');

    console.log(`翻译完成！输出文件：${outputFile}`);
    console.log(`翻译后文件大小：${fs.statSync(outputFile).size} 字节`);

    // 统计翻译情况
    const original = JSON.stringify(jsonData, null, 2);
    const translated = JSON.stringify(translatedData, null, 2);
    console.log(`字符数变化：${original.length} -> ${translated.length}`);

    return true;
  } catch (error) {
    console.error('翻译过程中出现错误：', error);
    return false;
  }
}

// 执行翻译
const inputFile = path.join(__dirname, 'packages/frontend/@n8n/i18n/src/locales/zh-CN.json');
const outputFile = path.join(__dirname, 'packages/frontend/@n8n/i18n/src/locales/zh-CN.json');

if (translateLanguagePack(inputFile, outputFile)) {
  console.log('\n🎉 中文语言包核心翻译完成！');
  console.log('\n📋 接下来的步骤：');
  console.log('1. 检查翻译质量');
  console.log('2. 手动优化不准确的翻译');
  console.log('3. 测试语言包功能');
  console.log('4. 提交到仓库');
} else {
  console.log('\n❌ 翻译失败，请检查错误信息');
}