#!/bin/bash
# Version 2 of the gate: as gate.sh, and it also handles a task that has one message only (class U).
# When a reader's first reply is saved and has been still for 5 seconds it keeps a frozen copy (the copy that is published),
# and, if the task has a second message, puts that message in the reader's folder.
RUN="$1"; GATE="$2"
while [ ! -f "$GATE/STOP" ]; do
  for d in "$RUN"/*/*; do
    [ -d "$d" ] || continue
    arm=$(basename "$(dirname "$d")"); t=$(basename "$d")
    r="$d/reply-1.txt"; m="$d/message-2.md"; f="$GATE/frozen/$arm/$t-1.txt"
    if [ -s "$r" ] && [ ! -f "$f" ]; then
      now=$(date +%s); mt=$(stat -c %Y "$r")
      if [ $((now-mt)) -ge 5 ]; then
        mkdir -p "$GATE/frozen/$arm"
        cp -p "$r" "$f"
        if [ -f "$GATE/turn2/$t.md" ]; then
          cp "$GATE/turn2/$t.md" "$m.tmp" && mv "$m.tmp" "$m"; kind=released
        else
          kind=single
        fi
        echo "$arm/$t ${kind}_at=$now reply1_saved_at=$mt sha256=$(sha256sum "$f" | cut -c1-64)" >> "$GATE/gate.log"
      fi
    fi
  done
  sleep 2
done
echo "gate stopped $(date +%s)" >> "$GATE/gate.log"
