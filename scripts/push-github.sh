#!/bin/bash
# Uso: ./scripts/push-github.sh SEU_USUARIO [nome-do-repo]
set -e
USER="${1:?Informe seu usuário GitHub: ./scripts/push-github.sh USUARIO}"
REPO="${2:-aimmorpg-solo}"
cd "$(dirname "$0")/.."
git add .
git status
if ! git rev-parse HEAD >/dev/null 2>&1; then
  git commit -m "Aether Quest: MMORPG solo mobile, campanha 3 atos, loot, Nano GPT"
fi
git branch -M main
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/${USER}/${REPO}.git"
fi
echo "Push para https://github.com/${USER}/${REPO}"
echo "Depois: Settings → Pages → GitHub Actions"
git push -u origin main
