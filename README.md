# Next.js 全栈管理系统

基于 Next.js 15 (App Router) + Material UI + Prisma + PostgreSQL 的全栈管理系统。

## 功能特性

- **用户认证**：邮箱注册/登录，JWT 鉴权，Cookie 持久化
- **微信登录**：微信开放平台扫码登录
- **数据管理 (CRUD)**：增删改查，分页搜索，状态管理
- **文件上传**：通用文件上传（10MB 限制）
- **图片上传**：图片上传带拖拽，实时预览（支持 JPEG/PNG/GIF/WebP）
- **电子表格导入**：上传 xlsx/xls/csv 文件，自动解析并格式化展示

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 15, React, Material UI, TypeScript |
| 后端 | Next.js API Routes (App Router) |
| 数据库 | PostgreSQL + Prisma ORM |
| 认证 | JWT + bcrypt |
| 文件处理 | multer, xlsx |

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

关键配置项：
- `DATABASE_URL` - PostgreSQL 连接字符串
- `JWT_SECRET` - JWT 密钥（生产环境务必修改）
- `WECHAT_APP_ID` / `WECHAT_APP_SECRET` - 微信开放平台凭证

### 3. 初始化数据库

```bash
# 生成 Prisma Client
npx prisma generate

# 推送数据库结构（开发环境）
npx prisma db push

# 或创建迁移（生产环境）
npx prisma migrate dev --name init
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
src/
├── app/
│   ├── (auth)/           # 认证页面（登录/注册/微信回调）
│   │   ├── login/
│   │   ├── register/
│   │   └── wechat/callback/
│   ├── dashboard/        # 仪表盘
│   ├── items/            # CRUD 管理页面
│   │   ├── [id]/         # 编辑页
│   │   └── new/          # 新建页（含表格导入）
│   └── api/              # API 路由
│       ├── auth/         # 认证 API
│       │   ├── register/
│       │   ├── login/
│       │   ├── me/
│       │   └── wechat/   # 微信 OAuth
│       ├── items/        # CRUD API
│       │   └── [id]/
│       └── upload/       # 上传 API
│           ├── image/
│           └── spreadsheet/
├── components/           # 可复用组件
│   ├── AuthGuard.tsx     # 路由守卫
│   ├── FileUpload.tsx    # 文件上传组件
│   ├── ImageUpload.tsx   # 图片上传预览组件
│   ├── Navbar.tsx        # 导航栏
│   ├── SpreadsheetUpload.tsx  # 表格上传解析组件
│   └── ThemeRegistry.tsx # MUI 主题
├── lib/                  # 工具库
│   ├── auth.ts           # JWT/密码 工具
│   └── prisma.ts         # Prisma 客户端
├── types/                # TypeScript 类型定义
└── generated/prisma/     # Prisma 生成文件（自动生成）
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| POST | `/api/auth/me` | 退出登录 |
| GET | `/api/auth/wechat` | 获取微信登录链接 |
| GET | `/api/auth/wechat/callback` | 微信登录回调 |
| GET | `/api/items` | 获取列表（支持分页/搜索） |
| POST | `/api/items` | 创建记录 |
| GET | `/api/items/:id` | 获取单条记录 |
| PUT | `/api/items/:id` | 更新记录 |
| DELETE | `/api/items/:id` | 删除记录 |
| POST | `/api/upload` | 上传文件 |
| POST | `/api/upload/image` | 上传图片 |
| POST | `/api/upload/spreadsheet` | 上传电子表格并解析 |

## 微信登录配置

1. 前往 [微信开放平台](https://open.weixin.qq.com) 注册并创建网站应用
2. 获取 AppID 和 AppSecret
3. 配置授权回调域名为你的域名
4. 在 `.env` 中填入 `WECHAT_APP_ID` 和 `WECHAT_APP_SECRET`
