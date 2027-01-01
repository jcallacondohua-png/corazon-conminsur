import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const STORAGE_KEY = 'corazon_ano_nuevo_v1';

function createDefaultArtPhoto(title, c1, c2) {
  const c = document.createElement('canvas');
  c.width = 400; c.height = 500;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 400, 500);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 400, 500);
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.12 + Math.random() * 0.45})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 400, Math.random() * 500, 1 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 200, 260);
  return c.toDataURL('image/png');
}

const DEFAULT_CONFIG = {
  tag: 'Colección Año Nuevo',
  title: 'Corazón de Año Nuevo',
  subtitle: 'Toca la pantalla para lanzar fuegos artificiales',
  year: '2027',
  color: '#f5c542',
  phrases: ['Feliz Año Nuevo', 'Salud y alegría', 'Nuevos sueños', 'Siempre juntos'],
  photos: [
    { url: './media/foto1.jpg', caption: 'Recuerdo 1' },
    { url: './media/foto2.jpg', caption: 'Recuerdo 2' },
    { url: './media/foto3.jpg', caption: 'Recuerdo 3' },
    { url: './media/foto4.jpg', caption: 'Recuerdo 4' },
    { url: './media/foto5.jpg', caption: 'Recuerdo 5' },
    { url: './media/foto6.jpg', caption: 'Recuerdo 6' },
    { url: './media/foto7.jpg', caption: 'Recuerdo 7' },
    { url: './media/foto8.jpg', caption: 'Recuerdo 8' },
    { url: './media/foto9.jpg', caption: 'Recuerdo 9' },
    { url: './media/foto10.jpg', caption: 'Recuerdo 10' },
    { url: './media/foto11.jpg', caption: 'Recuerdo 11' },
    { url: './media/foto12.heic', caption: 'Recuerdo 12' },
    { url: './media/foto13.heic', caption: 'Recuerdo 13' },
    { url: './media/foto14.heic', caption: 'Recuerdo 14' },
    { url: './media/foto15.heic', caption: 'Recuerdo 15' },
    { url: './media/foto16.heic', caption: 'Recuerdo 16' },
    { url: './media/foto17.heic', caption: 'Recuerdo 17' },
    { url: './media/foto18.heic', caption: 'Recuerdo 18' }
  ],
  videos: [
    './media/video1.mp4',
    './media/VID-20260130-WA0099%20-%20Trim.mp4',
    './media/VID-20260130-WA0102%20-%20Trim.mp4',
    './media/VID-20260218-WA0037%20-%20Trim.mp4',
    './media/VID-20260515-WA0064(1)%20-%20Trim.mp4',
    './media/VID-20260530-WA0000%20-%20Trim.mp4',
    './media/VID-20260530-WA0000.mp4',
    './media/VID-20260722-WA0051.mp4',
    './media/WhatsApp%20Video%202026-12-31%20at%2021.19.45%20-%20Trim.mp4'
  ],
  letterTitle: 'Para ti en este Año Nuevo',
  letterBody: 'Que este nuevo año llegue lleno de salud, paz, metas cumplidas y momentos inolvidables junto a las personas que más quieres.\n\n¡Feliz Año Nuevo!',
  letterSign: 'Con mucho cariño',
  videoUrl: './media/video1.mp4',
  musicUrl: '',
  musicPlaylist: ['./media/musica1.mp3', './media/musica2.mp3']
};

function loadConfig() {
  try {
    if (location.hash.startsWith('#c=')) {
      const b64 = decodeURIComponent(location.hash.slice(3));
      const json = decodeURIComponent(escape(atob(b64)));
      return { ...structuredClone(DEFAULT_CONFIG), ...JSON.parse(json) };
    }
  } catch {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...structuredClone(DEFAULT_CONFIG), ...JSON.parse(raw) };
  } catch {}
  return structuredClone(DEFAULT_CONFIG);
}

let config = loadConfig();

function saveConfig() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(config)); } catch {}
}

function extractDriveId(url) {
  const s = String(url || '');
  const m1 = s.match(/drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/);
  if (m1) return m1[1];
  const m2 = s.match(/drive\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/);
  return m2 ? m2[1] : null;
}

function normalizePhotoUrl(url) {
  const id = extractDriveId(url);
  const direct = id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1200` : url;
  if (direct.startsWith('http://') || direct.startsWith('https://')) {
    return `/img?url=${encodeURIComponent(direct)}`;
  }
  return direct;
}

function buildShareUrl() {
  const minimal = {
    tag: config.tag, title: config.title, subtitle: config.subtitle,
    year: config.year, color: config.color, phrases: config.phrases,
    photos: config.photos.filter(p => !p.url.startsWith('data:image/png;base64,iVBOR')).slice(0, 5),
    videos: (Array.isArray(config.videos) ? config.videos : []).slice(0, 3),
    letterTitle: config.letterTitle, letterBody: config.letterBody,
    letterSign: config.letterSign, videoUrl: config.videoUrl || '', musicUrl: config.musicUrl || ''
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(minimal))));
  return `${location.origin}${location.pathname}#c=${encodeURIComponent(b64)}`;
}

// --- Three.js Scene ---
const container = document.getElementById('scene-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 1.2, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.95, 0.5, 0.85);
composer.addPass(bloomPass);

function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const glowTex = createGlowTexture();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6;
controls.maxDistance = 26;

// 1. Dazzling Spiral Galaxy Background
const galaxyCount = 5500;
const galaxyGeo = new THREE.BufferGeometry();
const galaxyPos = new Float32Array(galaxyCount * 3);
const galaxyCol = new Float32Array(galaxyCount * 3);
const softColors = [
  new THREE.Color('#fde047'), new THREE.Color('#38bdf8'),
  new THREE.Color('#f472b6'), new THREE.Color('#c084fc'),
  new THREE.Color('#ffffff')
];
for (let i = 0; i < galaxyCount; i++) {
  const isSpiral = i < galaxyCount * 0.65;
  if (isSpiral) {
    const r = 4 + Math.random() * 48;
    const arm = (i % 4) * ((Math.PI * 2) / 4);
    const spin = r * 0.16;
    const theta = arm + spin + (Math.random() - 0.5) * 0.7;
    galaxyPos[i * 3] = Math.cos(theta) * r;
    galaxyPos[i * 3 + 1] = (Math.random() - 0.5) * (8 - r * 0.08);
    galaxyPos[i * 3 + 2] = Math.sin(theta) * r;
  } else {
    const r = 18 + Math.random() * 65;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    galaxyPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    galaxyPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    galaxyPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const c = softColors[i % softColors.length];
  galaxyCol[i * 3] = c.r; galaxyCol[i * 3 + 1] = c.g; galaxyCol[i * 3 + 2] = c.b;
}
galaxyGeo.setAttribute('position', new THREE.BufferAttribute(galaxyPos, 3));
galaxyGeo.setAttribute('color', new THREE.BufferAttribute(galaxyCol, 3));
const galaxyPoints = new THREE.Points(galaxyGeo, new THREE.PointsMaterial({
  size: 0.22, map: glowTex, vertexColors: true, transparent: true,
  opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
}));
scene.add(galaxyPoints);

// 2. Heart -> Star + Year Morphing Particles (~2600)
const PARTICLE_COUNT = 2600;
const heartTargets = new Float32Array(PARTICLE_COUNT * 3);
const morphTargets = new Float32Array(PARTICLE_COUNT * 3);
const currentPos = new Float32Array(PARTICLE_COUNT * 3);

function generateHeartPoints() {
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = Math.random() * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const z = (Math.random() - 0.5) * 3.5;
    const scale = 0.16 * (0.82 + Math.random() * 0.25);
    heartTargets[i * 3] = x * scale;
    heartTargets[i * 3 + 1] = y * scale + 0.4;
    heartTargets[i * 3 + 2] = z * 0.45;
    currentPos[i * 3] = heartTargets[i * 3];
    currentPos[i * 3 + 1] = heartTargets[i * 3 + 1];
    currentPos[i * 3 + 2] = heartTargets[i * 3 + 2];
  }
}

function generateStarAndYearPoints(yearText) {
  const starCount = Math.floor(PARTICLE_COUNT * 0.42);
  for (let i = 0; i < starCount; i++) {
    const arm = Math.floor(Math.random() * 5);
    const angle = (arm * 2 * Math.PI) / 5 - Math.PI / 2;
    const nextAngle = ((arm + 0.5) * 2 * Math.PI) / 5 - Math.PI / 2;
    const isOuter = Math.random() > 0.4;
    const a = isOuter ? angle : nextAngle;
    const r = (isOuter ? 2.1 : 0.9) * Math.sqrt(Math.random());
    morphTargets[i * 3] = Math.cos(a) * r + (Math.random() - 0.5) * 0.25;
    morphTargets[i * 3 + 1] = Math.sin(a) * r + 1.9 + (Math.random() - 0.5) * 0.25;
    morphTargets[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
  }
  const c = document.createElement('canvas');
  c.width = 512; c.height = 180;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 120px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(yearText || '2027', 256, 90);
  const img = ctx.getImageData(0, 0, 512, 180).data;
  const pts = [];
  for (let y = 0; y < 180; y += 3) {
    for (let x = 0; x < 512; x += 3) {
      if (img[(y * 512 + x) * 4 + 3] > 128) {
        pts.push([(x - 256) * 0.022, (90 - y) * 0.022 - 1.3]);
      }
    }
  }
  for (let i = starCount; i < PARTICLE_COUNT; i++) {
    const p = pts.length ? pts[(i - starCount) % pts.length] : [0, -1.3];
    morphTargets[i * 3] = p[0] + (Math.random() - 0.5) * 0.08;
    morphTargets[i * 3 + 1] = p[1] + (Math.random() - 0.5) * 0.08;
    morphTargets[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
}

generateHeartPoints();
generateStarAndYearPoints(config.year);

const mainGeo = new THREE.BufferGeometry();
mainGeo.setAttribute('position', new THREE.BufferAttribute(currentPos, 3));
const mainMat = new THREE.PointsMaterial({ color: new THREE.Color(config.color), size: 0.18, map: glowTex, transparent: true, opacity: 0.98, depthWrite: false, blending: THREE.AdditiveBlending });
const mainPoints = new THREE.Points(mainGeo, mainMat);
scene.add(mainPoints);

// 2b. Huge Jupiter-style Planetary Ring (white & light yellow)
const jRingCount = 3400;
const jRingGeo = new THREE.BufferGeometry();
const jRingPos = new Float32Array(jRingCount * 3);
const jRingCol = new Float32Array(jRingCount * 3);
const cWhite = new THREE.Color('#ffffff');
const cLightYellow = new THREE.Color('#fef08a');
for (let i = 0; i < jRingCount; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = 8.5 + Math.random() * 7.5;
  jRingPos[i * 3] = Math.cos(a) * r;
  jRingPos[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
  jRingPos[i * 3 + 2] = Math.sin(a) * r;
  const c = Math.random() > 0.45 ? cWhite : cLightYellow;
  jRingCol[i * 3] = c.r; jRingCol[i * 3 + 1] = c.g; jRingCol[i * 3 + 2] = c.b;
}
jRingGeo.setAttribute('position', new THREE.BufferAttribute(jRingPos, 3));
jRingGeo.setAttribute('color', new THREE.BufferAttribute(jRingCol, 3));
const jupiterRing = new THREE.Points(jRingGeo, new THREE.PointsMaterial({
  size: 0.16, map: glowTex, vertexColors: true, transparent: true,
  opacity: 0.88, depthWrite: false, blending: THREE.AdditiveBlending
}));
jupiterRing.rotation.x = 0.28;
jupiterRing.rotation.z = -0.14;
scene.add(jupiterRing);

// 3. Orbiting Photos (max 5), Videos (max 3), & Phrases
const orbitGroup = new THREE.Group();
scene.add(orbitGroup);
const photoMeshes = [];
const photoSlotMeshes = [];
const videoSlotMeshes = [];
let activePhotoIndices = [];
let activeVideoIndices = [];
let nextPhotoIdx = 5;
let nextSlotToRotate = 0;
let nextVideoIdx = 3;

function applyAspectScale(mesh, tex) {
  const img = tex && tex.image;
  if (!img || !img.width || !img.height) return;
  const aspect = img.width / img.height;
  if (aspect > 1.05) {
    // Horizontal: reduce scale and preserve aspect ratio
    mesh.scale.set(0.88, (0.88 / aspect) * (1.45 / 1.8), 1);
  } else {
    mesh.scale.set(1, (1.45 / 1.8) / aspect, 1);
  }
}

function rebuildOrbitItems() {
  while (orbitGroup.children.length) orbitGroup.remove(orbitGroup.children[0]);
  photoMeshes.length = 0;
  photoSlotMeshes.length = 0;
  videoSlotMeshes.length = 0;
  nextPhotoIdx = 5;
  nextSlotToRotate = 0;
  nextVideoIdx = 3;
  const loader = new THREE.TextureLoader();

  const orbitPhotos = config.photos.slice(0, 5);
  activePhotoIndices = orbitPhotos.map((_, i) => i);
  const videoList = Array.isArray(config.videos) && config.videos.length
    ? config.videos
    : (config.videoUrl ? [config.videoUrl] : []);
  const allValidVideos = videoList.filter(v => v && !/youtube\.com|youtu\.be|vimeo\.com/i.test(v));
  const orbitVideos = allValidVideos.slice(0, 3);
  activeVideoIndices = orbitVideos.map((_, i) => i);
  const totalCards = Math.max(1, orbitPhotos.length + orbitVideos.length);
  const radius = 6.2;

  orbitPhotos.forEach((p, idx) => {
    const angle = (idx / totalCards) * Math.PI * 2;
    const frameGeo = new THREE.PlaneGeometry(1.45, 1.8);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d8, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(frameGeo, frameMat);
    const tex = loader.load(p.url, t => applyAspectScale(mesh, t));
    frameMat.map = tex;
    mesh.position.set(Math.cos(angle) * radius, Math.sin(idx * 1.4) * 0.85, Math.sin(angle) * radius);
    mesh.userData = { photo: p, baseAngle: angle, radius, yOffset: mesh.position.y };
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(frameGeo), new THREE.LineBasicMaterial({ color: new THREE.Color(config.color) })));
    orbitGroup.add(mesh);
    photoMeshes.push(mesh);
    photoSlotMeshes.push(mesh);
  });

  orbitVideos.forEach((vUrl, vIdx) => {
    const idx = orbitPhotos.length + vIdx;
    const angle = (idx / totalCards) * Math.PI * 2;
    const gdId = extractDriveId(vUrl);
    const vSrc = gdId ? `/img?url=${encodeURIComponent(`https://drive.google.com/uc?export=download&id=${gdId}`)}` : vUrl;
    const vidEl = document.createElement('video');
    vidEl.src = vSrc;
    vidEl.crossOrigin = 'anonymous';
    vidEl.loop = allValidVideos.length <= 3;
    vidEl.muted = true;
    vidEl.playsInline = true;
    vidEl.autoplay = true;
    vidEl.onended = () => {
      if (allValidVideos.length <= 3) return;
      let candidate = nextVideoIdx % allValidVideos.length;
      let guard = 0;
      while (activeVideoIndices.includes(candidate) && guard < allValidVideos.length) {
        candidate = (candidate + 1) % allValidVideos.length;
        guard++;
      }
      activeVideoIndices[vIdx] = candidate;
      nextVideoIdx = (candidate + 1) % allValidVideos.length;
      const nextUrl = allValidVideos[candidate];
      const nextGd = extractDriveId(nextUrl);
      vidEl.src = nextGd ? `/img?url=${encodeURIComponent(`https://drive.google.com/uc?export=download&id=${nextGd}`)}` : nextUrl;
      vidEl.play().catch(() => {});
    };
    vidEl.play().catch(() => {});
    const vTex = new THREE.VideoTexture(vidEl);
    const vGeo = new THREE.PlaneGeometry(1.75, 1.35);
    const vMat = new THREE.MeshBasicMaterial({ map: vTex, color: 0xd4d4d8, side: THREE.DoubleSide, toneMapped: false });
    const vMesh = new THREE.Mesh(vGeo, vMat);
    vMesh.position.set(Math.cos(angle) * radius, Math.sin(idx * 1.4) * 0.85, Math.sin(angle) * radius);
    vMesh.userData = { isVideo: true };
    vMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(vGeo), new THREE.LineBasicMaterial({ color: new THREE.Color(config.color) })));
    orbitGroup.add(vMesh);
    photoMeshes.push(vMesh);
  });

  config.phrases.forEach((text, idx) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10, 14, 28, 0.72)';
    ctx.fillRect(10, 24, 492, 80);
    ctx.strokeStyle = config.color;
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 24, 492, 80);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 32), 256, 64);
    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(2.8, 0.7, 1);
    const angle = (idx / Math.max(1, config.phrases.length)) * Math.PI * 2 + 0.5;
    sprite.position.set(Math.cos(angle) * 7.2, -1.8 + (idx % 2) * 3.2, Math.sin(angle) * 7.2);
    orbitGroup.add(sprite);
  });
}
rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000);

// 4. Fireworks & Big Bang Light-Speed Rays
const fireworks = [];
function spawnFirework(worldPos) {
  const count = 90;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const vel = [];
  const col = new THREE.Color().setHSL(Math.random(), 0.9, 0.65);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = worldPos.x; pos[i * 3 + 1] = worldPos.y; pos[i * 3 + 2] = worldPos.z;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.04 + Math.random() * 0.1;
    vel.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * speed, Math.sin(phi) * Math.sin(theta) * speed, Math.cos(phi) * speed));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: col, size: 0.32, map: glowTex, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  fireworks.push({ pts, vel, life: 1.0 });
}

setInterval(() => {
  spawnFirework(new THREE.Vector3((Math.random() - 0.5) * 14, 2 + Math.random() * 5, -4 - Math.random() * 6));
}, 2200);

let warpRays = null;
function spawnWarpRays() {
  const rayCount = 450;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(rayCount * 6);
  const col = new Float32Array(rayCount * 6);
  const dirs = [];
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#fef08a'), new THREE.Color('#bae6fd')];
  for (let i = 0; i < rayCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const dx = Math.sin(phi) * Math.cos(theta);
    const dy = Math.sin(phi) * Math.sin(theta);
    const dz = Math.abs(Math.cos(phi)) * 0.85 + 0.35;
    const speed = 0.35 + Math.random() * 0.75;
    dirs.push({ dx, dy, dz, speed, dist: Math.random() * 1.5 });
    const c = palette[i % palette.length];
    col[i * 6] = c.r; col[i * 6 + 1] = c.g; col[i * 6 + 2] = c.b;
    col[i * 6 + 3] = c.r; col[i * 6 + 4] = c.g; col[i * 6 + 5] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending });
  const lines = new THREE.LineSegments(geo, mat);
  scene.add(lines);
  warpRays = { lines, dirs, life: 1.0 };
}

let downPos = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener('pointerdown', e => { downPos = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', e => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(photoMeshes, false);
  if (hits.length) {
    if (hits[0].object.userData.isVideo) {
      document.getElementById('letterModal').classList.add('open');
      return;
    }
    const p = hits[0].object.userData.photo;
    document.getElementById('viewerImg').src = p.url;
    document.getElementById('viewerCaption').textContent = p.caption || '';
    document.getElementById('photoModal').classList.add('open');
    return;
  }
  const vec = new THREE.Vector3(pointer.x, pointer.y, 0.5).unproject(camera);
  const dir = vec.sub(camera.position).normalize();
  const target = camera.position.clone().add(dir.multiplyScalar(11));
  spawnFirework(target);
});

let started = false;
let startTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (!started) {
    renderer.render(scene, camera);
    return;
  }
  const elapsed = (now - startTime) / 1000;
  galaxyPoints.rotation.y += 0.0004;
  jupiterRing.rotation.y += 0.0012;
  orbitGroup.rotation.y += 0.0022;
  photoMeshes.forEach(m => m.lookAt(camera.position));

  const posAttr = mainGeo.attributes.position;
  if (elapsed < 4.0) {
    const pulse = 1 + Math.sin(elapsed * 4.5) * 0.06;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      posAttr.array[i * 3] = heartTargets[i * 3] * pulse;
      posAttr.array[i * 3 + 1] = heartTargets[i * 3 + 1] * pulse;
      posAttr.array[i * 3 + 2] = heartTargets[i * 3 + 2] * pulse;
    }
  } else {
    const t = Math.min(1, (elapsed - 4.0) / 2.2);
    const ease = t * t * (3 - 2 * t);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      posAttr.array[i * 3] += (morphTargets[i * 3] - posAttr.array[i * 3]) * (0.04 + ease * 0.04);
      posAttr.array[i * 3 + 1] += (morphTargets[i * 3 + 1] - posAttr.array[i * 3 + 1]) * (0.04 + ease * 0.04);
      posAttr.array[i * 3 + 2] += (morphTargets[i * 3 + 2] - posAttr.array[i * 3 + 2]) * (0.04 + ease * 0.04);
    }
  }
  posAttr.needsUpdate = true;

  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    fw.life -= 0.016;
    const p = fw.pts.geometry.attributes.position;
    for (let j = 0; j < fw.vel.length; j++) {
      fw.vel[j].y -= 0.0012;
      p.array[j * 3] += fw.vel[j].x;
      p.array[j * 3 + 1] += fw.vel[j].y;
      p.array[j * 3 + 2] += fw.vel[j].z;
    }
    p.needsUpdate = true;
    fw.pts.material.opacity = Math.max(0, fw.life);
    if (fw.life <= 0) { scene.remove(fw.pts); fireworks.splice(i, 1); }
  }

  if (warpRays) {
    warpRays.life -= 0.015;
    const p = warpRays.lines.geometry.attributes.position;
    for (let i = 0; i < warpRays.dirs.length; i++) {
      const d = warpRays.dirs[i];
      d.dist += d.speed;
      const tail = Math.max(0, d.dist - d.speed * 3.8);
      p.array[i * 6] = d.dx * tail;
      p.array[i * 6 + 1] = d.dy * tail;
      p.array[i * 6 + 2] = d.dz * tail;
      p.array[i * 6 + 3] = d.dx * d.dist;
      p.array[i * 6 + 4] = d.dy * d.dist;
      p.array[i * 6 + 5] = d.dz * d.dist;
    }
    p.needsUpdate = true;
    warpRays.lines.material.opacity = Math.max(0, warpRays.life);
    if (warpRays.life <= 0) { scene.remove(warpRays.lines); warpRays = null; }
  }

  controls.update();
  composer.render();
}
requestAnimationFrame(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

let audioCtx = null, ambientTimer = null, customAudio = null, musicOn = false, playlistIdx = 0;
function playNextTrack() {
  const list = config.musicUrl
    ? [config.musicUrl]
    : (Array.isArray(config.musicPlaylist) && config.musicPlaylist.length ? config.musicPlaylist : []);
  if (!list.length || !musicOn) return;
  if (customAudio) { customAudio.pause(); customAudio = null; }
  customAudio = new Audio(list[playlistIdx % list.length]);
  customAudio.onended = () => {
    playlistIdx = (playlistIdx + 1) % list.length;
    playNextTrack();
  };
  customAudio.play().catch(() => {});
}

function toggleMusic() {
  const btn = document.getElementById('btnMusic');
  if (musicOn) {
    musicOn = false;
    btn.textContent = 'Música: Off';
    btn.classList.remove('active');
    if (ambientTimer) { clearInterval(ambientTimer); ambientTimer = null; }
    if (customAudio) { customAudio.pause(); }
    return;
  }
  musicOn = true;
  btn.textContent = 'Música: On';
  btn.classList.add('active');
  const hasTracks = config.musicUrl || (Array.isArray(config.musicPlaylist) && config.musicPlaylist.length);
  if (hasTracks) {
    playNextTrack();
    return;
  }
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const notes = [261.63, 329.63, 392.00, 523.25, 440.00, 392.00];
  let step = 0;
  const playNote = () => {
    if (!musicOn) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = notes[step % notes.length];
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 2.2);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 2.3);
    step++;
  };
  playNote();
  ambientTimer = setInterval(playNote, 1800);
}

function applyUI() {
  document.documentElement.style.setProperty('--accent', config.color);
  mainMat.color.set(config.color);
  document.getElementById('uiTag').textContent = config.tag;
  document.getElementById('uiTitle').textContent = config.title;
  document.getElementById('uiSubtitle').textContent = config.subtitle;
  document.getElementById('uiLetterTitle').textContent = config.letterTitle;
  document.getElementById('uiLetterBody').textContent = config.letterBody;
  document.getElementById('uiLetterSign').textContent = config.letterSign;

  const vBox = document.getElementById('uiLetterVideo');
  const activeVideo = config.videoUrl || (Array.isArray(config.videos) && config.videos[0]) || '';
  if (activeVideo) {
    vBox.style.display = 'block';
    const yt = activeVideo.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    const vm = activeVideo.match(/vimeo\.com\/(\d+)/);
    const gd = extractDriveId(activeVideo);
    if (yt) vBox.innerHTML = `<iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1&loop=1&playlist=${yt[1]}" allowfullscreen></iframe>`;
    else if (vm) vBox.innerHTML = `<iframe src="https://player.vimeo.com/video/${vm[1]}?autoplay=1&loop=1" allowfullscreen></iframe>`;
    else if (gd) vBox.innerHTML = `<iframe src="https://drive.google.com/file/d/${gd}/preview" allow="autoplay" allowfullscreen></iframe>`;
    else {
      vBox.innerHTML = `<video id="letterVideoEl" src="${activeVideo}" controls autoplay loop playsinline></video>`;
      const vid = document.getElementById('letterVideoEl');
      if (vid) vid.ontimeupdate = () => { if (vid.currentTime >= 50) { vid.currentTime = 0; vid.play().catch(() => {}); } };
    }
  } else {
    vBox.style.display = 'none';
    vBox.innerHTML = '';
  }
}

function syncDrawerInputs() {
  document.getElementById('inTag').value = config.tag;
  document.getElementById('inTitle').value = config.title;
  document.getElementById('inSubtitle').value = config.subtitle;
  document.getElementById('inYear').value = config.year;
  document.getElementById('inColor').value = config.color;
  document.getElementById('inPhrases').value = config.phrases.join('\n');
  document.getElementById('inLetterTitle').value = config.letterTitle;
  document.getElementById('inLetterBody').value = config.letterBody;
  document.getElementById('inLetterSign').value = config.letterSign;
  const mUrl = config.musicUrl || '';
  document.getElementById('inMusicUrl').value = mUrl.startsWith('data:') ? '' : mUrl;

  const list = document.getElementById('photoList');
  list.innerHTML = '';
  config.photos.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = 'photo-item';
    row.innerHTML = `<img src="${p.url}" /><span>${p.caption || 'Foto ' + (idx + 1)}</span><button class="btn" style="padding:3px 8px;">&times;</button>`;
    row.querySelector('button').onclick = () => { config.photos.splice(idx, 1); saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); syncDrawerInputs(); };
    list.appendChild(row);
  });

  const vList = document.getElementById('videoList');
  if (vList) {
    vList.innerHTML = '';
    const videos = Array.isArray(config.videos) ? config.videos : (config.videoUrl ? [config.videoUrl] : []);
    videos.forEach((_, idx) => {
      const row = document.createElement('div');
      row.className = 'photo-item';
      row.innerHTML = `<span>🎬 Video ${idx + 1}</span><button class="btn" style="padding:3px 8px;">&times;</button>`;
      row.querySelector('button').onclick = () => {
        config.videos = videos.filter((__, i) => i !== idx);
        config.videoUrl = config.videos[0] || '';
        saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); applyUI(); syncDrawerInputs();
      };
      vList.appendChild(row);
    });
  }
}

document.getElementById('btnStartIntro').onclick = () => {
  started = true;
  startTime = performance.now();
  const flash = document.getElementById('bigBangFlash');
  flash.classList.add('boom');
  requestAnimationFrame(() => requestAnimationFrame(() => flash.classList.remove('boom')));
  document.getElementById('introOverlay').classList.add('hidden');
  spawnWarpRays();
  spawnFirework(new THREE.Vector3(0, 0.5, 0));
  if (!musicOn) {
    // Play ambient intro sound for 4 seconds, then start the 2-song playlist
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(261.63, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(523.25, audioCtx.currentTime + 2.5);
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 4.0);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 4.0);
    setTimeout(() => { if (!musicOn) toggleMusic(); }, 4000);
  }
};
document.getElementById('btnReplay').onclick = () => { startTime = performance.now(); };
document.getElementById('btnMusic').onclick = toggleMusic;
document.getElementById('btnOpenLetter').onclick = () => document.getElementById('letterModal').classList.add('open');
document.getElementById('closeLetter').onclick = () => document.getElementById('letterModal').classList.remove('open');
document.getElementById('closePhoto').onclick = () => document.getElementById('photoModal').classList.remove('open');
document.getElementById('btnCustomize').onclick = () => { syncDrawerInputs(); document.getElementById('customizerDrawer').classList.add('open'); };
document.getElementById('closeDrawer').onclick = () => document.getElementById('customizerDrawer').classList.remove('open');

function sendWhatsApp() {
  const url = buildShareUrl();
  const text = encodeURIComponent(`${config.title} ✨\nAbre tu sorpresa aquí: ${url}`);
  window.open(`https://wa.me/?text=${text}`, '_blank');
}
document.getElementById('btnWhatsApp').onclick = sendWhatsApp;
document.getElementById('btnDrawerWhatsApp').onclick = sendWhatsApp;
document.getElementById('btnCopyLink').onclick = () => {
  navigator.clipboard.writeText(buildShareUrl()).then(() => alert('Enlace copiado'));
};

['inTag','inTitle','inSubtitle','inLetterTitle','inLetterBody','inLetterSign'].forEach(id => {
  document.getElementById(id).oninput = e => {
    const map = { inTag:'tag', inTitle:'title', inSubtitle:'subtitle', inLetterTitle:'letterTitle', inLetterBody:'letterBody', inLetterSign:'letterSign' };
    config[map[id]] = e.target.value;
    saveConfig(); applyUI();
  };
});
document.getElementById('inYear').oninput = e => {
  config.year = e.target.value || '2027';
  generateStarAndYearPoints(config.year);
  saveConfig();
};
document.getElementById('inColor').oninput = e => { config.color = e.target.value; saveConfig(); applyUI(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); };
document.querySelectorAll('.swatch').forEach(s => {
  s.onclick = () => { config.color = s.dataset.color; document.getElementById('inColor').value = config.color; saveConfig(); applyUI(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); };
});
document.getElementById('inPhrases').oninput = e => {
  config.phrases = e.target.value.split('\n').map(x => x.trim()).filter(Boolean);
  saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000);
};
document.getElementById('btnLoadDriveFolder').onclick = async () => {
  const folderUrl = document.getElementById('inDriveFolder').value.trim();
  if (!folderUrl) return;
  const btn = document.getElementById('btnLoadDriveFolder');
  btn.textContent = 'Cargando...';
  try {
    const res = await fetch(`/drive-folder?url=${encodeURIComponent(folderUrl)}`);
    const data = await res.json();
    if (!res.ok) { alert(data.error || 'Error al cargar carpeta'); return; }
    if (Array.isArray(data.photos) && data.photos.length) {
      data.photos.forEach(p => config.photos.push({ url: p.url, caption: p.name }));
    }
    if (Array.isArray(data.videos) && data.videos.length) {
      config.videos = data.videos.slice(0, 3).map(v => v.url);
      config.videoUrl = data.videos[0].url;
    }
    saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); applyUI(); syncDrawerInputs();
    alert(`Se cargaron ${data.photos?.length || 0} fotos y ${data.videos?.length || 0} videos.`);
  } catch {
    alert('No se pudo conectar con la carpeta de Google Drive.');
  } finally {
    btn.textContent = 'Cargar';
  }
};
document.getElementById('btnAddPhotoUrl').onclick = () => {
  const rawUrl = document.getElementById('inPhotoUrl').value.trim();
  if (!rawUrl) return;
  config.photos.push({ url: normalizePhotoUrl(rawUrl), caption: 'Recuerdo' });
  document.getElementById('inPhotoUrl').value = '';
  saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); syncDrawerInputs();
};
document.getElementById('inPhotoFile').onchange = async e => {
  const files = Array.from(e.target.files || []);
  for (const f of files) {
    let blob = f;
    if (/\.hei[cf]$/i.test(f.name) && window.heic2any) {
      try {
        const converted = await window.heic2any({ blob: f, toType: 'image/jpeg', quality: 0.9 });
        blob = Array.isArray(converted) ? converted[0] : converted;
      } catch { continue; }
    }
    await new Promise(res => {
      const r = new FileReader();
      r.onload = () => { config.photos.push({ url: r.result, caption: f.name }); res(); };
      r.readAsDataURL(blob);
    });
  }
  saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); syncDrawerInputs();
};
document.getElementById('btnAddVideoUrl').onclick = () => {
  const url = document.getElementById('inVideoUrl').value.trim();
  if (!url) return;
  config.videos = Array.isArray(config.videos) ? config.videos : (config.videoUrl ? [config.videoUrl] : []);
  config.videos.push(url);
  config.videoUrl = config.videos[0];
  document.getElementById('inVideoUrl').value = '';
  saveConfig(); rebuildOrbitItems();

const resolvedUrlCache = new Map();
async function resolveImageUrl(url) {
  if (resolvedUrlCache.has(url)) return resolvedUrlCache.get(url);
  if (/\.hei[cf]($|\?)/i.test(url) && window.heic2any) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const converted = await window.heic2any({ blob, toType: 'image/jpeg', quality: 0.88 });
      const out = URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
      resolvedUrlCache.set(url, out);
      return out;
    } catch {}
  }
  return url;
}

// Rotate 1 of the 5 visible photo slots every 4 seconds with unseen photos
const slotLoader = new THREE.TextureLoader();
setInterval(async () => {
  if (config.photos.length <= 5 || !photoSlotMeshes.length) return;
  const slotIdx = nextSlotToRotate % photoSlotMeshes.length;
  const slotMesh = photoSlotMeshes[slotIdx];
  let candidate = nextPhotoIdx % config.photos.length;
  let guard = 0;
  while (activePhotoIndices.includes(candidate) && guard < config.photos.length) {
    candidate = (candidate + 1) % config.photos.length;
    guard++;
  }
  activePhotoIndices[slotIdx] = candidate;
  const nextPhoto = config.photos[candidate];
  const finalUrl = await resolveImageUrl(nextPhoto.url);
  slotMesh.material.map = slotLoader.load(finalUrl, t => applyAspectScale(slotMesh, t));
  slotMesh.material.needsUpdate = true;
  slotMesh.userData.photo = { ...nextPhoto, url: finalUrl };
  nextSlotToRotate = (nextSlotToRotate + 1) % photoSlotMeshes.length;
  nextPhotoIdx = (candidate + 1) % config.photos.length;
}, 3000); applyUI(); syncDrawerInputs();
};
document.getElementById('inMusicUrl').oninput = e => { config.musicUrl = e.target.value.trim(); saveConfig(); };
document.getElementById('inMusicFile').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  config.musicUrl = URL.createObjectURL(f);
};

applyUI();
