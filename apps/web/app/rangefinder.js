import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

function release(model) {
  const resources = new Set();
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    if (mesh.isInstancedMesh) resources.add(mesh);
    resources.add(mesh.geometry);
    for (const material of [mesh.material].flat()) {
      resources.add(material);
      for (const v of Object.values(material)) if (v?.isTexture) resources.add(v);
    }
  });
  resources.forEach(resource => resource.dispose());
}

// Restore a subtle, shimmer-free grain on the Blender leather with smoothed mipmapped relief.
function leatherGrain(mesh, maxAnisotropy = 4) {
  const pos = mesh.geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + pos.getZ(i)) * mesh.scale.x / 6;
    uv[i * 2 + 1] = pos.getY(i) * mesh.scale.y / 6;
  }
  mesh.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const size = 256;
  const raw = new Float32Array(size * size);
  let seed = 971;
  for (let i = 0; i < raw.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    raw[i] = seed / 4294967296;
  }
  // 1-pass box blur to eliminate pixel-level high-frequency shimmering during rotation.
  const pixels = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = (y + dy + size) % size;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = (x + dx + size) % size;
          sum += raw[ny * size + nx];
        }
      }
      pixels[y * size + x] = Math.round((sum / 9) * 255);
    }
  }
  const relief = new T.DataTexture(pixels, size, size, T.RedFormat);
  relief.wrapS = relief.wrapT = T.RepeatWrapping;
  relief.generateMipmaps = true;
  relief.minFilter = T.LinearMipmapLinearFilter;
  relief.magFilter = T.LinearFilter;
  relief.anisotropy = Math.min(4, maxAnisotropy);
  relief.needsUpdate = true;
  mesh.material.color.setHex(0x222428);
  mesh.material.roughness = 0.5;
  mesh.material.bumpMap = relief;
  mesh.material.bumpScale = 0.24;
}

export async function mountCamera(canvas, signal) {
  const response = await fetch('/retro-camera.glb?v=noq1', { signal });
  if (!response.ok) throw new Error('Camera model unavailable');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: asset } = await loader.parseAsync(await response.arrayBuffer(), '/');
  if (signal.aborted) {
    release(asset);
    return null;
  }

  let paused = false;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  // Keep the turntable pivot at the body, independent of the projecting lens.
  const model = new T.Group();
  const bounds = new T.Box3().setFromObject(asset);
  model.scale.setScalar(6.9 / bounds.getSize(new T.Vector3()).x);
  // The convex front element only needs reflections. Transmission otherwise
  // draws the entire camera twice and builds a mip chain on every frame.
  asset.traverse(mesh => {
    if (!mesh.isMesh) return;
    const m = mesh.material;
    if (m.name === 'Black pebbled leather') leatherGrain(mesh, maxAnisotropy);
    m.side = T.FrontSide;
    if (m.name === 'Optical glass') {
      m.transmission = 0;
      m.transparent = true;
      m.opacity = .38;
      m.depthWrite = false;
      m.color.setHex(0x164454);
      m.envMapIntensity = 3;
    }
    if (m.name === 'Coated optic') {
      m.color.setHex(0x0b3037);
      m.metalness = .75;
    }
    if (m.name === 'Satin aluminium') m.roughness = .34;
    if (m.name === 'Polished nickel') m.roughness = .24;
    // Separate layered lettering cleanly from the base shells (Enamel sits on silver; Ivory sits on black/enamel).
    if (m.name === 'Enamel') {
      m.side = T.DoubleSide;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      m.polygonOffsetUnits = -4;
    }
    if (m.name === 'Ivory lettering') {
      m.side = T.DoubleSide;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -4;
      m.polygonOffsetUnits = -8;
    }
  });
  model.add(asset);
  const scene = new T.Scene();
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(env,.035);
  scene.environment = reflection.texture;
  env.dispose(); pmrem.dispose();
  const key = new T.DirectionalLight(0xfff7ea,2);
  key.position.set(-4,6,4);
  const fill = new T.DirectionalLight(0xd6e7ff,1.6);
  fill.position.set(4,3,-4);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  scene.add(model,key,fill);
  const eye = new T.PerspectiveCamera(30, 1, 9, 24);
  eye.position.z=16.5;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const angularSpeed = (2 * Math.PI) / 42000;
  let frame = 0, last = 0, smoothedDt = 16.67, angle = -0.46, visible = true;

  function shouldAnimate() {
    return !paused && visible && !motion.matches && !document.hidden;
  }

  function draw() {
    model.rotation.set(0.29, angle, -0.18, 'ZXY');
    renderer.render(scene, eye);
  }

  function tick(time) {
    frame = 0;
    if (!shouldAnimate()) {
      last = 0;
      return;
    }
    if (last > 0) {
      const rawDt = Math.min(Math.max(time - last, 0), 50);
      // Exponentially smooth frame delta so minor scheduling jitter never snaps the angle.
      smoothedDt += (rawDt - smoothedDt) * 0.25;
      angle += smoothedDt * angularSpeed;
    }
    last = time;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function update() {
    if (shouldAnimate()) {
      if (!frame) {
        last = 0;
        draw();
        frame = requestAnimationFrame(tick);
      }
    } else {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      last = 0;
      draw();
    }
  }

  let width = 0, height = 0;
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    eye.aspect = w / h;
    eye.updateProjectionMatrix();
    // Render at crisp native DPR (capped at 2) to eliminate fractional-scale edge crawling.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    draw();
  }
  const resize = new ResizeObserver(fit);
  fit();
  update();
  resize.observe(canvas);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',update);
  return {
    pause(value) { paused=value; update(); },
    setVisible(value) {
      const next = Boolean(value);
      if (visible === next) return;
      visible = next;
      update();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',update);
      release(model);
      reflection.dispose(); renderer.dispose();
    }
  };
}
