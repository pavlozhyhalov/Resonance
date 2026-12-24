#!/bin/bash
# Перший запуск і запуск із готовими записами на симуляторі: simulator.sh <App.app> <тека для знімків>
set -euo pipefail
APP=$1; OUT=$2; ID=com.youresonance.app; HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$OUT"
DEV=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']
l=[x for r in sorted(d) if 'iOS' in r for x in d[r] if x['name'].startswith('iPhone') and 'Pro Max' in x['name']]
print(l[-1]['udid'])")
xcrun simctl boot "$DEV"; xcrun simctl bootstatus "$DEV" -b >/dev/null
xcrun simctl install "$DEV" "$APP"
run() {  # назва, решта — аргументи запуску
  local n=$1; shift
  xcrun simctl terminate "$DEV" $ID 2>/dev/null || true
  (xcrun simctl launch --console-pty "$DEV" $ID "$@" > "$OUT/$n.log" 2>&1 &) ; sleep 14
  xcrun simctl io "$DEV" screenshot "$OUT/$n.png" >/dev/null 2>&1
}
data() { python3 - "$DEV" <<'P'
import subprocess,sys,glob,json,os
c=subprocess.check_output(['xcrun','simctl','get_app_container',sys.argv[1],'com.youresonance.app','data'],text=True).strip()
best=max((json.load(open(f)).get('seq',0) for f in glob.glob(c+'/Library/resonance/data-*.json')),default=0); print(best)
P
}
run 1-first -AppleLanguages '(uk)' -AppleLocale uk_UA
C=$(xcrun simctl get_app_container "$DEV" $ID data)/Library/resonance
xcrun simctl terminate "$DEV" $ID || true
mkdir -p "$C"; rm -f "$C"/data-*.json; cp "$HERE/fixture.json" "$C/data-a.json"; BEFORE=$(data)
run 2-home -AppleLanguages '(en)' -AppleLocale en_US
xcrun simctl ui "$DEV" appearance dark; sleep 2
xcrun simctl launch "$DEV" com.apple.Preferences >/dev/null; sleep 5   # у фон → запис
AFTER=$(data); ls -la "$C"; echo "seq: $BEFORE → $AFTER"
grep -iE "\[error\]|JS Eval error|Refused|Content Security|UNIMPLEMENTED|TypeError|ReferenceError" "$OUT"/*.log && { echo "::error::Помилки в журналі застосунку"; exit 1; }
[ "$BEFORE" -gt 0 ] || { echo "::error::Немає даних"; exit 1; }
echo OK
