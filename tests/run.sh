#!/usr/bin/env bash
# All tests. Needs node, python3 and Playwright (NODE_MODULES = folder that holds it).
set -u
cd "$(dirname "$0")/.."
port=8931; while (exec 3<>/dev/tcp/127.0.0.1/$port) 2>/dev/null; do port=$((port + 1)); done
python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 & server=$!
trap 'kill $server 2>/dev/null' EXIT
until (exec 3<>/dev/tcp/127.0.0.1/$port) 2>/dev/null; do sleep .1; done
export BASE="http://127.0.0.1:$port/"
bad=0
for t in ${*:-units trivia slf screens smoke}; do node "tests/$t.js" || bad=1; done
[ $bad = 0 ] && echo "ALL TESTS PASSED" || echo "SOME TESTS FAILED"
exit $bad
