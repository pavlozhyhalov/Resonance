/* Графіка гри: герой і місцевості. Усе намальовано кодом (SVG), чужих зображень немає.
   Кольори беруться зі списків за номером — дані користувача в розмітку не потрапляють. */
var __rgSkin = ['#F6D3B3', '#E9B78E', '#CB9063', '#9A6440', '#6B4329'];
var __rgHairC = ['#2A1D17', '#5B3820', '#A2622B', '#D9AE5F', '#A9ADB5', '#7C3A2B'];
var __rgCloak = ['#2F6B4A', '#33538A', '#8C3A3F', '#6A4490', '#A8702A', '#3F4A55'];
var __rgHairN = 6;
function __rgMix(a, b, k) {
  var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }, r = '#';
  for (var i = 0; i < 3; i++) r += ('0' + Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16)).slice(-2);
  return r;
}
function __rgRand(seed) { return function () { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }; }
function __rgNum(n) { return Math.round(n * 10) / 10; }

/* look: {skin,hair,hairC,cloak,beard}; path: 0 мандрівник, 1 майстер, 2 мудрець; tier: 0…4. Поле 200×240, ноги на y=226 */
function __rsHeroArt(look, path, tier) {
  var sk = __rgSkin[look.skin], skD = __rgMix(sk, '#5A2A18', .22), hc = __rgHairC[look.hairC], hcL = __rgMix(hc, '#FFFFFF', .16), hcD = __rgMix(hc, '#000000', .3);
  var ck = __rgCloak[look.cloak], ckD = __rgMix(ck, '#08130E', .42), ckL = __rgMix(ck, '#FFFFFF', .16), gold = '#E2B95B', goldD = '#A77A2B';
  var tun = ['#D9C8A2', '#CDBB95', '#E4D8BC', '#EFE6CF', '#F8F1DE'][tier], tunD = __rgMix(tun, '#4A351E', .28), trim = tier >= 2 ? gold : __rgMix(ck, '#E9D9AE', .45);
  var s = '', add = function (x) { s += x; };
  if (tier >= 3) add('<circle cx="100" cy="112" r="' + (tier === 4 ? 96 : 84) + '" fill="url(#rgAura)"/>');
  add('<ellipse cx="100" cy="227" rx="50" ry="8" fill="#000" opacity=".28"/>');
  if (tier === 4) add('<g class="rg-halo"><circle cx="100" cy="66" r="46" fill="none" stroke="#F7DF9B" stroke-width="2.4" opacity=".85"/><circle cx="100" cy="66" r="52" fill="none" stroke="#F7DF9B" stroke-width="1" stroke-dasharray="2 7" opacity=".9"/></g>');
  // плащ позаду
  add('<path d="M74 100 C56 132 47 176 44 214 Q56 221 68 214 Q82 222 100 216 Q118 222 132 214 Q144 221 156 214 C153 176 144 132 126 100 Z" fill="' + ckD + '"/>');
  // ноги
  add('<path d="M82 178 L81 214 L97 214 L99 184 L101 184 L103 214 L119 214 L118 178 Z" fill="#4B3A2C"/>');
  add('<path d="M79 203 h19 v16 q0 7 -7 7 h-13 q-6 0 -5 -6 q1 -5 6 -6 Z M121 203 h-19 v16 q0 7 7 7 h13 q6 0 5 -6 q-1 -5 -6 -6 Z" fill="#6E4527"/><path d="M78 203 h21 v5 h-21 Z M101 203 h21 v5 h-21 Z" fill="#8E5D36"/>');
  // туніка
  add('<path d="M80 100 Q100 93 120 100 L128 186 Q100 197 72 186 Z" fill="' + tun + '"/><path d="M100 96 L100 192 M86 160 L82 189 M114 160 L118 189" stroke="' + tunD + '" stroke-width="1.6" fill="none" opacity=".55"/>');
  add('<path d="M72.6 180 Q100 191 127.4 180 L128 186 Q100 197 72 186 Z" fill="' + (tier >= 1 ? trim : tunD) + '"/>');
  add('<path d="M91 97 L100 116 L109 97 Q100 93 91 97 Z" fill="' + sk + '"/><path d="M91 97 L100 116 L109 97" fill="none" stroke="' + trim + '" stroke-width="2.4" stroke-linejoin="round"/>');
  if (tier >= 3) add('<path d="M100 128 l5 7 -5 7 -5 -7 Z M100 118 v7 M100 145 v7" fill="' + gold + '" stroke="' + goldD + '" stroke-width="1"/>');
  // пояс
  add('<path d="M75.5 153 Q100 161 124.5 153 L125.3 162 Q100 170 74.7 162 Z" fill="#6B4226"/><rect x="93.5" y="155" width="13" height="12" rx="2.5" fill="' + (tier >= 1 ? gold : '#B9A27A') + '" stroke="' + goldD + '"/><rect x="97" y="158.500" width="6" height="5" rx="1" fill="#6B4226"/>');
  if (tier >= 1) add('<path d="M110 160 h13 q3 0 3 4 v9 q0 5 -5 5 h-8 q-5 0 -5 -5 v-9 Z" fill="#8A5A33"/><path d="M108.500 164 h17.500 v4 q-9 5 -17.500 0 Z" fill="#A87444"/>');
  // руки
  add('<path d="M73 106 C61 118 57 138 58 154 L69 156 C70 142 74 130 81 120 Z" fill="' + tunD + '"/><circle cx="63" cy="159" r="6.6" fill="' + sk + '"/>');
  add('<path d="M127 106 C139 114 146 128 148 143 L138 149 C134 137 128 129 120 122 Z" fill="' + tunD + '"/>');
  // передні поли плаща
  add('<path d="M86 97 C68 100 60 116 55 142 C50 168 47 192 45 213 Q55 219 64 213 C66 176 72 134 90 106 Z" fill="' + ck + '"/><path d="M114 97 C130 100 136 108 140 120 C136 126 134 128 131 131 C128 120 120 110 110 106 Z" fill="' + ck + '"/><path d="M136 150 C142 172 147 194 150 214 Q143 219 134 213 C134 190 132 168 128 150 Z" fill="' + ck + '"/>');
  add('<path d="M90 106 C72 134 66 176 64 213" fill="none" stroke="' + trim + '" stroke-width="' + (tier >= 2 ? 3 : 1.8) + '" stroke-linecap="round"/><path d="M57 150 C53 172 51 194 50 212" fill="none" stroke="' + ckL + '" stroke-width="2" opacity=".5"/>');
  if (tier >= 3) add('<g fill="#F7E3A6"><circle cx="58" cy="176" r="1.6"/><circle cx="55" cy="196" r="1.300"/><circle cx="63" cy="156" r="1.300"/><circle cx="143" cy="190" r="1.500"/><circle cx="139" cy="172" r="1.200"/></g>');
  // комір / каптур на плечах
  add('<path d="M70 104 Q74 90 88 89 L112 89 Q126 90 130 104 Q118 114 108 104 L100 110 L92 104 Q82 114 70 104 Z" fill="' + ck + '"/><path d="M70 104 Q82 114 92 104 L100 110 L108 104 Q118 114 130 104" fill="none" stroke="' + ckD + '" stroke-width="2"/><circle cx="100" cy="108" r="4.600" fill="' + gold + '" stroke="' + goldD + '"/>');
  if (tier >= 2) add('<path d="M60 113 Q62 98 80 98 Q86 108 77 119 Q67 121 60 113 Z M140 113 Q138 98 120 98 Q114 108 123 119 Q133 121 140 113 Z" fill="' + (tier === 4 ? gold : '#A9B2B8') + '" stroke="' + (tier === 4 ? goldD : '#6C767D') + '" stroke-width="1.600"/><path d="M65 111 Q70 104 78 104 M135 111 Q130 104 122 104" fill="none" stroke="#fff" stroke-width="1.500" opacity=".55"/>');
  // річ у руці
  var glow = tier >= 2;
  if (path === 0) {
    add('<path d="M148 60 Q151 140 147 224" stroke="#7A5231" stroke-width="5.400" fill="none" stroke-linecap="round"/><path d="M149.500 66 Q152 140 148.500 220" stroke="#A87A4C" stroke-width="1.500" fill="none"/>');
    add(glow ? '<path d="M148 62 Q148 47 160 49" stroke="#7A5231" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="162" cy="64" r="22" fill="url(#rgGlow)"/><path d="M160 49 v5" stroke="' + goldD + '" stroke-width="1.600"/><path d="M155 55 h11 l2.500 4 v11 l-2.500 4 h-11 l-2.500 -4 v-11 Z" fill="#FFE9A8" stroke="' + goldD + '" stroke-width="2"/><path class="rg-flame" d="M160.500 71 q-4 -3 0 -9 q4 6 0 9 Z" fill="#F08A2C"/>' : '<circle cx="148" cy="57" r="6.500" fill="#8A6038"/><circle cx="148" cy="57" r="3" fill="#B98A56"/>');
  } else if (path === 1) {
    add('<path d="M149 96 L145 206" stroke="#7A5231" stroke-width="6" stroke-linecap="round"/>' + (glow ? '<circle cx="150" cy="88" r="30" fill="url(#rgGlow)"/>' : '') + '<path d="M130 78 h34 q7 0 8 8 q1 7 -5 10 h-37 q-5 -1 -5 -9 t5 -9 Z" fill="' + (tier === 4 ? gold : '#98A3AB') + '" stroke="#59646B" stroke-width="2"/><path d="M133 82 h30" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/><path d="M144 77 h9 v20 h-9 Z" fill="#6B4226"/>');
  } else {
    add((glow ? '<circle cx="146" cy="128" r="32" fill="url(#rgGlow)"/>' : '') + '<path d="M127 118 l20 -5 20 5 v30 l-20 -4 -20 4 Z" fill="' + ckD + '"/><path d="M129 116 q10 -5 18 0 q8 -5 18 0 v27 q-10 -4 -18 1 q-8 -5 -18 -1 Z" fill="#FBF3DC"/><path d="M147 116 v28" stroke="#C9B88F" stroke-width="1.600"/><path d="M133 122 q6 -2 10 0 M133 128 q6 -2 10 0 M133 134 q6 -2 10 0 M151 122 q6 -2 10 0 M151 128 q6 -2 10 0" stroke="#A9946A" stroke-width="1.400" fill="none"/>' + (glow ? '<path d="M156 131 l2 4 4 .6 -3 3 .7 4 -3.700 -2 -3.700 2 .7 -4 -3 -3 4 -.6 Z" fill="' + gold + '"/>' : ''));
  }
  add('<circle cx="' + (path === 2 ? 143 : 147) + '" cy="' + (path === 2 ? 148 : 147) + '" r="6.800" fill="' + sk + '" stroke="' + skD + '" stroke-width=".800"/>');
  // голова
  var H = look.hair;
  if (H === 1) add('<path d="M68 62 C64 88 66 108 74 118 Q82 112 82 96 L118 96 Q118 112 126 118 C134 108 136 88 132 62 Z" fill="' + hcD + '"/>');
  if (H === 2) add('<circle cx="100" cy="31" r="12" fill="' + hc + '"/><path d="M92 28 q8 -8 16 0" stroke="' + hcL + '" stroke-width="1.800" fill="none"/>');
  if (H === 3) add('<path d="M124 72 Q138 84 132 110 Q130 122 122 126 Q126 108 118 90 Z" fill="' + hcD + '"/><path d="M127 97 q5 -1 7 1" stroke="' + gold + '" stroke-width="3" fill="none"/>');
  add('<path d="M91 84 h18 v12 q-9 7 -18 0 Z" fill="' + skD + '"/>');
  add('<circle cx="71.500" cy="68" r="5.600" fill="' + sk + '"/><circle cx="128.500" cy="68" r="5.600" fill="' + sk + '"/>');
  add('<path d="M72 60 Q72 34 100 34 Q128 34 128 60 Q128 80 116 89 Q108 95 100 95 Q92 95 84 89 Q72 80 72 60 Z" fill="' + sk + '"/>');
  add('<ellipse cx="83" cy="77" rx="5" ry="3" fill="#E4715B" opacity=".28"/><ellipse cx="117" cy="77" rx="5" ry="3" fill="#E4715B" opacity=".28"/>');
  add('<g class="rg-eyes"><ellipse cx="89.500" cy="68" rx="3.300" ry="4.400" fill="#2A1C16"/><ellipse cx="110.500" cy="68" rx="3.300" ry="4.400" fill="#2A1C16"/><circle cx="90.800" cy="66.300" r="1.200" fill="#fff"/><circle cx="111.800" cy="66.300" r="1.200" fill="#fff"/></g>');
  var br = look.hairC === 4 ? '#7F838B' : hcD;
  add('<path d="M84.500 60.500 Q89 57.800 94 60 M106 60 Q111 57.800 115.500 60.500" stroke="' + br + '" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M99 75.500 q1.500 1.200 3 0" stroke="' + skD + '" stroke-width="1.500" fill="none" stroke-linecap="round"/>');
  if (look.beard) add('<path d="M73 70 Q75 98 100 106 Q125 98 127 70 Q122 80 113 78 Q106 74 100 78 Q94 74 87 78 Q78 80 73 70 Z" fill="' + hc + '"/><path d="M94 83.500 Q100 87.500 106 83.500" stroke="' + __rgMix(sk, '#7A2A20', .45) + '" stroke-width="2.200" fill="none" stroke-linecap="round"/>');
  else add('<path d="M93.500 82 Q100 87.500 106.500 82" stroke="' + __rgMix(sk, '#7A2A20', .55) + '" stroke-width="2.200" fill="none" stroke-linecap="round"/>');
  if (H === 0) add('<path d="M69 64 Q64 28 100 27 Q136 28 131 64 Q128 52 119 47 Q108 55 92 50 Q78 47 74 56 Q71 59 69 64 Z" fill="' + hc + '"/><path d="M82 38 Q94 31 110 35" stroke="' + hcL + '" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".7"/>');
  if (H === 1) add('<path d="M68 72 Q62 28 100 26 Q138 28 132 72 Q129 54 104 43 Q92 58 74 60 Q70 64 68 72 Z" fill="' + hc + '"/><path d="M84 38 Q94 31 108 34" stroke="' + hcL + '" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".7"/>');
  if (H === 2) add('<path d="M70 62 Q68 30 100 29 Q132 30 130 62 Q124 44 100 43 Q76 44 70 62 Z" fill="' + hc + '"/>');
  if (H === 3) add('<path d="M69 66 Q64 28 100 27 Q136 28 131 66 Q128 50 112 44 Q96 60 73 57 Q70 60 69 66 Z" fill="' + hc + '"/><path d="M86 37 Q98 31 112 36" stroke="' + hcL + '" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".7"/>');
  if (H === 4) add('<g fill="' + hc + '"><circle cx="73" cy="57" r="9"/><circle cx="76" cy="44" r="10"/><circle cx="87" cy="34" r="11"/><circle cx="101" cy="31" r="11"/><circle cx="115" cy="35" r="11"/><circle cx="125" cy="45" r="10"/><circle cx="127" cy="57" r="9"/><circle cx="92" cy="43" r="8"/><circle cx="108" cy="43" r="8"/></g><g fill="none" stroke="' + hcL + '" stroke-width="1.600" opacity=".6"><path d="M82 31 q5 -5 10 -1 M98 26 q5 -3 9 1 M113 31 q5 0 7 5"/></g>');
  if (tier === 3) add('<path d="M71 53 Q100 42 129 53" stroke="' + gold + '" stroke-width="3" fill="none"/><path d="M100 42 l4 5 -4 6 -4 -6 Z" fill="#7FD6C2" stroke="' + goldD + '" stroke-width="1"/>');
  if (tier === 4) add('<path d="M74 47 L72 28 L84 37 L92 22 L100 34 L108 22 L116 37 L128 28 L126 47 Q100 38 74 47 Z" fill="' + gold + '" stroke="' + goldD + '" stroke-width="1.600" stroke-linejoin="round"/><circle cx="100" cy="37" r="3" fill="#7FD6C2"/><circle cx="84" cy="40.500" r="2" fill="#E97C6B"/><circle cx="116" cy="40.500" r="2" fill="#E97C6B"/>');
  return s;
}
var __rgDefs = '<defs><radialGradient id="rgAura"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient><radialGradient id="rgGlow"><stop offset="0" stop-color="#FFE08A" stop-opacity=".85"/><stop offset="1" stop-color="#FFC04D" stop-opacity="0"/></radialGradient></defs>';
function __rsHeroSvg(look, path, tier, cls) {
  var d = o('div', { class: 'rg-hero ' + (cls || '') });
  d.innerHTML = '<svg viewBox="16 8 168 228" aria-hidden="true">' + __rgDefs + '<g class="rg-breathe">' + __rsHeroArt(look, path, tier) + '</g></svg>';
  return d;
}

/* ---------- місцевості: 0 ліс, 1 озеро, 2 гори, 3 зоряне плато, 4 храм. Поле 360×270 ---------- */
function __rgPine(x, y, h, c, c2) {
  var w = h * .36, t = '<path d="M' + __rgNum(x - h * .03) + ' ' + y + ' h' + __rgNum(h * .06) + ' v' + __rgNum(-h * .2) + ' h' + __rgNum(-h * .06) + ' Z" fill="#3A2A1E"/>';
  for (var i = 0; i < 3; i++) { var b = y - h * (.12 + i * .25), ww = w * (1 - i * .25), top = b - h * .4; t += '<path d="M' + __rgNum(x - ww) + ' ' + __rgNum(b) + ' Q' + __rgNum(x) + ' ' + __rgNum(b + h * .045) + ' ' + __rgNum(x + ww) + ' ' + __rgNum(b) + ' L' + __rgNum(x) + ' ' + __rgNum(top) + ' Z" fill="' + (i % 2 ? c2 : c) + '"/>'; }
  return t;
}
function __rgRidge(r, y, amp, step, c) {
  var d = 'M-10 280 L-10 ' + y, x = -10;
  while (x < 370) { var nx = x + step * (.7 + r() * .6); d += ' Q' + __rgNum((x + nx) / 2) + ' ' + __rgNum(y - amp * (.4 + r())) + ' ' + __rgNum(nx) + ' ' + __rgNum(y - amp * .3 * r()); x = nx; }
  return '<path d="' + d + ' L380 280 Z" fill="' + c + '"/>';
}
function __rgPeak(x, y, w, h, c, snow) {
  return '<path d="M' + (x - w) + ' ' + y + ' L' + (x - w * .3) + ' ' + (y - h * .68) + ' L' + x + ' ' + (y - h) + ' L' + (x + w * .36) + ' ' + (y - h * .6) + ' L' + (x + w) + ' ' + y + ' Z" fill="' + c + '"/><path d="M' + x + ' ' + (y - h) + ' L' + (x + w * .36) + ' ' + (y - h * .6) + ' L' + (x + w) + ' ' + y + ' L' + (x + w * .2) + ' ' + y + ' L' + (x + w * .06) + ' ' + (y - h * .5) + ' Z" fill="#000" opacity=".16"/>' +
    '<path d="M' + x + ' ' + (y - h) + ' L' + (x - w * .3) + ' ' + (y - h * .68) + ' l' + w * .13 + ' ' + -h * .03 + ' l' + w * .07 + ' ' + h * .08 + ' l' + w * .11 + ' ' + -h * .06 + ' l' + w * .11 + ' ' + h * .1 + ' L' + (x + w * .36) + ' ' + (y - h * .6) + ' Z" fill="' + snow + '"/>';
}
function __rgFire(x, y, n) {   // n: 0 — жар, 3 — велике вогнище
  var s = '<g transform="translate(' + x + ' ' + y + ')">', k = [.0, .62, .84, 1.1][n];
  if (n) s += '<circle cy="-14" r="' + (34 + n * 16) + '" fill="url(#rgGlow)" opacity=".75"/>';
  s += '<ellipse cy="4" rx="24" ry="5.500" fill="#000" opacity=".3"/><path d="M-18 4 L15 -4 M18 4 L-15 -4" stroke="#6B4226" stroke-width="6" stroke-linecap="round"/><path d="M-16 3 L13 -4" stroke="#8E5D36" stroke-width="2" stroke-linecap="round"/>';
  if (n) s += '<g transform="scale(' + k + ')"><path class="rg-flame" d="M0 -46 Q17 -26 13 -10 Q10 0 0 0 Q-10 0 -13 -10 Q-15 -20 -6 -28 Q-4 -20 0 -24 Q4 -34 0 -46 Z" fill="#F0862B"/><path class="rg-flame b" d="M1 -28 Q9 -16 7 -7 Q5 -1 0 -1 Q-6 -1 -7 -8 Q-7 -15 -2 -18 Q2 -21 1 -28 Z" fill="#FFD766"/></g>';
  else s += '<g class="rg-ember" fill="#E8762C"><circle cx="-5" cy="-3" r="2.200"/><circle cx="3" cy="-1" r="1.700"/><circle cx="9" cy="-4" r="1.400"/></g><path class="rg-smoke" d="M0 -8 q-6 -9 0 -17 t0 -17" stroke="#CFCBC0" stroke-width="2.200" fill="none" opacity=".4" stroke-linecap="round"/>';
  s += '<g fill="#8B8F8C"><ellipse cx="-22" cy="6" rx="6" ry="4"/><ellipse cx="-10" cy="9" rx="6.500" ry="4"/><ellipse cx="4" cy="10" rx="6.500" ry="4"/><ellipse cx="17" cy="8" rx="6" ry="4"/><ellipse cx="24" cy="4" rx="4.500" ry="3.500"/></g></g>';
  return s;
}
function __rsSceneArt(reg, dark) {
  var r = __rgRand(97 + reg * 31), s = '', i, x;
  var sky = dark ? [['#0C1F2A', '#1D4A48'], ['#101B38', '#35557A'], ['#141A36', '#4C4A78'], ['#0B0E2A', '#3A2C6B'], ['#1A1433', '#7A4A5E']][reg] : [['#CFE6D2', '#F6E8BE'], ['#BFDDE8', '#F7E4C4'], ['#C4D6EA', '#F4DDCB'], ['#CFC6EA', '#F6D9D6'], ['#F3D9A8', '#FBF0D4']][reg];
  s += '<defs><linearGradient id="rgSky' + reg + (dark ? 'd' : 'l') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".8" stop-color="' + sky[1] + '"/></linearGradient></defs><rect width="360" height="270" fill="url(#rgSky' + reg + (dark ? 'd' : 'l') + ')"/>';
  if (dark || reg === 3) for (i = 0; i < (reg === 3 ? 70 : 34); i++) s += '<circle cx="' + __rgNum(r() * 360) + '" cy="' + __rgNum(r() * 130) + '" r="' + __rgNum(.5 + r() * 1.1) + '" fill="' + (dark ? '#FFF6D8' : '#FFFFFF') + '" opacity="' + __rgNum(.4 + r() * .6) + '"/>';
  s += '<circle cx="286" cy="54" r="46" fill="url(#rgGlow)" opacity="' + (dark ? .35 : .8) + '"/>' + (dark ? '<path d="M280 35 A20 20 0 1 0 303 66 A17 17 0 0 1 280 35 Z" fill="#F6EBC8"/>' : '<circle cx="286" cy="54" r="19" fill="#FFF3C4"/>');
  if (!dark) s += '<g fill="#fff" opacity=".7"><path d="M34 62 q4 -13 17 -10 q8 -12 22 -4 q14 -3 16 10 q8 1 6 7 h-62 q-6 0 1 -3 Z"/><path d="M178 36 q3 -9 12 -7 q7 -8 16 -2 q10 -1 11 7 q6 1 4 5 h-43 q-5 0 0 -3 Z" opacity=".8"/></g>';
  var P = function (l, d) { return dark ? d : l; };
  if (reg === 0) {
    s += __rgRidge(r, 150, 34, 120, P('#A9CBB0', '#1C4442')) + __rgRidge(r, 172, 26, 90, P('#86B293', '#173A38'));
    for (i = 0; i < 15; i++) s += __rgPine(-6 + i * 26 + r() * 8, 194 + r() * 6, 56 + r() * 34, P('#5E9470', '#143430'), P('#6BA37C', '#17403A'));
    s += __rgPine(24, 226, 142, P('#2F6B4A', '#0D2823'), P('#3A7C57', '#10332B')) + __rgPine(340, 224, 128, P('#2F6B4A', '#0D2823'), P('#3A7C57', '#10332B')) + __rgPine(76, 214, 96, P('#3C7B57', '#0F2E28'), P('#488B64', '#123A31'));
    s += '<path d="M-5 212 Q90 194 190 206 T365 204 V275 H-5 Z" fill="' + P('#7FAE6B', '#1A3B2A') + '"/>';
  } else if (reg === 1) {
    s += __rgRidge(r, 138, 50, 130, P('#A9C3CF', '#24405F')) + __rgRidge(r, 150, 26, 90, P('#7FA79B', '#1D3A4A'));
    for (i = 0; i < 9; i++) s += __rgPine(8 + i * 42 + r() * 14, 158, 26 + r() * 20, P('#4E8468', '#152F38'), P('#5B9476', '#193943'));
    s += '<rect x="-5" y="156" width="370" height="70" fill="' + P('#8FC3D1', '#1E4460') + '"/><g stroke="#fff" stroke-linecap="round" opacity="' + P(.6, .25) + '">';
    for (i = 0; i < 16; i++) { x = r() * 340; s += '<path d="M' + __rgNum(x) + ' ' + __rgNum(163 + r() * 44) + ' h' + __rgNum(10 + r() * 26) + '" stroke-width="1.500"/>'; }
    s += '</g><path d="M274 160 h24 l-3 6 h-18 Z M270 170 h32 l-4 5 h-24 Z M276 180 h20 l-3 4 h-14 Z" fill="' + P('#FFF6D0', '#F0E3B8') + '" opacity=".6"/>';
    s += '<path d="M-5 214 Q80 198 180 210 T365 206 V275 H-5 Z" fill="' + P('#94B777', '#20402F') + '"/>';
    for (i = 0; i < 9; i++) { x = 300 + i * 7 + r() * 4; s += '<path d="M' + __rgNum(x) + ' 222 q-1 -20 ' + __rgNum(-3 + r() * 6) + ' ' + __rgNum(-34 - r() * 14) + '" stroke="' + P('#5E8A4C', '#2C573C') + '" stroke-width="2" fill="none"/>' + (i % 2 ? '<rect x="' + __rgNum(x - 2) + '" y="184" width="4" height="12" rx="2" fill="#7A5231"/>' : ''); }
    s += __rgPine(20, 224, 130, P('#33705A', '#0F2A2C'), P('#3F8068', '#143536'));
  } else if (reg === 2) {
    s += __rgPeak(64, 200, 110, 128, P('#9FB2CB', '#2E3560'), P('#fff', '#C9D3EE')) + __rgPeak(300, 200, 120, 112, P('#A9BAD0', '#333A66'), P('#fff', '#C9D3EE')) + __rgPeak(190, 206, 130, 152, P('#8398B5', '#252B52'), P('#fff', '#DCE4F8'));
    s += '<g fill="#fff" opacity="' + P(.65, .14) + '"><path d="M-10 168 q30 -14 62 0 q30 -10 60 2 q-20 10 -60 8 q-40 6 -62 -10 Z"/><path d="M230 158 q34 -14 66 0 q34 -8 74 4 q-30 12 -74 8 q-46 4 -66 -12 Z"/></g>';
    s += __rgRidge(r, 194, 20, 80, P('#7F9A86', '#23384A'));
    for (i = 0; i < 6; i++) s += __rgPine([10, 34, 60, 312, 334, 354][i], 212 + r() * 6, 50 + r() * 22, P('#4C7A63', '#152B38'), P('#588A70', '#1A3644'));
    s += '<path d="M-5 212 Q90 200 190 209 T365 205 V275 H-5 Z" fill="' + P('#A9B58C', '#2A3B44') + '"/><g fill="' + P('#8E9693', '#46525C') + '"><path d="M20 236 l8 -14 14 -3 10 9 3 9 Z"/><path d="M318 232 l6 -10 12 -2 9 12 Z"/></g>';
  } else if (reg === 3) {
    s += '<g fill="none" stroke-linecap="round" opacity="' + P(.45, .5) + '"><path d="M-10 100 Q70 40 160 82 T370 50" stroke="#7FE0C0" stroke-width="16" opacity=".35"/><path d="M-10 118 Q80 62 170 100 T370 74" stroke="#B79BF0" stroke-width="12" opacity=".4"/></g>';
    s += __rgRidge(r, 176, 40, 130, P('#A79CCB', '#241F4F')) + __rgRidge(r, 194, 18, 100, P('#8D84B8', '#1D1A42'));
    s += '<path d="M-5 208 Q90 196 190 206 T365 203 V275 H-5 Z" fill="' + P('#9AA8B8', '#28305A') + '"/>';
    [[30, 78, 22], [66, 58, 17], [306, 62, 18], [338, 84, 22]].forEach(function (q) { s += '<path d="M' + (q[0] - q[2] / 2) + ' 216 l3 -' + (q[1] - 6) + ' q' + q[2] / 2 + ' -10 ' + (q[2] - 5) + ' 1 l4 ' + (q[1] - 7) + ' Z" fill="' + P('#7D7FA0', '#3B4173') + '"/><path d="M' + q[0] + ' ' + (216 - q[1] * .72) + ' v16 M' + (q[0] - 4) + ' ' + (222 - q[1] * .72) + ' l8 5" stroke="' + P('#FFF1B8', '#8FF0D2') + '" stroke-width="2" stroke-linecap="round"/>'; });
  } else {
    s += __rgPeak(30, 210, 90, 80, P('#D9BE94', '#3B2A4F'), P('#FFF6E2', '#8A6A88')) + __rgPeak(336, 210, 90, 74, P('#D9BE94', '#3B2A4F'), P('#FFF6E2', '#8A6A88'));
    s += '<g fill="#fff" opacity="' + P(.8, .16) + '"><path d="M-10 196 q40 -22 84 -4 q30 -12 60 4 v14 h-150 Z"/><path d="M230 194 q40 -20 74 -2 q36 -12 70 6 v14 h-144 Z"/></g>';
    var st = P('#F6E9C9', '#6A5478'), sd = P('#DCC595', '#4B3A5C');
    s += '<circle cx="180" cy="118" r="92" fill="url(#rgGlow)" opacity=".6"/><path d="M96 90 L180 48 L264 90 Z" fill="' + st + '"/><path d="M112 88 L180 55 L248 88 Z" fill="' + sd + '"/><circle cx="180" cy="76" r="8" fill="#E2B95B"/><rect x="98" y="90" width="164" height="11" fill="' + st + '"/><rect x="152" y="112" width="56" height="86" rx="28" fill="#FFE9A8"/><rect x="152" y="140" width="56" height="60" fill="#FFE9A8"/>';
    [108, 134, 214, 240].forEach(function (c) { s += '<rect x="' + c + '" y="101" width="14" height="97" fill="' + st + '"/><path d="M' + (c + 9.5) + ' 103 v94" stroke="' + sd + '" stroke-width="4"/><rect x="' + (c - 3) + '" y="99" width="20" height="5" fill="' + sd + '"/>'; });
    s += '<rect x="86" y="196" width="188" height="8" fill="' + st + '"/><rect x="72" y="204" width="216" height="8" fill="' + sd + '"/><path d="M-5 214 Q90 204 190 210 T365 207 V275 H-5 Z" fill="' + P('#C9BE8A', '#3A2F50') + '"/>';
  }
  // стежка і трава
  s += '<path d="M150 275 Q150 246 176 232 T196 208 Q214 226 206 240 T236 275 Z" fill="' + P('#EAD9AE', '#5B5138') + '" opacity="' + P(.75, .6) + '"/><g stroke="' + P('#4F8250', '#3E6E4C') + '" stroke-width="1.800" stroke-linecap="round" fill="none" opacity=".8">';
  for (i = 0; i < 15; i++) { x = r() * 350; if (x > 140 && x < 245) continue; var yy = 228 + r() * 34; s += '<path d="M' + __rgNum(x) + ' ' + __rgNum(yy) + ' q-2 -5 -4 -7 m4 7 q0 -6 1 -9 m-1 9 q3 -4 5 -6"/>'; }
  s += '</g>';
  if (dark) { s += '<g class="rg-flies" fill="#FFE98F">'; for (i = 0; i < 9; i++) s += '<circle style="animation-delay:-' + __rgNum(r() * 5) + 's" cx="' + __rgNum(20 + r() * 320) + '" cy="' + __rgNum(130 + r() * 90) + '" r="1.900"/>'; s += '</g>'; }
  return s;
}
function __rsSceneSvg(reg, dark, inner) { return '<svg viewBox="0 0 360 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + __rgDefs + __rsSceneArt(reg, dark) + (inner || '') + '</svg>'; }
