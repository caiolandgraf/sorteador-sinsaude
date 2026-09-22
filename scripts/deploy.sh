#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Instalando dependências"
if command -v pnpm >/dev/null 2>&1; then
  pnpm install --frozen-lockfile
else
  echo "pnpm não encontrado. Instale com: npm i -g pnpm" >&2
  exit 1
fi

echo "==> Build de produção"
pnpm build

mkdir -p logs

if ! command -v pm2 >/dev/null 2>&1; then
  echo "PM2 não encontrado. Instale com: npm i -g pm2" >&2
  exit 1
fi

if pm2 describe sorteador-sinsaude >/dev/null 2>&1; then
  echo "==> Recarregando app no PM2"
  pm2 reload ecosystem.config.cjs --env production
else
  echo "==> Iniciando app no PM2"
  pm2 start ecosystem.config.cjs --env production
fi

pm2 save
echo "==> Deploy concluído"
pm2 status sorteador-sinsaude
