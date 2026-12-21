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
  model.add(asset);
  let paused = false;
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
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
  renderer.transmissionResolutionScale = .5;
  scene.add(model,key,fill);
  const eye = new T.PerspectiveCamera(30,1,.1,50);
  eye.position.z=16.5;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=0, angle=-.46, visible=true;
  function shouldAnimate() {
    return !paused && visible && !motion.matches && !document.hidden;
  }
  function render(time=0) {
    if(last && time) angle += Math.min(time-last, 80) * (2 * Math.PI / 42000);
    last=time;
    model.rotation.set(.31+.055*Math.sin(angle),angle,-.235,'ZXY');
    renderer.render(scene,eye);
    if(shouldAnimate()) frame=requestAnimationFrame(render);
  }
  function update() {
    cancelAnimationFrame(frame);
    if(!shouldAnimate()) last=0;
    render();
  }
  function fit() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return;
    eye.aspect=w/h;
    eye.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1650/w));
    renderer.setSize(w,h,false);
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
