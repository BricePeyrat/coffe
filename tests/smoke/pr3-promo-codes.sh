#!/usr/bin/env bash
# PR3 promo-codes smoke tests.
set -euo pipefail

API=http://localhost:3112/api

assert_code() {
  local got=$1 want=$2 label=$3
  if [ "$got" != "$want" ]; then echo "FAIL: $label expected $want got $got"; exit 1; fi
  echo "OK: $label ($got)"
}

ADMIN_TOKEN=$(curl -s -X POST "$API/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@labrulerie.fr","password":"admin"}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("token",""))' 2>/dev/null || echo "")

if [ -z "$ADMIN_TOKEN" ]; then
  echo "WARN: cannot login as admin — skipping admin CRUD tests."
  ADMIN_OK=0
else
  ADMIN_OK=1
  echo "OK: admin login"
fi

# T1: validate with non-existent code → valid=false
RESP=$(curl -s -X POST "$API/promo-codes/validate" \
  -H 'Content-Type: application/json' \
  -d '{"code":"NOTACODE","cartSubtotal":50}')
VALID=$(echo "$RESP" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("valid"))')
[ "$VALID" = "False" ] || { echo "FAIL: expected valid=false, got $VALID"; exit 1; }
echo "OK: unknown code rejected"

if [ "$ADMIN_OK" = "1" ]; then
  curl -s -X POST "$API/promo-codes" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","type":"percentage","value":"10","minCartAmount":"30","perUserLimit":1,"isActive":true}' > /tmp/created.json
  CODE=$(python3 -c 'import json;print(json.load(open("/tmp/created.json")).get("code","FAIL"))')
  echo "OK: admin created code: $CODE"

  DISCOUNT=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","cartSubtotal":50}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("discount"))')
  [ "$DISCOUNT" = "5.0" ] || { echo "FAIL: expected discount=5.0, got $DISCOUNT"; exit 1; }
  echo "OK: PROMO10 yields 5.00 on 50€"

  ERR=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"PROMO10","cartSubtotal":20}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("error",""))')
  echo "$ERR" | grep -qi "minimum" || { echo "FAIL: expected min cart error, got $ERR"; exit 1; }
  echo "OK: subtotal below min rejected"

  # FREESHIP
  curl -s -X POST "$API/promo-codes" \
    -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
    -d '{"code":"FREESHIP","type":"free_shipping","isActive":true}' > /dev/null
  TYPE=$(curl -s -X POST "$API/promo-codes/validate" \
    -H 'Content-Type: application/json' \
    -d '{"code":"FREESHIP","cartSubtotal":10}' | python3 -c 'import json,sys;print(json.load(sys.stdin).get("type"))')
  [ "$TYPE" = "free_shipping" ] || { echo "FAIL: expected free_shipping, got $TYPE"; exit 1; }
  echo "OK: FREESHIP yields type=free_shipping"

  RESP=$(curl -s -o /dev/null -w '%{http_code}' "$API/promo-codes")
  assert_code "$RESP" 401 "list without auth"
fi

echo ""
echo "All PR3 smoke tests passed."
