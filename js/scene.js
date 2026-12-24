/* Cảnh 3D: chai thuỷ tinh, chất lỏng ba tầng, màn sương màu và ảnh nguyên liệu */
import * as THREE from 'three';
import { toCreasedNormals } from '../vendor/toCreasedNormals.js';

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}`;
const OUT = `
#include <tonemapping_fragment>
#include <colorspace_fragment>`;

/* hình trước của từng kiểu chai */
function chamfer(w, h, c){
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.lineTo(x, -y + c); s.lineTo(x, y - c);
  s.lineTo(x - c, y); s.lineTo(-x + c, y); s.lineTo(-x, y - c); s.lineTo(-x, -y + c); s.closePath();
  return s;
}
function rounded(w, h, r){
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
function extrude(shape, depth, bevel, segs, crease){
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: segs, curveSegments: 40 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return toCreasedNormals(g, crease);
}
/* bán kính thân giọt sương theo độ cao, đáy phẳng để đứng vững trên bệ */
const DROP = new THREE.CatmullRomCurve3([[.6, 0], [.82, .07], [.97, .2], [.98, .33], [.86, .5], [.6, .69], [.36, .85], [.25, 1]].map(a => new THREE.Vector3(a[0], a[1] * 2.1 - 1.05, 0)));
const DROP_PTS = DROP.getPoints(80);
function dropRadius(y){ const i = DROP_PTS.findIndex(p => p.y >= y); return i <= 0 ? .6 : DROP_PTS[i].x; }
function drop(k, inset){
  const p = DROP_PTS.map(a => new THREE.Vector2(a.x * k, a.y * (1 - inset / 1.05)));
  p.unshift(new THREE.Vector2(.001, p[0].y)); p.push(new THREE.Vector2(.001, p[p.length - 1].y));
  return toCreasedNormals(new THREE.LatheGeometry(p, 96), .7);
}
const circle = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); return s; };
const BODY = {
  1: { half: .85, front: .36, glass: () => extrude(rounded(1.7, 2.1, .16), .72, .07, 5, .6), liquid: () => extrude(rounded(1.42, 1.72, .08), .46, .04, 3, .6), label: [.05, 1.27] },
  2: { half: .98, front: .97, glass: () => drop(1, 0), liquid: () => drop(.88, .1), label: [-.32, 1.2] },
  3: { half: .84, front: .43, glass: () => extrude(chamfer(1.68, 2.1, .34), .86, .19, 1, .15), liquid: () => extrude(chamfer(1.36, 1.76, .26), .5, .1, 1, .15), label: [-.06, 1.16] },
  4: { half: 1.04, front: .33, glass: () => extrude(circle(1.05), .66, .12, 6, .7), liquid: () => extrude(circle(.89), .42, .08, 4, .7), label: [0, 1.4] },
};

export function createScene(canvas, stage, { still }){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 60);

  /* đèn studio: các tấm softbox để kính và kim loại bắt sáng */
  const pm = new THREE.PMREMGenerator(renderer);
  function studio(ambient, panels){
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: ambient, side: THREE.BackSide })));
    panels.forEach(([c, k, w, h, x, y, z]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    });
    return pm.fromScene(s, .02).texture;
  }
  scene.environment = studio('#4a5546', [['#fff', 7, 1.3, 9, -7, 2, 3], ['#fff1e2', 5, 1, 9, 7.5, 1, 2], ['#fff', 6, 6, 3, 0, 9, 1], ['#fff', 3, 1, 6, 4, 2, -8], ['#fff', 1.4, 7, .5, 0, -1, 9]]);
  const metalEnv = studio('#a89c94', [['#fff', 9, 2.4, 10, -7, 2, 3], ['#ffe9cf', 5, 1.6, 10, 7, 1, 3], ['#fff', 5, 8, 4, 0, 9, 1], ['#fff', 1.6, 5, 4, 2, 3, 9], ['#1d1512', 1, 1.1, 10, -3, 0, 8], ['#1d1512', 1, 1.4, 10, 5, 0, 7]]);
  pm.dispose();

  const u = {
    uT: { value: 0 }, uAspect: { value: 1 }, uEnergy: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) },
    uTop: { value: new THREE.Color('#e8728f') }, uMid: { value: new THREE.Color('#e8728f') }, uBase: { value: new THREE.Color('#e8728f') },
    uDeep: { value: new THREE.Color('#5b1f35') }, uBg: { value: null }, uBgOn: { value: 0 }, uLevel: { value: 0 }, uLow: { value: -1 }, uHigh: { value: 1 },
  };

  new THREE.TextureLoader().load('assets/rung-mo.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; u.uBg.value = t; u.uBgOn.value = 1; frame(0); });

  /* cảnh rừng làm mờ và làn hương mỏng bay qua, kính sẽ khúc xạ chính cảnh này */
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uAspect,uEnergy,uBgOn;uniform vec2 uC;uniform vec3 uTop,uMid,uBase;uniform sampler2D uBg;${NOISE}
    void main(){
      vec2 p=(v-uC)*vec2(uAspect,1.)*2.1;float t=uT*.05,A=1.099;
      vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
      vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.6),fbm(p+3.*q+vec2(8.3,2.8)-t*1.2));
      float f=fbm(p+3.2*r),d=length(p*vec2(.8,.72));
      vec2 b=(v-.5)*(uAspect>A?vec2(1.,A/uAspect):vec2(uAspect/A,1.))*.97+vec2(.5,.52);
      b+=(q-.5)*.006;
      vec3 c=mix(vec3(.09,.14,.08),texture2D(uBg,b).rgb,uBgOn);
      c=pow(c,vec3(1.12))*mix(1.05,.6,smoothstep(.45,1.,v.y));
      vec3 hue=mix(uBase,mix(uMid,uTop,smoothstep(.35,.7,r.x)),smoothstep(-1.,.9,p.y+q.x-.4));
      float veil=smoothstep(.42,.85,f)*(1.-smoothstep(.4,2.1,d))*(.42+uEnergy*.5);
      c=mix(c,hue*.8+.06,clamp(veil,0.,.8));
      c+=hue*.1*exp(-d*d*1.8);
      c+=(hash(v*913.)-.5)*.003;
      gl_FragColor=vec4(c,1.);${OUT}}`,
  }));
  fog.frustumCulled = false; fog.renderOrder = -10; scene.add(fog);

  /* gốc cây làm bệ: vân gỗ, vỏ cây và rêu vẽ bằng shader một lần rồi dùng như ảnh */
  function bake(w, h, body){
    const m = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;${NOISE}void main(){${body}}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(), c = document.createElement('canvas');
    q.frustumCulled = false; sc.add(q); c.width = w; c.height = h;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.render(sc, camera); c.getContext('2d').drawImage(canvas, 0, 0);
    q.geometry.dispose(); m.dispose(); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  const srgb = t => { t.colorSpace = THREE.SRGBColorSpace; return t; };
  const RING = `vec2 p=(v-vec2(.47,.54))*2.;float a=atan(p.y,p.x),l=length(p)+.07*fbm(p*2.2)+.012*sin(a*7.);
    float ring=.5+.5*sin(l*74.+fbm(p*3.)*4.);ring=pow(ring,1.6);float fine=noise(vec2(l*260.,a*5.));
    float crack=smoothstep(.022,.0,abs(sin(a*2.5+1.+.25*fbm(p*5.)))*l)*smoothstep(.12,.5,l)*smoothstep(.5,.62,noise(vec2(floor(a*.8),3.)));
    float edge=length(v*2.-1.);float moss=smoothstep(.6,.8,fbm(v*8.)+.42*smoothstep(.72,1.,edge));`;
  const BARK = `vec2 p=v*vec2(74.,6.);p.x+=(fbm(v*vec2(30.,9.))-.5)*2.4;float g=abs(noise(p)*2.-1.),g2=abs(noise(p*vec2(2.1,2.6)+9.)*2.-1.);
    float h=smoothstep(.0,.55,g)*.6+smoothstep(0.,.5,g2)*.2+.3*fbm(v*vec2(260.,60.));
    float moss=smoothstep(.6,.8,fbm(v*vec2(22.,6.)+4.)+.3*smoothstep(.8,1.,v.y));`;
  const MOSS = 'mix(vec3(.17,.23,.09),vec3(.38,.43,.19),noise(v*vec2(420.,260.)))';
  const topMat = new THREE.MeshStandardMaterial({ roughness: .78, bumpScale: 1.6, envMapIntensity: .85,
    map: srgb(bake(1024, 1024, RING + `vec3 c=mix(vec3(.72,.52,.33),vec3(.5,.32,.18),ring*.75);c*=.86+.22*fine;c=mix(c,vec3(.42,.27,.16),smoothstep(.55,1.,edge)*.5);c=mix(c,vec3(.16,.09,.05),crack);c=mix(c,${MOSS},moss*.9);gl_FragColor=vec4(c,1.);`)),
    bumpMap: bake(1024, 1024, RING + 'gl_FragColor=vec4(vec3(.5-ring*.16+fine*.08-crack*.4+moss*(.2+.3*noise(v*300.))),1.);') });
  const barkMat = new THREE.MeshStandardMaterial({ roughness: 1, bumpScale: 3, envMapIntensity: .6,
    map: srgb(bake(2048, 512, BARK + `vec3 c=mix(vec3(.12,.085,.06),vec3(.45,.35,.26),h);c=mix(c,${MOSS},moss*.85);gl_FragColor=vec4(c,1.);`)),
    bumpMap: bake(2048, 512, BARK + 'gl_FragColor=vec4(vec3(h),1.);') });
  const wob = a => 1 + .018 * Math.sin(a * 3 + 1) + .012 * Math.sin(a * 7) + .006 * Math.sin(a * 17);
  const warp = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = wob(Math.atan2(p.getZ(i), p.getX(i))); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  const disc = new THREE.CircleGeometry(2.02, 160); disc.rotateX(-Math.PI / 2);
  const plinth = new THREE.Group(); plinth.position.y = -1.06; scene.add(plinth);
  plinth.add(new THREE.Mesh(warp(disc), topMat), new THREE.Mesh(warp(new THREE.LatheGeometry([[2.3, -2.6], [2.16, -1.4], [2.1, -.5], [2.09, -.08], [2.06, -.02], [2.02, 0]].map(a => new THREE.Vector2(...a)), 160)), barkMat));
  plinth.rotation.y = 2.4;
  const sun = new THREE.DirectionalLight('#ffe6b8', 1.5); sun.position.set(4, 5, -1.5); scene.add(sun);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float uT,uLevel;uniform vec3 uBase,uMid;${NOISE}
    void main(){float r=length(v);if(r>1.)discard;
      float sh=1.-smoothstep(.16,.6,length(v*vec2(.72,1.35)));
      vec2 q=v*vec2(1.,1.)-vec2(.2,-.34);float g=exp(-dot(q*vec2(1.7,2.6),q*vec2(1.7,2.6))*1.7);
      float c=pow(1.-abs(fbm(v*4.+uT*.06)-.5)*2.,7.);
      vec3 col=mix(uBase,uMid,.4)*(g*(.55+c*1.1))*uLevel;
      float a=clamp(sh*.62,0.,1.);
      gl_FragColor=vec4(col,max(a,g*.55*uLevel));${OUT}}`,
  }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = -1.052; scene.add(pool);

  const rig = new THREE.Group(); scene.add(rig);
  const glassMat = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: .02, ior: 1.48, thickness: .42, envMapIntensity: 1.25, specularIntensity: 1, attenuationColor: '#ffffff', attenuationDistance: 6 });
  const liquidMat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 p,n,e;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 p,n,e;uniform float uT,uLevel,uLow,uHigh,uEnergy;uniform vec3 uTop,uMid,uBase,uDeep;${NOISE}
    void main(){
      float y=(p.y-uLow)/(uHigh-uLow);
      float wave=(sin(p.x*5.+uT*5.)+sin(p.z*7.-uT*4.))*.006*(1.+uEnergy*2.);
      if(y>uLevel*.94+wave)discard;
      float w=(fbm(p.xy*2.2+vec2(uT*.07,-uT*.05))-.5)*(.24+uEnergy*.25);
      float z=y/max(uLevel*.94,.02);vec3 c=mix(uBase,uMid,smoothstep(.26,.44,z+w));c=mix(c,uTop,smoothstep(.58,.76,z+w));
      float f=abs(dot(normalize(n),normalize(e)));
      if(!gl_FrontFacing){c=c*1.12+.05;}
      else{c=c*c*mix(.5,1.,f)+c*.42*f;c+=c*.35*smoothstep(.35,0.,y);c=mix(c,uDeep*.6+vec3(.05,.08,.04),.08+.22*(1.-f));}
      gl_FragColor=vec4(c,1.);${OUT}}`,
  });
  const glass = new THREE.Mesh(new THREE.BufferGeometry(), glassMat), liquid = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat);
  /* viền sáng ở mép để vẫn thấy thân chai khi chưa có chất lỏng */
  glassMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(.42) * pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), 3.);\n#include <opaque_fragment>'); };
  const edges = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false }));
  /* thành trong của chai: chỉ sáng ở mép, giúp chai rỗng vẫn rõ hình khối */
  const inner = new THREE.Mesh(liquid.geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,1.,.96)*(.02+.34*pow(f,2.6)),1.);}' }));
  inner.renderOrder = 1; rig.add(liquid, glass, edges, inner);

  /* nắp */
  const gold = new THREE.MeshPhysicalMaterial({ color: '#d9b26a', metalness: 1, roughness: .2, envMap: metalEnv, envMapIntensity: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: '#121013', roughness: .16, clearcoat: 1, envMapIntensity: 1.1 });
  const wood = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .5, clearcoat: .25, envMapIntensity: .8 });
  {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#8a5632'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 150; i++) { x.strokeStyle = i % 3 ? `rgba(60,30,12,${.08 + (i * 37 % 20) / 100})` : 'rgba(214,160,108,.2)'; x.lineWidth = 1 + i * 13 % 4; x.beginPath();
      for (let a = 0; a <= 512; a += 16) x.lineTo(a, i * 3.6 + Math.sin(a / 82 + i * .12) * 13 + Math.sin(a / 37) * 3); x.stroke(); }
    wood.map = new THREE.CanvasTexture(c); wood.map.colorSpace = THREE.SRGBColorSpace;
  }
  const cap = new THREE.Group(), neck = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .2, 48), gold);
  rig.add(cap, neck);
  const mesh = (g, m, y) => { const o = new THREE.Mesh(g, m); o.position.y = y; cap.add(o); return o; };
  const CAPS = {
    1(){ mesh(extrude(rounded(.86, .74, .06), .6, .04, 4, .6), black, .5); mesh(extrude(rounded(.88, .09, .02), .62, .015, 2, .6), gold, .1); },
    2(){ mesh(new THREE.SphereGeometry(.42, 48, 32), wood, .44); },
    3(){ mesh(new THREE.CylinderGeometry(.36, .36, .62, 8).toNonIndexed(), gold, .44).geometry.computeVertexNormals();
         mesh(new THREE.CylinderGeometry(.26, .36, .1, 8).toNonIndexed(), gold, .8).geometry.computeVertexNormals();
         mesh(new THREE.CylinderGeometry(.36, .28, .08, 8).toNonIndexed(), gold, .09).geometry.computeVertexNormals(); cap.children.forEach(o => o.rotation.y = Math.PI / 8); },
    4(){ mesh(new THREE.CylinderGeometry(.33, .33, .42, 64), gold, .3); mesh(new THREE.TorusGeometry(.33, .035, 16, 64), gold, .12).rotation.x = Math.PI / 2; },
  };

  /* tên in thẳng lên kính */
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 420;
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace; ltex.anisotropy = 8;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1, 420 / 1024, 40, 16), new THREE.MeshBasicMaterial({ map: ltex, transparent: true, depthWrite: false, toneMapped: false }));
  rig.add(label);
  let name = '';
  function drawLabel(){
    const x = lc.getContext('2d'); x.clearRect(0, 0, 1024, 420); x.textAlign = 'center'; x.fillStyle = '#0d0b0a';
    /* vùng kính mờ sáng rất nhẹ phía sau để chữ đen luôn rõ, kể cả khi nước hoa màu đậm */
    x.save(); x.scale(1, 420 / 1024); const g = x.createRadialGradient(512, 512, 0, 512, 512, 512);
    g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(.55, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); x.restore();
    let s = 190; do { x.font = `600 ${s}px "Noto Serif Display",Georgia,serif`; s -= 8; } while (x.measureText(name).width > 940 && s > 50);
    x.strokeStyle = '#0d0b0a'; x.lineJoin = 'round'; x.lineWidth = 7; x.strokeText(name, 512, 222); // làm dày nét mảnh
    x.fillText(name, 512, 222);
    x.font = '600 88px "Be Vietnam Pro",sans-serif'; x.lineWidth = 2.5; x.strokeText('Eau de Parfum', 512, 348); x.fillText('Eau de Parfum', 512, 348);
    ltex.needsUpdate = true;
  }

  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.022, .016, 1, 12), new THREE.MeshPhysicalMaterial({ roughness: .1, clearcoat: 1 }));
  stream.visible = false; rig.add(stream);

  let shape = 0, W = 1, H = 1, half = 1;
  function setShape(k){
    if (k === shape) return; shape = k; const b = BODY[k]; half = b.half;
    glass.geometry.dispose(); liquid.geometry.dispose();
    glass.geometry = b.glass(); liquid.geometry = b.liquid(); liquid.geometry.computeBoundingBox(); inner.geometry = liquid.geometry;
    u.uLow.value = liquid.geometry.boundingBox.min.y; u.uHigh.value = liquid.geometry.boundingBox.max.y;
    edges.visible = k === 3; if (k === 3) { edges.geometry.dispose(); edges.geometry = new THREE.EdgesGeometry(glass.geometry, 25); }
    cap.children.slice().forEach(o => { o.geometry.dispose(); cap.remove(o); }); CAPS[k]();
    cap.position.y = 1.14; neck.position.y = 1.12;
    /* nhãn phẳng cho thân phẳng, uốn theo thân cho chai giọt sương */
    const pos = label.geometry.attributes.position, uv = label.geometry.attributes.uv, [ly, size] = b.label;
    for (let i = 0; i < pos.count; i++) {
      const x = (uv.getX(i) - .5) * size, y = (uv.getY(i) - .5) * size * 420 / 1024 + ly;
      if (k === 2) { const R = dropRadius(y) + .012; pos.setXYZ(i, R * Math.sin(x / R), y, R * Math.cos(x / R)); }
      else pos.setXYZ(i, x, y, b.front + .012);
    }
    pos.needsUpdate = true; label.geometry.computeBoundingSphere();
  }

  const goal = { uTop: u.uTop.value.clone(), uMid: u.uMid.value.clone(), uBase: u.uBase.value.clone(), uDeep: u.uDeep.value.clone() };
  function setColors(top, mid, base, deep, now){
    goal.uTop.set(top); goal.uMid.set(mid); goal.uBase.set(base); goal.uDeep.set(deep);
    if (now || still) for (const k in goal) u[k].value.copy(goal[k]);
  }

  let quality = 1;
  function resize(){
    W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, W < 600 ? 1.6 : 1.75) * quality);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const small = W < 600;
    const dist = small ? Math.max(11.2, 5.2 / camera.aspect + 4.2) : Math.max(10.8, 8.4 / camera.aspect);
    camera.position.set(0, .75, dist); camera.lookAt(0, small ? .42 : .52, 0);
    const dx = small ? W * .06 : W * -.02;
    camera.setViewOffset(W, H, dx, 0, W, H);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    u.uAspect.value = W / H; u.uC.value.set(.5 - dx / W, .5);
  }

  /* chụp chai đã pha vào ảnh chia sẻ, đúng cỡ điểm ảnh cần xuất */
  function capture(w, h){
    const keep = { level: u.uLevel.value, energy: u.uEnergy.value, turn: rig.rotation.y, cap: cap.position.y, tilt: cap.rotation.z, seen: cap.visible, pour: stream.visible, liq: liquid.visible };
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    camera.clearViewOffset(); camera.aspect = w / h;
    camera.position.set(0, .7, h / w > 1.5 ? 14.6 : 12.6); camera.lookAt(0, h / w > 1.5 ? .3 : .42, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    u.uAspect.value = w / h; u.uC.value.set(.5, .5); u.uLevel.value = 1; u.uEnergy.value = 0;
    rig.rotation.y = -.24; cap.position.y = 1.14; cap.rotation.z = 0; cap.visible = true; stream.visible = false; liquid.visible = true;
    renderer.render(scene, camera);
    const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(canvas, 0, 0);
    u.uLevel.value = keep.level; u.uEnergy.value = keep.energy; rig.rotation.y = keep.turn; cap.position.y = keep.cap; cap.rotation.z = keep.tilt; cap.visible = keep.seen; stream.visible = keep.pour; liquid.visible = keep.liq;
    resize(); frame(0); return out;
  }

  /* xoay bằng tay */
  let ry = -.42, vy = 0, drag = null, idle = 0, spin = 0;
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag === null) return; vy = (e.clientX - drag) * .009; ry += vy; drag = e.clientX; idle = 0; if (still) frame(0); });
  const up = () => { drag = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  /* điều chế: mở nắp, rót từng tầng, đậy nắp */
  let want = 0, stir = 0, from = 0, brewT = -1, brewCb = null, brewStep = -1;
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const DUR = 6.2;
  function brewFrame(dt){
    brewT += dt; const t = brewT, fill = [ease((t - 1) / 1.2), ease((t - 2.2) / 1.2), ease((t - 3.4) / 1.2)];
    u.uLevel.value = from + (1 - from) * (fill[0] + fill[1] + fill[2]) / 3;
    u.uEnergy.value = ease(t / 1.5) * (1 - ease((t - 5) / 1.2));
    const lift = ease(t / .8) * (1 - ease((t - 4.7) / .8));
    cap.position.y = 1.14 + lift * 1.9; cap.rotation.z = lift * .35; cap.visible = lift < .97;
    spin = ease((t - .4) / 5.6) * Math.PI * 2;
    const i = t < 1 ? 0 : t < 2.2 ? 1 : t < 3.4 ? 2 : t < 4.6 ? 3 : 4;
    if (i !== brewStep) { brewStep = i; brewCb.step(i); }
    const pour = i >= 1 && i <= 3;
    stream.visible = pour;
    if (pour) {
      const bottom = u.uLow.value + (u.uHigh.value - u.uLow.value) * u.uLevel.value * .94, top = 3;
      stream.scale.y = top - bottom; stream.position.y = (top + bottom) / 2;
      stream.material.color.copy([u.uBase, u.uMid, u.uTop][i - 1].value);
    }
    if (t >= DUR) { brewT = -1; spin = 0; u.uLevel.value = 1; u.uEnergy.value = 0; cap.visible = true; cap.position.y = 1.14; cap.rotation.z = 0; stream.visible = false; const c = brewCb; brewCb = null; c.done(); }
  }
  function brew(cb){ brewCb = cb; brewStep = -1; want = 1; from = u.uLevel.value; if (still) { u.uLevel.value = 1; frame(0); cb.done(); return; } brewT = 0; }
/* chọn mùi tới đâu nước dâng tới đó, Điều chế rót nốt phần còn lại */
  function setLevel(v){ if (v !== want) { want = v; stir = 1; } if (still) { u.uLevel.value = v; frame(0); } }

  const tags = ['top', 'heart', 'base'].map(k => stage.querySelector(`.tags [data-k=${k}]`)), v = new THREE.Vector3();
  function placeTags(){
    [.66, .04, -.58].forEach((y, i) => {
      v.set(Math.max(half, .9) + .1, y, .3).project(camera);
      tags[i].style.transform = `translate(${Math.min((v.x * .5 + .5) * W, W - tags[i].offsetWidth - 8)}px,${(-v.y * .5 + .5) * H - 10}px)`;
    });
  }
  function frame(dt){
    u.uT.value += dt * (1 + u.uEnergy.value * 5); idle += dt;
    const k = 1 - Math.exp(-dt * 3.2); for (const n in goal) u[n].value.lerp(goal[n], k);
    if (brewT >= 0) brewFrame(dt);
    else { u.uLevel.value += (want - u.uLevel.value) * (1 - Math.exp(-dt * 2.6)); stir *= Math.exp(-dt * 1.3); u.uEnergy.value = stir * .3; }
    liquid.visible = u.uLevel.value > .012;
    if (drag === null) { ry += vy; vy *= Math.exp(-dt * 4); if (idle > 2.5 && Math.abs(vy) < .002) { const home = Math.round(ry / (Math.PI * 2)) * Math.PI * 2 + Math.sin(u.uT.value * .35) * .48; ry += (home - ry) * (1 - Math.exp(-dt * .8)); } }
    rig.rotation.y = ry + spin;
    placeTags(); renderer.render(scene, camera);
  }

  /* ảnh nhỏ của từng kiểu chai cho nút chọn */
  function thumbs(list){
    const w = 200, h = 240, cam = new THREE.PerspectiveCamera(20, w / h, .1, 40), hide = [fog, plinth, pool, label], old = ['uTop', 'uMid', 'uBase'].map(k => u[k].value.clone());
    u.uTop.value.set('#f3d9a4'); u.uMid.value.set('#eebf8a'); u.uBase.value.set('#dfa06c'); u.uLevel.value = .85; liquid.visible = true;
    cam.position.set(0, .55, 9.6); cam.lookAt(0, .45, 0);
    hide.forEach(o => { o.visible = false; }); scene.background = new THREE.Color('#dfe6dc'); rig.rotation.y = -.45;
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const out = {};
    list.forEach(k => { setShape(k); renderer.render(scene, cam); cv.getContext('2d').drawImage(canvas, 0, 0); out[k] = cv.toDataURL('image/jpeg', .9); });
    ['uTop', 'uMid', 'uBase'].forEach((k, i) => u[k].value.copy(old[i])); u.uLevel.value = 0;
    scene.background = null; hide.forEach(o => { o.visible = true; }); return out;
  }

  /* giọt hương thuỷ tinh cho nút Phong cách: ba lớp màu của ba tầng */
  function orbs(list){
    const S = 120, m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, s: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform vec3 a,b,c;uniform float s;${NOISE}
      void main(){float r=length(v);vec3 n=vec3(v,sqrt(max(0.,1.-r*r)));vec2 q=v*(.75+.25*r*r);
        float w=(fbm(q*2.+s)-.5)*.9;vec3 o=mix(c,b,smoothstep(-.55,-.1,q.y+w));o=mix(o,a,smoothstep(.12,.55,q.y+w));
        o*=.72+.5*smoothstep(-.9,.8,dot(n,normalize(vec3(-.4,.6,.6))));
        o+=o*.55*smoothstep(.75,0.,length(v-vec2(.3,-.45)));
        o=mix(o,vec3(1.),.5*pow(r,7.));
        o+=.9*smoothstep(.2,.05,length((v-vec2(-.36,.46))*vec2(.8,1.25)));
        gl_FragColor=vec4(o,1.);
        #include <colorspace_fragment>
      }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
    renderer.setPixelRatio(1); renderer.setSize(S, S, false);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
    x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2); x.clip();
    const out = list.map((l, i) => { ['a', 'b', 'c'].forEach((k, j) => m.uniforms[k].value.set(l[j])); m.uniforms.s.value = i * 3.1; renderer.render(sc, camera); x.drawImage(canvas, 0, 0); return cv.toDataURL(); });
    q.geometry.dispose(); m.dispose(); return out;
  }

  /* máy yếu: khung hình chậm liên tục thì tự giảm độ nét cảnh 3D */
  let raf = 0, prev = 0, wait = 0, on = true, slow = 0;
  /* lúc đứng yên chỉ vẽ khoảng 30 khung một giây cho đỡ tốn pin */
  const loop = t => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t; if (!on) return;
    wait += dt; const busy = drag !== null || brewT >= 0 || Math.abs(vy) >= .002 || stir > .02;
    if (!busy && wait < 1 / 31) return;
    frame(Math.min(.05, wait)); wait = 0;
    slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && quality > .5) { quality -= .25; slow = 0; resize(); } };
  new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(stage);
  return {
    setShape, setColors, setLevel, brew, capture, thumbs, orbs, frame,
    setName(n){ name = n; drawLabel(); },
    refreshLabel: drawLabel,
    start(){ resize(); new ResizeObserver(() => { resize(); frame(0); }).observe(stage); frame(0); if (!still) raf = requestAnimationFrame(loop); },
    paint(){ if (still) frame(0); },
  };
}
