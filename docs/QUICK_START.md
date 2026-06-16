# 🚀 快速开始指南

## 5 分钟快速启动

### 1️⃣ 克隆并安装
```bash
cd /www/wwwroot/moda.modaui.com
npm install
```

### 2️⃣ 启动本地环境
```bash
# 方式 A: Docker Compose（推荐）
docker-compose up -d

# 方式 B: 本地 PostgreSQL（需要手动配置）
# 确保 .env 文件有 DATABASE_URL=postgresql://user:password@localhost:5432/moda_commerce
```

### 3️⃣ 运行迁移
```bash
npm run migrate
```

### 4️⃣ 启动开发服务器
```bash
npm run dev
```

✅ **服务器启动成功！** 
访问 http://localhost:3000

---

## 常用命令

### 开发命令
```bash
npm run dev              # 启动开发服务器
npm run build            # 构建生产包
npm start                # 运行生产版本
npm run lint             # 检查 TypeScript 类型
```

### 测试命令
```bash
npm test                 # 运行所有测试
npm run test:watch      # 监听模式（开发中）
npm run test:coverage   # 生成覆盖率报告
```

### 数据库命令
```bash
npm run migrate          # 运行数据库迁移
docker-compose down      # 停止 PostgreSQL/Redis
docker-compose logs db   # 查看数据库日志
```

---

## API 快速测试

### 创建产品
```bash
curl -X POST http://localhost:3000/api/ecommerce/products \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: tenant-123" \
  -d '{
    "title": "Test Product",
    "price": 99.99,
    "sku": "SKU-001",
    "quantity": 100,
    "category": "electronics"
  }'
```

### 获取产品列表
```bash
curl http://localhost:3000/api/ecommerce/products \
  -H "X-Tenant-ID: tenant-123"
```

### 创建购物车
```bash
curl -X POST http://localhost:3000/api/ecommerce/carts \
  -H "X-Tenant-ID: tenant-123"
```

### 添加商品到购物车
```bash
curl -X POST http://localhost:3000/api/ecommerce/carts/{cartId}/items \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: tenant-123" \
  -d '{
    "productId": "product-id",
    "quantity": 2
  }'
```

### 查看监控指标
```bash
curl http://localhost:3000/api/monitoring/metrics \
  -H "X-API-Key: admin-key"
```

---

## 环境变量配置

### .env 文件示例
```bash
# 服务器
NODE_ENV=development
PORT=3000

# 数据库
DATABASE_URL=postgresql://postgres:password@localhost:5432/moda_commerce

# Redis（可选）
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRY=24h

# 存储服务
STORAGE_PROVIDER=mock          # 或 s3, oss, cos
STORAGE_BUCKET=moda-commerce
STORAGE_CDN_DOMAIN=https://cdn.example.com

# CDN
CDN_PROVIDER=cloudflare        # 或 cloudfront, alicdn
CDN_DOMAIN=https://cdn.example.com

# 支付网关
STRIPE_SECRET_KEY=sk_test_...
PAYPAL_CLIENT_ID=...
ALIPAY_APP_ID=...
WECHAT_APP_ID=...

# 日志
LOG_LEVEL=debug
LOG_FILE=/var/log/app.log

# 监控
MONITORING_API_KEY=admin-key
```

---

## Docker 命令

### 构建镜像
```bash
docker build -t moda-commerce:latest .
```

### 运行容器
```bash
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=your-secret \
  moda-commerce:latest
```

### Docker Compose
```bash
# 启动所有服务（PostgreSQL + Redis + 应用）
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 停止服务
docker-compose down

# 清理卷
docker-compose down -v
```

---

## 数据库快速操作

### 连接数据库
```bash
psql postgresql://postgres:password@localhost:5432/moda_commerce
```

### 查看租户
```sql
SELECT * FROM tenants;
```

### 查看产品
```sql
SELECT * FROM products WHERE tenant_id = 'tenant-123';
```

### 查看订单
```sql
SELECT * FROM orders WHERE tenant_id = 'tenant-123' LIMIT 10;
```

### 查看日志
```sql
SELECT * FROM audit_logs WHERE tenant_id = 'tenant-123' ORDER BY created_at DESC LIMIT 20;
```

---

## 文件结构速览

```
moda.modaui.com/
├── src/
│   ├── services/           # 业务逻辑层
│   ├── routes/             # API 路由
│   ├── middleware/         # 中间件（认证、日志、安全）
│   ├── database/           # 数据库连接和工具
│   ├── __tests__/          # 测试文件
│   └── App.tsx             # React 应用
│
├── database/
│   ├── migrations/         # SQL 迁移文件
│   ├── seed/               # 测试数据
│   └── dictionary/         # 数据字典
│
├── docker/
│   ├── Dockerfile          # 生产镜像
│   └── docker-compose.yml  # 本地开发
│
├── k8s/
│   └── deployment.yaml     # Kubernetes 配置
│
├── docs/
│   ├── TESTING.md          # 测试指南
│   ├── DEPLOYMENT.md       # 部署指南
│   ├── API.md              # API 文档
│   └── COMPLETION_SUMMARY.md # 完成总结
│
├── server.ts               # Express 服务器入口
├── package.json            # 项目依赖
└── vite.config.ts          # Vite 配置
```

---

## 常见问题速解

### Q: 启动时数据库连接失败？
**A:** 
```bash
# 确保 PostgreSQL 运行
docker-compose up -d postgres

# 检查 DATABASE_URL
echo $DATABASE_URL  # 应该输出 postgresql://...

# 运行迁移
npm run migrate
```

### Q: 如何重置数据库？
**A:**
```bash
# 停止并删除卷
docker-compose down -v

# 重新启动
docker-compose up -d

# 运行迁移
npm run migrate
```

### Q: 端口 3000 已被占用？
**A:**
```bash
# 方式 1: 杀死占用进程
lsof -ti:3000 | xargs kill -9

# 方式 2: 使用不同端口
PORT=3001 npm run dev

# 方式 3: 在 .env 中配置
echo "PORT=3001" >> .env
```

### Q: 测试运行失败？
**A:**
```bash
# 清理 node_modules 并重装
rm -rf node_modules package-lock.json
npm install

# 确保数据库运行
docker-compose up -d

# 运行测试
npm test
```

### Q: 如何查看 API 文档？
**A:** 所有 API 在 `docs/API.md` 中记录，或使用 Swagger UI（未来版本）

---

## 生产部署速查

### 部署到 Kubernetes
```bash
# 应用配置
kubectl apply -f k8s/deployment.yaml

# 查看状态
kubectl get pods
kubectl get svc

# 查看日志
kubectl logs -f deployment/moda-commerce
```

### 部署到 Docker Hub
```bash
# 构建
docker build -t your-username/moda-commerce:latest .

# 推送
docker login
docker push your-username/moda-commerce:latest

# 在其他机器运行
docker pull your-username/moda-commerce:latest
docker run -p 3000:3000 your-username/moda-commerce:latest
```

### 部署到 AWS/Azure/GCP
参考 `docs/DEPLOYMENT.md` 获取详细步骤

---

## 监控和告警

### 查看系统健康
```bash
curl http://localhost:3000/api/monitoring/health
```

### 查看 Prometheus 指标
```bash
curl http://localhost:3000/api/monitoring/metrics/prometheus
```

### 查看日志
```bash
curl http://localhost:3000/api/monitoring/logs/recent?limit=50
```

---

## 获取帮助

- 📖 完整文档：`docs/` 目录
- 🧪 测试用例：`src/__tests__/` 目录（学习 API 用法）
- 💬 GitHub Issues：报告 bug 或提出建议
- 📞 联系团队：[your-contact-info]

---

## 下一步

✅ **现在你可以：**
1. ✓ 启动本地开发环境
2. ✓ 创建和管理产品
3. ✓ 处理购物车和订单
4. ✓ 集成支付网关
5. ✓ 监控系统性能

🎯 **推荐流程：**
1. 运行 `npm run dev` 启动服务器
2. 使用 curl 或 Postman 测试 API
3. 运行 `npm test` 了解功能
4. 查看 `docs/` 获取完整文档
5. 根据需要自定义和扩展

---

**准备好了吗？开始构建吧！** 🚀

```bash
npm run dev
```
