#!/bin/sh
for p in / /tickets /tickets/tk1 /tickets/new /spk /calendar /technicians /technicians/t1 /reviews /analytics /settings /rating/abc123 /tickets/notfound; do
  code=$(/usr/bin/curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000$p")
  echo "$code $p"
done
