#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# toolconv.com 一键部署脚本 (Next.js SSG)
# ============================================================

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_NAME="toolconv-landing"
DOMAIN="toolconv.com"
GITHUB_REPO="Desge/toolconv-landing"

cd "$PROJECT_DIR"

echo "=========================================="
echo "  toolconv.com 一键部署 (Next.js SSG)"
echo "=========================================="

# ---------- 1. 前置检查 ----------
echo ""
echo "[1/5] 前置检查..."

if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI 未安装，正在安装..."
    npm install -g vercel
fi
echo "  ✅ Vercel CLI: $(vercel --version 2>&1 | head -1)"

if ! command -v git &> /dev/null; then
    echo "❌ Git 未安装"
    exit 1
fi
echo "  ✅ Git: $(git --version)"

# 检查未提交更改
if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
    echo "  ⚠️  检测到未提交的更改"
    read -p "  是否先提交? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        COMMIT_MSG="${1:-deploy: update $(date '+%Y-%m-%d %H:%M')}"
        git add -A
        git commit -m "$COMMIT_MSG"
        echo "  ✅ 已提交: $COMMIT_MSG"
    fi
fi

# ---------- 2. 本地构建 ----------
echo ""
echo "[2/5] Next.js 构建..."

npm run build
if [[ $? -ne 0 ]]; then
    echo "❌ 构建失败"
    exit 1
fi
echo "  ✅ 构建成功"

# 统计生成页面数
HTML_COUNT=$(find out -name "*.html" | wc -l | tr -d ' ')
echo "  📄 生成 HTML 页面数: $HTML_COUNT"

# ---------- 3. 部署到 Vercel ----------
echo ""
echo "[3/5] 部署到 Vercel 生产环境..."

vercel --prod --yes --archive=tgz

echo "  ✅ Vercel 部署完成"

# ---------- 4. 推送到 GitHub ----------
echo ""
echo "[4/5] 推送到 GitHub ($GITHUB_REPO)..."

CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "main")

if git push origin "$CURRENT_BRANCH" 2>&1; then
    echo "  ✅ GitHub 推送成功"
else
    echo "  ⚠️  直连推送失败，尝试代理..."
    GIT_SSH_COMMAND="ssh -o ProxyCommand='nc -X 5 -x 127.0.0.1:7890 %h %p'" git push origin "$CURRENT_BRANCH"
    echo "  ✅ 通过代理推送成功"
fi

# ---------- 5. 部署验证 ----------
echo ""
echo "[5/5] 部署验证..."

sleep 5

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://$DOMAIN" 2>/dev/null || echo "000")
if [[ "$HTTP_CODE" == "200" ]]; then
    echo "  ✅ https://$DOMAIN 返回 200 OK"
else
    echo "  ⚠️  https://$DOMAIN 返回 HTTP $HTTP_CODE（可能需要等待 CDN 缓存刷新）"
fi

echo ""
echo "=========================================="
echo "  🎉 部署完成!"
echo "  🌐 https://$DOMAIN"
echo "  📊 https://vercel.com/dashboard"
echo "=========================================="
