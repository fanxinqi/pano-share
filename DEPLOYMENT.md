# 部署指南

## 系统要求

- Node.js 16+
- MySQL 5.7+
- npm 或 yarn

## 快速开始

### 1. 数据库准备

```bash
# 登录MySQL
mysql -u root -p

# 执行初始化脚本
source backend/init-db.sql;
```

### 2. 后端配置

```bash
cd backend

# 安装依赖
npm install

# 创建 .env 文件
cp .env.example .env

# 编辑 .env 文件，配置数据库连接信息
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=pano_share
# JWT_SECRET=your_jwt_secret_key

# 启动服务器
npm run dev
```

后端将在 `http://localhost:3000` 启动

### 3. 前端配置

```bash
# 在新终端窗口中
cd frontend

# 安装依赖
npm install

# 创建 .env 文件（可选）
# echo "VITE_API_URL=http://localhost:3000/api" > .env

# 启动开发服务器
npm run dev
```

前端将在 `http://localhost:5173` 启动

## 使用说明

### 注册和登录

1. 访问 `http://localhost:5173`
2. 点击"立即注册"创建新账户
3. 使用注册的邮箱和密码登录

### 创建和管理相册

1. 登录后点击"创建新相册"
2. 输入相册标题和描述
3. 点击相册进入详情页
4. 点击"上传照片"添加全景照片

### 分享相册

1. 在相册详情页面点击"生成分享链接"
2. 复制分享链接发送给朋友
3. 朋友访问链接即可查看分享的全景照片
4. 可以点击"撤销分享"关闭分享

### 全景照片浏览

1. 在相册中点击照片进入全景查看器
2. 鼠标拖拽旋转视角
3. 滚轮缩放
4. 使用左右箭头切换照片

## 项目结构

```
pano-share/
├── backend/              # 后端 API
│   ├── src/
│   │   ├── config/       # 配置文件
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   ├── middleware/   # 中间件
│   │   └── app.js        # 应用入口
│   ├── uploads/          # 文件上传目录
│   ├── package.json
│   └── init-db.sql       # 数据库初始化脚本
├── frontend/             # 前端应用
│   ├── src/
│   │   ├── components/   # React 组件
│   │   ├── pages/        # 页面组件
│   │   ├── contexts/     # React Context
│   │   ├── utils/        # 工具函数
│   │   └── types/        # TypeScript 类型
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
└── README.md
```

## API 文档

### 认证接口

- `POST /api/auth/register` - 用户注册
  ```json
  {
    "username": "用户 名",
    "email": "email@example.com",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - 用户登录
  ```json
  {
    "email": "email@example.com",
    "password": "password123"
  }
  ```

- `GET /api/auth/profile` - 获取当前用户信息（需要认证）

### 全景照片组接口

- `GET /api/albums` - 获取用户的所有相册（需要认证）
- `POST /api/albums` - 创建新相册（需要认证）
  ```json
  {
    "title": "相册标题",
    "description": "相册描述"
  }
  ```
- `GET /api/albums/:id` - 获取相册详情（需要认证）
- `PUT /api/albums/:id` - 更新相册（需要认证）
- `DELETE /api/albums/:id` - 删除相册（需要认证）
- `POST /api/albums/:id/share` - 生成分享链接（需要认证）
- `DELETE /api/albums/:id/share` - 撤销分享链接（需要认证）

### 照片接口

- `GET /api/albums/:albumId/photos` - 获取相册照片列表（需要认证）
- `POST /api/albums/:albumId/photos` - 上传照片（需要认证，使用 multipart/form-data）
- `DELETE /api/photos/:photoId` - 删除照片（需要认证）

### 分享接口

- `GET /api/share/:shareToken` - 获取分享相册信息
- `GET /api/albums/:albumId/photos` - 获取分享相册的照片列表（使用 share token）

## 技术栈

### 后端
- **Koa2** - Web 框架
- **MySQL2** - 数据库驱动
- **JWT** - 身份认证
- **Multer** - 文件上传
- **Sharp** - 图片处理
- **bcrypt** - 密码加密

### 前端
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **React Router** - 路由管理
- **Axios** - HTTP 客户端
- **Three.js** - 3D 全景图渲染

## 生产部署

### 后端部署

1. 设置环境变量（生产环境）
2. 使用 PM2 或 Docker 部署
3. 配置 Nginx 反向代理

```bash
# 使用 PM2
npm install -g pm2
cd backend
pm2 start src/app.js --name pano-api
```

### 前端部署

```bash
cd frontend
npm run build
```

将 `dist` 目录部署到静态文件服务器（如 Nginx、Apache 或 CDN）

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 文件上传
    location /uploads {
        proxy_pass http://localhost:3000;
    }
}
```

## 常见问题

### Q: 图片上传失败
A: 检查 `uploads` 目录权限，确保后端有写入权限

### Q: 数据库连接失败
A: 检查 `.env` 文件中的数据库配置是否正确

### Q: 跨域问题
A: 后端已配置 CORS，如果前端域名不同，需要在 `backend/src/app.js` 中更新允许的域名

### Q: 全景照片不显示
A: 确保上传的是 Equirectangular 格式的全景照片（2:1 比例）

## 许可证

MIT License
