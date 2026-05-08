#!/usr/bin/env bash
# PR2 wishlist smoke tests.
set -euo pipefail

API=http://localhost:3112/api
EMAIL="pr2-smoke-$(date +%s)@spireat.fr"
PASSWORD="Password123!"

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

REG=$(curl -s -X POST "$API/register" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"firstname\":\"Smoke\",\"lastname\":\"Test\"}")
TOKEN=$(echo "$REG" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("token",""))')
[ -n "$TOKEN" ] || { echo "FAIL: register did not return token"; exit 1; }
echo "OK: registered user, got JWT"

P1=$(curl -s "$API/products?itemsPerPage=2" | python3 -c '
import json,sys
d = json.load(sys.stdin)
items = d.get("hydra:member") or d.get("member") or []
print(items[0]["id"] if items else "")
')
P2=$(curl -s "$API/products?itemsPerPage=2" | python3 -c '
import json,sys
d = json.load(sys.stdin)
items = d.get("hydra:member") or d.get("member") or []
print(items[1]["id"] if len(items) > 1 else "")
')
[ -n "$P1" ] && [ -n "$P2" ] || { echo "FAIL: need at least 2 products in DB"; exit 1; }
echo "OK: using product ids $P1 and $P2"

COUNT=$(curl -s -H "Authorization: Bearer $TOKEN" "$API/favorites" | python3 -c 'import json,sys;print(len(json.load(sys.stdin).get("favorites",[])))')
[ "$COUNT" = "0" ] || { echo "FAIL: expected 0 favorites, got $COUNT"; exit 1; }
echo "OK: empty list initially"

RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P1}")
assert_code "$RESP" 201 "add P1"
CREATED=$(python3 -c 'import json;print(json.load(open("/tmp/r.json"))["created"])')
[ "$CREATED" = "True" ] || { echo "FAIL: expected created=true, got $CREATED"; exit 1; }

RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P1}")
assert_code "$RESP" 200 "add P1 again"
CREATED=$(python3 -c 'import json;print(json.load(open("/tmp/r.json"))["created"])')
[ "$CREATED" = "False" ] || { echo "FAIL: expected created=false on duplicate"; exit 1; }

RESP=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/favorites" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productId\":$P2}")
assert_code "$RESP" 201 "add P2"

COUNT=$(curl -s -H "Authorization: Bearer $TOKEN" "$API/favorites" | python3 -c 'import json,sys;print(len(json.load(sys.stdin).get("favorites",[])))')
[ "$COUNT" = "2" ] || { echo "FAIL: expected 2 favorites, got $COUNT"; exit 1; }
echo "OK: list returns 2 favorites"

RESP=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE -H "Authorization: Bearer $TOKEN" "$API/favorites/$P1")
assert_code "$RESP" 204 "remove P1"

RESP=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE -H "Authorization: Bearer $TOKEN" "$API/favorites/$P1")
assert_code "$RESP" 204 "remove P1 again (idempotent)"

RESP=$(curl -s -o /tmp/r.json -w '%{http_code}' -X POST "$API/favorites/merge" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"productIds\":[$P1,$P2,99999999]}")
assert_code "$RESP" 200 "merge"
COUNT=$(python3 -c 'import json;print(len(json.load(open("/tmp/r.json"))["favorites"]))')
[ "$COUNT" = "2" ] || { echo "FAIL: expected 2 after merge, got $COUNT"; exit 1; }
echo "OK: merge added missing + skipped unknown"

RESP=$(curl -s -o /dev/null -w '%{http_code}' "$API/favorites")
assert_code "$RESP" 401 "list without token"

echo ""
echo "All PR2 smoke tests passed."
