import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const halfPi = Math.PI / 2;

function surface(width, height, draw) {
  const tile = document.createElement('canvas');
  tile.width = width;
  tile.height = height;
  draw(tile.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function buildCamera() {
  const body = new T.Group();
  const finish = (color, metalness = .7, roughness = .32, options = {}) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, ...options });
  const silver = finish(0xc6c9cb, .86);
  const chrome = finish(0xe4e5e5, .94, .16);
  const black = finish(0x151619, .45, .38);
  const enamel = finish(0x08090a, .2, .22);
  const red = finish(0xc93020, .28);
  const grain = surface(256, 256, ctx => {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, 256, 256);
    for (let n = 0; n < 6000; n++) {
      ctx.fillStyle = 'hsl(0 0% ' + Math.random() * 85 + '%)';
      ctx.beginPath();
      ctx.arc(Math.random()*256, Math.random()*256, 1+Math.random()*2, 0, Math.PI*2);
      ctx.fill();
    }
  });
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(.48,.48);
  const leather = finish(0x46474a, .08, .55, { bumpMap:grain, bumpScale:.38,map:grain });
  function part(geometry, material, x, y, z, tilt = 0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    mesh.rotation.x = tilt;
    body.add(mesh);
    return mesh;
  }
  const box = (w,h,d,r,m,x,y,z) => part(new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z);
  const dial = (r,d,m,x,y,z,tilt=halfPi) =>
    part(new T.CylinderGeometry(r,r,d,96),m,x,y,z,tilt);
  function label(text,w,h,x,y,z,angle=0,ink='#131517',font='bold 72px Arial') {
    const map = surface(1024,128,(ctx,W,H) => {
      ctx.font=font;
      ctx.fillStyle=ink;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(text,W/2,H/2,W);
    });
    const plane = part(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
    plane.rotation.y=angle;
    return plane;
  }

  // Rounded horizontal cross sections with a narrow bevel at each plate seam.
  function shell(w,d,h,r,y,m) {
    const a=w/2-.035, b=d/2-.035;
    const path=new T.Shape();
    path.moveTo(-a+r,-b);
    path.lineTo(a-r,-b);
    path.absarc(a-r,-b+r,r,-halfPi,0);
    path.absarc(a-r,b-r,r,0,halfPi);
    path.absarc(-a+r,b-r,r,halfPi,Math.PI);
    path.absarc(-a+r,-b+r,r,Math.PI,3*halfPi);
    path.closePath();
    part(new T.ExtrudeGeometry(path,{depth:h-.07,bevelThickness:.035,bevelSize:.035,bevelSegments:5,curveSegments:16}),m,0,y+h/2-.035,0,halfPi);
  }
  shell(6.4,1.95,2.62,.79,-.34,leather);
  shell(6.42,1.97,.8,.80,1.37,silver);
  shell(6.4,1.95,.21,.79,-1.75,silver);
  shell(6.39,1.94,.085,.78,.96,black);
  box(1.06,2.56,.54,.26,leather,-2.28,-.34,.83);
  for (const side of [-1,1]) {
    dial(.14,.15,chrome,side*3.21, .82,0,0).rotation.z=halfPi;
    part(new T.TorusGeometry(.122,.038,12,36),silver,side*3.34,.82,0);
  }
  label('Retro',3.25,.58,-1.72,1.38,1,0,'#191919','italic bold 104px Georgia');
  label('Retro',3.9,.7,1.46,1.78,0).rotation.x=-halfPi;
  label('MADE IN HEARTS',2.55,.26,-.05,1.34,-1,Math.PI);
  box(1.04,.69,.2,.09,chrome,1.94,1.39,1);
  box(.93,.59,.18,.08,enamel,1.94,1.39,1.06);
  box(.63,.4,.12,.06,finish(0x223341,.55,.1),1.94,1.39,1.11);
  box(.82,.29,.12,.05,chrome,.04,1.4,1);
  for(let i=-6;i<=6;i++) box(.034,.21,.025,.008,silver,.04+i*.054,1.4,1.067);
  dial(.16,.13,chrome,-1.19,.84,1);
  dial(.103,.14,red,-1.19,.84,1.01);
  // Recessed rear monitor, eyepiece and thumb wheel.
  box(3.67,2.38,.18,.12,black,.48,-.34,-1);
  box(3.36,2.07,.09,.07,finish(0x10161a,.44,.17),.48,-.34,-1.07);
  box(1.13,.74,.37,.15,black,1.92,1.36,-1);
  box(.73,.46,.09,.08,enamel,1.92,1.36,-1.17);
  dial(.51,.18,black,-1.99,-.37,-1.02);
  dial(.32,.19,enamel,-1.99,-.37,-1.045);
  dial(.21,.22,black,-1.99,-.37,-1.055);
  for(const x of [-2.24,-1.7]) for(const y of [.59,-1.27]) dial(.149,.15,black,x,y,-1);
  label('MENU',.63,.16,-1.99,-.37,-1.172,Math.PI,'white');

  const ridges = surface(1024,16,ctx=>{
    for(let i=0;i<1024;i+=8) {
      ctx.fillStyle='#333'; ctx.fillRect(i,0,8,16);
      ctx.fillStyle='#ddd'; ctx.fillRect(i,0,4,16);
    }
  });
  const knurl = finish(0x353639,.75,.34,{bumpMap:ridges,bumpScale:.22});
  const steel = finish(0xbbbdbe,.8,.31,{bumpMap:ridges,bumpScale:.18});
  for(const x of [-2.44,-.97]) {
    dial(.43,.24,steel,x,1.86,0,0);
    dial(.39,.045,chrome,x,1.99,0,0);
    dial(.32,.05,black,x,1.997,0,0);
  }
  dial(.22,.21,black,-1.77,1.85,.32,0);
  dial(.175,.185,chrome,-1.77,1.92,.32,0);
  box(.79,.085,.89,.035,black,0,1.8,0);
  for(const x of [-.35,.35]) box(.14,.13,.86,.025,chrome,x,1.86,0);
  const ring=(radius,depth,z,material)=>dial(radius,depth,material,.47,-.32,z);
  ring(1.52,.13,1.015,black);
  ring(1.49,.12,1.12,chrome);
  ring(1.44,.2,1.255,silver);
  ring(1.405,.67,1.65,black);
  ring(1.415,.35,1.66,knurl);
  ring(1.41,.032,1.907,chrome);
  ring(1.38,.08,2,chrome);
  ring(1.34,.09,2.027,enamel);
  const rim=surface(1024,1024,ctx=>{
    ctx.fillStyle='#101112'; ctx.fillRect(0,0,1024,1024);
    ctx.translate(512,512); ctx.fillStyle='#eee'; ctx.font='bold 33px Arial'; ctx.textAlign='center';
    const arc=(text,center)=>{
      ctx.save(); ctx.rotate(center-(text.length-1)*.04);
      for(const char of text){ctx.fillText(char,0,-414);ctx.rotate(.08);}
      ctx.restore();
    };
    arc('RETRO   ASPHERICAL   LENS',0);
    arc('23mm   1:2',Math.PI);
  });
  ring(1.29,.03,2.075,new T.MeshBasicMaterial({map:rim}));
  ring(.958,.04,2.09,black);
  ring(.86,.05,2.1,enamel);
  const glass=surface(512,512,ctx=>{
    const g=ctx.createRadialGradient(256,256,20,256,256,256);
    ['#020308','#04121b','#183837','#0b1721','#382e4e','#010508'].forEach((c,i)=>g.addColorStop(i/5,c));
    ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
    for(const [x,y,c] of [[155,157,'#c495db'],[350,316,'#83fff0']]) {
      const glint=ctx.createRadialGradient(x,y,1,x,y,90);
      glint.addColorStop(0,c);glint.addColorStop(1,'transparent');
      ctx.fillStyle=glint;ctx.fillRect(0,0,512,512);
    }
  });
  const optic=part(new T.SphereGeometry(.8,72,36,0,2*Math.PI,0,halfPi),
    finish(0x080f13,.18,.12,{emissive:0xffffff,emissiveMap:glass,emissiveIntensity:.73,envMapIntensity:.45}),.47,-.32,2.128,halfPi);
  optic.scale.y=.19;
  part(new T.TorusGeometry(.835,.021,12,96),black,.47,-.32,2.138);
  return body;
}

export function mountCamera(canvas, paused) {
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
  const model = buildCamera();
  scene.add(model,key,fill);
  const eye = new T.PerspectiveCamera(30,1,.1,50);
  eye.position.z=16.5;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=0, angle=-.69, visible=true;
  function shouldAnimate() {
    return !paused && visible && !motion.matches && !document.hidden;
  }
  function render(time=0) {
    if(last && time) angle += Math.min(time-last,50)*Math.PI/21000;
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
  const resize = new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return;
    eye.aspect=w/h;
    eye.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1650/w));
    renderer.setSize(w,h,false);
    update();
  });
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
      const resources = new Set();
      model.traverse(mesh=>{
        if(!mesh.isMesh) return;
        resources.add(mesh.geometry); resources.add(mesh.material);
        for(const v of Object.values(mesh.material)) if(v?.isTexture) resources.add(v);
      });
      resources.forEach(resource=>resource.dispose());
      reflection.dispose(); renderer.dispose();
    }
  };
}
