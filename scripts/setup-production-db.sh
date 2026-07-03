#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
SCOPE="bhargav7675s-projects"
PROD_URL="https://trackora-two.vercel.app"

echo "==> Provisioning Neon Postgres on Vercel..."
npx vercel@latest integration add neon \
  --name trackora-db \
  --scope "$SCOPE" \
  -e production -e preview -e development \
  -m region=iad1 \
  -m auth=false \
  --plan free_v3 \
  --non-interactive

echo "==> Pulling environment variables..."
npx vercel@latest env pull .env.production.local --yes --environment=production

# Neon may expose POSTGRES_URL; Prisma expects DATABASE_URL
if grep -q '^POSTGRES_URL=' .env.production.local && ! grep -q '^DATABASE_URL=' .env.production.local; then
  POSTGRES_URL=$(grep '^POSTGRES_URL=' .env.production.local | cut -d= -f2- | tr -d '"')
  npx vercel@latest env add DATABASE_URL production --value "$POSTGRES_URL" --yes --force
  echo "DATABASE_URL=\\\"$POSTGRES_URL\\\"" >> .env.production.local
fi

echo "==> Pushing Prisma schema to Neon..."
set -a
source .env.production.local
set +a
npx prisma db push

echo "==> Ensuring NEXTAUTH_URL is correct..."
npx vercel@latest env add NEXTAUTH_URL production --value "$PROD_URL" --yes --force

echo "==> Redeploying Trackora..."
npx vercel@latest deploy --prod --yes

echo "==> Done! Trackora production DB is ready at $PROD_URL"
