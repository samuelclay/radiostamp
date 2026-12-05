#!/bin/sh
# Route the stick outside the build (minutes), leaving the result in
# .route-cache where the next `STICK_ROUTE=1 tsci build` picks it up.
#   tools/route.sh            dump the problem, route it, check clearances
set -e
cd "$(dirname "$0")/.."
rm -rf dist/autorouter-debug
STICK_ROUTE=1 ROUTE_DUMP_ONLY=1 ./node_modules/.bin/tsci build stick.circuit.tsx --autorouter-dump-srj all > /dev/null 2>&1 || true
mkdir -p dist/route
cp dist/autorouter-debug/phase-0.input.simple-route.json dist/route/problem.json
cp dist/stick/circuit.json dist/route/unrouted.circuit.json
bun tools/route_offline.ts dist/route/problem.json dist/route/unrouted.circuit.json dist/route/routed.circuit.json
python3 tools/clearance.py dist/route/routed.circuit.json || true
