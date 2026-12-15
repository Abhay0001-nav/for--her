import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// ---- 1. WORDS: add as many "I love you" phrases as you like -------------
const PHRASES = [
[
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  '❤️❤️❤️❤️❤️❤️❤️',
  
]
];

// ---- 2. TIMELINE (seconds) ---------------------------------------------
const T = { stem: 0.4, petals: 5.5, center: 10, quote: 15.5 };

const rand = (a, b) => a + Math.random() * (b - a);
const GOLD = Math.PI * (3 - Math.sqrt(5));

async function init() {
  try { await document.fonts.load('600 34px "Cormorant Garamond"'); } catch {}

  // ---- word atlas (one canvas texture holds every phrase) ----
  const COLS = 4, CW = 256, CH = 64, ROWS = Math.ceil(PHRASES.length / COLS);
  const cv = document.createElement('canvas');
  cv.width = COLS * CW; cv.height = ROWS * CH;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  PHRASES.forEach((p, i) => {
    let size = 36;
    const font = s => `600 ${s}px "Cormorant Garamond", Georgia, "Noto Sans", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    g.font = font(size);
    while (g.measureText(p).width > CW - 16 && size > 12) g.font = font((size -= 2));
    g.fillText(p, (i % COLS) * CW + CW / 2, Math.floor(i / COLS) * CH + CH / 2);
  });
  const atlas = new THREE.CanvasTexture(cv);

  // ---- 3. BUILD THE DAISY AS POINTS ----
  const start = [], target = [], time = [], color = [], misc = [];
  const add = (x, y, z, col, delay, dur) => {
    const r = rand(9, 20), th = rand(0, 6.283), ph = Math.acos(rand(-1, 1));
    start.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) - 2, r * Math.sin(ph) * Math.sin(th));
    target.push(x, y, z);
    time.push(delay, dur);
    color.push(col[0], col[1], col[2]);
    misc.push(Math.floor(rand(0, PHRASES.length)), rand(2.4, 5), rand(-0.6, 0.6));
  };
  const stemPos = t => [0.45 * Math.sin(t * Math.PI), -6.5 + t * 6.5, 0.2 * Math.sin(t * 2 * Math.PI)];
  const TILT = 0.8; // how much the flower face leans toward the camera
  const tilt = (x, y, z) => [x, y * Math.cos(TILT) - z * Math.sin(TILT), y * Math.sin(TILT) + z * Math.cos(TILT)];

  // two daisies whose stems twist around each other like a little bunch
  const BASE_Y = -6.5, TURNS = 1.5, SPREAD = 2.1;
  const flowers = [
    { phase: 0,       dh: 0.7,  yaw: -0.4, tilt: 0.75, scale: 0.85 },
    { phase: Math.PI, dh: -0.9, yaw: 0.4,  tilt: 0.95, scale: 0.8 },
  ];
  const stemPoint = (f, t) => {
    const rho = 0.1 + SPREAD * Math.pow(t, 2.5), th = f.phase + Math.PI * 2 * TURNS * t;
    return [rho * Math.cos(th), BASE_Y + t * (-BASE_Y + f.dh), rho * Math.sin(th)];
  };
  flowers.forEach(f => (f.c = stemPoint(f, 1)));
  const head = (f, x, y, z) => {
    x *= f.scale; y *= f.scale; z *= f.scale;
    const y1 = y * Math.cos(f.tilt) - z * Math.sin(f.tilt), z1 = y * Math.sin(f.tilt) + z * Math.cos(f.tilt);
    const x2 = x * Math.cos(f.yaw) + z1 * Math.sin(f.yaw), z2 = -x * Math.sin(f.yaw) + z1 * Math.cos(f.yaw);
    return [x2 + f.c[0], y1 + f.c[1], z2 + f.c[2]];
  };

  flowers.forEach((f, fi) => {
    // stem
    for (let i = 0; i < 2800; i++) {
      const t = i / 2800, [x, y, z] = stemPoint(f, t), a = rand(0, 6.283), r = 0.08 * Math.sqrt(Math.random());
      add(x + Math.cos(a) * r, y, z + Math.sin(a) * r, [0.2 + rand(0, 0.15), 0.7 + rand(0, 0.2), 0.35], T.stem + t * 3.5 + rand(0, 0.5), 1.6);
    }
    // daisy leaves: long, narrow, toothed, pointing up and out, with a bright midrib
    [0.12, 0.25, 0.38, 0.5, 0.62].forEach((t0, li) => {
      const b = stemPoint(f, t0), phi = fi * 1.3 + li * 2.4, L = 2.0 - li * 0.22;
      const d = [Math.cos(phi) * 0.8, 0.6, Math.sin(phi) * 0.8], sd = [-Math.sin(phi), 0, Math.cos(phi)];
      for (let i = 0; i < 600; i++) {
        const u = Math.random(); let v = rand(-1, 1);
        const rib = Math.random() < 0.12; if (rib) v = 0;
        const teeth = 0.7 + 0.3 * ((u * 8) % 1);
        const w = 0.17 * Math.sin(Math.PI * Math.pow(u, 0.75)) * teeth * v;
        const l = L * u;
        add(b[0] + d[0] * l + sd[0] * w, b[1] + d[1] * l - u * u * 0.3, b[2] + d[2] * l + sd[2] * w,
          rib ? [0.55, 1, 0.65] : [0.2, 0.78 - u * 0.15, 0.4], T.stem + 1 + t0 * 3.5 + u * 1.0, 1.6);
      }
    });
    // petals
    const N = 32;
    for (let k = 0; k < N; k++) {
      const ang = (k / N) * 6.283 + rand(-0.04, 0.04), lift = (k % 2) * 0.12;
      for (let i = 0; i < 290; i++) {
        const t = Math.random(), s = rand(-1, 1), w = Math.sin(Math.PI * Math.pow(t, 0.7)) * 0.17;
        const r = 0.55 + t * 2.4, lat = s * w, y = lift + 0.35 * Math.sin(t * Math.PI * 0.9) - 0.15 * t * t;
        const [px, py, pz] = head(f, r * Math.cos(ang) - lat * Math.sin(ang), y, r * Math.sin(ang) + lat * Math.cos(ang));
        add(px, py, pz, [1, 1 - t * 0.1, 1 - t * 0.05], T.petals + fi * 1 + (k / N) * 4.5 + t * 1.2, 2);
      }
    }
    // golden center
    for (let i = 0; i < 1800; i++) {
      const q = i / 1800, r = 0.55 * Math.sqrt(q), a = i * GOLD;
      const [px, py, pz] = head(f, r * Math.cos(a), 0.18 * (1 - q) + 0.02, r * Math.sin(a));
      add(px, py, pz, [1, 0.72 + rand(0, 0.15), 0.1], T.center + fi * 0.8 + Math.sqrt(q) * 2.5, 1.8);
    }
  });
  const TOTAL = target.length / 3;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(target, 3)); // = target
  geo.setAttribute('aStart', new THREE.Float32BufferAttribute(start, 3));
  geo.setAttribute('aTime', new THREE.Float32BufferAttribute(time, 2));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(color, 3));
  geo.setAttribute('aMisc', new THREE.Float32BufferAttribute(misc, 3));

  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uAtlas: { value: atlas }, uGrid: { value: new THREE.Vector2(COLS, ROWS) } },
    vertexShader: /* glsl */`
      attribute vec3 aStart; attribute vec2 aTime; attribute vec3 aColor; attribute vec3 aMisc;
      uniform float uTime, uScale;
      varying vec3 vColor; varying float vAlpha, vIdx, vAngle;
      float ease(float x){ return x<.5 ? 4.*x*x*x : 1.-pow(-2.*x+2.,3.)/2.; }
      void main(){
        float p = clamp((uTime-aTime.x)/aTime.y, 0., 1.), e = ease(p);
        vec3 s = aStart + vec3(sin(uTime*.4+aMisc.z*7.), cos(uTime*.35+aMisc.z*5.), sin(uTime*.3+aMisc.z*3.))*.6;
        vec3 pos = mix(s, position, e);
        pos += vec3(cos(aMisc.z*9.+uTime), sin(aMisc.z*7.+uTime), cos(aMisc.z*5.))*sin(p*3.14159)*.8;       // swirl in flight
        pos += vec3(sin(uTime*1.2+aMisc.z*8.), cos(uTime*1.1+aMisc.z*6.), sin(uTime+aMisc.z*4.))*.025*e;   // breathing
        pos.x += sin(uTime*.8+pos.y*.5)*.06*e*smoothstep(-6.5,1.,pos.y);                                   // breeze
        vec4 mv = modelViewMatrix*vec4(pos,1.);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = min(aMisc.y*uScale/-mv.z*mix(1., .7, e), 200.);
        vColor=aColor; vIdx=aMisc.x; vAngle=aMisc.z;
        vAlpha = mix(.3, .75, smoothstep(0., .3, p));
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uAtlas; uniform vec2 uGrid;
      varying vec3 vColor; varying float vAlpha, vIdx, vAngle;
      void main(){
        vec2 c = gl_PointCoord-.5; float cs=cos(vAngle), sn=sin(vAngle);
        vec2 p = vec2(cs*c.x-sn*c.y, sn*c.x+cs*c.y)+.5;
        if(p.x<0.||p.x>1.||abs(p.y-.5)>.125) discard;
        float qy = 1.-((p.y-.5)*4.+.5);
        float i = floor(vIdx+.5);
        vec2 cell = vec2(mod(i,uGrid.x), floor(i/uGrid.x));
        vec2 uv = vec2((cell.x+p.x)/uGrid.x, 1.-(cell.y+1.-qy)/uGrid.y);
        float a = texture2D(uAtlas, uv).a;
        if(a<.05) discard;
        gl_FragColor = vec4(vColor, a*vAlpha);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  // ---- scene / camera / renderer ----
  const scene = new THREE.Scene();
  scene.add(points);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  document.body.prepend(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.8;
  controls.minDistance = 2.5; controls.maxDistance = 26;

  const resize = () => {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(pr); renderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    mat.uniforms.uScale.value = h * pr * 0.1;
  };
  addEventListener('resize', resize); resize();
  camera.position.set(0, 1.5, innerWidth < innerHeight ? 23 : 15);
  controls.target.set(0, -1.4, 0);

  // ---- HUD ----
  const $ = id => document.getElementById(id);
  const stages = [...document.querySelectorAll('#stages i')];
  let t0 = performance.now();
  $('replay').onclick = () => { t0 = performance.now(); $('zoom').classList.remove('on'); $('replay').classList.remove('on'); };

  renderer.setAnimationLoop(() => {
    const t = (performance.now() - t0) / 1000;
    mat.uniforms.uTime.value = t;
    const k = Math.min(1, t / 14);
    $('s').textContent = Math.floor(TOTAL * k * k * (3 - 2 * k)).toLocaleString();
    $('l').textContent = Math.min(PHRASES.length, Math.floor(t * 4));
    stages.forEach(el => el.classList.toggle('on', t >= +el.dataset.t));
    $('zoom').classList.toggle('on', t >= T.quote);
    $('replay').classList.toggle('on', t >= T.quote + 2);
    controls.update();
    renderer.render(scene, camera);
  });
}
init();
