# n8n 实用工作流示例

## 目录
1. [日常办公自动化](#日常办公自动化)
2. [数据处理工作流](#数据处理工作流)
3. [监控和通知](#监控和通知)
4. [集成服务](#集成服务)
5. [文件管理](#文件管理)

## 日常办公自动化

### 示例1: 每日工作日报自动化

**功能**: 每天下班前自动收集当天完成的工作并发送邮件

```yaml
工作流配置:
触发器: Schedule Trigger
- 时间: 每天 18:00
- Cron: 0 18 * * 1-5

处理节点:
1. Code 节点 - 生成本日工作报告
```javascript
const today = new Date();
const todayStr = today.toISOString().split('T')[0];

// 模拟获取今日完成任务（实际可以从任务管理系统获取）
const tasks = [
  "完成客户需求文档编写",
  "修复了3个紧急bug",
  "参加了项目评审会议",
  "代码审查了同事的PR"
];

const report = {
  date: todayStr,
  tasks: tasks,
  summary: `今天完成了 ${tasks.length} 项主要工作`,
  nextDay: "明天计划开始新功能开发"
};

return [{
  json: report
}];
```

2. Email 节点 - 发送日报
- 收件人: manager@company.com
- 主题: 工作日报 - {{ $json.date }}
- 内容:
  ```
  日期: {{ $json.date }}

  今日完成工作:
  {{ $json.tasks.map((task, index) => `${index + 1}. ${task}`).join('\n') }}

  总结: {{ $json.summary }}

  明日计划: {{ $json.nextDay }}
  ```
```

### 示例2: 会议提醒系统

**功能**: 重要会议前15分钟发送提醒

```yaml
触发器: Schedule Trigger
- 时间: 每5分钟检查一次
- Cron: */5 * * * *

处理流程:
1. Code 节点 - 检查即将开始的会议
```javascript
const now = new Date();
const soon = new Date(now.getTime() + 15 * 60000); // 15分钟后

// 模拟会议数据（实际可以从日历API获取）
const meetings = [
  {
    title: "项目评审会",
    time: "14:30",
    attendees: ["张三", "李四", "王五"],
    location: "会议室A",
    reminder: "记得带上项目文档"
  }
];

// 检查是否有会议在15分钟内开始
const upcomingMeeting = meetings.find(meeting => {
  const meetingTime = new Date();
  const [hours, minutes] = meeting.time.split(':');
  meetingTime.setHours(parseInt(hours), parseInt(minutes));

  const timeDiff = meetingTime.getTime() - now.getTime();
  return timeDiff > 0 && timeDiff <= 15 * 60000;
});

if (upcomingMeeting) {
  return [{ json: upcomingMeeting }];
} else {
  return [];
}
```

2. IF 节点 - 判断是否有会议提醒
- 条件: {{ $json.title }} 存在

3. Email 节点 - 发送会议提醒
- 主题: 会议提醒：{{ $json.title }}
- 内容:
  ```
  会议提醒！

  会议标题: {{ $json.title }}
  开始时间: {{ $json.time }}
  会议地点: {{ $json.location }}
  参会人员: {{ $json.attendees.join(', ') }}
  备注: {{ $json.reminder }}
  ```
```

## 数据处理工作流

### 示例3: 数据清洗和转换

**功能**: 从CSV文件读取数据，进行清洗和格式转换

```yaml
触发器: Manual Trigger

处理流程:
1. Read Binary File 节点 - 读取CSV文件
- 文件路径: /path/to/data.csv

2. Code 节点 - 数据清洗和转换
```javascript
const csvData = $input.first().json.data;
const lines = csvData.split('\n');
const headers = lines[0].split(',');

const cleanedData = lines.slice(1)
  .filter(line => line.trim() !== '')  // 移除空行
  .map(line => {
    const values = line.split(',');
    const obj = {};

    headers.forEach((header, index) => {
      let value = values[index] || '';

      // 数据清洗规则
      if (header === 'email') {
        value = value.trim().toLowerCase();
      } else if (header === 'phone') {
        value = value.replace(/\D/g, ''); // 只保留数字
      } else if (header === 'age') {
        value = parseInt(value) || 0;
      }

      obj[header] = value;
    });

    // 验证必要字段
    if (obj.email && obj.name) {
      return obj;
    }
    return null;
  })
  .filter(item => item !== null); // 移除无效数据

return cleanedData.map(item => ({ json: item }));
```

3. Set 节点 - 添加元数据
- 处理时间: {{ new Date().toISOString() }}
- 记录数量: {{ $json.length }}

4. Write Binary File 节点 - 保存清洗后的数据
- 文件名: cleaned_data_{{ $now.format('YYYY-MM-DD') }}.json
- 格式: JSON
```

### 示例4: API数据聚合分析

**功能**: 从多个API获取数据，进行聚合分析

```yaml
触发器: Schedule Trigger
- 时间: 每小时执行
- Cron: 0 * * * *

处理流程:
1. HTTP Request 节点群 - 获取各系统数据
- API1: 获取销售数据
- API2: 获取用户数据
- API3: 获取库存数据

2. Code 节点 - 数据聚合分析
```javascript
const salesData = $('Get Sales Data').first().json;
const userData = $('Get User Data').first().json;
const inventoryData = $('Get Inventory Data').first().json;

// 计算关键指标
const analysis = {
  timestamp: new Date().toISOString(),
  sales: {
    totalRevenue: salesData.reduce((sum, item) => sum + item.amount, 0),
    totalOrders: salesData.length,
    averageOrderValue: salesData.reduce((sum, item) => sum + item.amount, 0) / salesData.length
  },
  users: {
    totalUsers: userData.length,
    activeUsers: userData.filter(user => user.status === 'active').length,
    newUsersToday: userData.filter(user => {
      const userDate = new Date(user.created_at).toDateString();
      return userDate === new Date().toDateString();
    }).length
  },
  inventory: {
    totalProducts: inventoryData.length,
    lowStockItems: inventoryData.filter(item => item.quantity < 10).length,
    outOfStockItems: inventoryData.filter(item => item.quantity === 0).length
  }
};

// 生成建议
analysis.recommendations = [];
if (analysis.inventory.lowStockItems > 0) {
  analysis.recommendations.push(`有 ${analysis.inventory.lowStockItems} 个商品库存不足，建议及时补货`);
}
if (analysis.users.activeUsers / analysis.users.totalUsers < 0.5) {
  analysis.recommendations.push('用户活跃度较低，建议增加用户激励措施');
}

return [{ json: analysis }];
```

3. IF 节点 - 判断是否需要发送警报
- 条件: {{ $json.recommendations.length }} > 0

4. Email 节点 - 发送分析报告
- 主题: 数据分析报告 - {{ $json.timestamp }}
- 内容:
  ```
  数据分析报告

  销售数据:
  - 总收入: ¥{{ $json.sales.totalRevenue.toFixed(2) }}
  - 订单数量: {{ $json.sales.totalOrders }}
  - 平均客单价: ¥{{ $json.sales.averageOrderValue.toFixed(2) }}

  用户数据:
  - 总用户数: {{ $json.users.totalUsers }}
  - 活跃用户数: {{ $json.users.activeUsers }}
  - 今日新增: {{ $json.users.newUsersToday }}

  库存状态:
  - 商品总数: {{ $json.inventory.totalProducts }}
  - 库存不足: {{ $json.inventory.lowStockItems }}
  - 缺货商品: {{ $json.inventory.outOfStockItems }}

  建议:
  {{ $json.recommendations.join('\n') }}
  ```
```

## 监控和通知

### 示例5: 系统健康监控

**功能**: 监控系统关键指标，异常时发送警报

```yaml
触发器: Schedule Trigger
- 时间: 每5分钟检查
- Cron: */5 * * * *

处理流程:
1. HTTP Request 节点群 - 系统健康检查
- CPU使用率检查
- 内存使用率检查
- 磁盘空间检查
- 网络延迟检查

2. Code 节点 - 健康状态评估
```javascript
const cpuUsage = $('CPU Check').first().json.usage;
const memoryUsage = $('Memory Check').first().json.usage;
const diskUsage = $('Disk Check').first().json.usage;
const networkLatency = $('Network Check').first().json.latency;

// 健康评分计算
let healthScore = 100;
let issues = [];

if (cpuUsage > 80) {
  healthScore -= 30;
  issues.push(`CPU使用率过高: ${cpuUsage}%`);
}

if (memoryUsage > 85) {
  healthScore -= 25;
  issues.push(`内存使用率过高: ${memoryUsage}%`);
}

if (diskUsage > 90) {
  healthScore -= 20;
  issues.push(`磁盘空间不足: ${diskUsage}%`);
}

if (networkLatency > 1000) {
  healthScore -= 15;
  issues.push(`网络延迟过高: ${networkLatency}ms`);
}

const healthStatus = {
  timestamp: new Date().toISOString(),
  score: Math.max(0, healthScore),
  status: healthScore >= 70 ? 'healthy' : healthScore >= 50 ? 'warning' : 'critical',
  metrics: {
    cpu: cpuUsage,
    memory: memoryUsage,
    disk: diskUsage,
    network: networkLatency
  },
  issues: issues
};

return [{ json: healthStatus }];
```

3. Switch 节点 - 根据健康状态分流
- 路由1: status == 'critical' → 立即通知
- 路由2: status == 'warning' → 延迟通知
- 路由3: status == 'healthy' → 记录日志

4. 通知节点群:
- Slack节点: 发送到运维频道
- Email节点: 发送给管理员
- Webhook节点: 调用告警系统API
```

## 集成服务

### 示例6: GitHub 自动化工作流

**功能**: 监控GitHub仓库变化，自动通知团队

```yaml
触发器: Webhook
- 路径: /github-webhook
- HTTP Method: POST

处理流程:
1. IF 节点 - 判断事件类型
- 条件1: {{ $json.action }} == 'opened' (新PR)
- 条件2: {{ $json.action }} == 'closed' (PR关闭)
- 条件3: {{ $json.ref }} == 'refs/heads/main' (主分支推送)

2. Code 节点 - 格式化消息
```javascript
const event = $json;
let message = '';
let channel = '#general';

switch (true) {
  case event.action === 'opened' && event.pull_request:
    const pr = event.pull_request;
    message = `🔄 新的Pull Request: "${pr.title}"\n` +
              `作者: ${pr.user.login}\n` +
              `分支: ${pr.head.ref} → ${pr.base.ref}\n` +
              `链接: ${pr.html_url}`;
    channel = '#code-review';
    break;

  case event.action === 'closed' && event.pull_request:
    const closedPr = event.pull_request;
    const merged = closedPr.merged ? '已合并' : '已关闭';
    message = `✅ Pull Request ${merged}: "${closedPr.title}"\n` +
              `作者: ${closedPr.user.login}\n` +
              `链接: ${closedPr.html_url}`;
    channel = '#code-review';
    break;

  case event.ref && event.ref.includes('refs/heads/main'):
    const commit = event.head_commit;
    message = `🚀 主分支更新\n` +
              `提交者: ${commit.author.name}\n` +
              `消息: ${commit.message}\n` +
              `链接: ${event.repository.html_url}`;
    channel = '#deployments';
    break;
}

return [{
  json: {
    channel: channel,
    message: message
  }
}];
```

3. Slack 节点 - 发送通知
- Channel: {{ $json.channel }}
- Message: {{ $json.message }}
```

### 示例7: 客户数据同步

**功能**: 在CRM系统和邮件营销平台之间同步客户数据

```yaml
触发器: Schedule Trigger
- 时间: 每天凌晨2点
- Cron: 0 2 * * *

处理流程:
1. HTTP Request 节点 - 从CRM获取客户数据
- URL: https://api.crm.com/customers
- Headers: Authorization: Bearer {{ $credentials.crmToken }}

2. Code 节点 - 数据处理和去重
```javascript
const crmCustomers = $input.first().json.customers;

// 处理客户数据
const processedCustomers = crmCustomers.map(customer => ({
  email: customer.email.toLowerCase().trim(),
  firstName: customer.firstName,
  lastName: customer.lastName,
  phone: customer.phone ? customer.phone.replace(/\D/g, '') : '',
  tags: customer.tags || [],
  source: 'CRM',
  lastUpdated: new Date().toISOString()
}));

// 移除重复的邮箱
const uniqueCustomers = processedCustomers.filter((customer, index, self) =>
  index === self.findIndex(c => c.email === customer.email)
);

return uniqueCustomers.map(customer => ({ json: customer }));
```

3. HTTP Request 节点 - 批量更新邮件营销平台
- URL: https://api.emailservice.com/customers/batch
- Method: POST
- Body: {{ $json }}

4. Code 节点 - 生成同步报告
```javascript
const totalCustomers = $input.all().length;
const syncTime = new Date().toISOString();

const report = {
  syncTime: syncTime,
  totalSynced: totalCustomers,
  status: 'completed'
};

return [{ json: report }];
```

5. Email 节点 - 发送同步报告
- 主题: 客户数据同步完成 - {{ $json.syncTime }}
- 内容: 成功同步 {{ $json.totalSynced }} 个客户数据到邮件营销平台
```

## 文件管理

### 示例8: 文件自动备份

**功能**: 监控指定目录，自动备份新增和修改的文件

```yaml
触发器: File Trigger
- 路径: /path/to/important/files
- 事件: created, modified

处理流程:
1. Read Binary File 节点 - 读取文件内容
- 文件路径: {{ $json.path }}

2. Code 节点 - 创建备份文件信息
```javascript
const fileInfo = $json;
const now = new Date();

// 创建备份文件路径
const originalPath = fileInfo.path;
const fileName = originalPath.split('/').pop();
const timestamp = now.toISOString().replace(/[:.]/g, '-');
const backupPath = `/backups/${timestamp}_${fileName}`;

const backupInfo = {
  originalPath: originalPath,
  backupPath: backupPath,
  fileName: fileName,
  fileSize: fileInfo.size,
  backupTime: now.toISOString(),
  checksum: fileInfo.checksum || ''
};

return [{ json: backupInfo }];
```

3. Write Binary File 节点 - 保存备份文件
- 文件路径: {{ $json.backupPath }}
- 文件内容: {{ $previous.json.data }}

4. Code 节点 - 记录备份日志
```javascript
const backupInfo = $json;
const logEntry = {
  timestamp: backupInfo.backupTime,
  action: 'backup',
  originalFile: backupInfo.originalPath,
  backupFile: backupInfo.backupPath,
  size: backupInfo.fileSize
};

// 这里可以写入日志文件或数据库
return [{ json: logEntry }];
```

5. Set 节点 - 设置清理规则
- 保留天数: 30
- 最大备份数量: 100
- 清理间隔: 7天
```

### 示例9: 图片自动处理

**功能**: 监控图片文件夹，自动压缩和转换格式

```yaml
触发器: File Trigger
- 路径: /path/to/images
- 文件类型: .jpg, .jpeg, .png, .bmp
- 事件: created

处理流程:
1. IF 节点 - 判断图片类型
- 条件1: {{ $json.path }} 包含 '.jpg' 或 '.jpeg'
- 条件2: {{ $json.path }} 包含 '.png'
- 条件3: {{ $json.path }} 包含 '.bmp'

2. Code 节点 - 生成处理命令
```javascript
const filePath = $json.path;
const fileName = filePath.split('/').pop();
const fileExt = fileName.split('.').pop().toLowerCase();
const baseName = fileName.substring(0, fileName.lastIndexOf('.'));

const outputPath = `/processed/${baseName}_compressed.jpg`;
const thumbnailPath = `/processed/${baseName}_thumb.jpg`;

const commands = {
  original: filePath,
  compressed: outputPath,
  thumbnail: thumbnailPath,
  resizeCommand: `convert "${filePath}" -resize 1024x1024 -quality 85 "${outputPath}"`,
  thumbnailCommand: `convert "${filePath}" -resize 300x300 -quality 90 "${thumbnailPath}"`
};

return [{ json: commands }];
```

3. Execute Command 节点 - 执行图片处理
- 命令: {{ $json.resizeCommand }}
- 工作目录: /path/to/images

4. Execute Command 节点 - 生成缩略图
- 命令: {{ $json.thumbnailCommand }}
- 工作目录: /path/to/images

5. HTTP Request 节点 - 上传到云存储
- URL: https://api.cloudstorage.com/upload
- Method: POST
- 文件: {{ $json.compressed }}

6. Set 节点 - 记录处理结果
- 原始文件: {{ $json.original }}
- 压缩文件: {{ $json.compressed }}
- 缩略图: {{ $json.thumbnail }}
- 处理时间: {{ new Date().toISOString() }}
```

---

## 使用说明

1. 每个工作流示例都包含了完整的配置信息
2. 可以根据实际需求修改参数和逻辑
3. 建议先使用测试数据验证工作流
4. 部署前确保所有凭据和API密钥已正确配置
5. 定期检查工作流执行历史，及时处理异常

这些示例涵盖了n8n的常见使用场景，您可以根据实际需求进行调整和扩展。