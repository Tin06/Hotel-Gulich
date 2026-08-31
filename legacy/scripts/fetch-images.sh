#!/usr/bin/env bash
# Downloads the property gallery from the Booking.com CDN into assets/img/raw/.
# Source list: scripts/image-urls.txt  (format: <photoId>|<k-hash>)
# Photos belong to the property. Confirm distribution rights before public launch.
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/img/raw
i=0
while IFS='|' read -r id k; do
  [ -z "${id:-}" ] && continue
  i=$((i+1))
  out=$(printf "assets/img/raw/%02d-%s.jpg" "$i" "$id")
  [ -s "$out" ] && continue
  curl -sS -f --retry 3 --retry-delay 1 -A "Mozilla/5.0" \
    -o "$out" "https://cf.bstatic.com/xdata/images/hotel/max2048x1536/${id}.jpg?k=${k}&o=" \
    || echo "FAILED $id"
done < scripts/image-urls.txt
echo "downloaded: $(ls assets/img/raw/*.jpg 2>/dev/null | wc -l)"
