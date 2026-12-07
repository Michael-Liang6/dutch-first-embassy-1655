#!/usr/bin/env zsh
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ $# -lt 1 ]]; then
  echo "用法: ./scripts/deploy-github.sh <GitHub仓库地址> [独立域名]"
  echo "示例 1 (绑定子域名): ./scripts/deploy-github.sh https://github.com/你的用户名/voc-1655-embassy.git voc1655.yourdomain.com"
  echo "示例 2 (仅推送仓库): ./scripts/deploy-github.sh git@github.com:你的用户名/voc-1655-embassy.git"
  exit 1
fi

REPO_URL="$1"
CUSTOM_DOMAIN="${2:-}"

if [[ -n "$CUSTOM_DOMAIN" ]]; then
  CUSTOM_DOMAIN="${CUSTOM_DOMAIN#http://}"
  CUSTOM_DOMAIN="${CUSTOM_DOMAIN#https://}"
  CUSTOM_DOMAIN="${CUSTOM_DOMAIN%%/}"
  printf "%s\n" "$CUSTOM_DOMAIN" > CNAME
  git add CNAME
  if ! git diff --cached --quiet; then
    git commit -m "chore: configure custom domain ($CUSTOM_DOMAIN)"
  fi
  echo "已写入独立域名配置 CNAME -> $CUSTOM_DOMAIN"
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git branch -M main
echo "正在推送到 GitHub ($REPO_URL)..."
git push -u origin main

GH_USER=$(echo "$REPO_URL" | sed -E 's#.*github\.com[:/]([^/]+)/.*#\1#')

echo ""
echo "=========================================================="
echo "推送完成！接下来只需在 GitHub 与域名服务商完成两步确认："
echo "1. 打开 GitHub 仓库 -> Settings -> Pages："
echo "   Build and deployment -> Source 选择 'GitHub Actions'。"
if [[ -n "$CUSTOM_DOMAIN" ]]; then
  echo "2. 在你的域名 DNS 解析后台添加记录："
  if [[ "$CUSTOM_DOMAIN" == *.*.* ]]; then
    SUB="${CUSTOM_DOMAIN%%.*}"
    echo "   类型: CNAME  | 主机记录: ${SUB}  | 记录值: ${GH_USER}.github.io"
  else
    echo "   类型: A      | 主机记录: @       | 记录值依次添加以下 4 个官方 IP:"
    echo "     185.199.108.153"
    echo "     185.199.109.153"
    echo "     185.199.110.153"
    echo "     185.199.111.153"
  fi
  echo "3. DNS 生效后，在 Settings -> Pages 勾选 'Enforce HTTPS'，"
  echo "   即可通过 https://${CUSTOM_DOMAIN} 访问本交互学术汇报！"
fi
echo "=========================================================="
