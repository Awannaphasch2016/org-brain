#!/bin/bash
# Version 3 of the gate, for the pipeline arm: as gate-v2.sh, and it also freezes the reader's form file
# (work/form.py) with each reply, and freezes the second reply once it has been still for 5 seconds.
RUN="$1"; GATE="$2"
while [ ! -f "$GATE/STOP" ]; do
  for d in "$RUN"/*/*; do
    [ -d "$d" ] || continue
    arm=$(basename "$(dirname "$d")"); t=$(basename "$d")
    r="$d/reply-1.txt"; m="$d/message-2.md"; f="$GATE/frozen/$arm/$t-1.txt"
    r2="$d/reply-2.txt"; f2="$GATE/frozen/$arm/$t-2.txt"
    if [ -s "$r" ] && [ ! -f "$f" ]; then
      now=$(date +%s); mt=$(stat -c %Y "$r")
      if [ $((now-mt)) -ge 5 ]; then
        mkdir -p "$GATE/frozen/$arm"
        cp -p "$r" "$f"
        [ -f "$d/work/form.py" ] && cp -p "$d/work/form.py" "$GATE/frozen/$arm/$t-form-1.py"
        if [ -f "$GATE/turn2/$t.md" ]; then
          cp "$GATE/turn2/$t.md" "$m.tmp" && mv "$m.tmp" "$m"; kind=released
        else
          kind=single
        fi
        echo "$arm/$t ${kind}_at=$now reply1_saved_at=$mt sha256=$(sha256sum "$f" | cut -c1-64) form1=$([ -f "$GATE/frozen/$arm/$t-form-1.py" ] && sha256sum "$GATE/frozen/$arm/$t-form-1.py" | cut -c1-64 || echo none)" >> "$GATE/gate.log"
      fi
    fi
    if [ -s "$r2" ] && [ -f "$f" ] && [ ! -f "$f2" ]; then
      now=$(date +%s); mt=$(stat -c %Y "$r2")
      if [ $((now-mt)) -ge 5 ]; then
        cp -p "$r2" "$f2"
        [ -f "$d/work/form.py" ] && cp -p "$d/work/form.py" "$GATE/frozen/$arm/$t-form-2.py"
        echo "$arm/$t reply2_frozen_at=$now reply2_saved_at=$mt sha256=$(sha256sum "$f2" | cut -c1-64) form2=$([ -f "$GATE/frozen/$arm/$t-form-2.py" ] && sha256sum "$GATE/frozen/$arm/$t-form-2.py" | cut -c1-64 || echo none)" >> "$GATE/gate.log"
      fi
    fi
  done
  sleep 2
done
echo "gate stopped $(date +%s)" >> "$GATE/gate.log"
