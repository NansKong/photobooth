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

// Restore the fine grain of the Blender leather with a mipmapped relief map.
function leatherGrain(mesh) {
  const pos = mesh.geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + pos.getZ(i)) * mesh.scale.x / 8;
    uv[i * 2 + 1] = pos.getY(i) * mesh.scale.y / 8;
  }
  mesh.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const pixels = new Uint8Array(128 * 128);
  let seed = 971;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const relief = new T.DataTexture(pixels, 128, 128, T.RedFormat);
  relief.wrapS = relief.wrapT = T.RepeatWrapping;
  relief.generateMipmaps = true;
  relief.minFilter = T.LinearMipmapLinearFilter;
  relief.magFilter = T.LinearFilter;
  relief.needsUpdate = true;
  mesh.material.bumpMap = relief;
  mesh.material.bumpScale = .32;
}

export async function mountCamera(canvas, signal) {
  const response = await fetch('/retro-camera.glb', { signal });
  if (!response.ok) throw new Error('Camera model unavailable');
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: asset } = await loader.parseAsync(await response.arrayBuffer(), '/');
  if (signal.aborted) {
    release(asset);
    return null;
  }

  // Keep the turntable pivot at the body, independent of the projecting lens.
  const model = new T.Group();
  const bounds = new T.Box3().setFromObject(asset);
  model.scale.setScalar(6.9 / bounds.getSize(new T.Vector3()).x);
  // The convex front element only needs reflections. Transmission otherwise
  // draws the entire camera twice and builds a mip chain on every frame.
  asset.traverse(mesh => {
    if (!mesh.isMesh) return;
    const m = mesh.material;
    if (m.name === 'Black pebbled leather') leatherGrain(mesh);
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
    if (m.name === 'Enamel' || m.name === 'Ivory lettering') {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -2;
    }
  });
  model.add(asset);
  let paused = false;
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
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
  const eye = new T.PerspectiveCamera(30,1,8,26);
  eye.position.z=16.5;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=0, angle=-.46, visible=true;
  function shouldAnimate() {
    return !paused && visible && !motion.matches && !document.hidden;
  }
  function render(time=0) {
    if(last && time) angle += Math.min(time-last, 80) * (2 * Math.PI / 42000);
    last=time;
    model.rotation.set(.29,angle,-.18,'ZXY');
    renderer.render(scene,eye);
    if(shouldAnimate()) frame=requestAnimationFrame(render);
  }
  function update() {
    cancelAnimationFrame(frame);
    if(!shouldAnimate()) last=0;
    render();
  }
  let width = 0, height = 0;
  function fit() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    eye.aspect=w/h;
    eye.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, Math.min(devicePixelRatio, 1.75, 860 / w));
    update();
  }
  const resize = new ResizeObserver(fit);
  fit();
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
