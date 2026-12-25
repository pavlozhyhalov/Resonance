/* Гра: картка героя — картинка 1080×1350, намальована на пристрої. На ній лише ім'я героя, шлях, рівень і місцевість: жодних записів щоденника. */
var __rgCardWord = () => T7('Картка героя', 'Карточка героя', 'Hero card', 'Karta bohatera', 'Tarjeta del héroe', 'Carte du héros', 'Heldenkarte');
function __rgPicture(src) { return new Promise(function (ok, no) { var i = document.createElement('img'); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
async function __rgPoster() {
  var st = await Ts(), h = __rg.hero, lvl = st.will.level, tier = __rgTier(lvl), land = __rgLand(), reg = __rgHomeReg(tier), W = 1080, H = 1350, S = 1030, gear = __rgGear(), crop = __rgCrop(gear[0] < 0 ? 1.12 : 1, .5, .93);
  var state = { look: { skin: h.skin, hair: h.hair, hairC: h.hairC, cloak: h.cloak, beard: h.beard ? 1 : 0 }, path: h.path || 0, tier: tier, gear: gear, pet: __rgPet() < 0 ? null : __rgPet(), petS: (__rg.bond || {}).size || .75, petWear: __rgPetWear() };
  var R = await (state.pet != null || gear.some(function (v) { return v >= 0; }) ? __rgMore() : __rg3d()); await document.fonts.load('700 80px Philosopher', 'AbcЇжк');
  var pics = await Promise.all([__rgPicture(__rgBg(reg)), __rgPicture(R.shot(state, W / 2, S / 2, 'scene', { crop: crop, reg: reg, dark: __rgDark(), x: state.pet == null ? 0 : -.12, turn: .28, season: reg > 5 ? reg - 2 : __rgSeason(), petX: .66, petZ: .3 }))]);
  var c = document.createElement('canvas'), g = c.getContext('2d'), b = crop(W, S); c.width = W; c.height = H;
  g.fillStyle = '#12261D'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, W, S); g.clip(); g.drawImage(pics[0], -b[2], -b[3], b[0], b[1]); g.drawImage(pics[1], 0, 0, W, S); g.restore();
  var f = g.createLinearGradient(0, S - 150, 0, S); f.addColorStop(0, 'rgba(18,38,29,0)'); f.addColorStop(1, '#12261D'); g.fillStyle = f; g.fillRect(0, S - 150, W, 151);
  var line = function (text, y, size, color) { g.fillStyle = color; g.textAlign = 'center'; do g.font = '700 ' + size + 'px Philosopher, Georgia, serif'; while (g.measureText(text).width > W - 160 && (size -= 2) > 20); g.fillText(text, W / 2, y); };
  line((st.persona && st.persona.name) || __rgPaths[state.path].name(), S + 78, 92, '#FFF6DC'); line(__rgPaths[state.path].name() + ' · ' + __rgLevel(lvl), S + 148, 46, '#EFC86B'); line(land < 0 ? __rgPlaces[lvl - 1][0]() : __rgLands[land][0](), S + 208, 38, '#C9D3BC'); line('youresonance.com', H - 52, 30, '#8FA58F');
  g.strokeStyle = '#D9AE52'; g.lineWidth = 6; g.strokeRect(27, 27, W - 54, H - 54); g.lineWidth = 2; g.strokeRect(39, 39, W - 78, H - 78);
  g.fillStyle = '#EFC86B'; [[27, 27], [W - 27, 27], [27, H - 27], [W - 27, H - 27]].forEach(function (p) { g.save(); g.translate(p[0], p[1]); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore(); });
  return c;
}
async function __rgCardOpen(btn) {
  btn.disabled = true; var c; try { c = await __rgPoster(); } catch (_e) { $(T7('Картка потребує 3D-графіки', 'Карточке нужна 3D-графика', 'The card needs 3D graphics', 'Karta wymaga grafiki 3D', 'La tarjeta necesita gráficos 3D', 'La carte nécessite la 3D', 'Die Karte braucht 3D-Grafik')); return; } finally { btn.disabled = false; }
  var url = c.toDataURL('image/jpeg', .92), name = 'hero.jpg', raw = atob(url.split(',')[1]), n = raw.length, u8 = new Uint8Array(n); while (n--) u8[n] = raw.charCodeAt(n);
  var blob = new Blob([u8], { type: 'image/jpeg' }), file = null; try { file = new window.File([blob], name, { type: 'image/jpeg' }); if (!navigator.canShare || !navigator.canShare({ files: [file] })) file = null; } catch (_e) { file = null; }
  var cap = window.Capacitor, nat = cap && cap.isNativePlatform && cap.isNativePlatform() ? cap.Plugins : null, share = nat || file;
  var m = $e(o('div', { class: 'rg-story' }, o('img', { class: 'rg-poster', src: url, alt: __rgCardWord() }), o('button', { class: 'btn primary block', onclick: async function () {
    try {
      if (nat) { var r = await nat.Filesystem.writeFile({ path: name, directory: 'CACHE', data: url.split(',')[1] }); try { await nat.Share.share({ files: [r.uri] }); } finally { nat.Filesystem.deleteFile({ path: name, directory: 'CACHE' }).catch(function () {}); } }
      else if (file) await navigator.share({ files: [file] });
      else { var href = URL.createObjectURL(blob), a = o('a', { href: href, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(href); }, 4000); }
      m.close();
    } catch (e) { if (!/abort|cancel/i.test(String(e && (e.name + ' ' + e.message)))) $(T7('Не вдалося. Спробуй ще раз', 'Не получилось. Попробуй ещё раз', 'That didn’t work. Try again', 'Nie udało się. Spróbuj ponownie', 'No se pudo. Inténtalo de nuevo', 'Échec. Réessaie', 'Hat nicht geklappt. Versuch es noch einmal')); }
  }, text: share ? T7('Поділитися', 'Поделиться', 'Share', 'Udostępnij', 'Compartir', 'Partager', 'Teilen') : T7('Завантажити', 'Скачать', 'Download', 'Pobierz', 'Descargar', 'Télécharger', 'Herunterladen') })));
}
