#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROFILE="${DSH_PROFILE:-web}"
PACKAGE_SPEC="$ROOT"

usage() {
  cat <<'EOF'
安装 MGMT-Paper-Skills 到 DeepSeek Harness。

用法：
  ./install-dsh.sh [--profile 名称] [插件目录或 .tgz 文件]

环境变量：
  DSH_PROFILE    默认安装到 web profile。

示例：
  ./install-dsh.sh
  ./install-dsh.sh --profile web /绝对路径/dsh-mgmt-paper-skills-0.1.0.tgz
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    -p|--profile)
      [[ $# -ge 2 ]] || { echo "--profile 缺少参数" >&2; exit 2; }
      PROFILE="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      PACKAGE_SPEC="$1"
      shift
      ;;
  esac
done

if command -v dsh >/dev/null 2>&1; then
  DSH=(dsh)
elif command -v npx >/dev/null 2>&1; then
  DSH=(npx --yes @deepseek-ai/dsh)
else
  echo "未找到 dsh 或 npx。请先安装 Node.js 与 DeepSeek Harness。" >&2
  exit 1
fi

printf '安装到 profile：%s\n插件包：%s\n' "$PROFILE" "$PACKAGE_SPEC"
"${DSH[@]}" plugin --profile "$PROFILE" add "$PACKAGE_SPEC"
printf '\n安装完成。请重启对应的 DSH profile，再输入 / 检查 mgmt-paper-* 技能。\n'
