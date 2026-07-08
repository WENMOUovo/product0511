@echo off
chcp 65001 >nul
echo ===============================================
echo          食堂通 - Campus Cafeteria System
echo ===============================================
echo.

:: 检查 Node.js 是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未检测到 Node.js，请先安装 Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node --version

echo.
echo ===============================================
echo           正在启动后端服务...
echo ===============================================

:: 启动后端服务
start "Backend Server" /D "backend" npm run dev

:: 等待后端启动
echo ⏳ 等待后端服务启动...
timeout /t 5 /nobreak >nul

echo.
echo ===============================================
echo           正在启动前端服务...
echo ===============================================

:: 启动前端服务
start "Frontend Server" /D "frontend" npm run dev

echo.
echo ===============================================
echo              服务启动完成！
echo ===============================================
echo.
echo 🚀 后端服务：http://localhost:3000
echo 🚀 前端服务：http://localhost:5173
echo.
echo 按任意键打开浏览器...
pause >nul

:: 打开浏览器
start http://localhost:5173