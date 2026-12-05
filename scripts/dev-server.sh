#!/usr/bin/env bash
# Stops any preview server on :4173, rebuilds, and restarts it.
# Windows keeps a lock on dist files while the server runs, so the build
# fails unless the server is stopped first.
set -e
cd "$(dirname "$0")/.."
PID=$(netstat -ano | grep ":4173" | grep LISTENING | head -1 | awk '{print $NF}' || true)
if [ -n "$PID" ]; then taskkill //PID "$PID" //F >/dev/null 2>&1 || true; sleep 1; fi
npm run build 2>&1 | tail -2
(npm run preview > /tmp/preview.log 2>&1 &)
for i in $(seq 1 30); do
  if curl -s -o /dev/null http://localhost:4173/; then echo "preview ready"; exit 0; fi
  sleep 1
done
echo "preview failed to start"; cat /tmp/preview.log; exit 1
