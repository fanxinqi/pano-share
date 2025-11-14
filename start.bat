@echo off
chcp 65001 >nul
echo 🚀 启动全景照片分享平台
echo ================================

where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL 未安装，请先安装 MySQL
    pause
    exit /b 1
)

echo 📦 检查依赖...
if not exist "backend\node_modules" (
    echo 安装后端依赖...
    cd backend
    npm install
    cd ..
)

if not exist "frontend\node_modules" (
    echo 安装前端依赖...
    cd frontend
    npm install
    cd ..
)

echo 🗄️  检查数据库...
set /p answer="请确保 MySQL 服务正在运行，是否已创建数据库 pano_share？(y/n) "
if /i not "%answer%"=="y" (
    echo 请执行以下命令创建数据库：
    echo mysql -u root -p ^< backend/init-db.sql
    pause
    exit /b 1
)

if not exist "backend\.env" (
    echo ⚙️  创建配置文件...
    copy backend\.env.example backend\.env
    echo 请编辑 backend\.env 文件配置数据库信息
)

echo.
echo 🎯 启动服务器...
echo 后端运行在 http://localhost:3000
echo 前端运行在 http://localhost:5173
echo.
echo 按 Ctrl+C 停止服务
echo.

cd backend
start /b npm run dev

timeout /t 3 /nobreak >nul

cd ..\frontend
start /b npm run dev

echo.
echo 服务已启动，窗口将保持打开
pause
