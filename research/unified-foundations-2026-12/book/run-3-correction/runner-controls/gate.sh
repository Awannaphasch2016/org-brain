#!/bin/bash
# Releases the second message of a task only after the reader's first reply is saved and has been still for 5 seconds.
# It keeps a frozen copy of the first reply as it stood at that moment; that copy is the one published.
RUN="$1"; GATE="$2"
while [ ! -f "$GATE/STOP" ]; do
  for d in "$RUN"/*/*; do
    [ -d "$d" ] || continue
    arm=$(basename "$(dirname "$d")"); t=$(basename "$d")
    r="$d/reply-1.txt"; m="$d/message-2.md"
    if [ -s "$r" ] && [ ! -f "$m" ]; then
      now=$(date +%s); mt=$(stat -c %Y "$r")
      if [ $((now-mt)) -ge 5 ]; then
        mkdir -p "$GATE/frozen/$arm"
        cp -p "$r" "$GATE/frozen/$arm/$t-1.txt"
        cp "$GATE/turn2/$t.md" "$m.tmp" && mv "$m.tmp" "$m"
        echo "$arm/$t released_at=$now reply1_saved_at=$mt sha256=$(sha256sum "$GATE/frozen/$arm/$t-1.txt" | cut -c1-64)" >> "$GATE/gate.log"
      fi
    fi
  done
  sleep 2
done
echo "gate stopped $(date +%s)" >> "$GATE/gate.log"
