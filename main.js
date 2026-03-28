// ─── Scene Setup ───────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const W = window.innerWidth, H = window.innerHeight;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 500);
camera.position.set(0, 6, 18);
camera.lookAt(0, 2, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ─── Lighting ──────────────────────────────────────────────────────────────
const ambient = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xfff5e0, 1.1);
sun.position.set(10, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 80;
sun.shadow.camera.left = -20;
sun.shadow.camera.right = 20;
sun.shadow.camera.top = 20;
sun.shadow.camera.bottom = -20;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xadd8e6, 0.4);
fill.position.set(-10, 5, -5);
scene.add(fill);

// ─── Ground ────────────────────────────────────────────────────────────────
const groundGeo = new THREE.PlaneGeometry(120, 120);
const groundMat = new THREE.MeshLambertMaterial({ color: 0xf8f8ff });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.01;
ground.receiveShadow = true;
scene.add(ground);

// ─── Distant Snowy Hills ───────────────────────────────────────────────────
function makeHill(x, z, rx, ry, rz) {
  const geo = new THREE.SphereGeometry(5, 16, 12);
  const mat = new THREE.MeshLambertMaterial({ color: 0xeef2ff });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, -2, z);
  m.scale.set(rx, ry, rz);
  m.receiveShadow = true;
  scene.add(m);
}
makeHill(-22, -28, 2.8, 1,   2.2);
makeHill( 18, -30, 3.2, 1.1, 2.5);
makeHill(  0, -32, 2.5, 0.9, 2.0);
makeHill(-10, -26, 1.8, 0.7, 1.5);
makeHill( 28, -25, 2.0, 0.8, 1.8);

// ─── Snow Particles ────────────────────────────────────────────────────────
const SNOW_COUNT = 1800;
const snowPositions = new Float32Array(SNOW_COUNT * 3);
const snowSpeeds = [];

for (let i = 0; i < SNOW_COUNT; i++) {
  snowPositions[i * 3]     = (Math.random() - 0.5) * 80;
  snowPositions[i * 3 + 1] = Math.random() * 40;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
  snowSpeeds.push({
    vy:    0.04 + Math.random() * 0.06,
    vx:    (Math.random() - 0.5) * 0.015,
    phase: Math.random() * Math.PI * 2
  });
}

const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
const snowMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.18,
  transparent: true,
  opacity: 0.88,
  sizeAttenuation: true
});
const snow = new THREE.Points(snowGeo, snowMat);
scene.add(snow);

// ─── Dice Textures ─────────────────────────────────────────────────────────
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeDotTexture(dots) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  roundRect(ctx, 8, 8, 240, 240, 28);
  ctx.fill();

  ctx.fillStyle = '#e63946';
  const R = 22;
  const dotPositions = {
    1: [[128, 128]],
    2: [[80,  80],  [176, 176]],
    3: [[80,  80],  [128, 128], [176, 176]],
    4: [[80,  80],  [176, 80],  [80,  176], [176, 176]],
    5: [[80,  80],  [176, 80],  [128, 128], [80,  176], [176, 176]],
    6: [[80,  76],  [176, 76],  [80,  128], [176, 128], [80,  180], [176, 180]],
  };
  for (const [x, y] of dotPositions[dots]) {
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();
  }
  return new THREE.CanvasTexture(c);
}

// ─── Dice Mesh ─────────────────────────────────────────────────────────────
const diceSize = 1.4;
const diceGeo  = new THREE.BoxGeometry(diceSize, diceSize, diceSize);
// face order: +x=2, -x=5, +y=1, -y=6, +z=3, -z=4
const diceMats = [
  new THREE.MeshLambertMaterial({ map: makeDotTexture(2) }),
  new THREE.MeshLambertMaterial({ map: makeDotTexture(5) }),
  new THREE.MeshLambertMaterial({ map: makeDotTexture(1) }),
  new THREE.MeshLambertMaterial({ map: makeDotTexture(6) }),
  new THREE.MeshLambertMaterial({ map: makeDotTexture(3) }),
  new THREE.MeshLambertMaterial({ map: makeDotTexture(4) }),
];
const dice = new THREE.Mesh(diceGeo, diceMats);
dice.castShadow = true;
dice.position.set(0, 3, 0);
scene.add(dice);

// ─── Physics Constants ─────────────────────────────────────────────────────
const GROUND_Y   = diceSize / 2;
const GRAVITY    = -0.038;
const BOUNCE_VEL = 0.72;
const H_SPEED    = 0.22;

function getWorldBounds() {
  const fovRad = camera.fov * Math.PI / 180;
  const dist   = camera.position.z;
  const halfH  = Math.tan(fovRad / 2) * dist;
  const halfW  = halfH * camera.aspect;
  return { x: halfW * 0.85, z: halfH * 0.52 };
}

let vel    = { x: H_SPEED, y: BOUNCE_VEL, z: H_SPEED * 0.7 };
let angVel = { x: 0.12, y: 0.09, z: 0.1 };
let dragging = false;
let stopped  = false;

// ─── Drag / Input ──────────────────────────────────────────────────────────
let prevMouseWorld = null;
let lastVel        = { x: 0, y: 0, z: 0 };
const lastPos      = new THREE.Vector3();
const raycaster    = new THREE.Raycaster();
const mouse        = new THREE.Vector2();

function getMouseWorld(event, planeY) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width)  *  2 - 1;
  mouse.y = ((event.clientY - rect.top)  / rect.height) * -2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
  const pt    = new THREE.Vector3();
  raycaster.ray.intersectPlane(plane, pt);
  return pt;
}

renderer.domElement.addEventListener('mousedown', e => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width)  *  2 - 1;
  mouse.y = ((e.clientY - rect.top)  / rect.height) * -2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObject(dice);
  if (hits.length > 0) {
    dragging = true;
    stopped  = false;
    vel      = { x: 0, y: 0, z: 0 };
    angVel   = { x: 0, y: 0, z: 0 };
    prevMouseWorld = getMouseWorld(e, dice.position.y);
    lastPos.copy(dice.position);
  }
});

renderer.domElement.addEventListener('mousemove', e => {
  if (!dragging) return;
  const pt = getMouseWorld(e, dice.position.y);
  if (prevMouseWorld && pt) {
    const dx = pt.x - prevMouseWorld.x;
    const dz = pt.z - prevMouseWorld.z;
    dice.position.x += dx;
    dice.position.z += dz;
    lastVel.x = dx;
    lastVel.z = dz;
    prevMouseWorld = pt;
  }
});

renderer.domElement.addEventListener('mouseup', () => {
  if (!dragging) return;
  dragging = false;
  vel.x = lastVel.x * 1.8;
  vel.z = lastVel.z * 1.8;
  vel.y = BOUNCE_VEL * 0.5;
  angVel = {
    x: (Math.random() - 0.5) * 0.18,
    y: (Math.random() - 0.5) * 0.18,
    z: (Math.random() - 0.5) * 0.18,
  };
});

// Touch support
renderer.domElement.addEventListener('touchstart', e => {
  e.preventDefault();
  renderer.domElement.dispatchEvent(new MouseEvent('mousedown', {
    clientX: e.touches[0].clientX, clientY: e.touches[0].clientY
  }));
}, { passive: false });

renderer.domElement.addEventListener('touchmove', e => {
  e.preventDefault();
  renderer.domElement.dispatchEvent(new MouseEvent('mousemove', {
    clientX: e.touches[0].clientX, clientY: e.touches[0].clientY
  }));
}, { passive: false });

renderer.domElement.addEventListener('touchend', () => {
  renderer.domElement.dispatchEvent(new MouseEvent('mouseup', {}));
}, { passive: false });

// Scroll to zoom
renderer.domElement.addEventListener('wheel', e => {
  camera.position.z = Math.max(6, Math.min(35, camera.position.z + e.deltaY * 0.03));
});

// ─── Buttons ───────────────────────────────────────────────────────────────
document.getElementById('stopBtn').addEventListener('click', () => {
  stopped  = true;
  dragging = false;
  vel      = { x: 0, y: 0, z: 0 };
  angVel   = { x: 0, y: 0, z: 0 };

  let t = 0;
  const ox = dice.position.x;
  const oz = dice.position.z;

  function easeCenter() {
    t += 0.03;
    const p = Math.min(t, 1);
    dice.position.x = ox * (1 - p);
    dice.position.z = oz * (1 - p);
    dice.position.y = GROUND_Y + Math.sin(p * Math.PI) * 2.5;
    dice.rotation.y += 0.04;
    if (t < 1) {
      requestAnimationFrame(easeCenter);
    } else {
      // Snap to exact center, flat on the ground, fully stopped
      dice.position.set(0, GROUND_Y, 0);
      vel    = { x: 0, y: 0, z: 0 };
      angVel = { x: 0, y: 0, z: 0 };
      stopped = true;
    }
  }
  easeCenter();
});

document.getElementById('rollBtn').addEventListener('click', () => {
  stopped  = false;
  dragging = false;
  dice.position.set(0, 5, 0);
  vel = {
    x: (Math.random() - 0.5) * H_SPEED * 2,
    y: BOUNCE_VEL,
    z: (Math.random() - 0.5) * H_SPEED * 2
  };
  angVel = {
    x: (Math.random() - 0.5) * 0.2,
    y: (Math.random() - 0.5) * 0.2,
    z: (Math.random() - 0.5) * 0.2,
  };
});

// ─── Animation Loop ────────────────────────────────────────────────────────
let clock = 0;

function animate() {
  requestAnimationFrame(animate);
  clock += 0.016;

  // Animate snow
  const pos = snowGeo.attributes.position.array;
  for (let i = 0; i < SNOW_COUNT; i++) {
    const s = snowSpeeds[i];
    pos[i * 3]     += s.vx + Math.sin(clock + s.phase) * 0.007;
    pos[i * 3 + 1] -= s.vy;
    pos[i * 3 + 2] += 0.005;
    if (pos[i * 3 + 1] < -1) {
      pos[i * 3 + 1] = 38;
      pos[i * 3]     = (Math.random() - 0.5) * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
  }
  snowGeo.attributes.position.needsUpdate = true;

  // Dice physics
  if (!dragging && !stopped) {
    vel.y += GRAVITY;
    dice.position.x += vel.x;
    dice.position.y += vel.y;
    dice.position.z += vel.z;

    const bounds = getWorldBounds();

    // Ground — always relaunch at full bounce vel
    if (dice.position.y <= GROUND_Y) {
      dice.position.y = GROUND_Y;
      vel.y = BOUNCE_VEL;
      angVel.x += (Math.random() - 0.5) * 0.14;
      angVel.z += (Math.random() - 0.5) * 0.14;
    }

    // Left / right walls
    if (dice.position.x > bounds.x) {
      dice.position.x = bounds.x;
      vel.x = -Math.abs(vel.x);
      if (Math.abs(vel.x) < H_SPEED) vel.x = -H_SPEED;
      angVel.z += (Math.random() - 0.5) * 0.1;
    }
    if (dice.position.x < -bounds.x) {
      dice.position.x = -bounds.x;
      vel.x = Math.abs(vel.x);
      if (Math.abs(vel.x) < H_SPEED) vel.x = H_SPEED;
      angVel.z += (Math.random() - 0.5) * 0.1;
    }

    // Front / back walls
    if (dice.position.z > bounds.z) {
      dice.position.z = bounds.z;
      vel.z = -Math.abs(vel.z);
      if (Math.abs(vel.z) < H_SPEED) vel.z = -H_SPEED;
      angVel.x += (Math.random() - 0.5) * 0.1;
    }
    if (dice.position.z < -bounds.z) {
      dice.position.z = -bounds.z;
      vel.z = Math.abs(vel.z);
      if (Math.abs(vel.z) < H_SPEED) vel.z = H_SPEED;
      angVel.x += (Math.random() - 0.5) * 0.1;
    }

    // Spin
    dice.rotation.x += angVel.x;
    dice.rotation.y += angVel.y;
    dice.rotation.z += angVel.z;

    const maxSpin = 0.2;
    angVel.x = Math.max(-maxSpin, Math.min(maxSpin, angVel.x * 0.996));
    angVel.y = Math.max(-maxSpin, Math.min(maxSpin, angVel.y * 0.996));
    angVel.z = Math.max(-maxSpin, Math.min(maxSpin, angVel.z * 0.996));
    if (Math.abs(angVel.y) < 0.04) angVel.y = 0.04 * Math.sign(angVel.y || 1);
  }

  renderer.render(scene, camera);
}

animate();

// ─── Resize ────────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});