# n8n 快速参考指南

## 常用命令

### 启动和停止
```bash
# 启动 n8n
npx n8n

# 指定端口启动
N8N_PORT=8080 n8n

# 后台启动
nohup n8n > n8n.log 2>&1 &

# 停止 n8n
Ctrl + C (前台运行)
kill $(ps aux | grep '[n]8n' | awk '{print $2}') (后台运行)
```

### 数据库操作
```bash
# 备份 SQLite 数据库
cp ~/.n8n/database.sqlite ~/.n8n/database_backup.sqlite

# 重置数据库（谨慎使用）
rm ~/.n8n/database.sqlite
```

## 常用节点配置速查

### HTTP Request 节点
```yaml
基本配置:
- URL: https://api.example.com/data
- Method: GET | POST | PUT | DELETE
- Headers:
    Content-Type: application/json
    Authorization: Bearer {{ $credentials.apiKey }}
- Body (POST):
    {
      "key": "value"
    }
```

### Set 节点
```yaml
设置单个值:
- Keep Only Set: true
- Values to Set:
  - Name: newName
  - Type: String | Number | Boolean | Object
  - Value: {{ $json.oldField }}

设置多个值:
- Value1: firstName -> {{ $json.name.split(' ')[0] }}
- Value2: timestamp -> {{ new Date().toISOString() }}
- Value3: isActive -> {{ $json.status === 'active' }}
```

### IF 节点
```yaml
单一条件:
- Conditions:
  - Value1: {{ $json.age }}
  - Operation: larger
  - Value2: 18

多条件:
- Combine: ALL | ANY
- Condition1: {{ $json.status }} == 'active'
- Condition2: {{ $json.score }} > 80
```

### Code 节点
```javascript
// 基础代码示例
const items = $input.all();
const processedItems = items.map(item => {
  return {
    json: {
      id: item.json.id,
      processedAt: new Date().toISOString(),
      // 处理逻辑
      result: item.json.value * 2
    }
  };
});
return processedItems;

// 数据过滤
return items.filter(item => item.json.status === 'active');

// 数据聚合
const total = items.reduce((sum, item) => sum + item.json.amount, 0);
return [{ json: { total, count: items.length } }];
```

### Schedule Trigger 节点
```yaml
Cron 表达式:
- 每5分钟: */5 * * * *
- 每小时: 0 * * * *
- 每天上午9点: 0 9 * * *
- 每周一到五上午9点: 0 9 * * 1-5
- 每月1号上午9点: 0 9 1 * *

界面选择:
- Interval: 1 hour
- Time: 09:00
- Days: Monday, Tuesday, Wednesday, Thursday, Friday
```

## 表达式速查

### 基础表达式
```javascript
// 访问数据
{{ $json.fieldName }}           // 当前节点字段
{{ $previous.json.fieldName }}   // 上一个节点字段
{{ $('nodeName').json.field }}   // 指定节点字段

// 字符串操作
{{ $json.text.toUpperCase() }}   // 转大写
{{ $json.text.toLowerCase() }}   // 转小写
{{ $json.text.split(',')[0] }}   // 分割取第一部分
{{ $json.text.length }}          // 字符串长度

// 数字操作
{{ $json.number.toFixed(2) }}    // 保留2位小数
{{ $json.number + 100 }}         // 加法
{{ $json.number * 1.5 }}         // 乘法

// 日期时间
{{ new Date().toISOString() }}               // 当前时间
{{ $json.date.slice(0, 10) }}               // 提取日期部分
{{ Date.parse($json.date) }}                // 转时间戳
{{ $json.date.getFullYear() }}              // 获取年份
```

### 条件表达式
```javascript
// 三元运算符
{{ $json.status === 'active' ? '启用' : '禁用' }}

// 空值检查
{{ $json.name || '未知' }}

// 多条件
{{ $json.age >= 18 && $json.status === 'active' ? '合格' : '不合格' }}
```

### 数组操作
```javascript
// 数组长度
{{ $json.items.length }}

// 数组元素
{{ $json.items[0].name }}

// 检查包含
{{ $json.tags.includes('urgent') ? '紧急' : '普通' }}

// Join 操作
{{ $json.items.map(item => item.name).join(', ') }}
```

## 错误处理模式

### 基础错误处理
```yaml
IF 节点设置:
- 条件: {{ $json.error }} 不为空
- True 分支: 发送错误通知
- False 分支: 继续正常流程
```

### Execute Workflow 节点错误处理
```yaml
配置选项:
- Workflow: 选择子工作流
- Continue on Fail: true  // 失败时继续执行
- Output Field Name: result  // 结果字段名
```

## 凭据配置示例

### API Key 凭据
```yaml
名称: My API Service
类型: Header Auth
配置:
  - Name: Authorization
  - Value: Bearer your-api-key-here
```

### OAuth2 凭据
```yaml
名称: Google Drive
类型: OAuth2 API
配置:
  - Client ID: your-client-id
  - Client Secret: your-client-secret
  - Scope: https://www.googleapis.com/auth/drive
```

### 数据库凭据
```yaml
名称: MySQL Database
类型: MySQL
配置:
  - Host: localhost
  - Port: 3306
  - Database: mydatabase
  - User: username
  - Password: password
```

## 常见工作流模式

### 模式1: 数据获取 → 处理 → 保存
```
HTTP Request → Code → Set → MySQL
```

### 模式2: 定时检查 → 条件判断 → 通知
```
Schedule Trigger → IF → Email/Slack
```

### 模式3: 文件监控 → 读取 → 处理 → 移动
```
File Trigger → Read Binary File → Code → Write Binary File
```

### 模式4: Webhook → 验证 → 处理 → 响应
```
Webhook → IF → Code → HTTP Response
```

## 调试技巧

### 1. 逐步测试
- 使用 "Execute Node" 测试单个节点
- 查看每个节点的输出数据
- 使用 Set 节点添加调试信息

### 2. 数据查看
```javascript
// Code 节点中查看完整数据
console.log(JSON.stringify($input.all(), null, 2));
return $input.all();
```

### 3. 性能优化
- 合理使用分页
- 避免在循环中调用外部 API
- 使用 Wait 节点避免频率限制

## 环境变量

### 常用配置
```bash
# 基础配置
N8N_PORT=5678                          # 端口
N8N_HOST=localhost                     # 主机
N8N_PROTOCOL=http                       # 协议

# 安全配置
N8N_BASIC_AUTH_ACTIVE=true             # 启用基础认证
N8N_BASIC_AUTH_USER=admin              # 认证用户名
N8N_BASIC_AUTH_PASSWORD=password       # 认证密码
N8N_JWT_AUTH_HEADER=true               # JWT 认证

# 数据库配置
N8N_DB_TYPE=sqlite                     # 数据库类型
N8N_DB_SQLITE_DATABASE=~/.n8n/database.sqlite  # SQLite 路径

# 外部服务
N8N_WEBHOOK_URL=http://your-domain.com/    # Webhook 基础 URL
N8N_METRICS=true                          # 启用指标收集
```

## 常见问题快速解决

### 问题: HTTP Request 超时
```yaml
解决方案:
- 在节点设置中增加 Timeout 时间
- 检查网络连接
- 添加 Wait 节点避免频繁请求
```

### 问题: 数据格式不匹配
```yaml
解决方案:
- 使用 Code 节点转换数据格式
- 检查 JSON 结构是否正确
- 使用 Set 节点确保字段存在
```

### 问题: 认证失败
```yaml
解决方案:
- 重新配置凭据
- 检查 API Key 是否有效
- 确认权限范围正确
```

### 问题: 工作流停止执行
```yaml
解决方案:
- 检查执行历史中的错误信息
- 使用错误处理节点
- 添加日志记录节点
```

---

*保存此文件以便快速查阅常用操作和配置*