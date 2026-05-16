#!/bin/sh
# Comprehensive check: every page renders + every CRUD endpoint works
BASE="http://localhost:3000"
PASS=0
FAIL=0
ERRORS=""

ok()   { PASS=$((PASS+1)); printf "  \033[32m✓\033[0m %s\n" "$1"; }
fail() { FAIL=$((FAIL+1)); printf "  \033[31m✗\033[0m %s\n" "$1"; ERRORS="$ERRORS\n  - $1"; }

curl_code() {
  /usr/bin/curl -s -o /dev/null -w "%{http_code}" "$1"
}

curl_body() {
  /usr/bin/curl -s "$@"
}

contains() {
  echo "$1" | /usr/bin/grep -q "$2"
}

section() {
  printf "\n\033[1;34m== %s ==\033[0m\n" "$1"
}

#############################################
section "1. Page rendering"
#############################################
PAGES="/ /tickets /tickets/new /spk /calendar /technicians /reviews /analytics /settings /tickets/notfound"
for p in $PAGES; do
  code=$(curl_code "$BASE$p")
  if [ "$code" = "200" ]; then
    ok "GET $p → $code"
  else
    fail "GET $p → $code"
  fi
done

# Pages that depend on existing seed
SEEDED="/tickets/tk1 /tickets/tk2 /tickets/tk3 /tickets/tk4 /tickets/tk5 /tickets/tk6 /technicians/t1 /technicians/t2 /technicians/t3 /technicians/t4"
for p in $SEEDED; do
  code=$(curl_code "$BASE$p")
  if [ "$code" = "200" ]; then
    ok "GET $p → $code"
  else
    fail "GET $p → $code"
  fi
done

#############################################
section "2. Page content rendering (DB data)"
#############################################
HOME=$(curl_body "$BASE/")
contains "$HOME" "Halo, Admin"      && ok "Home shows greeting"      || fail "Home greeting missing"
contains "$HOME" "PT Mitra Sentosa" && ok "Home shows seed customer" || fail "Home customer missing"
contains "$HOME" "Bayu Pratama"     && ok "Home shows seed tech"     || fail "Home tech missing"

TLIST=$(curl_body "$BASE/tickets")
contains "$TLIST" "TKT-20260516-001" && ok "Tickets list shows codes" || fail "Tickets list missing codes"

TDETAIL=$(curl_body "$BASE/tickets/tk1")
contains "$TDETAIL" "Internet di gerai" && ok "Ticket detail title"    || fail "Ticket detail title missing"
contains "$TDETAIL" "Bayu Pratama"      && ok "Ticket detail tech"     || fail "Ticket detail tech missing"
contains "$TDETAIL" "Onsite"            && ok "Ticket detail status"   || fail "Ticket detail status missing"

TPROFILE=$(curl_body "$BASE/technicians/t1")
contains "$TPROFILE" "Bayu Pratama"      && ok "Tech profile name"  || fail "Tech profile name missing"
contains "$TPROFILE" "Senior Field"      && ok "Tech profile role"  || fail "Tech profile role missing"
contains "$TPROFILE" "Final Score"       && ok "Tech profile stats" || fail "Tech profile stats missing"

SPKPAGE=$(curl_body "$BASE/spk")
contains "$SPKPAGE" "SPK/2026/05" && ok "SPK list shows numbers" || fail "SPK list missing"

CAL=$(curl_body "$BASE/calendar")
contains "$CAL" "Bayu Pratama" && ok "Calendar shows technicians" || fail "Calendar missing techs"

REV=$(curl_body "$BASE/reviews")
contains "$REV" "PT Aman Sejahtera" && ok "Reviews shows customer comments" || fail "Reviews missing"

ANA=$(curl_body "$BASE/analytics")
contains "$ANA" "Total Tickets" && ok "Analytics shows stats" || fail "Analytics missing"

NEW=$(curl_body "$BASE/tickets/new")
contains "$NEW" "Buat Ticket Baru" && ok "New ticket form renders" || fail "New ticket form missing"

NF=$(curl_body "$BASE/tickets/notfound")
contains "$NF" "Halaman tidak ditemukan" && ok "404 handler works" || fail "404 broken"

#############################################
section "3. Read APIs"
#############################################
BODY=$(curl_body "$BASE/api/health")
contains "$BODY" '"ok":true' && ok "GET /api/health" || fail "GET /api/health"

BODY=$(curl_body "$BASE/api/tickets")
contains "$BODY" '"id":"tk1"' && ok "GET /api/tickets returns seeded data" || fail "GET /api/tickets"

BODY=$(curl_body "$BASE/api/tickets/tk1")
contains "$BODY" "Internet di gerai" && ok "GET /api/tickets/tk1" || fail "GET /api/tickets/tk1"

BODY=$(curl_body "$BASE/api/tickets/notfound-id")
contains "$BODY" '"error":"Not found"' && ok "GET /api/tickets/<bad> → 404" || fail "GET /api/tickets/<bad>"

BODY=$(curl_body "$BASE/api/technicians")
contains "$BODY" "Bayu Pratama" && ok "GET /api/technicians" || fail "GET /api/technicians"

BODY=$(curl_body "$BASE/api/technicians/t1")
contains "$BODY" "Senior Field Engineer" && ok "GET /api/technicians/t1" || fail "GET /api/technicians/t1"

BODY=$(curl_body "$BASE/api/spk")
contains "$BODY" "SPK/2026" && ok "GET /api/spk" || fail "GET /api/spk"

BODY=$(curl_body "$BASE/api/reviews")
contains "$BODY" "PT Aman Sejahtera" && ok "GET /api/reviews" || fail "GET /api/reviews"

BODY=$(curl_body "$BASE/api/search?q=Sudirman")
contains "$BODY" "Internet di gerai" && ok "GET /api/search match ticket" || fail "GET /api/search ticket"

BODY=$(curl_body "$BASE/api/search?q=Bayu")
contains "$BODY" "Bayu Pratama" && ok "GET /api/search match tech" || fail "GET /api/search tech"

BODY=$(curl_body "$BASE/api/search?q=zzzzzzz")
contains "$BODY" '"tickets":\[\]' && ok "GET /api/search empty result" || fail "GET /api/search empty"

BODY=$(curl_body "$BASE/api/tickets?status=Open")
contains "$BODY" '"status":"Open"' && ok "Filter tickets by status" || fail "Filter tickets"

#############################################
section "4. Validation (rejected bad input)"
#############################################
BODY=$(curl_body -X POST "$BASE/api/tickets" -H "content-type: application/json" -d '{}')
contains "$BODY" "wajib" && ok "POST /api/tickets rejects empty" || fail "POST /api/tickets validation"

BODY=$(curl_body -X POST "$BASE/api/spk" -H "content-type: application/json" -d '{}')
contains "$BODY" "wajib" && ok "POST /api/spk rejects empty" || fail "POST /api/spk validation"

BODY=$(curl_body -X POST "$BASE/api/technicians" -H "content-type: application/json" -d '{}')
contains "$BODY" "wajib" && ok "POST /api/technicians rejects empty" || fail "POST /api/technicians validation"

#############################################
section "5. Ticket CRUD lifecycle"
#############################################
CREATE_BODY=$(curl_body -X POST "$BASE/api/tickets" -H "content-type: application/json" \
  -d '{"customerName":"PT Backend Test","title":"Smoke test ticket","description":"Otomatis dihapus setelah test","priority":"High","category":"Networking","channel":"Web"}')
TICKET_ID=$(echo "$CREATE_BODY" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
TICKET_CODE=$(echo "$CREATE_BODY" | /usr/bin/sed -E 's/.*"code":"([^"]+)".*/\1/' | head -c 32)
if [ -n "$TICKET_ID" ] && [ "$TICKET_ID" != "$CREATE_BODY" ]; then
  ok "POST /api/tickets → $TICKET_ID ($TICKET_CODE)"
else
  fail "POST /api/tickets did not return id"
fi

contains "$CREATE_BODY" '"status":"Open"' && ok "New ticket starts as Open" || fail "New ticket status wrong"
contains "$CREATE_BODY" '"priority":"High"' && ok "Priority preserved" || fail "Priority wrong"
contains "$CREATE_BODY" '"slaDueAt"' && ok "SLA computed" || fail "SLA missing"

# Detail page should now render
code=$(curl_code "$BASE/tickets/$TICKET_ID")
[ "$code" = "200" ] && ok "GET /tickets/$TICKET_ID page" || fail "GET /tickets/$TICKET_ID page → $code"

# Update via PATCH
BODY=$(curl_body -X PATCH "$BASE/api/tickets/$TICKET_ID" -H "content-type: application/json" \
  -d '{"title":"Smoke test updated","status":"In Progress"}')
contains "$BODY" "Smoke test updated" && ok "PATCH /api/tickets updates title" || fail "PATCH title"
contains "$BODY" '"status":"In Progress"' && ok "PATCH /api/tickets updates status" || fail "PATCH status"

#############################################
section "6. Assign technician via PATCH"
#############################################
BODY=$(curl_body -X PATCH "$BASE/api/tickets/$TICKET_ID" -H "content-type: application/json" \
  -d '{"assignedTo":"t1"}')
contains "$BODY" '"assignedTo":"t1"' && ok "PATCH assignedTo" || fail "PATCH assignedTo"
contains "$BODY" '"technicianName":"Bayu Pratama"' && ok "Assigned tech join populated" || fail "Tech join missing"

#############################################
section "7. SPK CRUD"
#############################################
START=$(/bin/date -u +"%Y-%m-%dT%H:%M:00.000Z")
END=$(/bin/date -u -v+2H +"%Y-%m-%dT%H:%M:00.000Z" 2>/dev/null || /bin/date -u +"%Y-%m-%dT%H:%M:00.000Z")
SPK_BODY=$(curl_body -X POST "$BASE/api/spk" -H "content-type: application/json" \
  -d "{\"ticketId\":\"$TICKET_ID\",\"technicianId\":\"t2\",\"start\":\"$START\",\"end\":\"$END\",\"location\":\"Test Office\"}")
SPK_ID=$(echo "$SPK_BODY" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
if [ -n "$SPK_ID" ] && [ "$SPK_ID" != "$SPK_BODY" ]; then
  ok "POST /api/spk → $SPK_ID"
else
  fail "POST /api/spk failed: $SPK_BODY"
fi

contains "$SPK_BODY" "Test Office" && ok "SPK location saved" || fail "SPK location"
contains "$SPK_BODY" '"status":"Scheduled"' && ok "SPK starts Scheduled" || fail "SPK status"

# Verify ticket got reassigned by SPK creation
BODY=$(curl_body "$BASE/api/tickets/$TICKET_ID")
contains "$BODY" '"assignedTo":"t2"' && ok "SPK creation reassigned ticket" || fail "Reassign by SPK"

# Update SPK status
BODY=$(curl_body -X PATCH "$BASE/api/spk/$SPK_ID" -H "content-type: application/json" \
  -d '{"status":"On The Way"}')
contains "$BODY" '"ok":true' && ok "PATCH SPK status" || fail "PATCH SPK status"

# Cleanup
BODY=$(curl_body -X DELETE "$BASE/api/spk/$SPK_ID")
contains "$BODY" '"ok":true' && ok "DELETE SPK" || fail "DELETE SPK"

#############################################
section "8. Status transitions"
#############################################
BODY=$(curl_body -X PATCH "$BASE/api/tickets/$TICKET_ID" -H "content-type: application/json" \
  -d '{"status":"Resolved"}')
contains "$BODY" '"status":"Resolved"' && ok "Status → Resolved" || fail "Status Resolved"
contains "$BODY" '"resolvedAt":"' && ok "resolvedAt auto-set" || fail "resolvedAt missing"

BODY=$(curl_body -X PATCH "$BASE/api/tickets/$TICKET_ID" -H "content-type: application/json" \
  -d '{"status":"Closed"}')
contains "$BODY" '"status":"Closed"' && ok "Status → Closed" || fail "Status Closed"

#############################################
section "9. Technician CRUD"
#############################################
TECH_BODY=$(curl_body -X POST "$BASE/api/technicians" -H "content-type: application/json" \
  -d '{"name":"Test Backend Tech","role":"Junior","region":"Jakarta","skills":["A","B"]}')
TECH_ID=$(echo "$TECH_BODY" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
if [ -n "$TECH_ID" ] && [ "$TECH_ID" != "$TECH_BODY" ]; then
  ok "POST /api/technicians → $TECH_ID"
else
  fail "POST /api/technicians"
fi

contains "$TECH_BODY" '"available":true' && ok "Tech defaults available" || fail "Tech default availability"

# Read back
BODY=$(curl_body "$BASE/api/technicians/$TECH_ID")
contains "$BODY" "Test Backend Tech" && ok "GET /api/technicians/$TECH_ID" || fail "GET tech"

# Patch availability
BODY=$(curl_body -X PATCH "$BASE/api/technicians/$TECH_ID" -H "content-type: application/json" \
  -d '{"available":false,"region":"Bandung"}')
contains "$BODY" '"available":false' && ok "PATCH availability" || fail "PATCH availability"
contains "$BODY" '"region":"Bandung"' && ok "PATCH region" || fail "PATCH region"

# Tech profile page should render
code=$(curl_code "$BASE/technicians/$TECH_ID")
[ "$code" = "200" ] && ok "GET /technicians/$TECH_ID page" || fail "Tech profile page"

# Delete
BODY=$(curl_body -X DELETE "$BASE/api/technicians/$TECH_ID")
contains "$BODY" '"ok":true' && ok "DELETE tech" || fail "DELETE tech"

# Verify deleted
code=$(curl_code "$BASE/api/technicians/$TECH_ID")
[ "$code" = "404" ] && ok "Deleted tech returns 404" || fail "Tech still found ($code)"

#############################################
section "10. Cleanup test ticket"
#############################################
BODY=$(curl_body -X DELETE "$BASE/api/tickets/$TICKET_ID")
contains "$BODY" '"ok":true' && ok "DELETE test ticket" || fail "DELETE ticket"

#############################################
section "11. Settings & Rating page rendering"
#############################################
SET=$(curl_body "$BASE/settings")
contains "$SET" "Profil Organisasi" && ok "Settings page renders" || fail "Settings broken"

# Rating page with bad token shows error state
RATE=$(curl_body "$BASE/rating/invalid-token-xyz")
contains "$RATE" "Link tidak valid" && ok "Rating page invalid token state" || fail "Rating invalid state"

#############################################
section "12. Rating end-to-end (token → submit)"
#############################################
# Create ticket → assign → resolve → token → submit
RT=$(curl_body -X POST "$BASE/api/tickets" -H "content-type: application/json" \
  -d '{"customerName":"PT Rating Flow","title":"Rating flow","description":"e2e","priority":"High","category":"Networking","channel":"Web"}')
RT_ID=$(echo "$RT" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)

curl_body -X PATCH "$BASE/api/tickets/$RT_ID" -H "content-type: application/json" \
  -d '{"assignedTo":"t1","status":"Resolved"}' > /dev/null
ok "Test ticket prepared (assigned + resolved)"

# Generate rating token
TR=$(curl_body -X POST "$BASE/api/rating-tokens" -H "content-type: application/json" \
  -d "{\"ticketId\":\"$RT_ID\"}")
TOKEN=$(echo "$TR" | /usr/bin/sed -E 's/.*"token":"([^"]+)".*/\1/' | head -c 64)
[ -n "$TOKEN" ] && ok "Generated rating token" || fail "Generate token"

# Public rating page renders for valid token
RP=$(curl_body "$BASE/rating/$TOKEN")
contains "$RP" "Bagaimana pelayanan kami" && ok "Public rating page renders form" || fail "Rating form not shown"
contains "$RP" "Bayu Pratama" && ok "Public rating shows technician name" || fail "Tech name on rating page"

# Submit rating
BODY=$(curl_body -X POST "$BASE/api/ratings" -H "content-type: application/json" \
  -d "{\"token\":\"$TOKEN\",\"rating\":5,\"comment\":\"Excellent\",\"tags\":[\"Cepat\",\"Profesional\"]}")
contains "$BODY" '"ok":true' && ok "Submit rating success" || fail "Submit rating: $BODY"

# Re-using the same token should fail
BODY=$(curl_body -X POST "$BASE/api/ratings" -H "content-type: application/json" \
  -d "{\"token\":\"$TOKEN\",\"rating\":5}")
contains "$BODY" "sudah digunakan" && ok "Reuse token blocked" || fail "Reuse token NOT blocked: $BODY"

# Page should now show 'used' state
RP=$(curl_body "$BASE/rating/$TOKEN")
contains "$RP" "Link sudah digunakan" && ok "Used token shows 'used' state" || fail "Used state missing"

# Reviews list should now contain the rating
BODY=$(curl_body "$BASE/api/reviews")
contains "$BODY" "Excellent" && ok "Review appears in list" || fail "Review missing from list"

# Cleanup
curl_body -X DELETE "$BASE/api/tickets/$RT_ID" > /dev/null
ok "Cleanup rating test ticket"

#############################################
echo ""
printf "\033[1m== Summary ==\033[0m\n"
printf "  Passed: \033[32m%d\033[0m\n" "$PASS"
printf "  Failed: \033[31m%d\033[0m\n" "$FAIL"
if [ "$FAIL" -gt 0 ]; then
  printf "\nFailures:%s\n" "$ERRORS"
  exit 1
fi
