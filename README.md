# Sales Tracking OS

Mobile-first、状态驱动的 solo 顾问销售跟进系统。技术栈为 Next.js 15 App Router、TypeScript、Prisma、Postgres、NextAuth v5 Credentials、Tailwind CSS。

## 本地运行

1. 安装 Node 20 与 pnpm 9。
2. 复制 `.env.example` 为 `.env`，填入 Postgres `DATABASE_URL` 与 `AUTH_SECRET`。
3. 执行：

```bash
pnpm install
pnpm prisma db push
pnpm seed
pnpm dev
```

如果设置 `SEED_ADMIN_EMAIL` 与 `SEED_ADMIN_PASSWORD`，seed 会建立管理员。否则首个 `/signup` 注册者自动成为管理员。

## Railway 部署

1. 在 Railway 新建 Project，选择 **Deploy from GitHub repo**，连接 `yxiang83/sales-os`。
2. 点 **+ New → Database → Add PostgreSQL**。Railway 会向应用服务提供 `DATABASE_URL`。
3. 在应用服务 **Variables** 增加：

   - `AUTH_SECRET`：使用 `openssl rand -base64 32` 生成
   - `AUTH_TRUST_HOST=true`
   - 可选：`SEED_ADMIN_EMAIL`、`SEED_ADMIN_PASSWORD`

4. Builder 使用仓库内的 Nixpacks 配置。构建会运行 `prisma generate`、`prisma db push --skip-generate --accept-data-loss` 与 `next build`。
5. 在应用服务执行一次 `pnpm seed`（Railway Shell 或一次性命令）。
6. 到 **Settings → Networking → Generate Domain**。
7. Healthcheck 已设为 `/api/health`；看到部署状态 `Active` 后打开域名并注册/登录。

MVP 使用 `db push`，方便快速迭代；正式长期运营前建议改为 Prisma migrations。
