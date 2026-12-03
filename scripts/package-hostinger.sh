#!/usr/bin/env bash
#
# Monta o pacote de deploy para a hospedagem compartilhada da Hostinger.
#
#   npm run package:hostinger -- https://seudominio.com.br            # primeiro deploy
#   npm run package:hostinger -- https://seudominio.com.br --update   # atualização (sem .env)
#
# Gera deploy/vw2-hostinger.zip com:
#   public_html/      site React na raiz + CMS Laravel (pasta pública) em /cms
#   cms-app/          resto do Laravel, fora da pasta pública, com vendor/ pronto
#
set -euo pipefail

URL="${1:-}"
MODE="${2:-}"

if [[ ! "$URL" =~ ^https?://[^/]+/?$ ]]; then
    echo "Uso: npm run package:hostinger -- https://seudominio.com.br [--update]" >&2
    exit 1
fi

URL="${URL%/}"
HOST="${URL#*://}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TPL="$ROOT/deploy/hostinger"
OUT="$ROOT/deploy/out"
ZIP="$ROOT/deploy/vw2-hostinger.zip"

step() { printf '\n\033[1m▸ %s\033[0m\n' "$1"; }

rm -rf "$OUT" "$ZIP"
mkdir -p "$OUT/public_html/cms" "$OUT/cms-app"

step "Site: build com VITE_API_URL=$URL/cms"
(cd "$ROOT" && VITE_API_URL="$URL/cms" npm run build --silent)
cp -R "$ROOT/dist/." "$OUT/public_html/"
cp "$TPL/site.htaccess" "$OUT/public_html/.htaccess"
[[ -d "$OUT/public_html/assets" ]] && cp "$TPL/assets.htaccess" "$OUT/public_html/assets/.htaccess"

step "CMS: tema do admin e assets do Filament"
(cd "$ROOT/cms-laravel" && npm run build --silent && php artisan filament:assets --quiet)

step "CMS: código do app (sem dev, sem dados locais)"
rsync -a \
    --exclude='/public' --exclude='/node_modules' --exclude='/vendor' --exclude='/tests' \
    --exclude='/.env' --exclude='/.env.*' --exclude='/database/*.sqlite' \
    --exclude='/storage/' --exclude='/bootstrap/cache/*.php' \
    --exclude='/.git' --exclude='/CLAUDE.md' --exclude='/AGENTS.md' --exclude='/.phpunit*' \
    --exclude='/phpunit.xml' --exclude='/package*.json' --exclude='/vite.config.js' --exclude='/resources/css' \
    "$ROOT/cms-laravel/" "$OUT/cms-app/"
mkdir -p "$OUT/cms-app/storage/app/private" "$OUT/cms-app/storage/app/public" \
    "$OUT/cms-app/storage/framework/cache/data" "$OUT/cms-app/storage/framework/sessions" \
    "$OUT/cms-app/storage/framework/views" "$OUT/cms-app/storage/logs" "$OUT/cms-app/bootstrap/cache"

step "CMS: composer install --no-dev"
(cd "$OUT/cms-app" && composer install --no-dev --optimize-autoloader --no-interaction --no-progress --quiet)
# Os scripts do composer publicam assets em cms-app/public; a pasta pública real é public_html/cms.
rm -rf "$OUT/cms-app/public"

step "CMS: pasta pública em public_html/cms"
rsync -a --exclude='/storage' --exclude='/hot' --exclude='/index.php' \
    "$ROOT/cms-laravel/public/" "$OUT/public_html/cms/"
cp "$TPL/cms-index.php" "$OUT/public_html/cms/index.php"
mkdir -p "$OUT/public_html/cms/storage"

if [[ "$MODE" != "--update" ]]; then
    step "CMS: .env de produção"
    APP_KEY="base64:$(openssl rand -base64 32)"
    DEPLOY_TOKEN="$(openssl rand -hex 24)"
    PROPOSAL_PASSWORD="$(openssl rand -hex 5)"
    sed -e "s|__APP_KEY__|$APP_KEY|" \
        -e "s|__SITE_URL__|$URL|g" \
        -e "s|__SITE_HOST__|${HOST#www.}|g" \
        -e "s|__DEPLOY_TOKEN__|$DEPLOY_TOKEN|" \
        -e "s|__PROPOSAL_PASSWORD__|$PROPOSAL_PASSWORD|" \
        "$TPL/env.production" > "$OUT/cms-app/.env"
fi

step "Compactando"
(cd "$OUT" && zip -qr -X "$ZIP" public_html cms-app)

echo
echo "Pronto: deploy/vw2-hostinger.zip ($(du -h "$ZIP" | cut -f1))"
if [[ "$MODE" != "--update" ]]; then
    echo "Depois de enviar e preencher o .env, abra uma vez:"
    echo "  $URL/cms/deploy/$DEPLOY_TOKEN"
    echo "Senha das propostas para clientes: $PROPOSAL_PASSWORD (em cms-app/.env)"
else
    echo "Atualização: o pacote não traz .env; o do servidor continua valendo."
fi
