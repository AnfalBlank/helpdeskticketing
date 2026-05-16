#!/bin/sh
# End-to-end chat test:
#  - As Admin: list users, create direct chat with a tech, send message,
#    upload file, send with attachment.
#  - Switch to that tech, verify message arrives, send reply.
BASE="http://localhost:3000"
PASS=0
FAIL=0
ok()   { PASS=$((PASS+1)); printf "  \033[32m✓\033[0m %s\n" "$1"; }
fail() { FAIL=$((FAIL+1)); printf "  \033[31m✗\033[0m %s\n" "$1"; }
section() { printf "\n\033[1;34m== %s ==\033[0m\n" "$1"; }

JAR=/tmp/fieldops-cookies.txt
JAR_B=/tmp/fieldops-cookies-b.txt
rm -f "$JAR" "$JAR_B"

curl_a()   { /usr/bin/curl -s -b "$JAR" -c "$JAR" "$@"; }
curl_b()   { /usr/bin/curl -s -b "$JAR_B" -c "$JAR_B" "$@"; }
contains() { echo "$1" | /usr/bin/grep -q "$2"; }

section "0. Touch chat to ensure system users seeded"
# Hitting /api/chat/me triggers the seed chain in chat-repo
curl_a "$BASE/api/chat/me" > /dev/null
curl_b "$BASE/api/chat/me" > /dev/null

section "0b. Cleanup leftover conversations from previous runs"
# Login as admin and remove all conversations they created
curl_a -X POST "$BASE/api/chat/me" -H "content-type: application/json" -d '{"userId":"u_admin"}' > /dev/null
LIST=$(curl_a "$BASE/api/chat/conversations")
# Extract all conv ids
echo "$LIST" | /usr/bin/grep -oE '"id":"conv_[^"]+"' | /usr/bin/sed -E 's/"id":"([^"]+)"/\1/' \
  | while read cid; do
      curl_a -X DELETE "$BASE/api/chat/conversations/$cid" > /dev/null 2>&1
    done
ok "Cleaned previous test conversations"

section "1. Identity: switch user A → admin, B → t1 tech"
A=$(curl_a -X POST "$BASE/api/chat/me" -H "content-type: application/json" -d '{"userId":"u_admin"}')
contains "$A" "Admin Dispatcher" && ok "User A → Admin Dispatcher" || fail "Switch A: $A"
B=$(curl_b -X POST "$BASE/api/chat/me" -H "content-type: application/json" -d '{"userId":"u_t1"}')
contains "$B" "Bayu Pratama" && ok "User B → Bayu Pratama" || fail "Switch B: $B"

section "2. List users (excludes self)"
USERS_A=$(curl_a "$BASE/api/chat/users")
contains "$USERS_A" "Bayu Pratama" && ok "User A sees Bayu in list"   || fail "User A list missing Bayu"
# Inspect only the data[] portion
DATA_ONLY=$(echo "$USERS_A" | /usr/bin/sed -E 's/.*"data":\[([^]]*)\].*/\1/')
echo "$DATA_ONLY" | /usr/bin/grep -q '"id":"u_admin"' && fail "User A list contains self in data" || ok "User A list excludes self"

section "3. Create direct conversation A → B"
CRES=$(curl_a -X POST "$BASE/api/chat/conversations" -H "content-type: application/json" -d '{"userId":"u_t1"}')
CONV_ID=$(echo "$CRES" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
[ -n "$CONV_ID" ] && [ "$CONV_ID" != "$CRES" ] && ok "Created conv $CONV_ID" || fail "Create conv: $CRES"

# Idempotent: second call should return same conv id
CRES2=$(curl_a -X POST "$BASE/api/chat/conversations" -H "content-type: application/json" -d '{"userId":"u_t1"}')
CONV_ID2=$(echo "$CRES2" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
[ "$CONV_ID" = "$CONV_ID2" ] && ok "Direct conv is idempotent" || fail "Direct conv NOT idempotent: $CONV_ID2"

# B should also see this conversation in their list
B_LIST=$(curl_b "$BASE/api/chat/conversations")
contains "$B_LIST" "$CONV_ID" && ok "User B sees conversation"        || fail "User B doesn't see conversation"
contains "$B_LIST" "Admin Dispatcher" && ok "User B sees admin name"  || fail "User B missing admin name"

section "4. Send text message A → B"
SEND=$(curl_a -X POST "$BASE/api/chat/conversations/$CONV_ID/messages" \
  -H "content-type: application/json" -d '{"body":"Halo Bayu, ada update?"}')
contains "$SEND" "Halo Bayu" && ok "Send text message"  || fail "Send: $SEND"

section "5. B receives unread"
ME_B=$(curl_b "$BASE/api/chat/me")
echo "$ME_B" | /usr/bin/grep -q '"unread":[1-9]' && ok "B has unread > 0" || fail "B unread missing: $ME_B"

section "6. B reads messages and replies"
MSGS_B=$(curl_b "$BASE/api/chat/conversations/$CONV_ID/messages")
contains "$MSGS_B" "Halo Bayu" && ok "B fetched message" || fail "B fetch failed: $MSGS_B"

# Mark read
RR=$(curl_b -X POST "$BASE/api/chat/conversations/$CONV_ID/read")
contains "$RR" '"ok":true' && ok "B marked read" || fail "B mark read failed"
ME_B2=$(curl_b "$BASE/api/chat/me")
echo "$ME_B2" | /usr/bin/grep -q '"unread":0' && ok "B unread cleared" || fail "B unread not cleared: $ME_B2"

# Reply from B
REPLY=$(curl_b -X POST "$BASE/api/chat/conversations/$CONV_ID/messages" \
  -H "content-type: application/json" -d '{"body":"Sudah ditangani, Pak."}')
contains "$REPLY" "Sudah ditangani" && ok "B replied" || fail "B reply failed: $REPLY"

# A now has unread
ME_A=$(curl_a "$BASE/api/chat/me")
echo "$ME_A" | /usr/bin/grep -q '"unread":[1-9]' && ok "A has unread after reply" || fail "A unread not set"

section "7. Polling endpoint with since=<time>"
NOW=$(/bin/date -u +"%Y-%m-%dT%H:%M:%S.000Z")
sleep 1
# Send another from B
curl_b -X POST "$BASE/api/chat/conversations/$CONV_ID/messages" \
  -H "content-type: application/json" -d '{"body":"Ada lagi update penting"}' > /dev/null
POLL=$(curl_a "$BASE/api/chat/conversations/$CONV_ID/messages?since=$NOW")
contains "$POLL" "Ada lagi update penting" && ok "Poll returns only new msg" || fail "Poll failed: $POLL"
echo "$POLL" | /usr/bin/grep -q "Halo Bayu" && fail "Poll returned old msgs" || ok "Poll excludes old msgs"

section "8. File upload (text + image)"
# Create test files
echo "Hello upload test" > /tmp/upload_test.txt
# Tiny PNG (1x1 transparent)
/bin/echo -n "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==" \
  | /usr/bin/base64 -D > /tmp/upload_test.png 2>/dev/null \
  || /bin/echo -n "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==" \
       | /usr/bin/base64 --decode > /tmp/upload_test.png

UP=$(curl_a -X POST "$BASE/api/uploads" \
  -F "file=@/tmp/upload_test.txt" \
  -F "file=@/tmp/upload_test.png")
contains "$UP" '"kind":"image"' && ok "Image uploaded" || fail "Image upload: $UP"
contains "$UP" '"kind":"file"'  && ok "File uploaded"  || fail "File upload"
contains "$UP" '/uploads/'      && ok "URL returned"   || fail "URL missing"

# Reject too-big or unsupported
/bin/dd if=/dev/zero of=/tmp/big.bin bs=1m count=11 2>/dev/null
BIG=$(curl_a -X POST "$BASE/api/uploads" -F "file=@/tmp/big.bin")
contains "$BIG" "terlalu besar" && ok "Reject >10MB"  || fail "Big file accepted: $BIG"

# Empty upload (multipart with no file)
EMPTY=$(curl_a -X POST "$BASE/api/uploads" -F "x=1")
contains "$EMPTY" "Tidak ada file" && ok "Reject empty upload" || fail "Empty upload accepted: $EMPTY"

section "9. Send message with attachment"
# Extract first url from UP
URL=$(echo "$UP" | /usr/bin/sed -E 's/.*"url":"(\/uploads\/[^"]+)".*/\1/' | head -c 200)
SENDA=$(curl_a -X POST "$BASE/api/chat/conversations/$CONV_ID/messages" \
  -H "content-type: application/json" \
  -d "{\"body\":\"Foto kondisi router\",\"attachments\":[{\"url\":\"$URL\",\"name\":\"router.png\",\"mime\":\"image/png\",\"size\":68,\"kind\":\"image\"}]}")
contains "$SENDA" "Foto kondisi router" && ok "Sent message with attachment" || fail "Attachment send: $SENDA"

# B should see attachment
MSGS_B=$(curl_b "$BASE/api/chat/conversations/$CONV_ID/messages")
contains "$MSGS_B" "Foto kondisi router" && ok "B sees attachment message" || fail "Attachment not visible to B"
contains "$MSGS_B" '"kind":"image"'      && ok "Attachment metadata"      || fail "Attachment metadata"

section "10. Validation"
# Empty message rejected
BV=$(curl_a -X POST "$BASE/api/chat/conversations/$CONV_ID/messages" \
  -H "content-type: application/json" -d '{"body":""}')
contains "$BV" "kosong" && ok "Empty message rejected" || fail "Empty msg accepted: $BV"

# Self-chat rejected
SC=$(curl_a -X POST "$BASE/api/chat/conversations" \
  -H "content-type: application/json" -d '{"userId":"u_admin"}')
contains "$SC" "diri sendiri" && ok "Self-chat rejected" || fail "Self-chat allowed: $SC"

# Non-member can't read
JAR_C=/tmp/fieldops-cookies-c.txt
rm -f "$JAR_C"
/usr/bin/curl -s -b "$JAR_C" -c "$JAR_C" "$BASE/api/chat/me" > /dev/null
/usr/bin/curl -s -b "$JAR_C" -c "$JAR_C" -X POST "$BASE/api/chat/me" \
  -H "content-type: application/json" -d '{"userId":"u_t2"}' > /dev/null
NM=$(/usr/bin/curl -s -b "$JAR_C" -c "$JAR_C" \
  "$BASE/api/chat/conversations/$CONV_ID/messages")
contains "$NM" "Bukan anggota" && ok "Non-member blocked" || fail "Non-member NOT blocked: $NM"

section "11. Group chat"
GR=$(curl_a -X POST "$BASE/api/chat/conversations" -H "content-type: application/json" \
  -d '{"type":"group","title":"Tim Maintenance","memberIds":["u_t1","u_t2","u_t3"]}')
GID=$(echo "$GR" | /usr/bin/sed -E 's/.*"id":"([^"]+)".*/\1/' | head -c 64)
[ -n "$GID" ] && [ "$GID" != "$GR" ] && ok "Group created $GID" || fail "Group create: $GR"

# A sends message
curl_a -X POST "$BASE/api/chat/conversations/$GID/messages" \
  -H "content-type: application/json" -d '{"body":"Briefing pagi"}' > /dev/null
# B (t1) sees it
LIST_B=$(curl_b "$BASE/api/chat/conversations")
contains "$LIST_B" "Tim Maintenance" && ok "Group member sees group"       || fail "Group missing in B list"

GR_VAL=$(curl_a -X POST "$BASE/api/chat/conversations" -H "content-type: application/json" \
  -d '{"type":"group","title":"Solo group","memberIds":["u_t1"]}')
contains "$GR_VAL" "minimal butuh" && ok "Group with <2 members rejected" || fail "Solo group allowed: $GR_VAL"

section "12. Page rendering (chat UI)"
PR=$(/bin/sh -c "/usr/bin/curl -s -b $JAR -c $JAR $BASE/chat")
contains "$PR" "Percakapan" && ok "/chat renders sidebar" || fail "/chat broken"
contains "$PR" "Bayu Pratama" && ok "/chat shows conversations" || fail "Conversations missing in UI"

DETAIL=$(/bin/sh -c "/usr/bin/curl -s -b $JAR -c $JAR $BASE/chat/$CONV_ID")
contains "$DETAIL" "Halo Bayu" && ok "Detail shows messages" || fail "Detail messages missing"
contains "$DETAIL" "Tulis pesan" && ok "Detail shows composer" || fail "Composer missing"

section "13. Cleanup"
# Use REST DELETE endpoint
DEL=$(curl_a -X DELETE "$BASE/api/chat/conversations/$CONV_ID")
contains "$DEL" '"ok":true' && ok "Delete conv via API" || fail "Delete conv: $DEL"

# Verify removed via API (not page, since dev returns 200 for not-found UI)
GONE=$(curl_a "$BASE/api/chat/conversations/$CONV_ID")
contains "$GONE" "Not found" && ok "Deleted conv → API 404" || fail "Deleted conv still readable: $GONE"

curl_a -X DELETE "$BASE/api/chat/conversations/$GID" > /dev/null 2>&1

# Cleanup uploads test files
rm -f /tmp/upload_test.txt /tmp/upload_test.png /tmp/big.bin

#############################################
echo ""
printf "\033[1m== Summary ==\033[0m\n"
printf "  Passed: \033[32m%d\033[0m\n" "$PASS"
printf "  Failed: \033[31m%d\033[0m\n" "$FAIL"
[ "$FAIL" -gt 0 ] && exit 1
exit 0
