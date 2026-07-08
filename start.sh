#!/bin/bash

echo "==============================================="
echo "          食堂通 - Campus Cafeteria System"
echo "==============================================="
echo ""

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未检测到 Node.js，请先安装 Node.js"
    echo "下载地址：https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 已安装"
node --version

echo ""
echo "==============================================="
echo "           正在启动后端服务..."
echo "==============================================="

# 启动后端服务
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端启动
echo "⏳ 等待后端服务启动..."
sleep 5

echo ""
echo "==============================================="
echo "           正在启动前端服务..."
echo "==============================================="

# 启动前端服务
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "==============================================="
echo "              服务启动完成！"
echo "==============================================="
echo ""
echo "🚀 后端服务：http://localhost:3000"
echo "🚀 前端服务：http://localhost:5173"
echo ""
echo "按 Ctrl+C 停止服务"

# 打开浏览器（如果可用）
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:5173 &
elif command -v open &> /dev/null; then
    open http://localhost:5173 &
fi

# 等待用户中断
wait $FRONTEND_PID $BACKEND_PID