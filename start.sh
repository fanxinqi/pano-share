#!/bin/bash

echo "🚀 启动全景照片分享平台"
echo "================================"

if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL 未安装，请先安装 MySQL"
    exit 1
fi

echo "📦 检查依赖..."
if [ ! -d "backend/node_modules" ]; then
    echo "安装后端依赖..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "安装前端依赖..."
    cd frontend && npm install && cd ..
fi

echo "🗄️  检查数据库..."
echo "请确保 MySQL 服务正在运行"
read -p "是否已创建数据库 pano_share？(y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "请执行以下命令创建数据库："
    echo "mysql -u root -p < backend/init-db.sql"
    exit 1
fi

if [ ! -f "backend/.env" ]; then
    echo "⚙️  创建配置文件..."
    cp backend/.env.example backend/.env
    echo "请编辑 backend/.env 文件配置数据库信息"
fi

echo ""
echo "🎯 启动服务器..."
echo "后端运行在 http://localhost:3000"
echo "前端运行在 http://localhost:5173"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

trap 'kill $(jobs -p)' EXIT

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$SCRIPT_DIR/backend" && npm run dev &
BACKEND_PID=$!

sleep 3

cd "$SCRIPT_DIR/frontend" && npm run dev &
FRONTEND_PID=$!

wait
