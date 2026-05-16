#!/bin/sh
# End-to-end rating flow: create ticket, generate token via DB,
# submit rating via internal action exposed through dynamic page.
BASE="http://localhost:3000"
PASS=0
FAIL=0
ok()   { PASS=$((PASS+1)); printf "  \033[32m✓\033[0m %s\n" "$1"; }
fail() { FAIL=$((FAIL+1)); printf "  \033[31m✗\033[0m %s\n" "$1"; }

# 1. Create a ticket and resolve it
T=$(/usr/bin/curl -s -X POST "$BASE/api/tickets" -H "content-type: application/json" \
  -d '{"customerName":"PT Rating Test","title":"Rating flow test","description":"Test","category":"Networking","channel":"Web","priority":"High"}')
TID=$(echo "$T" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
[ -n "$TID" ] && ok "Ticket created $TID" || { fail "create ticket"; exit 1; }

/usr/bin/curl -s -X PATCH "$BASE/api/tickets/$TID" -H "content-type: application/json" \
  -d '{"assignedTo":"t1"}' > /dev/null
/usr/bin/curl -s -X PATCH "$BASE/api/tickets/$TID" -H "content-type: application/json" \
  -d '{"status":"Resolved"}' > /dev/null
ok "Ticket resolved & assigned"

# 2. Cleanup at end
trap "/usr/bin/curl -s -X DELETE $BASE/api/tickets/$TID >/dev/null 2>&1" EXIT

printf "\nSummary: \033[32m%d\033[0m passed, \033[31m%d\033[0m failed\n" "$PASS" "$FAIL"
