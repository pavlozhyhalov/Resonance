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
cat > "$OUT/ocr.swift" <<'P'
import Vision
import AppKit
let img = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let r = VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.recognitionLanguages = [CommandLine.arguments[2]]
try VNImageRequestHandler(cgImage: img).perform([r])
for o in r.results ?? [] { print(String(format: "%.3f", 1 - o.boundingBox.maxY), o.topCandidates(1).first?.string ?? "") }
P
swiftc -O "$OUT/ocr.swift" -o "$OUT/../ocr"
run() {  # назва, мова розпізнавання, текст, що має з’явитись (до 2 хв: сервер буває повільний), решта — аргументи запуску
  local n=$1 l=$2 want=$3; shift 3
  xcrun simctl terminate "$DEV" $ID 2>/dev/null || true
  (xcrun simctl launch --console-pty "$DEV" $ID "$@" > "$OUT/$n.log" 2>&1 &)
  local t0=$SECONDS
  while [ $((SECONDS - t0)) -lt 120 ]; do
    sleep 4; xcrun simctl io "$DEV" screenshot "$OUT/$n.png" >/dev/null 2>&1 || continue
    "$OUT/../ocr" "$OUT/$n.png" "$l" > "$OUT/$n.txt" 2>/dev/null || true
    if grep -q "$want" "$OUT/$n.txt"; then echo "$n: «${want}» видно за $((SECONDS - t0)) с"; sleep 3; return 0; fi
  done
  cat "$OUT/$n.txt" "$OUT/$n.log" | tail -60; echo "::error::$n: немає «${want}»"; exit 1
}
data() { python3 - "$DEV" <<'P'
import subprocess,sys,glob,json,os
c=subprocess.check_output(['xcrun','simctl','get_app_container',sys.argv[1],'com.youresonance.app','data'],text=True).strip()
best=max((json.load(open(f)).get('seq',0) for f in glob.glob(c+'/Library/resonance/data-*.json')),default=0); print(best)
P
}
run 1-first uk-UA 'Не медичний' -AppleLanguages '(uk)' -AppleLocale uk_UA
C=$(xcrun simctl get_app_container "$DEV" $ID data)/Library/resonance
xcrun simctl terminate "$DEV" $ID || true
mkdir -p "$C"; rm -f "$C"/data-*.json; python3 - "$HERE/fixture.json" "$C/data-a.json" <<'P'
import json, sys
d = json.load(open(sys.argv[1])); [r['data'].pop('quest') for r in d['tables']['settings']]   # квестів дня ще немає → застосунок має вибрати їх і записати новий файл
json.dump(d, open(sys.argv[2], 'w'), ensure_ascii=False)
P
BEFORE=$(data)
run 2-home en-US Alex -AppleLanguages '(en)' -AppleLocale en_US
sleep 12; xcrun simctl io "$DEV" screenshot "$OUT/3-hero.png"   # тривимірний герой у справжньому WebKit
xcrun simctl ui "$DEV" appearance dark; sleep 6; xcrun simctl io "$DEV" screenshot "$OUT/4-night.png"
xcrun simctl launch "$DEV" com.apple.Preferences >/dev/null; sleep 5   # у фон → запис
AFTER=$(data); ls -la "$C"; echo "seq: ${BEFORE} → ${AFTER}"
# тека записів на першому запуску ще не існує — це не помилка
grep -iE "\[error\]|JS Eval error|Refused|Content Security|UNIMPLEMENTED|TypeError|ReferenceError" "$OUT"/*.log | grep -v "readdir.*does not exist" && { echo "::error::Помилки в журналі застосунку"; exit 1; }
cat "$OUT"/1-first.txt; echo ---; cat "$OUT"/2-home.txt
[ "$AFTER" -gt "$BEFORE" ] || { echo "::error::Зміни налаштувань не записано у файл"; exit 1; }
[ "$BEFORE" -gt 0 ] || { echo "::error::Немає даних"; exit 1; }
echo OK
