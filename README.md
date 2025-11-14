# 全景照片分享平台

一个基于React + Node.js的全景照片分享平台，支持移动端访问。

## 功能特性

- 🔐 用户账号系统
- 📸 全景照片组管理
- 🔗 分享链接生成
- 📱 移动端优化
- 🖼️ 缩略图展示
- ⚡ 快速加载

## 技术栈

### 前端
- React 18
- Vite
- TypeScript
- Axios
- React Router

### 后端
- Node.js
- Koa2
- MySQL
- JWT认证
- Multer文件上传

## 项目结构

```
pano-share/
├── backend/              # 后端服务
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   ├── utils/        # 工具函数
│   │   └── app.js        # 应用入口
│   ├── uploads/          # 文件存储
│   └── package.json
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── components/   # 组件
│   │   ├── pages/        # 页面
│   │   ├── utils/        # 工具函数
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 配置数据库

创建MySQL数据库，复制 `.env.example` 为 `.env` 并配置数据库连接信息。

### 3. 启动开发服务器

```bash
# 启动后端 (端口3000)
cd backend
npm run dev

# 启动前端 (端口5173)
cd frontend
npm run dev
```

## API文档

### 认证接口
- POST `/api/auth/register` - 用户注册
- POST `/api/auth/login` - 用户登录
- GET `/api/auth/profile` - 获取用户信息

### 全景照片组接口
- GET `/api/albums` - 获取用户的所有相册
- POST `/api/albums` - 创建新相册
- PUT `/api/albums/:id` - 更新相册信息
- DELETE `/api/albums/:id` - 删除相册

### 照片接口
- GET `/api/albums/:albumId/photos` - 获取相册照片列表
- POST `/api/albums/:albumId/photos` - 上传照片
- DELETE `/api/photos/:id` - 删除照片

### 分享接口
- GET `/api/share/:shareId` - 获取分享相册
- POST `/api/albums/:id/share` - 生成分享链接
# pano-share
