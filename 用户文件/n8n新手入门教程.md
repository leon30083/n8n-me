# n8n 新手入门教程

## 目录
1. [n8n 简介](#n8n-简介)
2. [安装和启动](#安装和启动)
3. [界面介绍](#界面介绍)
4. [创建第一个工作流](#创建第一个工作流)
5. [常用节点介绍](#常用节点介绍)
6. [实例教程](#实例教程)
7. [进阶技巧](#进阶技巧)
8. [常见问题](#常见问题)

## n8n 简介

n8n 是一个开源的工作流自动化工具，它允许您通过可视化的方式连接不同的应用程序和服务，实现自动化流程。

### 主要特点：
- **可视化编辑器**：通过拖拽节点的方式构建工作流
- **丰富集成**：支持 400+ 应用程序和服务
- **代码灵活性**：可以在需要的地方编写自定义代码
- **自托管**：可以在自己的服务器上运行
- **免费开源**：采用公平代码许可证

## 安装和启动

### 已完成的安装步骤
您已经成功安装并启动了 n8n，运行在：
- **访问地址**: http://localhost:5678
- **版本**: 1.119.1

### 后续启动方法
每次需要使用 n8n 时，执行以下命令：
```bash
# 方法1：使用 npx（推荐）
npx n8n

# 方法2：如果全局安装了 n8n
n8n

# 方法3：使用 npm 启动
npm start
```

### 配置文件位置
- **配置目录**: `C:\Users\leon3\.n8n\`
- **数据库**: 默认使用 SQLite，存储在配置目录中

## 界面介绍

### 主要区域：

#### 1. 左侧面板
- **Workflows**：工作流列表
- **Executions**：执行历史
- **Credentials**：凭据管理
- **Settings**：系统设置

#### 2. 中央画布
- **节点编辑区**：拖拽和连接节点的地方
- **缩放控制**：调整画布大小
- **网格背景**：帮助对齐节点

#### 3. 右侧面板
- **节点参数**：配置选中节点的参数
- **执行结果**：查看测试执行结果

## 创建第一个工作流

### 步骤 1：创建新工作流
1. 访问 http://localhost:5678
2. 点击 "New Workflow" 或 "Create new workflow"
3. 选择 "Blank workflow" 创建空白工作流

### 步骤 2：添加触发器节点
1. 在左侧搜索 "Manual Trigger"
2. 拖拽到画布中央
3. 点击该节点，右侧会显示参数面板

### 步骤 3：添加处理节点
1. 搜索 "Set" 节点
2. 拖拽到触发器节点右侧
3. 连接两个节点（点击触发器右侧的圆点，拖拽到Set节点）

### 步骤 4：配置节点
1. **Manual Trigger**：无需配置，点击 "Execute Node" 测试
2. **Set Node**：
   - 点击 "Add Value"
   - 输入名称：`greeting`
   - 选择类型：`String`
   - 输入值：`Hello World!`

### 步骤 5：测试工作流
1. 点击 Manual Trigger 节点
2. 点击 "Execute Workflow"
3. 查看执行结果

### 步骤 6：保存工作流
1. 点击右上角 "Save" 按钮
2. 输入工作流名称
3. 点击 "Save"

## 常用节点介绍

### 触发器节点
- **Manual Trigger**：手动触发
- **Webhook**：通过 HTTP 请求触发
- **Schedule Trigger**：定时触发
- **File Trigger**：文件变化触发

### 数据处理节点
- **Set**：设置和修改数据
- **IF**：条件判断
- **Switch**：多路分支
- **Merge**：合并数据流
- **Code**：自定义代码处理

### 通信节点
- **HTTP Request**：发送 HTTP 请求
- **Email**：发送邮件
- **Slack**：发送 Slack 消息
- **Microsoft Teams**：发送 Teams 消息

### 数据库节点
- **MySQL**：操作 MySQL 数据库
- **MongoDB**：操作 MongoDB
- **Redis**：操作 Redis 缓存

### 文件操作节点
- **Read Binary File**：读取二进制文件
- **Write Binary File**：写入二进制文件
- **CSV**：处理 CSV 文件
- **Excel**：处理 Excel 文件

## 实例教程

### 实例 1：自动化邮件通知

**场景**：当网页内容更新时，自动发送邮件通知

#### 步骤：
1. **触发器**：使用 HTTP Request 节点定期检查网页
2. **条件判断**：使用 IF 节点判断内容是否变化
3. **邮件发送**：使用 Email 节点发送通知

#### 详细配置：
```yaml
节点1: HTTP Request
- URL: https://example.com
- Method: GET
- Response Format: String

节点2: IF
- Conditions:
  - Value1: {{ $json.content }}
  - Operation: not equal
  - Value2: {{ $previous.json.content }}

节点3: Email
- To: your-email@example.com
- Subject: 网站内容已更新
- Text: 检查的网站内容已发生变化
```

### 实例 2：数据同步自动化

**场景**：将 Google Sheets 数据同步到数据库

#### 步骤：
1. **触发器**：Schedule Trigger 每小时执行
2. **读取数据**：Google Sheets 节点读取数据
3. **数据转换**：Code 节点格式化数据
4. **写入数据库**：MySQL 节点保存数据

### 实例 3：文件处理自动化

**场景**：监控文件夹，自动处理新文件

#### 步骤：
1. **触发器**：File Trigger 监控指定文件夹
2. **读取文件**：Read Binary File 节点读取文件
3. **处理文件**：根据文件类型进行相应处理
4. **移动文件**：将处理后的文件移动到目标文件夹

## 进阶技巧

### 1. 使用表达式
n8n 支持强大的表达式语法：
```javascript
// 访问当前节点数据
{{ $json.fieldName }}

// 访问上一个节点数据
{{ $previous.json.fieldName }}

// 使用 JavaScript 表达式
{{ $json.date.split('-')[0] }} // 提取年份

// 条件表达式
{{ $json.status === 'active' ? '启用' : '禁用' }}
```

### 2. 错误处理
- 使用 "Error Trigger" 捕获工作流错误
- 设置节点的错误处理路径
- 使用 IF 节点进行错误判断和处理

### 3. 子工作流
- 创建可重用的子工作流
- 使用 "Execute Workflow" 节点调用子工作流
- 传递参数和获取返回值

### 4. 凭据管理
1. 在左侧面板点击 "Credentials"
2. 点击 "Add credential"
3. 选择对应的服务类型
4. 填写认证信息
5. 在节点中引用凭据

### 5. 环境变量
创建 `.env` 文件：
```
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=yourpassword
```

## 常见问题

### Q1: 如何停止 n8n 服务？
A: 在运行的终端窗口按 `Ctrl + C`

### Q2: 如何更改端口？
A: 使用环境变量 `N8N_PORT=5679 n8n`

### Q3: 如何备份数据？
A: 备份整个 `.n8n` 文件夹

### Q4: 如何升级 n8n？
A: 运行 `npm update -g n8n` 或 `npx n8n@latest`

### Q5: 工作流执行失败怎么办？
A:
1. 检查节点配置是否正确
2. 查看执行历史中的错误信息
3. 使用 "Execute Node" 逐个测试节点
4. 检查凭据是否正确配置

### Q6: 如何设置定时触发？
A:
1. 使用 Schedule Trigger 节点
2. 设置 Cron 表达式，如：`0 9 * * 1-5`（工作日上午9点）
3. 或者使用界面中的时间选择器

### Q7: 如何处理大数据量？
A:
1. 使用分页处理
2. 设置合理的批处理大小
3. 考虑使用 Wait 节点避免频率限制
4. 使用外部数据库存储中间结果

### Q8: 如何调试工作流？
A:
1. 使用 "Execute Node" 单独测试每个节点
2. 查看节点执行结果的 JSON 数据
3. 使用 Set 节点添加调试信息
4. 启用详细日志记录

## 学习资源

- **官方文档**: https://docs.n8n.io
- **社区论坛**: https://community.n8n.io
- **YouTube 教程**: https://www.youtube.com/@n8nio
- **示例工作流**: https://n8n.io/workflows
- **GitHub 仓库**: https://github.com/n8n-io/n8n

## 下一步

恭喜您完成了 n8n 新手教程！现在您可以：

1. 创建自己的自动化工作流
2. 探索更多的集成节点
3. 加入 n8n 社区获取帮助
4. 分享您的工作流给其他人

记住，n8n 的学习曲线是渐进式的，从简单的工作流开始，逐步增加复杂度。祝您使用愉快！

---

*更新日期：2025年11月14日*
*版本：1.0*