#!/usr/bin/env bash
# GNOME SURVIVAL play reward realm (riftreward): deploy to the Onyx TESTNET (onyx-1) only.
# Usage (inside WSL, in this folder):  bash deploy-onyx.sh gs-onyx-test
# - Uses a NEW test-only key. Never use the old exposed wallet or mainnet funds.
# - Never paste your recovery phrase or password anywhere except gnokey's own prompt.
set -euo pipefail
KEY="${1:-gs-onyx-test}"
REMOTE="https://rpc.onyx.testnets.gno.land"
CHAIN="onyx-1"

echo "== 1/5 network check"
NET=$(curl -s "$REMOTE/status" | tr -d ' \n\r' | grep -o '"network":"[^"]*"' | head -1 || true)
echo "   $NET"
[ "$NET" = "\"network\":\"$CHAIN\"" ] || { echo "STOP: not $CHAIN"; exit 1; }

echo "== 2/5 key address"
ADDR=$(gnokey list | grep -E "\. $KEY " | grep -o 'g1[0-9a-z]\{38\}' | head -1 || true)
[ -n "$ADDR" ] || { echo "STOP: key '$KEY' not found. Run: gnokey add $KEY"; exit 1; }
echo "   $ADDR"

PKG="gno.land/r/$ADDR/riftreward"
printf 'module = "%s"\ngno = "0.9"\n' "$PKG" > gnomod.toml
echo "== 3/5 tests ($PKG)"
if ! gno test -v . > /tmp/rw-test.log 2>&1; then tail -25 /tmp/rw-test.log; echo "STOP: tests failed - nothing was deployed"; exit 1; fi
grep -E "^(--- |ok|PASS)" /tmp/rw-test.log | tail -15
echo "== 4/5 deploy $PKG (gnokey will ask for your key password)"
gnokey maketx addpkg -pkgdir . -pkgpath "$PKG" \
  -gas-fee 3000000ugnot -gas-wanted 40000000 \
  -broadcast -chainid "$CHAIN" -remote "$REMOTE" "$KEY"

echo "== 5/5 check (waiting 8s for the node; a number means it is callable)"
sleep 8
gnokey query vm/qeval -remote "$REMOTE" -data "$PKG.Pool()" || true
echo
echo "Send Claude ONLY this line (public info):"
echo "   REWARD_REALM=$PKG"
