#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/assemble.mjs
rm -rf dist
mkdir -p dist/server dist/.openai
cp worker/index.js dist/server/index.js
cp .openai/hosting.json dist/.openai/hosting.json
cp -R drizzle dist/.openai/drizzle
node --input-type=module --check < dist/server/index.js
node --check web/app.js
node --check web/learnly.js
node --check web/art.js
node --check web/studio.js

node --check web/growth.js

node --check web/planner.js

node --check web/account.js
