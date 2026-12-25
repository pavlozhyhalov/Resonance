/* Гра: практики спокою — герой і супутник дихають разом із людиною; звуки природи (вимкнені, доки не ввімкнуть). */
function __rgBreathBox(orb, plan) {   // коло лишається вказівником, позаду — озеро
  if (!__rg.on) return orb;
  var sc = __rgScene('rg-breath-scene', { reg: 1, tier: __rg.tier || 0, zen: 1, x: 0, turn: .12, petX: .74, petZ: .35, petTurn: -.3, fire: null, py: .93 });
  if (window.MutationObserver) new MutationObserver(function () { var up = orb.classList.contains('inhale'), down = orb.classList.contains('exhale'); if ((up || down) && sc.__up !== up) { sc.__up = up; sc.breath(up ? 1 : 0, up ? plan.inhale : plan.exhale); } }).observe(orb, { attributes: true, attributeFilter: ['class'] });
  return o('div', { class: 'rg-breath-box' }, sc, orb);
}
function __rgRestBox() { return __rg.on ? __rgScene('rg-rest-scene', { reg: 1, tier: __rg.tier || 0, zen: 1, x: 0, turn: .12, petX: .74, petZ: .35, petTurn: -.3, py: .93 }) : null; }

// ---------- звуки природи: синтез на пристрої, без файлів ----------
var __rgAmb = { c: null, out: null, kind: '', t: 0 };
function __rgAmbNoise(c, brown) {   // 6 с шуму без шва на стику
  var n = c.sampleRate * 6, f = c.sampleRate, b = c.createBuffer(1, n, f), d = b.getChannelData(0), raw = new Float32Array(n + f), v = 0, i;
  for (i = 0; i < n + f; i++) { var w = Math.random() * 2 - 1; if (brown) { v = (v + .02 * w) / 1.02; raw[i] = v * 3.5; } else raw[i] = w; }
  for (i = 0; i < n; i++) d[i] = i < f ? raw[i] * Math.sqrt(i / f) + raw[n + i] * Math.sqrt(1 - i / f) : raw[i];
  return b;
}
function __rgAmbLayer(c, out, buf, type, freq, q, gain, slow, depth) {
  var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), k = c.createGain();
  s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain; l.frequency.value = slow; k.gain.value = gain * depth; l.connect(k); k.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); s.start(); l.start(); return [s, l];
}
function __rgAmbCrackle(c, out, buf, from, to) {   // тріск вогнища
  for (var t = from + Math.random() * .25; t < to; t += .06 + Math.random() * Math.random() * .9) {
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), L = .008 + Math.random() * .03, v = .05 + Math.random() * Math.random() * .3;
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 3200; f.Q.value = 1.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + L * 3); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 5, L * 3);
  }
}
function __rgAmbBuild(c, out, kind) {   // water — озеро, wind — гори й плато, fire — вогнище
  var br = __rgAmbNoise(c, true), wh = __rgAmbNoise(c, false), src = [];
  var add = function () { src = src.concat(__rgAmbLayer.apply(null, [c, out].concat([].slice.call(arguments)))); };
  if (kind === 'water') { add(br, 'lowpass', 520, .4, .42, .11, .55); add(br, 'bandpass', 900, .6, .30, .17, .8); add(wh, 'bandpass', 2600, .5, .012, .11, .8); }
  else if (kind === 'wind') { add(br, 'bandpass', 320, .7, .75, .07, .6); add(br, 'bandpass', 760, 1.4, .30, .045, .9); }
  else { add(br, 'lowpass', 240, .5, .34, .23, .25); add(br, 'bandpass', 480, .6, .14, .09, .6); }
  return { src: src, white: wh };
}
function __rgAmbKind() { var r = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home', p = __rgPlaceOf[r], L = p < 0 && r !== 'lands' && r !== 'finds' ? __rgLand() : -1; if (L >= 0) return ['fire', 'water', 'water', 'wind', 'fire'][L]; return p === 1 ? 'water' : p === 2 || p === 3 ? 'wind' : 'fire'; }
function __rgAmbStop() { var a = __rgAmb; clearInterval(a.t); a.t = 0; a.kind = ''; if (!a.out) return; var g = a.out, s = a.src; a.out = null; try { g.gain.cancelScheduledValues(a.c.currentTime); g.gain.setTargetAtTime(0, a.c.currentTime, .4); } catch (_e) {} setTimeout(function () { s.forEach(function (x) { try { x.stop(); } catch (_e) {} }); g.disconnect(); }, 2200); }
function __rgAmbSync() {
  var on = __rg.on && __rg.hero && __rg.hero.amb && !document.hidden, k = __rgAmbKind(), a = __rgAmb; if (!on) { __rgAmbStop(); return; }
  try {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; var c = a.c = __rg.ac || (__rg.ac = new AC()); if (c.state !== 'running') { c.resume(); if (!__rgAmb.armed) return; }
    if (a.kind === k) return; __rgAmbStop(); a.kind = k; var g = a.out = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.setTargetAtTime(.5, c.currentTime, 1.2); var b = __rgAmbBuild(c, g, k); a.src = b.src;
    if (k === 'fire') { var next = c.currentTime + .3, fill = function () { if (next < c.currentTime) next = c.currentTime + .1; if (next < c.currentTime + 2) { __rgAmbCrackle(c, g, b.white, next, next + 2); next += 2; } }; fill(); a.t = setInterval(fill, 900); }
  } catch (_e) {}
}
document.addEventListener('visibilitychange', __rgAmbSync); window.addEventListener('hashchange', __rgAmbSync);
document.addEventListener('click', function () { if (__rgAmb.armed) return; __rgAmb.armed = 1; setTimeout(__rgAmbSync, 0); }, true);   // браузер дозволяє звук лише після дотику
function __rgAmbRow(row) {
  var label = T7('Звуки природи', 'Звуки природы', 'Nature sounds', 'Dźwięki natury', 'Sonidos de la naturaleza', 'Sons de la nature', 'Naturklänge'), set = async function (v) { __rg.hero.amb = v; __rgAmbSync(); await __rgSave({ amb: v }); };
  return row ? row(label, !!(__rg.hero && __rg.hero.amb), set) : hl(label, !!(__rg.hero && __rg.hero.amb), set);
}
