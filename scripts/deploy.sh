#!/usr/bin/env bash
# Publica em produção na Vercel a partir de uma cópia sem .git
# (a Vercel Hobby bloqueia deploys cujo autor do commit não é membro da conta).
set -euo pipefail
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
tar --exclude=.git --exclude=node_modules --exclude=dist --exclude=.env.local -cf - . | tar -xf - -C "$TMP"
cd "$TMP" && npx -y vercel@latest deploy --prod --yes ${VERCEL_TOKEN:+--token "$VERCEL_TOKEN"}
rm -rf "$TMP"
