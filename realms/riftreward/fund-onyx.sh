#!/bin/bash
# Put test GNOT into the reward pool.  Usage: bash fund-onyx.sh [key] [GNOT amount]
set -euo pipefail
KEY="${1:-gs-onyx-test}"; AMT="${2:-150}"
ADDR=$(gnokey list | grep -E "\. $KEY " | grep -o 'g1[0-9a-z]\{38\}' | head -1)
PKG="gno.land/r/$ADDR/riftreward"
echo "Funding $PKG with $AMT test GNOT from $KEY (gnokey will ask for your key password)"
gnokey maketx call -pkgpath "$PKG" -func Fund -send "${AMT}000000ugnot" -gas-fee 1000000ugnot -gas-wanted 20000000 -broadcast -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land "$KEY"
echo "waiting 8s for the node..."; sleep 8
gnokey query vm/qeval -data "$PKG.Pool()" -remote https://rpc.onyx.testnets.gno.land || true
