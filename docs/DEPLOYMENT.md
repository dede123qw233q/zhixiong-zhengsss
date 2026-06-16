# CI/CD 和容器化部署指南

本文档描述了 MODA AI Commerce OS 的持续集成、部署和容器化设置。

## 目录

- [Docker 本地开发](#docker-本地开发)
- [Kubernetes 生产部署](#kubernetes-生产部署)
- [GitHub Actions CI/CD](#github-actions-cicd)
- [环境变量配置](#环境变量配置)
- [监控和日志](#监控和日志)

## Docker 本地开发

### 快速启动

使用 Docker Compose 启动完整的本地开发环境（包括 PostgreSQL、Redis 和应用）：

```bash
# 构建镜像
docker-compose build

# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 运行数据库迁移
docker-compose run --rm migrate

# 停止所有服务
docker-compose down
```

### 单个服务管理

```bash
# 仅启动数据库
docker-compose up -d postgres

# 仅启动缓存
docker-compose up -d redis

# 仅启动应用
docker-compose up app

# 查看服务状态
docker-compose ps

# 删除所有卷
docker-compose down -v
```

### 构建生产镜像

```bash
# 构建优化的多阶段镜像
docker build -t moda-app:latest .

# 查看镜像大小
docker images moda-app

# 运行生产镜像
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=your-secret \
  moda-app:latest
```

## Kubernetes 生产部署

### 前置要求

- Kubernetes 1.24+ 集群
- kubectl 命令行工具
- Docker 镜像已推送到镜像仓库

### 部署步骤

#### 1. 创建命名空间

```bash
kubectl create namespace moda-production
```

#### 2. 创建密钥

```bash
# 创建数据库连接字符串密钥
kubectl create secret generic moda-secrets \
  --from-literal=database-url=postgresql://user:pass@db-host:5432/moda_commerce \
  --from-literal=jwt-secret=$(openssl rand -base64 32) \
  --from-literal=storage-access-key=your-s3-key \
  --from-literal=storage-secret-key=your-s3-secret \
  -n moda-production
```

#### 3. 应用 Kubernetes 配置

```bash
# 部署应用
kubectl apply -f k8s/deployment.yaml -n moda-production

# 验证部署
kubectl get pods -n moda-production

# 查看部署状态
kubectl describe deployment moda-app -n moda-production
```

#### 4. 验证健康状态

```bash
# 检查 Pod 是否运行中
kubectl get pods -n moda-production

# 查看 Pod 日志
kubectl logs -f deployment/moda-app -n moda-production

# 进入 Pod 进行调试
kubectl exec -it <pod-name> -n moda-production -- /bin/sh

# 检查服务
kubectl get svc -n moda-production
```

#### 5. 配置入口（Ingress）

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: moda-ingress
  namespace: moda-production
spec:
  ingressClassName: nginx
  rules:
  - host: api.moda.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: moda-service
            port:
              number: 80
  tls:
  - hosts:
    - api.moda.com
    secretName: moda-tls
```

### 滚动更新

```bash
# 更新镜像
kubectl set image deployment/moda-app \
  app=ghcr.io/moda/moda-app:v2.0.0 \
  -n moda-production

# 查看滚动更新进度
kubectl rollout status deployment/moda-app -n moda-production

# 如果需要回滚
kubectl rollout undo deployment/moda-app -n moda-production
```

### 扩展

```bash
# 手动扩展副本数
kubectl scale deployment moda-app --replicas=5 -n moda-production

# HPA 会自动根据 CPU/内存使用率调整副本数
kubectl get hpa -n moda-production
```

## GitHub Actions CI/CD

### 工作流触发

自动工作流在以下情况触发：

1. **Push 到 main 或 develop 分支**
   - 运行 lint 检查
   - 构建项目
   - 运行测试
   - 构建 Docker 镜像并推送到 GHCR
   - 部署到生产环境（仅 main 分支）

2. **Pull Request**
   - 运行 lint 检查
   - 构建项目
   - 运行测试

### 工作流步骤

#### 1. Lint（代码质量）

```bash
npm run lint
```

检查代码风格和潜在错误。

#### 2. Build（编译）

```bash
npm run build
```

使用 Vite 和 esbuild 编译应用。

#### 3. Test（测试）

```bash
npm test
```

运行单元测试和集成测试。

#### 4. Docker Build and Push

```bash
docker build -t ghcr.io/moda/moda-app:latest .
docker push ghcr.io/moda/moda-app:latest
```

构建 Docker 镜像并推送到 GitHub Container Registry。

#### 5. Deploy（部署）

仅在 main 分支上执行：

```bash
kubectl apply -f k8s/deployment.yaml
```

#### 查看工作流状态

访问 GitHub 仓库的 "Actions" 标签页查看工作流运行历史。

## 环境变量配置

### 开发环境 (.env.development)

```env
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/moda_commerce
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-secret-change-me
GEMINI_API_KEY=your-gemini-api-key
STRIPE_SECRET_KEY=sk_test_...
```

### 生产环境

通过 Kubernetes Secrets 或环境变量注入：

```bash
DATABASE_URL=postgresql://prod-user:prod-pass@prod-db.rds.amazonaws.com:5432/moda_commerce
JWT_SECRET=$(openssl rand -base64 32)
STRIPE_SECRET_KEY=sk_live_...
```

## 监控和日志

### 本地开发

```bash
# 查看应用日志
docker-compose logs -f app

# 查看数据库日志
docker-compose logs -f postgres

# 查看所有日志
docker-compose logs -f
```

### Kubernetes 生产

```bash
# 实时查看应用日志
kubectl logs -f deployment/moda-app -n moda-production

# 查看多个 Pod 的日志
kubectl logs -l app=moda -n moda-production --all-containers=true

# 导出日志用于分析
kubectl logs deployment/moda-app -n moda-production > app.log

# 集成外部日志系统（ELK Stack、Datadog 等）
# 可在 deployment.yaml 中添加相应的日志代理配置
```

### 健康检查

```bash
# 检查应用健康状态
curl http://localhost:3000/api/health

# 在 Kubernetes 中检查
kubectl get endpoints moda-service -n moda-production
```

## 故障排除

### Pod 无法启动

```bash
# 查看 Pod 详情
kubectl describe pod <pod-name> -n moda-production

# 查看 Pod 日志
kubectl logs <pod-name> -n moda-production

# 检查事件
kubectl get events -n moda-production
```

### 数据库连接失败

```bash
# 验证数据库密钥
kubectl get secrets moda-secrets -n moda-production -o yaml

# 测试数据库连接
kubectl run -it --rm debug --image=postgres:16-alpine --restart=Never -- \
  psql postgresql://user:pass@db-host:5432/moda_commerce
```

### 镜像拉取失败

```bash
# 检查镜像仓库凭证
kubectl get secrets github-registry-secret -n moda-production

# 验证镜像存在
docker inspect ghcr.io/moda/moda-app:latest
```

## 最佳实践

1. **总是使用特定的标签版本**
   - ❌ `image: moda-app:latest`
   - ✅ `image: moda-app:v1.2.3`

2. **设置合适的资源限制**
   - 防止单个 Pod 消耗所有集群资源
   - 帮助 Kubernetes 更好地调度

3. **使用健康检查**
   - liveness probe 检测应用是否死锁
   - readiness probe 检测应用是否准备好处理流量

4. **定期更新依赖**
   - 运行 `npm audit` 检查安全漏洞
   - 定期更新基础镜像

5. **监控和告警**
   - 集成 Prometheus 进行指标收集
   - 配置告警规则
   - 使用 Grafana 进行可视化
