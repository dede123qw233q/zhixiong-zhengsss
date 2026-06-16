# 测试运行指南

## 快速开始

### 安装依赖
```bash
npm install
```

### 运行测试
```bash
# 运行所有测试
npm test

# 以监听模式运行（开发中）
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

## 测试结构

### 1. 单元测试 (`src/__tests__/services.test.ts`)
测试服务层的核心功能：
- **ProductService**
  - 创建产品
  - 获取产品
  - 库存扣减
  - 搜索功能

- **OrderService**
  - 订单创建
  - 状态更新
  - 支付标记

- **CheckoutService**
  - 购物车创建
  - 添加商品
  - 转换订单

- **PaymentService**
  - 支付处理
  - 收入计算

### 2. API 集成测试 (`src/__tests__/api.integration.test.ts`)
测试 RESTful API 端点：

#### 产品 API
```bash
GET    /api/ecommerce/products              # 列表
POST   /api/ecommerce/products              # 创建
GET    /api/ecommerce/products/:id          # 详情
GET    /api/ecommerce/products/search/:keyword # 搜索
PATCH  /api/ecommerce/products/:id          # 更新
```

#### 购物车 API
```bash
POST   /api/ecommerce/carts                 # 创建
GET    /api/ecommerce/carts/:id             # 获取
POST   /api/ecommerce/carts/:id/items       # 添加商品
PATCH  /api/ecommerce/carts/:cartId/items/:itemId # 更新数量
DELETE /api/ecommerce/carts/:cartId/items/:itemId # 删除商品
```

#### 订单 API
```bash
POST   /api/ecommerce/orders                # 创建
GET    /api/ecommerce/orders/:id            # 详情
GET    /api/ecommerce/customers/:customerId/orders # 客户订单
PATCH  /api/ecommerce/orders/:id/status     # 更新状态
```

#### 支付 API
```bash
POST   /api/ecommerce/payments              # 创建支付
GET    /api/ecommerce/payments/:id          # 支付详情
```

### 3. E2E 测试 (`src/__tests__/e2e.test.ts`)

#### 完整购买流程
1. 创建产品
2. 创建购物车
3. 添加商品到购物车
4. 获取购物车信息
5. 从购物车创建订单
6. 创建支付
7. 处理支付
8. 验证订单已支付
9. 验证库存已扣减
10. 获取客户订单列表

#### 多租户隔离测试
- 验证不同租户的数据隔离
- 确保租户1只能看到自己的产品
- 确保租户2只能看到自己的产品

#### 错误处理与边界情况
- 无效价格验证
- 不存在的产品处理
- 库存不足处理
- 缺少租户ID检查

#### 并发场景
- 并发产品创建（5个）
- 并发订单创建（10个）

### 4. 数据库测试 (`src/__tests__/database.test.ts`)

#### 数据库初始化
- 数据库连接
- 表创建验证
- 列结构验证
- 约束验证
- 索引验证

#### 事务测试
- BEGIN/COMMIT 流程
- ROLLBACK 处理
- 约束违反处理

#### 多租户隔离
- 租户数据隔离
- 防止跨租户访问

#### 性能测试
- 批量插入
- 索引查询性能

## 测试覆盖率目标

```
全局覆盖率目标：
  分支覆盖率：60%
  函数覆盖率：60%
  行覆盖率：60%
  语句覆盖率：60%
```

## CI/CD 集成

GitHub Actions 工作流会在以下情况自动运行测试：
- 推送到 main/develop 分支
- 创建 Pull Request

查看 `.github/workflows/ci-cd.yml` 获取详情。

## 本地测试环境设置

### 数据库
```bash
# Docker Compose 启动 PostgreSQL
docker-compose up -d postgres

# 运行迁移
npm run migrate
```

### 运行测试
```bash
# 所有测试
npm test

# 特定文件
npm test -- services.test.ts
npm test -- api.integration.test.ts
npm test -- e2e.test.ts
npm test -- database.test.ts

# 特定测试套件
npm test -- --testNamePattern="ProductService"

# 生成报告
npm run test:coverage
```

## 调试技巧

### 单个测试运行
```bash
npm test -- --testNamePattern="should create product"
```

### 详细输出
```bash
npm test -- --verbose
```

### 调试模式
```bash
node --inspect-brk ./node_modules/.bin/jest --runInBand
# 然后在 Chrome DevTools (chrome://inspect) 中连接
```

## 常见问题

### 1. 数据库连接错误
```
ECONNREFUSED - 确保 PostgreSQL 运行且 DATABASE_URL 正确设置
```

**解决方案：**
```bash
# 检查 .env 文件
DATABASE_URL=postgresql://user:password@localhost:5432/moda_commerce

# 或使用 Docker
docker-compose up -d postgres
npm run migrate
```

### 2. 超时错误
**解决方案：** 增加测试超时（jest.config.js 中已设置为 10000ms）

### 3. 测试隔离问题
确保每个测试使用唯一的租户ID和客户ID，避免测试间干扰。

## 性能基准

预期测试运行时间：
- 单元测试：< 5 秒
- API 集成测试：< 10 秒
- E2E 测试：< 15 秒
- 数据库测试：< 10 秒
- **总计：< 40 秒**

## 监控和告警

### 监控 API 端点
```bash
GET /api/monitoring/health              # 系统健康检查
GET /api/monitoring/metrics             # JSON 格式指标
GET /api/monitoring/metrics/prometheus  # Prometheus 格式
GET /api/monitoring/logs/recent         # 最近日志
```

### 指标查询
```bash
# HTTP 请求指标
GET /api/monitoring/metrics/http

# 数据库查询指标
GET /api/monitoring/metrics/database

# 支付指标
GET /api/monitoring/metrics/payments

# 错误统计
GET /api/monitoring/metrics/errors
```

## 注意事项

1. **数据库隔离**：测试使用模拟数据，不会影响生产数据
2. **并发测试**：E2E 测试包括并发场景验证
3. **多租户验证**：所有测试都验证多租户隔离
4. **事务完整性**：数据库测试包括事务 rollback 测试

## 最佳实践

1. ✅ 为新功能添加单元测试
2. ✅ 为 API 端点添加集成测试
3. ✅ 定期运行 E2E 测试
4. ✅ 维持 60%+ 的代码覆盖率
5. ✅ 在 CI/CD 中验证所有测试

---

**测试状态：** ✅ 完全配置
**下一步：** 运行 `npm test` 开始测试
