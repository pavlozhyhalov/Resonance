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
mkdir -p "$C"; rm -f "$C"/data-*.json; python3 - "$HERE/fixture.json" "$C/data-a.json" <<'P'
import json, sys
d = json.load(open(sys.argv[1])); d['local'].pop('rs_fp')   # налаштування відрізняються від збережених → застосунок має записати новий файл
json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False)
P
BEFORE=$(data)
run 2-home -AppleLanguages '(en)' -AppleLocale en_US
xcrun simctl ui "$DEV" appearance dark; sleep 2
xcrun simctl launch "$DEV" com.apple.Preferences >/dev/null; sleep 5   # у фон → запис
AFTER=$(data); ls -la "$C"; echo "seq: $BEFORE → $AFTER"
# тека записів на першому запуску ще не існує — це не помилка
grep -iE "\[error\]|JS Eval error|Refused|Content Security|UNIMPLEMENTED|TypeError|ReferenceError" "$OUT"/*.log | grep -v "readdir.*does not exist" && { echo "::error::Помилки в журналі застосунку"; exit 1; }
cat > "$OUT/ocr.swift" <<'P'
import Vision
import AppKit
let img = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.recognitionLanguages = [CommandLine.arguments[2]]
try VNImageRequestHandler(cgImage: img).perform([r])
for o in r.results ?? [] { print(String(format: "%.3f", 1 - o.boundingBox.maxY), o.topCandidates(1).first?.string ?? "") }
P
swift "$OUT/ocr.swift" "$OUT/1-first.png" uk-UA | tee "$OUT/1.txt"; echo ---; swift "$OUT/ocr.swift" "$OUT/2-home.png" en-US | tee "$OUT/2.txt"
grep -q "Не медичний" "$OUT/1.txt" || { echo "::error::Немає вікна безпеки"; exit 1; }
grep -q "Alex" "$OUT/2.txt" || { echo "::error::Записи з файлу не показано"; exit 1; }
[ "$AFTER" -gt "$BEFORE" ] || { echo "::error::Зміни налаштувань не записано у файл"; exit 1; }
[ "$BEFORE" -gt 0 ] || { echo "::error::Немає даних"; exit 1; }
echo OK
