/* Тривимірний герой. Модель — власна (art/hero/model.py → hero.bin), малює three.js (MIT, вбудовано у файл).
   window.RS3D: mount(вузол, стан, опції) — живий герой; shot(стан, ширина, висота, кадр) — картинка. */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshPhysicalMaterial, MeshBasicMaterial,
  DirectionalLight, HemisphereLight, PointLight, Color, PMREMGenerator, BoxGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, BackSide, DoubleSide, AdditiveBlending, CanvasTexture,
  ACESFilmicToneMapping, SRGBColorSpace, PCFShadowMap, Points, PointsMaterial, ShaderMaterial, ShadowMaterial, Box3, Vector3 } from 'three';

const SKIN = ['#F3C6A0', '#DFA376', '#BE7F50', '#87522F', '#573420'], HAIR = ['#1E1512', '#4A2A16', '#97531F', '#D6A24A', '#A3A7B0', '#752C1D'], CLOAK = ['#1F6A43', '#28509A', '#9A2C35', '#643A9C', '#B4701C', '#3B4854'];
const TUNIC = ['#CDB789', '#D3C096', '#E2D2AC', '#EFE2C2', '#F7EDD6'];
let model = null, R = null;

const pat = { value: 0 }, time = { value: 0 }, wind = { value: 1 }, step = { value: 0 };
const NOISE = `
float rsH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rsN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(rsH(i),rsH(i+vec3(1,0,0)),f.x),mix(rsH(i+vec3(0,1,0)),rsH(i+vec3(1,1,0)),f.x),f.y),mix(mix(rsH(i+vec3(0,0,1)),rsH(i+vec3(1,0,1)),f.x),mix(rsH(i+vec3(0,1,1)),rsH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// вишивка на плащі: 1 — зорі, 2 — листя
const CLOTH = `
float rsG=0.;if(rsC>.5){float an=atan(rsP.x,rsP.y+.1);vec2 q=vec2(an*(rsC>1.5?3.4:3.0),rsP.z*(rsC>1.5?6.2:5.6));float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 id=floor(q),f=fract(q)-.5;float h=rsH(vec3(id,3.)),w=.03;
if(rsC<1.5){f+=(vec2(rsH(vec3(id,7.)),rsH(vec3(id,9.)))-.5)*.4;f/=.55+.6*h;vec2 a=abs(f);float st=pow(a.x,.55)+pow(a.y,.55);rsG=smoothstep(.60+w,.60-w,st);vec2 g=fract(q*2.3+.3)-.5;rsG=max(rsG,step(.7,rsH(vec3(floor(q*2.3+.3),2.)))*smoothstep(.07,.03,length(g)));}
else{float t=(h>.5?.7:-.7);f=mat2(cos(t),-sin(t),sin(t),cos(t))*f;float y=f.y/.40,wd=.19*(1.-y*y)*(1.-.35*y);float lf=smoothstep(wd+w,wd-w,abs(f.x))*step(abs(y),1.);float vein=smoothstep(.030,.012,abs(f.x))+smoothstep(.10,.05,abs(fract(y*3.-abs(f.x)*6.)-.5))*.6;rsG=lf*(1.-.75*clamp(vein,0.,1.));}
rsG*=step(abs((id.x+.5-.5*mod(row,2.))/(rsC>1.5?3.4:3.0)),2.05)*smoothstep(.16,.24,rsP.z)*smoothstep(1.06,.98,rsP.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.55,.16),rsG*.9);}`;
// рух у шейдері: дихання для всіх частин однаково, край плаща — від вітру; фактура — дрібний рельєф за координатами моделі
function mat(o, grain, kind, cloth, legs) {
  const m = new MeshPhysicalMaterial(Object.assign({ vertexColors: true, roughness: .8, metalness: 0 }, o));
  m.onBeforeCompile = s => {
    s.uniforms.rsT = time; s.uniforms.rsW = wind; s.uniforms.rsS = step; if (cloth) s.uniforms.rsC = pat;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float rsT;uniform float rsW;uniform float rsS;varying vec3 rsP;').replace('#include <begin_vertex>', `#include <begin_vertex>
      rsP=position; ${legs ? 'if(position.z<.60){float rsA=rsS*sign(position.x)*smoothstep(.60,.50,position.z);vec2 rsQ=vec2(position.y,position.z-.60);transformed.y=rsQ.x*cos(rsA)-rsQ.y*sin(rsA);transformed.z=.60+rsQ.x*sin(rsA)+rsQ.y*cos(rsA);}' : ''} float rsB=sin(rsT*1.5)*smoothstep(.72,1.08,position.z); transformed.z+=rsB*.0045; transformed.y-=rsB*.004*smoothstep(1.35,1.1,position.z);
      ${cloth ? 'transformed.yz=position.yz+vec2(-rsB*.004*smoothstep(1.35,1.1,position.z),rsB*.0045);float rsK=clamp((1.02-position.z)/.9,0.,1.);rsK*=rsK*rsW;transformed.y+=rsK*(.022*sin(rsT*1.25+position.x*5.)+.010*sin(rsT*2.3+position.x*11.));transformed.x+=rsK*.016*sin(rsT*1.05+position.y*6.+position.z*2.);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rsP;' + (cloth ? 'uniform float rsC;' : '') + NOISE + `
      float rsF(vec3 p){${kind === 'weave' ? 'return .55*rsN(p*190.)+.45*(sin(p.x*520.+p.y*300.)*sin(p.z*520.))*.5+.6*rsN(p*38.);' : kind === 'wood' ? 'return rsN(p*vec3(210.,210.,16.))+.5*rsN(p*vec3(90.,90.,9.));' : kind === 'fur' ? 'return rsN(vec3(p.x*150.+p.z*40.,p.y*150.,p.z*46.))+.4*rsN(p*30.);' : kind === 'hair' ? 'float az=atan(p.x,-p.y);return .7*mix(rsN(vec3(p.x*130.,p.y*130.,p.z*20.)),rsN(vec3(az*34.,p.z*7.,p.y*3.)),smoothstep(1.24,1.44,p.z));' : 'return rsN(p*95.)+.5*rsN(p*230.);'}}`)
      .replace('#include <color_fragment>', kind !== 'eye' ? '#include <color_fragment>' + (cloth === 1 ? CLOTH : '') : `{vec2 q=vec2(abs(rsP.x)-.104,rsP.z-1.474);float d=length(q*vec2(1.,.93)),w=max(fwidth(d),.0004),a=atan(q.y,q.x);vec3 iris=mix(vec3(.62,.30,.10),vec3(.20,.075,.025),smoothstep(-.03,.032,q.y));iris*=.8+.35*rsN(vec3(a*9.,d*60.,1.));
        vec3 c=mix(vec3(.93,.92,.90)*(.62+.38*smoothstep(.062,.02,q.y)),vec3(.05,.022,.012),smoothstep(.0405+w,.0405-w,d));c=mix(c,iris,smoothstep(.0365+w,.0355-w,d));c=mix(c,vec3(.012,.008,.007),smoothstep(.0190+w,.0190-w,d));diffuseColor.rgb=c;}`)
      .replace('#include <emissivemap_fragment>', cloth === 1 ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rsG*vec3(.95,.62,.18)*.55;' : '#include <emissivemap_fragment>')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {float e=.0016;float a=rsF(rsP);vec3 g=vec3(rsF(rsP+vec3(e,0,0))-a,rsF(rsP+vec3(0,e,0))-a,rsF(rsP+vec3(0,0,e))-a);vec3 dx=dFdx(rsP),dy=dFdy(rsP);float fade=clamp(.0022/max(length(dx)+length(dy),1e-5),0.,1.);
       vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);float hx=dot(g,dx)/e,hy=dot(g,dy)/e;vec3 r1=cross(vy,normal),r2=cross(normal,vx);float det=dot(vx,r1);
       normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*${(grain * .004).toFixed(5)}*fade);}`);
  };
  m.customProgramCacheKey = () => kind + grain + !!cloth + !!legs; return m;
}
const col = (m, hex, k) => { m.color.set(hex); if (k) m.color.lerp(new Color(k[0]), k[1]); return m; };

function setup() {
  if (R) return R;
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.outputColorSpace = SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0, 0);
  const sc = new Scene(), env = new Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) })); m.position.set(x, y, z); env.add(m); };
  env.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: new Color('#5F7480').multiplyScalar(.42), side: BackSide })));
  box('#FFE2B8', 9, -6, 7, 7, 5, 4, .3); box('#9CC4FF', 5, 8, 4, -3, .3, 7, 6); box('#FFFFFF', 3, 0, 11, 0, 8, .3, 8); box('#3F5A3C', .7, 0, -7, 0, 16, .3, 16); box('#FFD08A', 3.5, 7, 1, 7, 2, 4, .3);
  sc.environment = new PMREMGenerator(r).fromScene(env, .035).texture; sc.environmentIntensity = .62;
  const key = new DirectionalLight('#FFE9CC', 2.7); key.position.set(-1.7, 3.9, 3.0); key.target.position.set(0, .85, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2.1, right: 2.1, top: 2.3, bottom: -1.9, near: .5, far: 10 }); key.shadow.bias = -.0004; key.shadow.normalBias = .012; key.shadow.radius = 5;
  const rim = new DirectionalLight('#A9CCFF', 2.6); rim.position.set(2.4, 2.4, -2.8); const rim2 = new DirectionalLight('#FFC98A', 1.1); rim2.position.set(-2.6, 1.4, -2);
  const fire = new PointLight('#FF9A45', 0, 5, 1.5); const lamp = new PointLight('#FFC163', 0, 1.6, 1.8);
  sc.add(key, key.target, rim, rim2, fire, new HemisphereLight('#DCEBFF', '#5C6B45', .55));
  const spin = new Group(), body = new Group(), head = new Group(), eyes = new Group(); body.rotation.x = -Math.PI / 2; spin.add(body); body.add(head, lamp); head.add(eyes); sc.add(spin);
  eyes.position.z = 1.476; head.position.set(0, .02, 1.16);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(.55, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const sh = new Mesh(new PlaneGeometry(1.25, .95), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .002; sc.add(sh);
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; const y = dot.getContext('2d'), k = y.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,240,200,1)'); k.addColorStop(.25, 'rgba(255,215,130,.75)'); k.addColorStop(1, 'rgba(255,200,100,0)'); y.fillStyle = k; y.fillRect(0, 0, 64, 64);
  const pg = new BufferGeometry(), pa = new Float32Array(26 * 3); pg.setAttribute('position', new BufferAttribute(pa, 3)); const sparks = new Points(pg, new PointsMaterial({ map: new CanvasTexture(dot), size: .055, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); sparks.frustumCulled = false; sc.add(sparks);
  const orbs = new Points(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(40 * 3), 3)), sparks.material.clone()); orbs.material.size = .17; orbs.frustumCulled = false; orbs.visible = false; orbs.renderOrder = 5; sc.add(orbs);
  const halo = new Group(), hm = new MeshBasicMaterial({ color: '#FFE09A', transparent: true, opacity: .8, toneMapped: false }); halo.add(new Mesh(new TorusGeometry(.40, .0055, 8, 90), hm), new Mesh(new TorusGeometry(.45, .0025, 6, 90), hm)); halo.position.set(0, 1.60, -.30); spin.add(halo);
  const floor = new Mesh(new PlaneGeometry(7, 7), new ShadowMaterial({ opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const fg = new Group(), fb = new Group(); fb.rotation.x = -Math.PI / 2; fg.add(fb); sc.add(fg);
  const fu = { t: time, k: { value: 1 }, s: { value: 0 } }, fm = new ShaderMaterial({ uniforms: fu, transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending, side: DoubleSide, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u;uniform float t;uniform float k;uniform float s;' + NOISE + `float f(vec3 p){return .55*rsN(p)+.28*rsN(p*2.1)+.17*rsN(p*4.3);}
    void main(){float y=u.y,x=(u.x-.5)*2.;x+=(f(vec3(x*1.6,y*2.4-t*1.5,s+t*.35))-.5)*(.25+1.15*y);float n=f(vec3(x*2.6,y*2.8-t*2.3,s*3.+t*.5));float w=.50*pow(max(1.-y,0.),.72)*smoothstep(-.10,.16,y)+.02;float d=1.-abs(x)/w;float h=smoothstep(0.,.55,d+ (n-.5)*1.5-y*.55);float c=smoothstep(.45,1.25,d+(n-.5)*1.1-y*1.05);
    vec3 col=mix(vec3(1.,.23,.03),vec3(1.,.62,.12),smoothstep(.1,.9,h));col=mix(col,vec3(1.,.93,.62),c);float a=h*smoothstep(1.,.7,y)*smoothstep(0.,.07,y);gl_FragColor=vec4(col*k,a);}` });
  const flames = [0, 1, 2].map(i => { const m = fm.clone(); m.uniforms.t = time; m.uniforms.s.value = i * 5.7; m.uniforms.k.value = [1, .75, .6][i]; const q = new Mesh(new PlaneGeometry(.56, .92), m); q.position.set([0, -.07, .07][i], .47 - i * .06, [.02, -.03, .05][i]); q.scale.set(1 - i * .2, 1 - i * .22, 1); q.renderOrder = 3; fg.add(q); return q; });
  const glowM = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending, opacity: .5 }), gg = new Mesh(new PlaneGeometry(2.6, 1.9), glowM), gh = new Mesh(new PlaneGeometry(2.2, 2.2), glowM.clone()); gg.rotation.x = -Math.PI / 2; gg.position.y = .004; gh.position.set(0, .35, -.1); fg.add(gg, gh);
  { const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const q = c2.getContext('2d'), w = q.createRadialGradient(64, 64, 0, 64, 64, 64); w.addColorStop(0, 'rgba(255,150,50,.85)'); w.addColorStop(.35, 'rgba(255,120,30,.32)'); w.addColorStop(1, 'rgba(255,100,20,0)'); q.fillStyle = w; q.fillRect(0, 0, 128, 128); glowM.map = gh.material.map = new CanvasTexture(c2); }
  const ember = new Points(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(14 * 3), 3)), new PointsMaterial({ color: '#FFB050', map: sparks.material.map, size: .045, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); ember.frustumCulled = false; fg.add(ember);
  const smoke = [0, 1, 2, 3].map(() => { const q = new Mesh(new PlaneGeometry(.4, .4), new MeshBasicMaterial({ map: new CanvasTexture(c), color: '#C9CCD0', transparent: true, depthWrite: false, toneMapped: false })); fg.add(q); return q; });
  { const c3 = document.createElement('canvas'); c3.width = c3.height = 64; const q = c3.getContext('2d'), w = q.createRadialGradient(32, 32, 0, 32, 32, 32); w.addColorStop(0, 'rgba(255,255,255,.6)'); w.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = w; q.fillRect(0, 0, 64, 64); const tx = new CanvasTexture(c3); smoke.forEach(m => { m.material.map = tx; }); }
  const M = {
    skin: mat({ roughness: .56, sheen: .35, sheenRoughness: .5, sheenColor: new Color('#FF8A66'), clearcoat: 0 }, 0, 'fine'), hair: mat({ roughness: .52, sheen: .5, sheenRoughness: .35 }, 1.1, 'hair'), sleeve: mat({ roughness: .92, sheen: .25, sheenRoughness: .7 }, 1.2, 'weave'),
    cloak: mat({ roughness: .88, sheen: .55, sheenRoughness: .55 }, 1.15, 'weave', 1), tunic: mat({ roughness: .9, sheen: .3, sheenRoughness: .7, sheenColor: new Color('#FFF1D0') }, 1.25, 'weave'), trim: mat({ roughness: .6 }, .9, 'weave'), trimC: mat({ roughness: .6 }, .9, 'weave', 1),
    pants: mat({ color: '#4A3828', roughness: .95 }, 1.3, 'weave', 0, 1), boot: mat({ color: '#6B3F20', roughness: .58, clearcoat: .15, clearcoatRoughness: .5 }, 1.1, 'fine', 0, 1), strap: mat({ color: '#4A2814', roughness: .6, clearcoat: .12, clearcoatRoughness: .5 }, 1.1, 'fine', 0, 1), pouch: mat({ color: '#82502A', roughness: .66 }, 1.2, 'fine'),
    gold: mat({ color: '#F2BC4E', metalness: 1, roughness: .27, emissive: new Color('#6B430A'), emissiveIntensity: .45 }, .28, 'fine'), steel: mat({ color: '#BCC7D2', metalness: 1, roughness: .33 }, .35, 'fine'), wood: mat({ color: '#77481F', roughness: .74 }, 1.9, 'wood'),
    gem: mat({ color: '#19B59A', roughness: .06, clearcoat: 1, clearcoatRoughness: .03, emissive: new Color('#0B7F6C'), emissiveIntensity: .7 }, 0, 'fine'), glow: mat({ color: '#FFCF7A', emissive: new Color('#FFA938'), emissiveIntensity: 2.6 }, 0, 'fine'), page: mat({ color: '#FBF0D4', roughness: .95 }, .6, 'fine'),
    eye: mat({ roughness: .16, clearcoat: .7, clearcoatRoughness: .04 }, 0, 'eye'), shine: new MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), lash: mat({ color: '#1D120D', roughness: .7 }, 0, 'fine'), mouth: mat({ roughness: .55 }, 0, 'fine'),
    stones: mat({ color: '#8D9290', roughness: .92 }, 1.6, 'fine'), logs: mat({ color: '#5A3820', roughness: .9 }, 2.2, 'wood'), coals: mat({ color: '#2A1712', roughness: .9, emissive: new Color('#FF5A14'), emissiveIntensity: 1 }, 2, 'fine')
  };
  const P = {}, put = (n, m, to) => { const q = model.geo[n]; if (!q) return; const h = P[n] = new Mesh(q, m); h.castShadow = n !== 'glow.lantern' && n !== 'shine'; h.receiveShadow = !/^(shine|glow|eye|lash)/.test(n); h.frustumCulled = false; (to || body).add(h); if (to === head) h.position.set(0, -.02, -1.16); if (to === eyes) h.position.z = -1.476; };
  eyes.position.set(0, -.02, 1.476 - 1.16);
  Object.keys(model.geo).forEach(n => {
    if (n.startsWith('fire.')) return put(n, M[n.slice(5)], fb);
    const a = n.split('.')[0], hd = /^(skin\.head|hair|beard|brow|mouth|gold\.(circlet|crown|balls)|gem\.c(irclet|rown))/.test(n), ey = /^(eye|shine|lash)$/.test(n);
    const m = /^hair/.test(n) || a === 'beard' || a === 'brow' ? M.hair : a === 'cover' ? M.strap : n === 'trim.cloak' ? M.trimC : a === 'sole' ? M.strap : M[a]; put(n, m, ey ? eyes : hd ? head : body);
  });
  r.domElement.addEventListener('webglcontextlost', () => { if (R && R.r === r) { R.lost = 1; live.forEach(v => { v.dirty = 1; }); } });
  // сніг, пелюстки, листя: у кожної пори року свої
  const fcol = new BufferGeometry(); fcol.setAttribute('position', new BufferAttribute(new Float32Array(110 * 3), 3)); fcol.setAttribute('color', new BufferAttribute(new Float32Array(110 * 3), 3));
  const petal = document.createElement('canvas'); petal.width = petal.height = 64; const pc = petal.getContext('2d'); pc.fillStyle = '#fff'; pc.translate(32, 32); pc.rotate(.7); pc.beginPath(); pc.moveTo(-26, 0); pc.quadraticCurveTo(0, -20, 26, 0); pc.quadraticCurveTo(0, 20, -26, 0); pc.fill();
  const fall = new Points(fcol, new PointsMaterial({ map: new CanvasTexture(dot), size: .05, transparent: true, depthWrite: false, vertexColors: true, toneMapped: false })); fall.frustumCulled = false; fall.userData = { maps: [fall.material.map, new CanvasTexture(petal)], s: -1 }; sc.add(fall);
  return R = { saga: 0, fall, orbs, floor, fg, flames, gg, gh, ember, smoke, r, sc, spin, body, head, eyes, M, P, fire, lamp, sparks, halo, sh, key, rim };
}

// тіні: темний туман із сяйвом по краю; k — наскільки розвіялась, h — спалах від світла
const TINT = [['#2A2B4F', '#8FA4FF'], ['#4A2A3C', '#FF9A8A'], ['#7A3512', '#FFB55C'], ['#1F3B3D', '#7BE6D2'], ['#33244E', '#C79BFF']];
function shadeMat(i, eye) {
  const u = { t: time, k: { value: 0 }, h: { value: 0 }, a: { value: new Color(TINT[i][0]) }, b: { value: new Color(TINT[i][1]) } };
  return new ShaderMaterial({ uniforms: u, transparent: true, vertexColors: true, vertexShader: `uniform float t;uniform float h;varying vec3 P,Nn,E;varying vec3 vC;void main(){vC=color;vec3 p=position;float g=smoothstep(.02,.9,p.z);p.x+=(.022*sin(t*1.1+p.z*3.)+h*.03*sin(t*60.+p.z*20.))*g;p.y+=.016*sin(t*.9+p.z*2.4)*g;p.z*=1.+.014*sin(t*1.5);${eye ? '' : 'p+=normal*(.007*sin(t*1.7+p.x*11.+p.z*8.)+.02*h);'}P=position;vec4 m=modelViewMatrix*vec4(p,1.);E=-m.xyz;Nn=normalMatrix*normal;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 P,Nn,E;varying vec3 vC;uniform float t,k,h;uniform vec3 a,b;${NOISE}void main(){float n=.6*rsN(P*7.+vec3(0,0,-t*.35))+.4*rsN(P*17.+vec3(0,0,-t*.6));float cut=n-k*1.25+.0001;if(k>.001&&cut<0.)discard;float edge=k>.001?smoothstep(.13,0.,cut):0.;
      ${eye === 1 ? 'vec3 c=mix(b,vec3(1.),.72)*(1.15+.1*sin(t*2.));float al=1.;' : eye === 2 ? 'vec3 c=a*.25;float al=1.;' : `vec3 N=normalize(Nn),V=normalize(E);float f=pow(1.-clamp(dot(N,V),0.,1.),2.4),l=.5+.5*dot(N,normalize(vec3(-.5,.8,.6)));${eye === 3 ? 'vec3 c=mix(vec3(.55,.50,.62),vec3(.98,.94,.90),l)*vC.r;float al=1.;' : 'vec3 c=a*(.35+1.25*l*l)*mix(.35,1.,vC.r)*(.82+.45*n)+b*f*(.75+.3*n)+b*.10*smoothstep(.62,.9,n);float al=smoothstep(.0,.42,P.z+(n-.5)*.42);'}`}
      c=mix(c,vec3(1.,.90,.62),clamp(h*.55,0.,1.))+vec3(1.,.74,.32)*edge*1.6;gl_FragColor=vec4(c,al*(k>.9?(1.-k)*10.:1.));\n#include <colorspace_fragment>\n}` });
}
function addSaga(geo) {   // супутники, тіні й речі: другий файл, завантажується, лише коли потрібен
  const { M, P, body, head, sc, spin } = R, fur = mat({ roughness: .82, sheen: .7, sheenRoughness: .5, sheenColor: new Color('#FFE9CC') }, .5, 'fur'), knit = mat({ roughness: .95, sheen: .5, sheenRoughness: .6, sheenColor: new Color('#FFF1DD') }, 1, 'weave'), black = mat({ color: '#120C0A', roughness: .08, clearcoat: 1, clearcoatRoughness: .04 }, 0, 'fine'), owl = owlEye(), tone = {};
  const G = { leaf: mat({ roughness: .62, side: DoubleSide }, .5, 'fine'), petal: mat({ roughness: .7 }, 0, 'fine'), heart: mat({ roughness: .7 }, .8, 'fine'), hat: mat({ color: '#2F3F86', roughness: .9, sheen: .6, sheenRoughness: .5, sheenColor: new Color('#9FB2FF') }, 1.1, 'weave'), roll: mat({ color: '#A8583A', roughness: .95 }, 1.3, 'weave'), star: M.gold, pouch: mat({ color: '#82502A', roughness: .72 }, .35, 'fine'), strap: mat({ color: '#4A2814', roughness: .66 }, .35, 'fine'),
    cryst: mat({ color: '#7FD8FF', roughness: .05, clearcoat: 1, clearcoatRoughness: .03, emissive: new Color('#2BA5F0'), emissiveIntensity: 1.1, flatShading: true }, 0, 'fine'), steel: mat({ color: '#D5E2F0', metalness: 1, roughness: .16, emissive: new Color('#5D84C8'), emissiveIntensity: .35 }, .1, 'fine'),
    wing: new ShaderMaterial({ uniforms: { t: time }, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide, vertexShader: 'varying vec3 P,N,E;uniform float t;void main(){P=position;vec3 p=position;float w=abs(p.x);p.y+=.10*w*w*sin(t*1.6)+.05*w;p.z+=.03*w*sin(t*1.6+.6);vec4 m=modelViewMatrix*vec4(p,1.);E=-m.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*m;}',
      fragmentShader: `varying vec3 P,N,E;uniform float t;${NOISE}void main(){float f=pow(1.-abs(dot(normalize(N),normalize(E))),1.3),r=length(vec2(abs(P.x)-.05,P.z-1.)),s=.5+.5*sin(r*16.-t*2.);vec3 c=mix(vec3(1.,.86,.50),vec3(.62,.86,1.),smoothstep(.25,.95,r));float a=(.42+.5*f+.12*s)*smoothstep(.02,.16,r);gl_FragColor=vec4(c*(.95+.35*f+.1*s),clamp(a,0.,.95));\n#include <colorspace_fragment>\n}` }) };
  R.pets = [0, 1, 2].map(i => { const g = new Group(), b = new Group(), h = new Group(), e = new Group(); b.rotation.x = -Math.PI / 2; g.add(b); b.add(h); h.add(e); const hz = [.42, .42, .40][i], ez = [.497, .515, .472][i]; h.position.z = hz; e.position.z = ez - hz; g.visible = false; sc.add(g); const s = R.sh.clone(); s.scale.setScalar(.52); s.position.set(0, .004, 0); g.add(s); g.userData = { b, h, e }; return g; });
  R.shades = [0, 1, 2, 3, 4].map(i => { const g = new Group(), b = new Group(); b.rotation.x = -Math.PI / 2; g.add(b); g.visible = false; sc.add(g); const s = R.sh.clone(); s.position.set(0, .003, 0); s.scale.set(1.25, 1.1, 1); g.add(s); g.userData = { b, m: [], s }; return g; });
  Object.keys(geo).forEach(n => {
    const [a, k] = n.split('.'), i = +a.slice(-1), q = new Mesh(geo[n]); q.frustumCulled = false; q.castShadow = q.receiveShadow = !/eye|shine|wing/.test(k);
    if (a.startsWith('pet')) { const u = R.pets[i].userData; q.material = k === 'shine' ? M.shine : k === 'eye' ? (i === 2 ? owl : black) : k === 'gold' ? M.gold : k === 'scarf' || k === 'beanie' || k === 'band' ? knit : fur; if (/scarf|band|gold|beanie/.test(k)) { q.visible = false; (u.wear = u.wear || {})[k] = q; } if (/^(body|scarf|band|gold)$/.test(k)) return u.b.add(q); if (k === 'head' || k === 'beanie') { q.position.z = -u.h.position.z; return u.h.add(q); } q.position.z = -u.h.position.z - u.e.position.z; return u.e.add(q); }
    if (a.startsWith('sh')) { const u = R.shades[i].userData; q.material = shadeMat(i, { body: 0, eye: 1, mouth: 2, mask: 3 }[k]); q.renderOrder = k === 'body' ? 1 : 2; q.castShadow = q.receiveShadow = false; u.m.push(q.material); return u.b.add(q); }
    q.material = G[k] || M[k]; if (k === 'steel') q.material = G.steel; P[n] = q; q.visible = false; if (/^g[025]$/.test(a)) { q.position.set(0, -.02, -1.16); head.add(q); } else body.add(q);
  });
  R.saga = 1;
}
// боси: третій файл. Темна пелена спадає, коли прибуває світла: cm — від 0 (похмурий) до 1 (спокійний)
function addBoss(geo, foe) {   // foe: 1 — противники походу (foe.bin), 2 — стражі підземель (lord.bin); номери після босів
  R.bosses = R.bosses || []; (foe === 1 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]).forEach(i => { R.bosses[i + [0, 5, 11][foe || 0]] = (() => {
    const g = new Group(), b = new Group(), u = { cm: { value: 0 }, bh: { value: 0 } }, eye = mat({ color: '#120C0A', roughness: .08, clearcoat: 1, clearcoatRoughness: .04 }, 0, 'fine'), skin = mat({ roughness: (foe > 1 ? [.8, .4, .35, .5, .6] : foe ? [.8, .16, .42, .7, .6, .85] : [.9, .55, .92, .5, .6])[i], sheen: foe && i < 3 ? .1 : .35, sheenRoughness: .5, sheenColor: new Color('#FFE9CC') }, (foe > 1 ? [.4, .15, .1, .1, .5] : foe ? [.4, 0, .25, .5, .3, .5] : [.5, .3, .8, .15, .35])[i], 'fine'), f = skin.onBeforeCompile;
    skin.onBeforeCompile = s => { f(s); s.uniforms.cm = u.cm; s.uniforms.bh = u.bh; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float cm;uniform float bh;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {float n=.62*(1.-clamp(rsP.z/1.9,0.,1.))+.38*rsN(rsP*3.6),w=smoothstep(cm*1.5-.3,cm*1.5,n);float e=smoothstep(.14,0.,abs(n-(cm*1.5-.15)))*step(.001,cm)*step(cm,.999);vec3 g=vec3(dot(diffuseColor.rgb,vec3(.33)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(g,vec3(.10,.06,.22),.45)*vec3(.17,.14,.30),w);totalEmissiveRadiance+=vec3(1.,.66,.22)*(e*.55+bh*.5)+vec3(.10,.05,.24)*w*.22;}`); }; skin.customProgramCacheKey = () => 'boss' + (foe || 0) + i;
    b.rotation.x = -Math.PI / 2; g.add(b); g.visible = false; R.sc.add(g); const s = R.sh.clone(); s.position.set(0, .003, 0); s.scale.set((foe > 1 ? [2.2, 2.4, 2, 1.8, 2.2] : foe ? [2, 2.2, 1.7, 1.9, 1.7, 2.1] : [2.1, 2.3, 2.1, 2.3, 2.2])[i], 1.9, 1); g.add(s); g.userData = { b, u, eye, skin, rune: null };
    const rune = mat({ color: '#0E2A38', roughness: .4, emissive: new Color('#58D8FF'), emissiveIntensity: 1 }, 0, 'fine');
    Object.keys(geo).filter(n => n.startsWith((foe > 1 ? 'g' : foe ? 'f' : 'b') + i)).forEach(n => { const k = n.split('.')[1], q = new Mesh(geo[n], k === 'body' ? skin : k === 'eye' ? eye : k === 'shine' ? R.M.shine : rune); q.frustumCulled = false; q.castShadow = q.receiveShadow = k === 'body'; if (k === 'shine') g.userData.shine = q; if (k === 'rune') g.userData.rune = rune; b.add(q); }); return g;
  })(); });
}
function giants(o, t) {
  if (!R.bosses) return; const sd = o.shade || {}, at = sd.b;
  R.bosses.forEach((g, i) => { if (!g) return; g.visible = at === i; if (!g.visible) return; const c = Math.min(1, (sd.calm || 0) + (1 - (sd.calm || 0)) * (sd.k || 0)), h = sd.h || 0, u = g.userData, f = i === 3 ? .10 + .05 * Math.sin(t * .9) : 0, joy = sd.k ? Math.abs(Math.sin(t * 5)) * .05 * (i === 2 ? .4 : 1) : 0, br = o.still ? 0 : Math.sin(t * 1.25);
    g.scale.setScalar(sd.s || 1); g.position.set(sd.x == null ? .8 : sd.x, f + joy + h * .02 * Math.sin(t * 60), sd.z == null ? -.8 : sd.z); g.rotation.set(0, (sd.turn == null ? -.4 : sd.turn) + (o.still ? 0 : .04 * Math.sin(t * .6)), o.still ? 0 : .012 * Math.sin(t * .8)); u.b.scale.set(1 + .008 * br, 1 + .008 * br, 1 + .014 * br);
    u.skin.color.set(sd.tint || '#FFFFFF'); u.u.cm.value = c; u.u.bh.value = h; u.eye.color.set('#120C0A'); u.eye.emissive.set(c < 1 ? '#B06CFF' : '#000000').lerp(new Color('#FFC860'), c < 1 ? c : 0); u.eye.emissiveIntensity = c < 1 ? 1.7 : 0; u.shine.visible = c >= 1; if (u.rune) u.rune.emissiveIntensity = (.25 + 1.5 * c) * (1 + .15 * Math.sin(t * 2)); });
}
function owlEye() { const m = mat({ roughness: .1, clearcoat: 1, clearcoatRoughness: .04 }, 0, 'fine'), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '{float d=length(vec2(abs(rsP.x)-.070,rsP.z-.472)),w=max(fwidth(d),.0004);diffuseColor.rgb=mix(vec3(.012,.008,.007),mix(vec3(.95,.42,.05),vec3(.30,.09,.02),smoothstep(.030,.044,d)),smoothstep(.0255-w,.0255+w,d));}'); }; m.customProgramCacheKey = () => 'owl'; return m; }
function dress(s) {
  const { M, P, lamp, halo, sparks } = setup(), l = s.look, t = s.tier, on = (n, v) => { if (P[n]) P[n].visible = !!v; };
  col(M.skin, SKIN[l.skin]); col(M.mouth, SKIN[l.skin], ['#7A1F1C', .72]); col(M.hair, HAIR[l.hairC]); M.hair.sheenColor.set(HAIR[l.hairC]).lerp(new Color('#FFFFFF'), .35);
  col(M.cloak, CLOAK[l.cloak]); M.cloak.sheenColor.set(CLOAK[l.cloak]).lerp(new Color('#FFFFFF'), .3); col(M.tunic, TUNIC[t]); col(M.sleeve, TUNIC[t], [['#6B5334', '#5A4028', '#3E4A66'][s.path], .62]);
  [M.trim, M.trimC].forEach(m => { if (t >= 2) { m.color.set('#E9B24A'); m.metalness = .85; m.roughness = .4; } else { col(m, CLOAK[l.cloak], t ? ['#F0DCA6', .55] : ['#2A1A0E', .45]); m.metalness = 0; m.roughness = .7; } });
  col(M.steel, t === 4 ? '#F4C65E' : '#BCC7D2');
  for (let i = 0; i < 5; i++) on('hair' + i, l.hair === i);
  on('beard', l.beard); on('trim.hem', 1); on('trim.neck', t >= 1); on('strap.lace', t < 1); on('pouch', t >= 1); on('strap.flap', t >= 1); on('gold.stud', t >= 1); on('steel.pauld', t >= 2); on('gold.pauld', t >= 2);
  on('gold.medal', t >= 3); on('gem.medal', t >= 3); on('gold.chain', t >= 3); on('gold.circlet', t === 3); on('gem.circlet', t === 3); on('gold.crown', t === 4); on('gold.balls', t === 4); on('gem.crown', t === 4);
  const w = s.path; on('wood.staff', w === 0); on('strap.staff', w === 0); on('wood.knob', w === 0 && t < 2); on('wood.curl', w === 0 && t >= 2); on('gold.lantern', w === 0 && t >= 2); on('glow.lantern', w === 0 && t >= 2);
  on('wood.hammer', w === 1); on('steel.hammer', w === 1); on('gold.hammer', w === 1 && t >= 1); on('cover.book', w === 2); on('page.book', w === 2); on('gold.mark', w === 2);
  const g = s.gear || [], [gh, gd, gb, gc] = [0, 1, 2, 3].map(i => R.saga && g[i] != null ? g[i] : -1); pat.value = gc === 6 ? 1 : gc === 8 ? 2 : 0;
  if (R.saga) Object.keys(P).forEach(n => { const m = /^g(\d)\./.exec(n); if (m) P[n].visible = [gh, gd, gb].includes(+m[1]); });
  if (gh >= 0) ['gold.circlet', 'gem.circlet', 'gold.crown', 'gold.balls', 'gem.crown'].forEach(n => on(n, 0));
  if (gh === 2 && l.hair === 2) { on('hair2', 0); on('hair0', 1); }   // пучок не вміщується під капелюх
  if (gd >= 0) Object.keys(P).forEach(n => { if (/^(wood\.(staff|knob|curl|hammer)|strap\.staff|gold\.(lantern|hammer|mark)|glow\.lantern|steel\.hammer|cover\.book|page\.book)$/.test(n)) P[n].visible = false; });
  lamp.color.set(gd === 4 ? '#6CC8FF' : '#FFC163');
  lamp.intensity = t >= 2 ? [1.1, .35, .9][w] : 0; lamp.position.set(...[[.53, -.30, 1.40], [.37, -.45, 1.22], [.33, -.20, 1.12]][w]); if (gd >= 0) lamp.intensity = 0; if (gd === 4) { lamp.intensity = .55; lamp.position.set(.37, -.34, 1.62); } halo.visible = t === 4; sparks.visible = t >= 3; sparks.material.size = t === 4 ? .06 : .042;
}
function sparkle(t) { const a = R.sparks.geometry.attributes.position; for (let i = 0; i < 26; i++) { const k = (t * .06 + i * .383) % 1, an = i * 2.4 + t * .22, r = .48 + .16 * Math.sin(i * 7); a.setXYZ(i, Math.cos(an) * r, .1 + k * 1.85, Math.sin(an) * r); } a.needsUpdate = true; R.sparks.material.opacity = .85; }
const FALL = [['#FFFFFF', '#E4EEFF'], ['#FFD3E0', '#FFF0F4'], null, ['#E08A2C', '#C9502B', '#EBB63C'], ['#BFFFE8', '#E8FFC8'], null, ['#D8E8FF', '#E0C8FF'], ['#FFFFFF', '#E8F4FF'], ['#FFB05A', '#FF7A3A']];   // зима, весна, літо, осінь
function snowfall(o, t, scene) {
  const f = R.fall, s = o.season, c = scene && s != null && FALL[s]; f.visible = !!c; if (!c) return; const g = f.geometry.attributes, up = s > 3, n = s === 0 ? 110 : 30;
  if (f.userData.s !== s) { f.userData.s = s; f.material.map = f.userData.maps[s && !up ? 1 : 0]; f.material.size = up ? .045 : s ? .085 : .05; f.material.needsUpdate = true; const q = new Color(); for (let i = 0; i < 110; i++) { q.set(c[i % c.length]); g.color.setXYZ(i, q.r, q.g, q.b); } g.color.needsUpdate = true; }
  f.material.opacity = o.dark && s ? .6 : .92; for (let i = 0; i < 110; i++) { if (i >= n) { g.position.setXYZ(i, 0, -9, 0); continue; } const v = (s ? .09 : .13) + .05 * ((i * 7) % 5) / 5, k = (t * v + i * .618) % 1; g.position.setXYZ(i, -2.6 + 5.2 * ((i * .7548) % 1) + (s ? .34 : .14) * Math.sin(t * .7 + i * 2.1) + (s ? .7 * k : 0), up ? .05 + 2.9 * k : 2.9 - 3 * k, -2.4 + 4.4 * ((i * .5698) % 1)); } g.position.needsUpdate = true;
}
// супутник біля героя і тінь навпроти
function beasts(s, o, t) {
  if (!R.saga) return; const pi = s.pet == null || o.empty === 2 ? -1 : s.pet, sd = o.shade;
  R.pets.forEach((g, i) => { g.visible = i === pi; if (i !== pi) return; const { b, h, e } = g.userData, k = (s.petS || 1) * (o.petK || 1), hop = o.cheer ? Math.abs(Math.sin(t * 7)) * .09 : 0; g.scale.setScalar(k); const W = g.userData.wear, pw = s.petWear || []; if (W) { W.scarf.visible = pw[0] === 1; W.band.visible = W.gold.visible = pw[0] === 0; W.beanie.visible = pw[1] === 2; } g.position.set(o.petX == null ? (o.x || 0) + .66 : o.petX, hop, o.petZ == null ? .34 : o.petZ); g.rotation.y = o.petTurn == null ? -.35 : o.petTurn;
    b.scale.set(1 + .03 * (o.breath || 0), 1 + .03 * (o.breath || 0), o.breath != null ? 1 + .05 * o.breath : o.still ? 1 : 1 + .012 * Math.sin(t * 2.2)); h.rotation.set(.05 * Math.sin(t * .9), .10 * Math.sin(t * .53 + 2) * Math.sin(t * .31), .28 * Math.sin(t * .37) * Math.sin(t * .83 + 1)); const w = (t + .6) % 3.7; e.scale.z = o.zen ? .08 : o.still ? 1 : w < .16 ? Math.max(.08, Math.abs(w - .08) / .08) : 1; });
  R.shades.forEach((g, i) => { g.visible = !!sd && sd.b == null && sd.i === i; if (!g.visible) return; const k = sd.s || .92; g.scale.setScalar(k); g.position.set(sd.x == null ? .72 : sd.x, .012 + .02 * Math.sin(t * 1.3), sd.z == null ? -.25 : sd.z); g.rotation.y = sd.turn == null ? -.42 : sd.turn; g.userData.s.material.opacity = 1 - (sd.k || 0); g.userData.m.forEach(m => { m.uniforms.k.value = sd.k || 0; m.uniforms.h.value = sd.h || 0; }); });
  const a = R.orbs.geometry.attributes.position; R.orbs.visible = false; if (sd && sd.fly && sd.fly.length) { R.orbs.visible = true; for (let i = 0; i < 40; i++) { const f = sd.fly[i / 8 | 0]; if (f == null) { a.setXYZ(i, 0, -9, 0); continue; } const q = Math.max(0, f - (i % 8) * .028), x0 = (o.x || 0) + .37, x1 = g0(sd.x, .72); a.setXYZ(i, x0 + (x1 - x0) * q, 1.05 + .55 * Math.sin(Math.PI * q) - .1 * q + .02 * Math.sin(i * 9), .3 - .3 * q + .02 * Math.cos(i * 5)); } a.needsUpdate = true; }
}
const g0 = (v, d) => v == null ? d : v;
// вогнище: n від 0 (жар) до 3
function blaze(n, t, x, z) {
  const { fg, flames, gg, gh, ember, smoke, fire, M } = R, on = n != null; fg.visible = on; fire.intensity = 0; if (!on) return; const f = 1 + .13 * Math.sin(t * 11) + .09 * Math.sin(t * 17.3 + 1), k = [0, .62, .86, 1.12][n]; fg.position.set(x, 0, z); fire.position.set(x, .42, z + .12);
  fire.intensity = [.12, 1.3, 2.2, 3.4][n] * f; M.coals.emissiveIntensity = [.9, 1.6, 2.2, 2.8][n] * f; flames.forEach((q, i) => { q.visible = n > 0; q.scale.set(k * (1 - i * .2), k * (1 - i * .22), 1); q.position.y = .05 + .46 * q.scale.y; });
  gg.material.opacity = [.12, .42, .6, .8][n] * f; gh.material.opacity = [.05, .30, .42, .55][n] * f; const a = ember.geometry.attributes.position; ember.visible = n > 0; for (let i = 0; i < 14; i++) { const q = (t * (.30 + .02 * i) + i * .37) % 1; a.setXYZ(i, .10 * Math.sin(i * 5 + t) + .14 * q * Math.sin(i * 3 + t * 1.3), .25 + q * .95 * k, .08 * Math.cos(i * 4)); } a.needsUpdate = true;
  smoke.forEach((m, i) => { const q = (t * .16 + i / 4) % 1; m.visible = n === 0; m.position.set(.05 * Math.sin(q * 6 + i), .18 + q * .75, 0); m.scale.setScalar(.35 + q * 1.1); m.material.opacity = .34 * Math.sin(Math.PI * q); });
}
// кадри: scene — та сама камера, що й у фонів (art/places/render.py); решта — окремі портрети
const FRAMES = { full: [.985, 2.10, .985], card: [.88, 1.92, 1.02], face: [1.50, .78, 1.52], tall: [1.10, 2.42, 1.10], pet: [.35, .88, .42], shade: [1.0, 2.35, 1.05], chip: [1.60, .96, 1.62] };
const LIGHT = [['#FFEACF', '#C4D4F8'], ['#FFEBD2', '#C6D6FF'], ['#FFF1E2', '#CAD8FF'], ['#FFDCCB', '#CDC6FF'], ['#FFE4BC', '#D8CCF4'], ['#FFEACF', '#C4D4F8'], ['#E4F6E0', '#BCD0FF'], ['#FFEFD6', '#C6D6FF'], ['#DAD2FF', '#BDB4FF'], ['#FFF4E0', '#CCD8FF'], ['#FFD8B8', '#FFC2B0'], ['#FFF0D2', '#C6D6F8'], ['#FFE8CC', '#C6D6FF'], ['#FFF0DC', '#CAD8FF'], ['#FFDCCB', '#CDC6FF'], ['#FFE8C4', '#D8CCF4'], ['#FFC890', '#FFB882'], ['#DDE4EA', '#B4C2DC']], RIM = [['#CFF0D8', '#7FB8D8'], ['#BFE3FF', '#8FB4FF'], ['#CFE4FF', '#9CBcFF'], ['#C8B6FF', '#8F9CFF'], ['#FFE0A0', '#FFC878'], ['#CFF0D8', '#7FB8D8'], ['#8FF0D8', '#7CE0E8'], ['#BFF0FF', '#8FC4FF'], ['#B8A0FF', '#A48CFF'], ['#CFE6FF', '#A0BCFF'], ['#FF9A58', '#FF7A48'], ['#FFE6A8', '#9CC0E8'], ['#BFE3FF', '#FFE0A0'], ['#CFE4FF', '#9CBCFF'], ['#C8B6FF', '#8F9CFF'], ['#FFE0A0', '#FFC878'], ['#FF8A3A', '#FF7A2E'], ['#C8D2DC', '#8FA2C8']];
function draw(s, o, w, h, px) {
  if (setup().lost) { const old = R.r; R = null; setup(); if (model.saga) addSaga(model.saga); if (model.boss) addBoss(model.boss); if (model.foe) addBoss(model.foe, 1); if (model.lord) addBoss(model.lord, 2); old.dispose(); }   // iOS забрав графічну памʼять у фоні — будуємо заново
  const { r, sc, spin, head, eyes, sh, key, rim, floor } = R, cam = R.cam || (R.cam = new PerspectiveCamera(24, 1, .1, 30)), t = o.t || 0, reg = o.reg || 0, n = o.dark ? 1 : 0, scene = o.frame === 'scene';
  dress(s); beasts(s, o, t); giants(o, t); snowfall(o, t, scene); const br = o.breath || 0; spin.scale.set(1 + .014 * br, 1 + .016 * br, 1 + .03 * br); time.value = t; wind.value = o.wind == null ? 1 : o.wind; step.value = o.step || 0; spin.visible = !o.empty; spin.rotation.y = o.turn || 0; spin.position.set(o.x || 0, o.y || 0, 0); sh.position.x = floor.position.x = o.x || 0; sh.visible = !o.empty && o.frame !== 'face'; floor.visible = scene && !o.empty; blaze(scene ? o.fire : null, t, o.fx == null ? .92 : o.fx, o.fz == null ? .42 : o.fz);
  sc.environmentIntensity = [.66, .46][n]; key.intensity = [2.9, 2.1][n]; key.color.set(LIGHT[reg][n]); rim.color.set(RIM[reg][n]); rim.intensity = [2.4, 3][n]; key.position.x = -1.7 + (o.x || 0); key.target.position.x = o.x || 0;
  head.rotation.set(.018 * Math.sin(t * .75), .012 * Math.sin(t * .6 + 1), .075 * Math.sin(t * .42)); const b = (t + 1.7) % 4.3; eyes.scale.z = o.zen ? .08 : o.still ? 1 : b < .16 ? Math.max(.08, Math.abs(b - .08) / .08) : 1; if (s.tier >= 3) sparkle(t); R.sparks.visible = R.sparks.visible && !o.empty; R.sparks.position.x = o.x || 0;
  if (scene) { const [W, H, ox, oy] = o.crop(w, h); cam.fov = 30; cam.aspect = W / H; cam.position.set(0, 1.3, 5); cam.lookAt(0, 1.04, 0); cam.setViewOffset(W, H, ox, oy, w, h); }
  else { const f = FRAMES[o.frame || 'full']; cam.clearViewOffset(); cam.fov = 24; cam.aspect = w / h; cam.position.set(0, f[2] + .10 * f[1], f[1] / 2 / Math.tan(12 * Math.PI / 180)); cam.lookAt(0, f[0], 0); }
  cam.updateProjectionMatrix(); if (R.pr !== px) r.setPixelRatio(R.pr = px); if (R.w !== w || R.h !== h) r.setSize(R.w = w, R.h = h, false); r.render(sc, cam);
}

// річ окремо, без героя
function item(i, w, h) {
  const { r, sc, spin, body, head, P } = R, off = [], bb = new Box3(); draw({ look: { skin: 0, hair: 0, hairC: 0, cloak: 0 }, path: 0, tier: 0, gear: [i, i, i, -1] }, { frame: 'full', still: 1, turn: 0, wind: 0, t: 0 }, w, h, 2); const cam = R.cam;
  const own = new Set(Object.keys(P).filter(n => n.startsWith('g' + i + '.')).map(n => P[n])); [body, head].forEach(g => g.children.forEach(m => { if (m.isMesh && !own.has(m)) { off.push([m, m.visible]); m.visible = false; } }));
  const sh = R.sh.visible, ey = R.eyes.visible, sp = R.sparks.visible; R.sh.visible = R.eyes.visible = R.sparks.visible = false; spin.rotation.y = i === 1 ? 2.6 : i === 9 ? 3.14 : i === 3 ? -.25 : .35; spin.rotation.z = i === 3 || i === 4 || i === 7 ? -.75 : 0; sc.updateMatrixWorld(true);
  own.forEach(m => bb.expandByObject(m, true)); const c = bb.getCenter(new Vector3()), z = bb.getSize(new Vector3()), H = Math.max(z.y, z.x / (w / h)) * 1.16; cam.clearViewOffset(); cam.fov = 24; cam.aspect = w / h; cam.position.set(c.x, c.y + H * (i ? .25 : 1.7), c.z + H / 2 / Math.tan(12 * Math.PI / 180) + z.z / 2); cam.lookAt(c); cam.updateProjectionMatrix(); r.render(sc, cam);
  off.forEach(([m, v]) => { m.visible = v; }); R.sh.visible = sh; R.eyes.visible = ey; R.sparks.visible = sp; spin.rotation.z = 0;
}
const loadModel = src => fetch(src).then(x => { if (!x.ok && x.status) throw Error('hero ' + x.status); return x.arrayBuffer(); }).then(b => {
  const n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n, geo = {}, sz = j.hi.map((v, i) => v - j.lo[i]);
  j.parts.forEach(([name, o, v, f, c]) => {
    const q = new Uint16Array(b, at + o, v * 3), p = new Float32Array(v * 3), g = new BufferGeometry(), a = new Uint8Array(b, at + o + v * 6 + f * 6, v * c); let k = a; for (let i = 0; i < v * 3; i++) p[i] = j.lo[i % 3] + q[i] / 65535 * sz[i % 3];
    if (c === 1) { k = new Uint8Array(v * 3); for (let i = 0; i < v * 3; i++) k[i] = a[i / 3 | 0]; }
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('color', new BufferAttribute(k, 3, true)); g.setIndex(new BufferAttribute(new Uint16Array(b, at + o + v * 6, f * 3), 1)); g.computeVertexNormals(); geo[name] = g;
  }); return { geo };
});
const cache = new Map(), live = new Set(); let raf = 0, last = 0;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function paint(v, now) {
  const w = v.el.clientWidth, h = v.el.clientHeight; if (!w || !h) return; const px = Math.min(devicePixelRatio || 1, [2, 1.5, 1.15][lag.n]), W = Math.round(w * px), H = Math.round(h * px), q = still(), o = Object.assign({}, v.o, { t: q ? 1 : now / 1000, still: q }); if (v.cv.width !== W || v.cv.height !== H) { v.cv.width = W; v.cv.height = H; }
  if (!v.drag) { v.turn += v.speed; v.speed *= .94; if (Math.abs(v.speed) < .002) { v.turn = Math.atan2(Math.sin(v.turn), Math.cos(v.turn)); v.turn += (v.rest - v.turn) * .045; } }
  o.turn = v.turn + (q ? 0 : .05 * Math.sin(now / 2600));
  if (o.walk && !q) { v.ms = (v.ms || 0) + Math.min(70, now - (v.was || now)); v.was = now; const k = v.ms / 2100;   // повільний кадр не проковтує кроки
    if (k < 1) { const e = 1 - Math.pow(1 - k, 1.6), a = Math.min(1, (1 - k) * 4), p = k * 21; o.x = o.x - 1.75 * (1 - e); o.step = .55 * a * Math.sin(p); o.y = .028 * a * Math.abs(Math.cos(p)); o.turn = v.rest + 1.15 * a; } else v.o.walk = 0; }
  if (v.br) { const b = v.br, k = Math.min(1, (now - b.t) / b.d), z = k * k * (3 - 2 * k); o.breath = v.lung = b.a + (b.b - b.a) * z; } else if (o.zen && !q) o.breath = .5 - .5 * Math.cos(now / 1600);
  if (v.joy) { if (now - v.joy < 1800) o.cheer = 1; else v.joy = 0; }
  if (o.shade) { const d = o.shade = Object.assign({}, v.o.shade); if (v.hit && !q) { const T = (now - v.hit.t) / 1000, n = v.hit.n, L = n * .32 + 1; d.fly = []; let hs = 0; for (let i = 0; i < n; i++) { const f = (T - .35 - i * .32) / .7; d.fly.push(f > 0 && f < 1.15 ? Math.min(f, 1.15) : null); const e = f - .95; if (e > 0) hs = Math.max(hs, Math.exp(-e * 5)); } d.h = hs; if (v.hit.to != null && !v.hit.kill) { const z = Math.max(0, Math.min(1, (T - .9) / L)); d.calm = v.o.shade.calm = v.hit.from + (v.hit.to - v.hit.from) * z; } if (T > L + .3 && !v.hit.told) { v.hit.told = 1; if (v.hit.done) v.hit.done(); } if (v.hit.kill) { d.k = Math.max(0, Math.min(1, (T - L - .3) / 2.4)); o.cheer = d.k > .5; } else if (T > L + 1.4) v.hit = 0; } }
  if (v.act) {   // бій: випад героя (hit), сяйво думки (mind), випад суперника (foe), те саме, але відбите (block)
    const a = v.act, T = (now - a.t) / 1000, hero = a.k === 'hit', mind = a.k === 'mind', at = mind ? .72 : .30, e = T < at ? Math.pow(T / at, 1.6) : Math.max(0, 1 - (T - at) / .42), hs = T > at ? Math.exp(-(T - at) * 6) : 0, d = o.shade || {};
    if (hero) { o.x += .78 * e; o.y = .16 * Math.sin(Math.PI * Math.min(1, T / at)) * (T < at ? 1 : 0); o.turn += .5 * e; d.h = hs; d.x += .16 * hs; }
    else if (mind) { d.fly = [0, .06, .12].map(k => { const f = (T - k) / .66; return f > 0 && f < 1.1 ? f : null; }); d.h = hs; d.x += .10 * hs; o.y = .05 * Math.sin(Math.PI * Math.min(1, T / .4)); }
    else { d.x -= .86 * e; d.z = (d.z || 0) + .35 * e; const b = a.k === 'block' ? .3 : 1; o.x -= .22 * hs * b; o.turn -= .5 * hs * b; }
    if (T > at && !a.told) { a.told = 1; a.done(); } if (T > at + .75) v.act = 0;
  }
  draw(v.state, o, w, h, px); const c = v.cv.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(R.r.domElement, 0, 0, W, H, 0, 0, W, H); v.el.classList.add('ready');
}
const lag = { n: 0, ms: 33 };   // телефон не встигає — малюємо менш чітко, зате плавно
function pace(d) { if (d > 400) return; lag.ms += (d - lag.ms) * .04; if (lag.ms > 62 && lag.n < 2) { lag.n++; lag.ms = 33; } }
function tick(now) {
  raf = 0; live.forEach(v => { if (!v.el.isConnected) live.delete(v); }); if (!live.size) return; raf = requestAnimationFrame(tick);
  let calm = live.size > 0; live.forEach(v => { if (v.seen && !v.o.zen) calm = false; }); if (document.hidden || now - last < (calm ? 47 : 30)) return; if (!still() && !calm) pace(now - last); last = now;   // дихання довге — бережемо батарею
  const top = document.querySelector('.modal-overlay'); live.forEach(v => { if (v.seen && !(top && !top.contains(v.el)) && (!still() || v.dirty || v.drag || Math.abs(v.turn - v.rest) > .01)) { v.dirty = 0; paint(v, now); } });
}
window.RS3D = {
  lose: () => R && R.r.forceContextLoss(),   // для перевірок
  init: src => model ? Promise.resolve() : loadModel(src).then(m => { model = m; setup(); }),
  more: src => { if (!model.wait) { model.wait = loadModel(src).then(m => { model.saga = m.geo; addSaga(m.geo); cache.clear(); live.forEach(v => { v.dirty = 1; }); }); model.wait.catch(() => { model.wait = null; }); } return model.wait; },
  boss: src => { if (!model.big) { model.big = loadModel(src).then(m => { model.boss = m.geo; addBoss(m.geo); cache.clear(); live.forEach(v => { v.dirty = 1; }); }); model.big.catch(() => { model.big = null; }); } return model.big; },
  foe: src => { if (!model.fw) { model.fw = loadModel(src).then(m => { model.foe = m.geo; addBoss(m.geo, 1); cache.clear(); live.forEach(v => { v.dirty = 1; }); }); model.fw.catch(() => { model.fw = null; }); } return model.fw; },
  lord: src => { if (!model.lw) { model.lw = loadModel(src).then(m => { model.lord = m.geo; addBoss(m.geo, 2); cache.clear(); live.forEach(v => { v.dirty = 1; }); }); model.lw.catch(() => { model.lw = null; }); } return model.lw; },
  item(i, w, h) { const k = 'item' + i + w; if (cache.has(k)) return cache.get(k); if (R.lost) draw({ look: {}, path: 0, tier: 0 }, {}, w, h, 2); item(i, w, h); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(R.r.domElement, 0, 0); const u = c.toDataURL('image/png'); cache.set(k, u); return u; },
  mount(el, state, o) {
    const cv = document.createElement('canvas'), v = { el, cv, state, o: o || {}, turn: (o && o.rest) || 0, rest: (o && o.rest) || 0, speed: 0, seen: 1, dirty: 1 }; cv.className = 'rg-cv'; cv.setAttribute('aria-hidden', 'true'); el.append(cv);
    if (v.o.spin) { let x = 0; cv.style.touchAction = 'pan-y'; cv.onpointerdown = e => { v.drag = 1; x = e.clientX; v.speed = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { } }; cv.onpointermove = e => { if (!v.drag) return; const d = (e.clientX - x) * .012; x = e.clientX; v.turn += d; v.speed = d; }; cv.onpointerup = cv.onpointercancel = () => { v.drag = 0; }; }
    if (window.IntersectionObserver) new IntersectionObserver(e => { v.seen = e[e.length - 1].isIntersecting; }).observe(el);
    live.add(v); if (el.isConnected) paint(v, performance.now()); if (!raf) raf = requestAnimationFrame(tick);
    return { set(s) { v.state = s; v.dirty = 1; }, hop() { v.speed = .32; }, breath(b, sec) { v.br = { a: v.lung || 0, b, t: performance.now(), d: Math.max(200, sec * 1000) }; }, cheer() { if (!still()) v.joy = performance.now(); }, strike(n, kill, done, to) { if (still()) { if (to != null) v.o.shade.calm = to; if (kill) v.o.shade.k = 1; v.dirty = 1; if (done) done(); } else v.hit = { t: performance.now(), n: Math.min(5, n), kill, done, to, from: v.o.shade.calm || 0 }; }, act(k, done) { if (still() || !v.seen || document.hidden) done(); else v.act = { k, done, t: performance.now() }; }, view: v };
  },
  shot(state, w, h, frame, o) {
    const k = JSON.stringify([state, w, h, frame, o]); if (cache.has(k)) return cache.get(k); draw(state, Object.assign({ frame, still: 1, turn: .32, wind: 0, t: 0 }, o), w, h, 2);
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(R.r.domElement, 0, 0); const u = c.toDataURL('image/png'); if (cache.size > 80) cache.clear(); cache.set(k, u); return u;
  }
};
