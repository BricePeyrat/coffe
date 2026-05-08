#!/usr/bin/env bash
# PR1 smoke tests — run after all Tasks complete.
# Each test asserts a single behavior; failure prints the offending HTTP code.
set -euo pipefail

API=http://localhost:3112/api
EMAIL="pr1-smoke-$(date +%s)@spireat.fr"

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

# T1: register sends verification email
RESP=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/register" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"Password123!\",\"firstname\":\"Smoke\",\"lastname\":\"Test\"}")
assert_code "$RESP" 201 "register"

sleep 1
COUNT=$(curl -s "http://localhost:8027/api/v1/messages?limit=10" | python3 -c "
import json,sys
msgs = json.load(sys.stdin).get('messages', [])
print(sum(1 for m in msgs for t in m.get('To', []) if t.get('Address') == '$EMAIL'))
")
[ "$COUNT" -ge 1 ] || { echo "FAIL: expected verification email in Mailpit, got $COUNT"; exit 1; }
echo "OK: verification email delivered"

echo ""
echo "All PR1 smoke tests passed."
