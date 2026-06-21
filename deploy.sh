#!/bin/bash
# ==========================================
# AI 运营自媒体系统 - 本地一键部署脚本
# 将本地代码同步到腾讯云服务器并重启服务
# 用法: 在项目根目录运行 ./deploy.sh
# ==========================================

set -e

# ---- 配置 ----
SERVER="ubuntu@124.222.0.183"
SSH_KEY="$(cd "$(dirname "$0")" && pwd)/.ssh/deploy_key"
PROJECT_DIR="/home/ubuntu/storyboard-new"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
TAR_FILE="/tmp/deploy_${TIMESTAMP}.tar.gz"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}  🚀 部署到腾讯云服务器${NC}"
echo -e "${BLUE}     $SERVER${NC}"
echo -e "${BLUE}=========================================${NC}"
echo ""

# ---- 1. 打包代码 ----
echo -e "${YELLOW}[1/4]📦 打包代码 ...${NC}"

tar \
  --exclude='node_modules' \
  --exclude='.next' \
  --exclude='.git' \
  --exclude='.ssh' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.tar.gz' \
  --exclude='npm-debug.log*' \
  --exclude='prisma/dev.db' \
  -czf "$TAR_FILE" \
  -C "$(dirname "$0")" .

PACKAGE_SIZE=$(du -h "$TAR_FILE" | cut -f1)
echo -e "  包大小: ${GREEN}${PACKAGE_SIZE}${NC}"

# ---- 2. 上传到服务器 ----
echo ""
echo -e "${YELLOW}[2/4]📤 上传到服务器 ...${NC}"

scp -i "$SSH_KEY" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  "$TAR_FILE" "$SERVER:/tmp/"

echo -e "   ${GREEN}✓ 上传完成${NC}"

# ---- 3. 服务器上构建 ----
echo ""
echo -e "${YELLOW}[3/4]🔧 服务器上构建 ...${NC}"

ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
  "$SERVER" bash -s "$TIMESTAMP" << 'REMOTE'
  set -e

  cd /home/ubuntu/storyboard-new

  echo "   解压代码中..."
  tar -xzf "/tmp/deploy_$1.tar.gz" --exclude='.env.production'

  if [ -d .next ]; then
    rm -rf .next.old
    mv .next .next.old 2>/dev/null || true
  fi

  echo "   安装依赖..."
  npm install --registry=https://registry.npmmirror.com 2>&1 | tail -2

  echo "   生成 Prisma 客户端..."
  npx prisma generate 2>&1 | tail -2

  echo "   构建应用中..."
  npm run build 2>&1 | tail -5

  echo ""
  echo -e "\033[0;34m[4/4]🔄 重启服务 ...\033[0m"

  pkill -f 'next-server' 2>/dev/null || true
  sleep 2

  nohup npm start > /tmp/next.log 2>&1 &
  NEW_PID=$!
  echo "   新进程 PID: $NEW_PID"

  sleep 4
  if kill -0 $NEW_PID 2>/dev/null; then
    echo -e "   \033[0;32m✅ 服务已成功启动\033[0m"
  else
    echo -e "   \033[1;33m⚠️  服务可能未正常启动，请检查日志:\033[0m"
    echo "   tail -20 /tmp/next.log"
  fi

  rm -rf .next.old 2>/dev/null || true
REMOTE

# ---- 4. 清理 ---- 
rm -f "$TAR_FILE"

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}  ✅ 部署完成！${NC}"
echo -e "${GREEN}     访问: http://124.222.0.183${NC}"
echo ""
echo -e "     ${YELLOW}查看日志:${NC}"
echo -e "     ssh -i .ssh/deploy_key $SERVER 'tail -20 /tmp/next.log'"
echo -e "${GREEN}=========================================${NC}"
echo ""
