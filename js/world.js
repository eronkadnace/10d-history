import * as THREE from '../assets/vendor/three.module.js';
import { LOCATIONS, graph, terrainHeight, riverX, distanceToRoad, findRoute, nearestDestination, constrainRiver, walkablePoint, nearestWalkablePoint } from './navigation.js';
export { LOCATIONS };
const clamp = THREE.MathUtils.clamp;
const TAU=Math.PI*2;
const angle=value=>Math.atan2(Math.sin(value),Math.cos(value));
// Store rendered-frame intervals, not update() calls or a capped simulation dt.
function frameSummary(samples){
  if(!samples.length)return {fps:0,frameTimeMs:0,low1Fps:0};
  const sorted=Array.from(samples).sort((a,b)=>b-a),slowCount=Math.max(1,Math.ceil(sorted.length*.01));
  const mean=sorted.reduce((sum,value)=>sum+value,0)/sorted.length;
  return {fps:1000/mean,frameTimeMs:mean,low1Fps:1000/(sorted.slice(0,slowCount).reduce((sum,value)=>sum+value,0)/slowCount)};
}
const materials = new Map();
function material(color) { if(!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.92,flatShading:true}));return materials.get(color); }
function mesh(geometry,color,parent,x=0,y=0,z=0) { const m=new THREE.Mesh(geometry,material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m; }
function sphere(parent,color,x,y,z,sx,sy,sz) {const m=mesh(new THREE.IcosahedronGeometry(1,1),color,parent,x,y,z);m.scale.set(sx,sy,sz);return m;}
function cylinder(parent,color,r1,r2,h,x=0,y=0,z=0,n=10) {return mesh(new THREE.CylinderGeometry(r1,r2,h,n),color,parent,x,y,z);}
function seeded(seed=41) {return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function human(color=0xb65237) {
  const g=new THREE.Group();cylinder(g,color,.25,.39,.85,0,1.02);cylinder(g,0xd4a24f,.3,.31,.1,0,.85);
  const head=new THREE.Group();head.position.y=1.7;sphere(head,0xc99369,0,0,0,.22,.26,.21);cylinder(head,0x473127,.24,.26,.12,0,.25);g.add(head);g.userData.head=head;
  g.userData.legs=[];for(const x of [-.17,.17]){const leg=new THREE.Group();leg.position.set(x,.65,0);cylinder(leg,0x483a31,.12,.12,.6,0,-.3);mesh(new THREE.BoxGeometry(.23,.13,.36),0x302b29,leg,0,-.59,.06);g.add(leg);g.userData.legs.push(leg);}
  for(const side of [-1,1]) {const arm=cylinder(g,color,.115,.13,.75,side*.36,1.12);arm.rotation.z=side*.15;sphere(g,0xc99369,side*.41,.74,0,.11,.12,.11);}
  return g;
}
function horse(color=0x815035) {
  const g=new THREE.Group();sphere(g,color,0,1.3,0,.48,.63,1.12);
  const neck=sphere(g,color,0,1.96,.83,.32,.76,.35);neck.rotation.x=-.35;
  sphere(g,color,0,2.46,1.14,.3,.32,.5);sphere(g,0x352b29,0,2.31,1.51,.25,.22,.2);
  for(const s of [-1,1]) {const ear=mesh(new THREE.ConeGeometry(.105,.36,5),color,g,s*.2,2.86,1.04);ear.rotation.x=-.2;sphere(g,0x191b19,s*.275,2.53,1.27,.035,.045,.045);}
  const legs=[];for(const x of [-.31,.31]) for(const z of [-.7,.7]) {const leg=new THREE.Group();leg.position.set(x,1.23,z);cylinder(leg,color,.115,.09,.98,0,-.48);cylinder(leg,0x302b29,.13,.15,.18,0,-1);g.add(leg);legs.push(leg);}
  for(let i=0;i<7;i++) sphere(g,0x302524,0,1.75+i*.12,.58+i*.052,.12,.18,.16);
  const tail=sphere(g,0x302524,0,1.01,-1.13,.15,.67,.17);tail.rotation.x=.3;
  sphere(g,0x763831,0,1.85,-.08,.48,.11,.48);g.userData.legs=legs;return g;
}
export class World {
  constructor(canvas,options={}) {
    this.canvas=canvas;this.callbacks=options;this.disposed=false;this.running=false;this.playing=false;this.objective=0;this.mounted=true;this.travelling=false;this.discovered=new Set();this.obstacles=[];this.flags=[];this.animals=[];this.labels=[];this.npcs=[];this.windTime={value:0};
    this.position=new THREE.Vector3(LOCATIONS[0].x,0,LOCATIONS[0].z+8);this.heading=0;this.yaw=.32;this.pitch=.38;this.cameraDistance=14;this.sensitivity=1;this.input={x:0,y:0,sprint:false};this.route=[];this.routeIndex=1;this.reducedMotion=false;this.batterySaver=false;this.quality='auto';this.presentation=null;this.exhibit=null;this.time=0;this.jumpHeight=0;this.jumpVelocity=0;this.arrived=null;this.metrics={fps:0,frameTimeMs:0,low1Fps:0,drawCalls:0,triangles:0,geometries:0,textures:0,width:0,height:0,preset:'auto',pixelRatio:1};
    this.frameSamples=[];this.frameSampleIndex=0;this.renderTime=null;this.metricElapsed=0;this.benchmark=null;this.galleryEntries=null;
    this.velocity=new THREE.Vector2();this.walkPhase=0;this.guidance='full';this.autoLevel=2;this.resolutionScale=1;this.slowSeconds=0;this.fastSeconds=0;this.raycaster=new THREE.Raycaster();
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0xe7bea0);this.scene.fog=new THREE.FogExp2(0xe7bea0,.0036);
    this.camera=new THREE.PerspectiveCamera(49,1,.2,900);this.camera.position.set(-75,20,80);
    this.scene.add(new THREE.HemisphereLight(0xffe6bd,0x646943,2.6));
    this.sun=new THREE.DirectionalLight(0xffd29a,3.2);this.sun.position.set(-90,100,-90);this.sun.castShadow=true;this.sun.shadow.mapSize.set(1024,1024);Object.assign(this.sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:280});this.sun.shadow.bias=-.0007;this.scene.add(this.sun,this.sun.target);
    this.land=new THREE.Group();this.scene.add(this.land);this.buildTerrain();this.buildRoads();this.buildVillages();this.buildNature();this.batchScenery(this.land,this.npcs);for(const npc of this.npcs){this.batchScenery(npc.userData.head);this.batchScenery(npc,[npc.userData.head]);}
    this.avatar=new THREE.Group();this.steed=horse();this.rider=human(0x205d65);this.avatar.add(this.steed,this.rider);this.scene.add(this.avatar);for(const model of [this.steed,this.rider]){for(const leg of model.userData.legs)this.batchScenery(leg);this.batchScenery(model,model.userData.legs);}
    this.trail=new THREE.Group();this.scene.add(this.trail);this.marker=new THREE.Group();cylinder(this.marker,0xe7bd64,.75,.75,.08);const gem=mesh(new THREE.OctahedronGeometry(.65),0xffd57c,this.marker,0,3.2);this.marker.userData.gem=gem;this.marker.traverse(o=>{o.castShadow=false;});this.scene.add(this.marker);
    this.museumScene=new THREE.Scene();this.museumScene.background=new THREE.Color(0x202f32);this.museumScene.add(new THREE.HemisphereLight(0xffecd1,0x44565b,3));const key=new THREE.DirectionalLight(0xffd1a0,4);key.position.set(5,8,5);this.museumScene.add(key);this.museumGroup=new THREE.Group();this.museumScene.add(this.museumGroup);cylinder(this.museumGroup,0x3f5052,2.7,2.9,.35,0,-.2);
    const captionCanvas=document.createElement('canvas');captionCanvas.width=768;captionCanvas.height=96;const captionContext=captionCanvas.getContext('2d');captionContext.font='30px sans-serif';captionContext.fillStyle='#e4cba0';captionContext.textAlign='center';captionContext.fillText('Загварчилсан дүрслэл · Эх хувийн хуулбар биш',384,55);const captionTexture=new THREE.CanvasTexture(captionCanvas);captionTexture.colorSpace=THREE.SRGBColorSpace;const caption=new THREE.Sprite(new THREE.SpriteMaterial({map:captionTexture,depthTest:false}));caption.position.set(0,-.65,0);caption.scale.set(5.8,.73,1);this.museumGroup.add(caption);
    this.exhibitModel=new THREE.Group();this.museumGroup.add(this.exhibitModel);this.exhibitYaw=.4;this.exhibitPitch=.2;this.exhibitDistance=8;
    this.gallery=false;this.galleryScene=null;this.galleryDisplays=[];this.galleryPosition=new THREE.Vector3(0,0,3);this.galleryYaw=0;this.galleryPitch=0;this.galleryTravel=[];
    this._resize=()=>this.resize();this._visibility=()=>{this.resetFrameClock();this.input={x:0,y:0,sprint:false};};this._lost=e=>{e.preventDefault();this.contextLost=true;this.resetFrameClock();this.callbacks.onContextLost?.();this.callbacks.onMetrics?.({...this.metrics,contextLost:true});};this._restored=()=>{this.contextLost=false;this.resetFrameClock();this.resize();this.callbacks.onContextRestored?.();};
    window.addEventListener('resize',this._resize);document.addEventListener('visibilitychange',this._visibility);canvas.addEventListener('webglcontextlost',this._lost);canvas.addEventListener('webglcontextrestored',this._restored);this.resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(this._resize):null;this.resizeObserver?.observe(canvas);this.setQuality('auto');this.setObjective(0);this.updateAvatar(0);this.updateCamera(1);
  }
  buildTerrain() {
    const makeTerrain=segments=>{const geometry=new THREE.PlaneGeometry(720,720,segments,segments);geometry.rotateX(-Math.PI/2);const p=geometry.attributes.position,colors=[];const c=new THREE.Color();
    for(let i=0;i<p.count;i++) {const x=p.getX(i),z=p.getZ(i);let h=terrainHeight(x,z);const river=Math.abs(x-riverX(z));if(river<7)h-=2*(1-river/7);p.setY(i,h);const tone=.5+.5*Math.sin(x*.07+z*.053)*Math.cos(z*.027);c.setHex(0x8b9855).lerp(new THREE.Color(0xb6ad68),tone*.7);colors.push(c.r,c.g,c.b);}
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();return geometry;};this.terrainGeometries=[makeTerrain(90),makeTerrain(150)];const ground=new THREE.Mesh(this.terrainGeometries[1],new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));ground.receiveShadow=true;this.ground=ground;this.land.add(ground);
    const riverVertices=[];for(let z=-350;z<350;z+=3) {const a=riverX(z),b=riverX(z+3),y=terrainHeight(a,z)-.48,ny=terrainHeight(b,z+3)-.48;riverVertices.push(a-4,y,z,a+4,y,z,b-4,ny,z+3,a+4,y,z,b+4,ny,z+3,b-4,ny,z+3);}
    const riverGeo=new THREE.BufferGeometry();riverGeo.setAttribute('position',new THREE.Float32BufferAttribute(riverVertices,3));riverGeo.computeVertexNormals();this.river=new THREE.Mesh(riverGeo,new THREE.MeshStandardMaterial({color:0x6aaba8,metalness:.35,roughness:.28,side:THREE.DoubleSide}));this.land.add(this.river);
    const rng=seeded(89);for(let i=0;i<65;i++) {const angle=i/65*TAU,range=270+rng()*65,h=20+rng()*55;const peak=mesh(new THREE.ConeGeometry(24+rng()*34,h,5),i%3===0?0x8b8e83:0xa2a28c,this.land,Math.cos(angle)*range,h*.35-7,Math.sin(angle)*range);peak.rotation.y=rng()*TAU;peak.castShadow=false;}
    const sun=mesh(new THREE.SphereGeometry(18,20,12),0xffebba,this.land,-195,120,-290);sun.material=new THREE.MeshBasicMaterial({color:0xffe4a1});
  }
  ribbon(points,width,color,offset=.09,surface=null) {
    const vertices=[];
    for(let i=1;i<points.length;i++) {const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.z-a.z);if(length<.001)continue;const nx=-(b.z-a.z)/length*width/2,nz=(b.x-a.x)/length*width/2,steps=Math.ceil(length/2);
      for(let j=0;j<steps;j++) {const t=j/steps,u=(j+1)/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,X=a.x+(b.x-a.x)*u,Z=a.z+(b.z-a.z)*u;for(const [px,pz] of [[x+nx,z+nz],[X+nx,Z+nz],[x-nx,z-nz],[x-nx,z-nz],[X+nx,Z+nz],[X-nx,Z-nz]])vertices.push(px,terrainHeight(px,pz)+offset,pz);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return new THREE.Mesh(g,surface||new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
  }
  buildRoads() {
    // Shared surfaces keep the whole road network in two scenery batches.
    const edge=new THREE.MeshBasicMaterial({color:0xb8a378,side:THREE.DoubleSide}),bed=new THREE.MeshBasicMaterial({color:0xb09b70,side:THREE.DoubleSide});
    for(const [a,b]of graph.edges){const points=[graph.nodes[a],graph.nodes[b]];this.land.add(this.ribbon(points,4.2,0xb8a378,.09,edge),this.ribbon(points,2.8,0xb09b70,.115,bed));}
  }
  sign(text,x,z) {
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#38483d';ctx.fillRect(0,0,768,128);ctx.strokeStyle='#dcc28c';ctx.lineWidth=5;ctx.strokeRect(8,8,752,112);ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff0cb';ctx.fillText(text,384,65,715);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const panel=new THREE.Mesh(new THREE.PlaneGeometry(7.2,1.2),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));panel.position.set(x,terrainHeight(x,z)+3.7,z);this.land.add(panel);for(const s of [-1,1])cylinder(this.land,0x5e4632,.09,.12,3.6,x+s*2.6,terrainHeight(x+s*2.6,z)+1.8,z);this.labels.push(panel);
  }
  ger(x,z,r=4.3,museum=false) {
    const g=new THREE.Group();g.position.set(x,terrainHeight(x,z),z);this.land.add(g);this.obstacles.push({x,z,r:r+.25});
    cylinder(g,0xeee4c9,r,r,2.9,0,1.45,0,24);cylinder(g,0x835441,r+.03,r+.03,.14,0,.35,0,24);cylinder(g,0xb17b53,r+.06,r+.06,.13,0,2.38,0,24);
    cylinder(g,0xf5e8cb,.75,r+ .45,2,0,3.85,0,24);cylinder(g,0x795443,.7,.7,.25,0,4.96,0,16);
    for(let i=0;i<12;i++){const a=i/12*TAU;const rope=cylinder(g,0xc7ad80,.027,.027,Math.hypot(r-.7,2),Math.sin(a)*(r+.7)/2,3.85,Math.cos(a)*(r+.7)/2,4);rope.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.sin(a)*(.7-r),2,Math.cos(a)*(.7-r)).normalize());}
    mesh(new THREE.BoxGeometry(1.45,2.1,.18),museum?0x2c6065:0x884d32,g,0,1.05,r);mesh(new THREE.BoxGeometry(1.08,1.8,.2),0xb5733e,g,0,.97,r+.1);for(const s of [-1,1])mesh(new THREE.BoxGeometry(.1,2.15,.25),0xf0c477,g,s*.76,1.07,r+.08);sphere(g,0xe4ba64,.34,1,r+.23,.07,.07,.06);
    if(museum){cylinder(g,0xb8985b,r+.7,r+.9,.25,0,.1,0,24);}
  }
  buildVillages() {
    for(const p of LOCATIONS) {
      const placements=[[0,-13,4.7],[-11,-15,3.3],[11,-19,3.7],[-17,-5,3],[17,-8,3.2]];
      for(const [dx,dz,r] of placements) {const x=p.x+dx,z=p.z+dz;if(distanceToRoad(x,z)>r+3&&Math.abs(x-riverX(z))>r+9)this.ger(x,z,p.id===6&&dx===0?6:r,p.id===6);}
      this.sign(p.name,p.x+8,p.z+4);
      const flag=new THREE.Group();flag.position.set(p.x-7,terrainHeight(p.x-7,p.z+3),p.z+3);cylinder(flag,0x685340,.075,.12,6,0,3);const cloth=mesh(new THREE.PlaneGeometry(2.1,1.15,7,3),0x346d8a,flag,1.05,5.1);cloth.material=new THREE.MeshStandardMaterial({color:p.id%2?0xae593d:0x35738c,side:THREE.DoubleSide,roughness:1});cloth.castShadow=false;this.flags.push(cloth);this.land.add(flag);
      const npc=human(p.id%2?0x945844:0x427a7b);npc.position.set(p.x+3,terrainHeight(p.x+3,p.z-3),p.z-3);npc.rotation.y=.7;this.land.add(npc);this.npcs.push(npc);
    }
  }
  buildNature() {
    const rng=seeded();const grassGeo=new THREE.ConeGeometry(.13,.75,3);grassGeo.translate(0,.375,0);const count=10500,grassMaterial=material(0x7c8b46).clone();grassMaterial.onBeforeCompile=shader=>{shader.uniforms.windTime=this.windTime;shader.vertexShader='uniform float windTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x += sin(windTime + instanceMatrix[3].x * .15 + instanceMatrix[3].z * .12) * position.y * position.y * .14;');};this.grass=new THREE.InstancedMesh(grassGeo,grassMaterial,count);const dummy=new THREE.Object3D();let index=0;
    while(index<count){const x=(rng()-.5)*410,z=(rng()-.5)*410;if(distanceToRoad(x,z)<3.3||Math.abs(x-riverX(z))<9||this.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1))continue;dummy.position.set(x,terrainHeight(x,z),z);dummy.rotation.set(0,rng()*TAU,(rng()-.5)*.4);dummy.scale.setScalar(.5+rng());dummy.updateMatrix();this.grass.setMatrixAt(index++,dummy.matrix);}this.grass.instanceMatrix.needsUpdate=true;this.land.add(this.grass);
    for(let i=0;i<60;i++){const x=(rng()-.5)*330,z=(rng()-.5)*330;if(distanceToRoad(x,z)<7||this.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+3))continue;const r=.5+rng()*1.3;sphere(this.land,0x929182,x,terrainHeight(x,z)+r*.25,z,r,r*.6,r*.8);this.obstacles.push({x,z,r:r*.8});}
    for(let i=0;i<24;i++){const x=-35+rng()*62,z=112+rng()*40,g=new THREE.Group();sphere(g,0xe4dbbf,0,.7,0,.43,.46,.65);sphere(g,0x635346,0,.85,.62,.22,.24,.27);for(const a of [-.25,.25])for(const b of [-.4,.4])cylinder(g,0x6a5b45,.055,.055,.48,a,.23,b,5);g.position.set(x,terrainHeight(x,z),z);g.rotation.y=rng()*TAU;this.land.add(g);this.animals.push(g);}
    for(let i=0;i<5;i++){const h=horse(i%2?0xc69a66:0x65534a);const x=-135+rng()*25,z=45+rng()*28;h.position.set(x,terrainHeight(x,z),z);h.rotation.y=rng()*TAU;this.land.add(h);}
    this.clouds=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),material(0xf6dfc7),90);
    for(let i=0;i<18;i++){const x=(rng()-.5)*650,y=67+rng()*50,z=(rng()-.5)*600,angle=rng()*TAU;for(let j=0;j<5;j++){dummy.position.set(x+Math.cos(angle)*j*8,y+Math.sin(j)*2,z-Math.sin(angle)*j*8);dummy.rotation.set(0,angle,0);dummy.scale.set(10,3+rng()*3,6);dummy.updateMatrix();this.clouds.setMatrixAt(i*5+j,dummy.matrix);}}
    this.clouds.instanceMatrix.needsUpdate=true;this.clouds.computeBoundingSphere();this.land.add(this.clouds);
  }
  batchScenery(root=this.land,excluded=[]) {
    // Bake immobile geometry by material: hundreds of crafted pieces become
    // a few dozen draw calls without losing the low-poly silhouettes.
    root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert(),batches=new Map(),sources=[];
    root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||this.flags.includes(o)||o.geometry.attributes.color)return;let parent=o.parent;while(parent&&parent!==root){if(excluded.includes(parent))return;parent=parent.parent;}const key=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow;if(!batches.has(key))batches.set(key,{material:o.material,cast:o.castShadow,receive:o.receiveShadow,objects:[]});batches.get(key).objects.push(o);sources.push(o);});
    const v=new THREE.Vector3(),normal=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
    for(const batch of batches.values()) {const positions=[],normals=[],uvs=[];for(const o of batch.objects){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,index=g.index;const transform=new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld);normalMatrix.getNormalMatrix(transform);const count=index?index.count:p.count;for(let i=0;i<count;i++){const j=index?index.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(transform);positions.push(v.x,v.y,v.z);if(n)normal.fromBufferAttribute(n,j).applyMatrix3(normalMatrix).normalize();else normal.set(0,1,0);normals.push(normal.x,normal.y,normal.z);uvs.push(uv?uv.getX(j):0,uv?uv.getY(j):0);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeBoundingSphere();const m=new THREE.Mesh(g,batch.material);m.castShadow=batch.cast&&(root!==this.land||[0xeee4c9,0xf5e8cb,0x929182].includes(batch.material.color?.getHex()));m.receiveShadow=batch.receive;root.add(m);
    }
    const geometries=new Set();for(const o of sources){o.parent.remove(o);geometries.add(o.geometry);}geometries.forEach(g=>g.dispose());
  }
  resize() {if(this.disposed)return;const rect=this.canvas.getBoundingClientRect(),w=Math.max(1,rect.width||this.canvas.clientWidth||window.innerWidth),h=Math.max(1,rect.height||this.canvas.clientHeight||window.innerHeight);const cap=this.quality==='low'?1:this.quality==='high'?2:this.quality==='medium'?1.5:(w<800?1.25:1.6);this.renderer.setPixelRatio(Math.max(.5,Math.min(window.devicePixelRatio||1,this.batterySaver?1:cap)*(this.quality==='auto'?this.resolutionScale:1)));this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.metrics.pixelRatio=this.renderer.getPixelRatio();}
  applyQuality(){const level=this.batterySaver?0:this.quality==='auto'?this.autoLevel:['low','medium','high'].indexOf(this.quality);this.renderer.shadowMap.enabled=level>0;this.grass.count=[2500,6500,10500][level];this.ground.geometry=this.terrainGeometries[level===0?0:1];this.resize();}
  setQuality(value) {this.quality=['auto','low','medium','high'].includes(value)?value:'auto';this.slowSeconds=0;this.fastSeconds=0;this.applyQuality();}
  adjustQuality(fps,seconds){
    if(this.quality!=='auto'||this.batterySaver)return;
    this.slowSeconds=fps<42?this.slowSeconds+seconds:0;this.fastSeconds=fps>56?this.fastSeconds+seconds:0;
    if(this.slowSeconds>=3){this.slowSeconds=0;this.fastSeconds=0;this.resolutionScale=Math.max(.5,this.resolutionScale-.1);this.autoLevel=Math.max(0,this.autoLevel-1);this.applyQuality();}
    else if(this.fastSeconds>=10){this.fastSeconds=0;this.resolutionScale=Math.min(1,this.resolutionScale+.05);if(this.resolutionScale>=.9)this.autoLevel=Math.min(2,this.autoLevel+1);this.applyQuality();}
  }
  setReducedMotion(value){this.reducedMotion=!!value;}
  setBatterySaver(value){this.batterySaver=!!value;this.setQuality(this.quality);}
  setSensitivity(value){this.sensitivity=clamp(Number(value)||1,.1,4);}
  setPlaying(value){this.playing=!!value;if(!value){this.setInput({x:0,y:0});this.velocity.set(0,0);}}
  setInput({x=0,y=0,sprint=false}={}) {this.input={x:clamp(Number(x)||0,-1,1),y:clamp(Number(y)||0,-1,1),sprint:!!sprint};if(Math.hypot(x,y)>.15){if(this.travelling)this.cancelTravel();if(this.gallery)this.galleryTravel=[];}}
  rotate(dx,dy){const scale=.004*this.sensitivity;if(this.exhibit!==null){this.exhibitYaw-=dx*scale;this.exhibitPitch=clamp(this.exhibitPitch+dy*scale,-.5,1.1);}else if(this.gallery){this.galleryYaw-=dx*scale;this.galleryPitch=clamp(this.galleryPitch+dy*scale,-.65,.65);this.galleryTravel=[];}else{this.yaw-=dx*scale;this.pitch=clamp(this.pitch+dy*scale,.1,1.15);}}
  zoom(delta){if(this.exhibit!==null)this.exhibitDistance=clamp(this.exhibitDistance+delta*.012,4,16);else if(!this.gallery)this.cameraDistance=clamp(this.cameraDistance+delta*.018,6,30);}
  jump(){if(this.playing&&!this.travelling&&!this.jumpHeight&&this.exhibit===null)this.jumpVelocity=6;}
  toggleHorse(){if(this.travelling)this.cancelTravel();this.mounted=!this.mounted;this.updateAvatar(0);return this.mounted;}
  setObjective(id){id=Number(id);if(!Number.isInteger(id)||!LOCATIONS[id])return;if(this.travelling)this.cancelTravel();this.objective=id;this.arrived=null;const p=LOCATIONS[id];this.marker.position.set(p.x,terrainHeight(p.x,p.z)+.2,p.z);this.refreshRoute();}
  refreshRoute(){this.route=findRoute(this.position,this.objective,this.obstacles);this.routeIndex=1;this.drawRoute();}
  clearGroup(group){
    const geometries=new Set(),mats=new Set(),textures=new Set(),shared=new Set(materials.values());
    group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);if(m.map)textures.add(m.map);}});
    group.clear();
    // Ownership is by identity, not color. Keep resources still used by another scene.
    for(const scene of [this.scene,this.museumScene,this.galleryScene])scene?.traverse(o=>{geometries.delete(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.delete(m);textures.delete(m.map);}});
    geometries.forEach(g=>g.dispose());mats.forEach(m=>{if(!shared.has(m))m.dispose();});textures.forEach(t=>t.dispose());
  }
  drawRoute(){
    this.clearGroup(this.trail);this.routeLengths=[0];this.chevrons=null;if(this.route.length<2)return;
    const underlay=new THREE.MeshBasicMaterial({color:0x54452f,side:THREE.DoubleSide,transparent:true,opacity:.78,depthWrite:false});
    const gold=new THREE.MeshBasicMaterial({color:0xe7b94f,side:THREE.DoubleSide,toneMapped:false});
    this.trail.add(this.ribbon(this.route,1.65,0x54452f,.20,underlay),this.ribbon(this.route,1.08,0xe7b94f,.225,gold));
    for(let i=1;i<this.route.length;i++)this.routeLengths.push(this.routeLengths[i-1]+Math.hypot(this.route[i].x-this.route[i-1].x,this.route[i].z-this.route[i-1].z));
    const total=this.routeLengths.at(-1);if(total<1)return;
    const geometry=new THREE.BufferGeometry();
    // A flat V points along local +Z. Static instances are legible without a
    // pulse or travelling particles, including with reduced motion enabled.
    geometry.setAttribute('position',new THREE.Float32BufferAttribute([-.42,0,-.42,0,0,.1,0,0,.48,-.42,0,-.42,0,0,.48,-.42,0,-.04,0,0,.1,.42,0,-.42,.42,0,-.04,0,0,.1,.42,0,-.04,0,0,.48],3));
    const count=Math.min(160,Math.max(1,Math.floor(total/6))),dummy=new THREE.Object3D(),normal=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3(),basis=new THREE.Matrix4();
    this.chevrons=new THREE.InstancedMesh(geometry,new THREE.MeshBasicMaterial({color:0x594323,side:THREE.DoubleSide,toneMapped:false}),count);
    for(let i=0,j=1;i<count;i++){
      const d=(i+.5)*total/count;while(j<this.routeLengths.length-1&&this.routeLengths[j]<d)j++;
      const a=this.route[j-1],b=this.route[j],t=(d-this.routeLengths[j-1])/(this.routeLengths[j]-this.routeLengths[j-1]||1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
      normal.set(terrainHeight(x-.2,z)-terrainHeight(x+.2,z),.4,terrainHeight(x,z-.2)-terrainHeight(x,z+.2)).normalize();
      forward.set(b.x-a.x,0,b.z-a.z).normalize();forward.addScaledVector(normal,-forward.dot(normal)).normalize();right.crossVectors(normal,forward).normalize();basis.makeBasis(right,normal,forward);
      dummy.position.set(x,terrainHeight(x,z)+.255,z);dummy.quaternion.setFromRotationMatrix(basis);dummy.updateMatrix();this.chevrons.setMatrixAt(i,dummy.matrix);
    }
    this.chevrons.instanceMatrix.needsUpdate=true;this.chevrons.computeBoundingSphere();this.trail.add(this.chevrons);
  }
  highlightRoute(){this.refreshRoute();this.routeHighlightUntil=this.time+5;this.trail.visible=true;}
  travel(id=this.objective){this.setObjective(id);this.refreshRoute();if(this.route.length<2)return false;this.mounted=true;this.velocity.set(0,0);this.travelling=true;this.arrived=null;this.input={x:0,y:0,sprint:false};return true;}
  cancelTravel(){this.travelling=false;this.velocity.set(0,0);}
  returnToRoute(){
    if(this.benchmark||this.gallery||this.exhibit!==null||this.presentation)return false;
    const point=nearestWalkablePoint(this.position,this.route,this.obstacles,(this.mounted?.9:.5)+.15);
    if(!point)return false;
    this.cancelTravel();this.setInput({});this.jumpHeight=0;this.jumpVelocity=0;
    this.position.set(point.x,terrainHeight(point.x,point.z),point.z);this.arrived=null;
    this.refreshRoute();this.updateAvatar(0);this.updateCamera(1);return true;
  }
  travelToScreen(clientX,clientY){
    if(this.gallery||this.exhibit!==null||this.presentation||!Number.isFinite(clientX)||!Number.isFinite(clientY))return false;
    const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height||clientX<r.left||clientX>r.right||clientY<r.top||clientY>r.bottom)return false;
    this.camera.updateMatrixWorld(true);this.ground.updateWorldMatrix(true,false);
    this.raycaster.setFromCamera(new THREE.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),this.camera);
    const hit=this.raycaster.intersectObject(this.ground,false)[0];if(!hit)return false;
    return this.travel(nearestDestination(hit.point));
  }
  setGuidance(value){if(!['full','simple','free'].includes(value))return false;this.guidance=value;this.trail.visible=value==='full';this.marker.visible=value!=='free';return true;}
  skipTravel(){const p=LOCATIONS[this.objective];this.position.set(p.x,terrainHeight(p.x,p.z),p.z);this.travelling=false;this.jumpHeight=0;this.jumpVelocity=0;this.updateAvatar(0);this.refreshRoute();this.notifyArrival();this.updateCamera(1);}
  notifyArrival(){if(this.arrived===this.objective)return;this.arrived=this.objective;this.discovered.add(this.objective);this.callbacks.onArrive?.(this.objective);}
  // Main owns keyboard/buttons; this optional method provides a direct UI hook.
  interact(){this.callbacks.onInteract?.();}
  reset(){this.cancelBenchmark();this.exitMuseum();this.hideExhibit();this.presentation=null;this.cancelTravel();this.discovered.clear();this.position.set(LOCATIONS[0].x,0,LOCATIONS[0].z+8);this.heading=0;this.yaw=.32;this.mounted=true;this.jumpHeight=0;this.jumpVelocity=0;this.setInput({});this.setObjective(0);this.updateAvatar(0);this.updateCamera(1);}
  restore(data={},exhibitsArray){
    if(!data||typeof data!=='object')return false;
    this.cancelBenchmark();this.cancelTravel();this.setInput({});this.jumpHeight=0;this.jumpVelocity=0;
    const camera=data.camera&&typeof data.camera==='object'?data.camera:{};
    if(Number.isFinite(camera.yaw))this.yaw=angle(camera.yaw);
    if(Number.isFinite(camera.pitch))this.pitch=clamp(camera.pitch,.1,1.15);
    if(Number.isFinite(camera.distance))this.cameraDistance=clamp(camera.distance,6,30);
    const heading=camera.heading??data.heading,mounted=camera.mounted??data.mounted;
    if(Number.isFinite(heading))this.heading=angle(heading);
    if(typeof mounted==='boolean')this.mounted=mounted;
    if(Number.isFinite(data.x)&&Number.isFinite(data.z)){
      const point={x:clamp(data.x,-195,125),z:clamp(data.z,-195,195)},padding=(this.mounted?.9:.5)+.15;
      const safe=walkablePoint(point,this.obstacles,padding)?point:nearestWalkablePoint(point,[],this.obstacles,padding);
      if(safe)this.position.set(safe.x,terrainHeight(safe.x,safe.z),safe.z);
    }
    this.discovered=new Set((Array.isArray(data.discovered)?data.discovered:[]).filter(id=>Number.isInteger(id)&&LOCATIONS[id]));
    if(Number.isInteger(data.objective)&&LOCATIONS[data.objective])this.setObjective(data.objective);else this.refreshRoute();
    const savedGallery=data.gallery;
    if(savedGallery&&typeof savedGallery==='object'){
      this.hideExhibit();this.exitMuseum();
      const entries=Array.isArray(exhibitsArray)?exhibitsArray:this.galleryEntries;
      if(savedGallery.active===true&&(this.galleryScene||entries)){
        this.updateCamera(1);this.enterMuseum(entries);
        if(Number.isFinite(savedGallery.x))this.galleryPosition.x=clamp(savedGallery.x,-2.5,2.5);
        if(Number.isFinite(savedGallery.z))this.galleryPosition.z=clamp(savedGallery.z,this.galleryEnd+1,5);
        if(Number.isFinite(savedGallery.yaw))this.galleryYaw=angle(savedGallery.yaw);
        if(Number.isFinite(savedGallery.pitch))this.galleryPitch=clamp(savedGallery.pitch,-.65,.65);
      }
    }
    if(data.exhibit&&typeof data.exhibit.kind==='string'){
      this.showExhibit(data.exhibit.kind);
      if(Number.isFinite(data.exhibit.yaw))this.exhibitYaw=angle(data.exhibit.yaw);
      if(Number.isFinite(data.exhibit.pitch))this.exhibitPitch=clamp(data.exhibit.pitch,-.5,1.1);
      if(Number.isFinite(data.exhibit.distance))this.exhibitDistance=clamp(data.exhibit.distance,4,16);
    }else if(data.exhibit===null)this.exhibit=null;
    this.avatar.rotation.y=this.heading;this.updateAvatar(0);this.updateCamera(1);return true;
  }
  setPresentation(enabled,progress=0,locationId=0){this.presentation=enabled?{progress:clamp(Number(progress)||0,0,1),locationId:LOCATIONS[locationId]?locationId:0}:null;}
  showExhibit(kind){if(this.gallery)this.galleryTravel=[];this.cancelTravel();this.velocity.set(0,0);this.exhibit=kind??'stone';this.clearGroup(this.exhibitModel);this.exhibitYaw=.4;this.exhibitPitch=.2;this.exhibitDistance=8;
    const g=this.exhibitModel,gold=0xc9a368,wood=0x784a31,cream=0xe6d6ad,stone=0x85877e,blue=0x35738c;g.rotation.set(0,0,0);
    const box=(w,h,d,color,x=0,y=h/2,z=0)=>mesh(new THREE.BoxGeometry(w,h,d),color,g,x,y,z);
    const rod=(a,b,r,color)=>{const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),m=cylinder(g,color,r,r,from.distanceTo(to));m.position.copy(from).add(to).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.sub(from).normalize());return m;};
    const tent=(x,z,s=1)=>{cylinder(g,cream,s,s,.9*s,x,.45*s,z,12);cylinder(g,cream,.18*s,1.12*s,.65*s,x,1.225*s,z,12);cylinder(g,wood,.17*s,.17*s,.12*s,x,1.61*s,z,8);box(.38*s,.65*s,.09*s,wood,x,.325*s,z+s);cylinder(g,wood,1.01*s,1.01*s,.06*s,x,.65*s,z,12);};
    const building=(x,z,w=1,h=1,d=1)=>{box(w,h,d,0xb39773,x,h/2,z);box(w+.12,.12,d+.12,wood,x,h+.06,z);box(w*.22,h*.55,.025,0x493e32,x,h*.275,z+d/2+.02);};
    const crate=(x,y,z,s=.8)=>{box(s,s,s,wood,x,y+s/2,z);for(const dx of [-.3,.3])box(.06,s+.04,s+.04,gold,x+dx*s,y+s/2,z);};
    // Interpretive low-poly silhouettes only. Surfaces intentionally carry no invented inscriptions.
    switch(String(kind??'stone').toLowerCase()){
      case 'stone':{const m=sphere(g,stone,0,1.3,0,.85,1.35,.6);m.rotation.z=-.12;sphere(g,0x999b8b,.28,.2,.1,1,.25,.8);break;}
      case 'ger':tent(0,0,1.35);break;
      case 'horse':g.add(horse());break;
      case 'bow':{const arc=mesh(new THREE.TorusGeometry(1.2,.065,5,20,Math.PI),wood,g,0,1.5);arc.rotation.z=-Math.PI/2;rod([0,.3,0],[0,2.7,0],.012,cream);box(.16,.42,.16,0x49372d,1.19,1.5);break;}
      case 'arrow':{rod([0,.25,0],[0,2.9,0],.035,wood);mesh(new THREE.ConeGeometry(.16,.4,4),stone,g,0,3.1);for(const a of [0,Math.PI/2]){const f=box(.4,.5,.035,cream,0,.65);f.rotation.y=a;}break;}
      case 'banner':{cylinder(g,wood,.055,.07,3.4,0,1.7);rod([-.8,3.1,0],[.8,3.1,0],.045,gold);box(1.5,1.55,.04,blue,0,2.3);for(const x of [-.6,0,.6]){const tassel=mesh(new THREE.ConeGeometry(.13,.45,5),gold,g,x,1.32);tassel.rotation.z=Math.PI;}mesh(new THREE.ConeGeometry(.13,.35,5),gold,g,0,3.5);break;}
      case 'tablets':{for(let i=0;i<5;i++){const slab=box(.48,1.9,.18,i%2?0x9b6944:wood,(i-2)*.5,1.1);slab.rotation.z=(i-2)*.035;}for(const y of [.55,1.65])rod([-1.25,y,.12],[1.25,y,.12],.025,cream);break;}
      case 'scroll':{box(1.8,2,.035,cream,0,1.4);for(const y of [.4,2.4]){const roll=cylinder(g,cream,.15,.15,2.1,0,y);roll.rotation.z=Math.PI/2;rod([-1.18,y,0],[1.18,y,0],.04,wood);}break;}
      case 'paiza':{box(.88,1.65,.13,gold,0,1.18);const top=cylinder(g,gold,.44,.44,.13,0,2);top.rotation.x=Math.PI/2;const loop=mesh(new THREE.TorusGeometry(.18,.035,5,12),wood,g,0,2.5);rod([0,2.15,0],[0,2.34,0],.035,wood);box(.62,.06,.02,wood,0,.58,.08);break;}
      case 'station':{building(-.65,-.45,1.25,.85,1);tent(1,-.6,.65);for(const x of [-1.5,0])cylinder(g,wood,.035,.035,.9,x,.45,1);rod([-1.5,.75,1],[0,.75,1],.04,wood);const h=horse();h.scale.setScalar(.42);h.position.set(.8,0,1);g.add(h);break;}
      case 'city':{box(3.6,.12,3,stone,0,.06);for(const x of [-1.6,1.6]){box(.22,.7,2.8,0xb39773,x,.47);for(const z of [-1.3,1.3]){box(.5,1.15,.5,0xa18a6b,x,.65,z);for(const dx of [-.17,.17])box(.14,.18,.5,stone,x+dx,1.31,z);}}box(3.2,.7,.2,0xb39773,0,.47,-1.3);for(const x of [-1.1,1.1])box(1,.7,.2,0xb39773,x,.47,1.3);building(0,-.35,1.2,1.3,1);break;}
      case 'cargo':{crate(-.55,0,0,1);crate(.55,0,.3,.8);crate(-.55,1,0,.65);for(const x of [.55,1.2])sphere(g,cream,x,.4,-.65,.35,.45,.35);break;}
      case 'tablet':{const slab=box(1.6,2.1,.32,0x967e62,0,1.1);slab.rotation.z=.06;box(1.8,.18,.7,stone,0,.09);break;}
      case 'ruins':{box(3.2,.13,2.6,0x9a977d,0,.065);for(let i=0;i<5;i++)for(let j=0;j<(i<2?3:1);j++)box(.48,.3,.42,stone,-1+i*.5,.28+j*.31,-.7);cylinder(g,stone,.24,.3,1.5,-1, .88,.7,7);cylinder(g,stone,.23,.3,.65,1,.45,-.6,7);for(let i=0;i<5;i++){const rubble=box(.42,.25,.35,stone,-.6+i*.38,.25,.5+Math.sin(i)*.45);rubble.rotation.y=i;}break;}
      case 'clothing':{cylinder(g,0x346c77,.48,.8,1.9,0,1.25,0,8);for(const s of [-1,1])rod([s*.4,2,0],[s*1.1,1.4,0],.22,0x346c77);cylinder(g,gold,.6,.62,.12,0,1.2,0,8);rod([-.3,2.2,.38],[.35,1.3,.55],.04,gold);cylinder(g,cream,.23,.23,.16,0,2.25,0,8);break;}
      case 'saddle':{box(1.5,.1,1.8,0xa04d38,0,.45);sphere(g,wood,0,.65,0,.68,.22,.68);for(const z of [-.6,.6]){const arch=mesh(new THREE.TorusGeometry(.55,.14,5,12,Math.PI),wood,g,0,.7,z);arch.scale.y=.75;}for(const x of [-.85,.85]){rod([x*.65,.65,0],[x,.2,0],.04,wood);mesh(new THREE.TorusGeometry(.2,.035,5,10),gold,g,x,.2,0);}break;}
      case 'coins':{for(let i=0;i<12;i++){const x=(i%4-1.5)*.55,z=(Math.floor(i/4)-1)*.6;cylinder(g,i%3?gold:0xaeb4ae,.24,.24,.06,x,.12+(i%3)*.06,z,12);const rim=mesh(new THREE.TorusGeometry(.18,.015,4,12),wood,g,x,.155+(i%3)*.06,z);rim.rotation.x=Math.PI/2;}for(let i=0;i<5;i++)cylinder(g,gold,.24,.24,.065,.7,.15+i*.07,.85,12);break;}
      case 'instrument':{cylinder(g,wood,.38,.58,1.05,0,.75,0,4);box(.54,.82,.025,cream,0,.77,.4);rod([0,1.2,0],[0,2.95,0],.07,wood);sphere(g,wood,0,3.08,.05,.14,.23,.16);sphere(g,wood,0,3.12,.22,.11,.12,.21);for(const x of [-.07,.07])rod([x,.4,.43],[x,2.9,.12],.009,cream);rod([.7,.35,.25],[.9,2.6,.25],.035,wood);rod([.65,.35,.25],[.85,2.6,.25],.01,cream);break;}
      case 'silk':{for(let i=0;i<3;i++){box(1.7,.18,1.15,[blue,0xa64d4a,gold][i],0,.2+i*.2);for(const x of [-.65,.65])box(.05,.015,1.16,cream,x,.297+i*.2);}const roll=cylinder(g,0xa64d4a,.26,.26,1.8,0,1);roll.rotation.z=Math.PI/2;break;}
      case 'porcelain':{const profile=[[0,0],[.48,0],[.5,.15],[.73,.65],[.65,1.2],[.28,1.6],[.26,1.95],[.38,2.05],[.3,2.05],[.19,1.92]];mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),16),0xeceadd,g);for(const y of [.3,1.15])cylinder(g,blue,y<1?.6:.68,y<1?.58:.7,.08,0,y,0,16);break;}
      case 'settlement':{box(3.5,.1,2.7,0x9a986e,0,.05);tent(-.85,-.5,.65);tent(.8,-.55,.8);tent(-.1,.85,.5);for(let i=0;i<5;i++){const a=i/5*TAU;sphere(g,stone,1+Math.cos(a)*.2,.18,.8+Math.sin(a)*.2,.1,.08,.1);}break;}
      case 'map':{box(3,.07,2.2,cream,0,.18);const points=[[-1.1,.23,.7],[-.5,.23,.1],[.3,.23,.35],[1,.23,-.7]];for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.025,wood);for(const p of points)cylinder(g,0xa64d4a,.07,.07,.03,...p,8);for(const x of [-.9,-.5,-.1])mesh(new THREE.ConeGeometry(.2,.3,4),stone,g,x,.36,-.65);rod([.65,.24,1],[.8,.24,.2],.035,blue);break;}
      default:box(1,.12,1,stone,0,.06); // Unknown IDs remain neutral, never an unrelated artifact.
    }
  }
  buildMuseum(exhibitsArray){
    // The supplied order is the interaction index; duplicate kinds still get their own display.
    const entries=Array.isArray(exhibitsArray)?exhibitsArray:[];this.galleryEntries=entries.slice();this.galleryDisplays=[];
    this.galleryScene=new THREE.Scene();this.galleryScene.background=new THREE.Color(0x202c30);
    const room=new THREE.Group();this.galleryScene.add(room);
    this.galleryEnd=-Math.max(1,Math.ceil(entries.length/2))*6-2;
    const length=6-this.galleryEnd,center=(6+this.galleryEnd)/2;
    mesh(new THREE.BoxGeometry(14,.3,length),0x797b70,room,0,-.15,center);
    mesh(new THREE.BoxGeometry(14,.25,length),0x28383b,room,0,6.1,center);
    for(const x of [-7,7])mesh(new THREE.BoxGeometry(.3,6,length),0x34494b,room,x,3,center);
    for(const z of [6,this.galleryEnd])mesh(new THREE.BoxGeometry(14,6,.3),0x34494b,room,0,3,z);
    mesh(new THREE.BoxGeometry(4.5,.015,length-1),0x526462,room,0,.012,center);
    this.galleryScene.add(new THREE.HemisphereLight(0xffeed7,0x47585b,2.5));
    const key=new THREE.DirectionalLight(0xffddb0,2);key.position.set(0,6,3);this.galleryScene.add(key);
    const label=(text,x,y,z,angle,width=3.5)=>{
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#203537';ctx.fillRect(0,0,768,128);ctx.fillStyle='#f2d9a4';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,64,720);
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
      const panel=new THREE.Mesh(new THREE.PlaneGeometry(width,width/6),new THREE.MeshBasicMaterial({map:texture}));panel.position.set(x,y,z);panel.rotation.y=angle;this.galleryScene.add(panel);
    };
    label('МУЗЕЙ · Түүхийн өв',0,3.6,this.galleryEnd+.2,0,6);
    label('Загварчилсан дүрслэл · Эх хувийн хуулбар биш',0,2.7,this.galleryEnd+.2,0,6);
    label('ГАРАХ',0,2.8,5.8,Math.PI,3);
    this.clearGroup(this.exhibitModel);
    entries.forEach((entry,index)=>{
      const side=index%2?1:-1,x=side*4.8,z=-Math.floor(index/2)*6-2;
      const display=new THREE.Group();room.add(display);display.position.set(x,0,z);
      cylinder(display,0x243b40,1.7,1.85,.8,0,.4,0,24);
      cylinder(display,0xd0ad6d,1.73,1.73,.06,0,.83,0,24);
      this.showExhibit(typeof entry==='string'?entry:entry?.kind);
      const model=new THREE.Group();while(this.exhibitModel.children.length)model.add(this.exhibitModel.children[0]);
      const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),mid=bounds.getCenter(new THREE.Vector3());
      const scale=Math.min(1,2.9/Math.max(size.x,size.z,.01),3.3/Math.max(size.y,.01));
      model.scale.setScalar(scale);model.position.set(-mid.x*scale,.87-bounds.min.y*scale,-mid.z*scale);model.rotation.y=-side*Math.PI/2;model.position.applyAxisAngle(new THREE.Vector3(0,1,0),model.rotation.y);display.add(model);
      // Warm ceiling fixtures and pools of light, without 23 expensive shadow maps.
      cylinder(room,0xe8c68b,.38,.38,.1,x,5.8,z,12);
      const light=new THREE.SpotLight(0xffdda6,18,8,Math.PI/5,.7,1);light.position.set(x,5.65,z);light.target.position.set(x,0,z);this.galleryScene.add(light,light.target);
      label(`${String(index+1).padStart(2,'0')} · ${entry?.name||'Үзмэр'}`,x-side*1.5,1.05,z,-side*Math.PI/2,1.6);
      const marker=mesh(new THREE.RingGeometry(.22,.3,20),0xd0ad6d,room,side*2.3,.035,z);marker.rotation.x=-Math.PI/2;
      this.galleryDisplays.push({index,x,z,stop:new THREE.Vector3(side*2.3,0,z),yaw:-side*Math.PI/2});
    });
    // Gallery models are static; inspection builds its own movable copy. Bake
    // their existing materials with the room, retaining every triangle and label.
    // Interaction uses galleryDisplays coordinates, not individual model meshes.
    this.exhibit=null;this.batchScenery(room);
  }
  enterMuseum(exhibitsArray){
    if(this.gallery)return true;
    this.galleryReturn={position:this.camera.position.clone(),quaternion:this.camera.quaternion.clone()};
    this.cancelTravel();this.setInput({});this.hideExhibit();
    if(!this.galleryScene)this.buildMuseum(exhibitsArray);
    this.exhibit=null;this.gallery=true;this.galleryTravel=[];this.galleryPosition.set(0,0,3);this.galleryYaw=0;this.galleryPitch=0;this.updateCamera(1);return true;
  }
  exitMuseum(){
    if(!this.gallery)return false;
    this.gallery=false;this.galleryTravel=[];this.exhibit=null;this.setInput({});this.velocity.set(0,0);
    if(this.galleryReturn){this.camera.position.copy(this.galleryReturn.position);this.camera.quaternion.copy(this.galleryReturn.quaternion);this.galleryReturn=null;}else this.updateCamera(1);
    return true;
  }
  nextMuseumExhibit(index){
    if(!this.gallery||!Number.isInteger(index)||!this.galleryDisplays[index])return false;
    const display=this.galleryDisplays[index];this.exhibit=null;this.setInput({});
    this.galleryTravel=[new THREE.Vector3(0,0,this.galleryPosition.z),new THREE.Vector3(0,0,display.z),display.stop.clone()];this.galleryTargetYaw=display.yaw;
    if(this.reducedMotion){this.galleryPosition.copy(display.stop);this.galleryYaw=display.yaw;this.galleryPitch=0;this.galleryTravel=[];this.updateCamera(1);}return true;
  }
  museumState(){
    let nearest=-1,distance=Infinity;
    if(this.gallery)for(const display of this.galleryDisplays){const d=Math.hypot(display.x-this.galleryPosition.x,display.z-this.galleryPosition.z);if(d<distance){distance=d;nearest=display.index;}}
    return {active:this.gallery,nearest,distance};
  }
  updateMuseum(dt){
    if(this.playing&&this.exhibit===null){
      if(this.galleryTravel.length){
        let remaining=dt*7;
        while(remaining>0&&this.galleryTravel.length){const delta=this.galleryTravel[0].clone().sub(this.galleryPosition),distance=delta.length(),step=Math.min(remaining,distance);if(distance)this.galleryPosition.addScaledVector(delta,step/distance);remaining-=step;if(distance<=step)this.galleryTravel.shift();}
        const turn=Math.atan2(Math.sin(this.galleryTargetYaw-this.galleryYaw),Math.cos(this.galleryTargetYaw-this.galleryYaw));this.galleryYaw+=turn*(1-Math.exp(-dt*5));this.galleryPitch*=Math.exp(-dt*5);
        if(!this.galleryTravel.length)this.galleryYaw=this.galleryTargetYaw;
      }else{
        const {x,y,sprint}=this.input,n=Math.max(1,Math.hypot(x,y)),pace=(sprint?5:3)*dt/n;
        this.galleryPosition.x=clamp(this.galleryPosition.x+(x*Math.cos(this.galleryYaw)+y*Math.sin(this.galleryYaw))*pace,-2.5,2.5);
        this.galleryPosition.z=clamp(this.galleryPosition.z+(-x*Math.sin(this.galleryYaw)+y*Math.cos(this.galleryYaw))*pace,this.galleryEnd+1,5);
      }
    }
    this.updateCamera(dt);
  }
  hideExhibit(){this.exhibit=null;this.updateCamera(1);}
  move(dx,dz){const x=clamp(this.position.x+dx,-195,125),z=clamp(this.position.z+dz,-195,195);let px=x,pz=z;for(let pass=0;pass<2;pass++)for(const o of this.obstacles){const vx=px-o.x,vz=pz-o.z,d=Math.hypot(vx,vz),r=o.r+(this.mounted?.9:.5);if(d<r){px=o.x+(d?vx/d:1)*r;pz=o.z+(d?vz/d:0)*r;}}const safe=constrainRiver(this.position,{x:px,z:pz},this.mounted?.9:.5);this.position.x=clamp(safe.x,-195,125);this.position.z=clamp(safe.z,-195,195);}
  updateAvatar(dt,speed=0){this.position.y=terrainHeight(this.position.x,this.position.z);this.avatar.position.copy(this.position);this.avatar.position.y+=this.jumpHeight;const turn=Math.atan2(Math.sin(this.heading-this.avatar.rotation.y),Math.cos(this.heading-this.avatar.rotation.y));this.avatar.rotation.y+=turn*(1-Math.exp(-dt*10));this.steed.visible=this.mounted;this.rider.position.set(0,this.mounted?1.45:0,this.mounted?-.1:0);this.rider.scale.setScalar(this.mounted?.84:1);this.walkPhase+=dt*speed*(this.mounted?1.6:2.7);const amplitude=this.reducedMotion?0:Math.min(1,speed/(this.mounted?5:2));this.steed.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(this.walkPhase+(i===0||i===3?0:Math.PI))*amplitude*.42);this.rider.userData.legs.forEach((l,i)=>l.rotation.x=this.mounted?0:Math.sin(this.walkPhase+i*Math.PI)*amplitude*.55);this.rider.rotation.z=Math.sin(this.walkPhase)*amplitude*.025;}
  updateCamera(dt){if(this.exhibit!==null){const d=this.exhibitDistance;this.camera.position.set(Math.sin(this.exhibitYaw)*d,1.5+Math.sin(this.exhibitPitch)*d,Math.cos(this.exhibitYaw)*d);this.camera.lookAt(0,1.5,0);return;}
    if(this.gallery){
      this.camera.position.set(clamp(this.galleryPosition.x,-2.5,2.5),1.65,clamp(this.galleryPosition.z,this.galleryEnd+1,5));
      this.camera.lookAt(this.camera.position.x-Math.sin(this.galleryYaw)*Math.cos(this.galleryPitch),1.65-Math.sin(this.galleryPitch),this.camera.position.z-Math.cos(this.galleryYaw)*Math.cos(this.galleryPitch));return;
    }
    const target=this.position.clone().add(new THREE.Vector3(0,this.mounted?2.1:1.5,0));let desired;
    if(this.presentation){const p=LOCATIONS[this.presentation.locationId],angle=this.presentation.progress*TAU+.2+(this.reducedMotion?0:this.time*.025);target.set(p.x,terrainHeight(p.x,p.z)+2,p.z-8);const d=29+Math.sin(this.presentation.progress*Math.PI)*16;desired=new THREE.Vector3(target.x+Math.sin(angle)*d,target.y+15,target.z+Math.cos(angle)*d);}
    else {desired=new THREE.Vector3(target.x+Math.sin(this.yaw)*this.cameraDistance*Math.cos(this.pitch),target.y+Math.sin(this.pitch)*this.cameraDistance,target.z+Math.cos(this.yaw)*this.cameraDistance);}
    // Shorten the camera boom before crossing a ger, and stay above terrain.
    const ray=desired.clone().sub(target),length=ray.length();for(let t=1;t<length;t+=.6){const p=target.clone().addScaledVector(ray,t/length);if(p.y<terrainHeight(p.x,p.z)+.7||this.obstacles.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+.6&&p.y<terrainHeight(o.x,o.z)+5.4)){desired.copy(target).addScaledVector(ray,Math.max(.1,(t-.8)/length));break;}}
    desired.y=Math.max(desired.y,terrainHeight(desired.x,desired.z)+1);this.camera.position.lerp(desired,dt>=1?1:1-Math.exp(-dt*7));this.camera.lookAt(target);
  }
  update(dt){this.time+=dt;if(this.benchmark){this.updateBenchmark(dt);return;}this.trail.visible=this.guidance==='full'||this.routeHighlightUntil>this.time;if(this.gallery){this.updateMuseum(dt);return;}let speed=0;
    if(this.playing&&this.exhibit===null&&!this.presentation){
      if(this.travelling){let remaining=dt*13;speed=13;while(remaining>0&&this.routeIndex<this.route.length){const p=this.route[this.routeIndex],dx=p.x-this.position.x,dz=p.z-this.position.z,d=Math.hypot(dx,dz);if(d<.12){this.routeIndex++;continue;}const step=Math.min(d,remaining);this.heading=Math.atan2(dx,dz);this.move(dx/d*step,dz/d*step);remaining-=step;if(step===d)this.routeIndex++;}if(this.routeIndex>=this.route.length){this.travelling=false;this.notifyArrival();}}
      else {const x=this.input.x,y=this.input.y,n=Math.hypot(x,y),desired=new THREE.Vector2();if(n>.03){const pace=(this.mounted?9:4.3)*(this.input.sprint?1.65:1)*Math.min(1,n);desired.set((x*Math.cos(this.yaw)+y*Math.sin(this.yaw))/n*pace,(-x*Math.sin(this.yaw)+y*Math.cos(this.yaw))/n*pace);}this.velocity.lerp(desired,1-Math.exp(-dt*(n>.03?5:8)));if(this.velocity.length()<.015)this.velocity.set(0,0);const before=this.position.clone();this.move(this.velocity.x*dt,this.velocity.y*dt);speed=dt?Math.hypot(this.position.x-before.x,this.position.z-before.z)/dt:0;if(speed>.02)this.heading=Math.atan2(this.position.x-before.x,this.position.z-before.z);}
      if(this.jumpVelocity||this.jumpHeight){this.jumpVelocity-=15*dt;this.jumpHeight=Math.max(0,this.jumpHeight+this.jumpVelocity*dt);if(this.jumpHeight===0)this.jumpVelocity=0;}
      const p=LOCATIONS[this.objective];if(!this.travelling&&Math.hypot(this.position.x-p.x,this.position.z-p.z)<4)this.notifyArrival();
      if(!this.travelling&&speed&&this.time-(this.lastRouteTime||0)>2){this.refreshRoute();this.lastRouteTime=this.time;}
    }
    this.updateAvatar(dt,speed);this.updateCamera(dt);this.sun.position.set(this.position.x-70,100,this.position.z-65);this.sun.target.position.copy(this.position);
    this.updateAmbient();
  }
  updateAmbient(){
    if(this.time>=this.lastAmbientTime&&this.time-this.lastAmbientTime<1/30)return;this.lastAmbientTime=this.time;
    this.windTime.value=this.reducedMotion?0:this.time*1.5;
    if(this.chevrons&&!this.reducedMotion)this.chevrons.material.color.setHSL(.105,.4,.25+Math.sin(this.time*2)*.035);
    for(let i=0;i<this.npcs.length;i++){const npc=this.npcs[i],dx=this.position.x-npc.position.x,dz=this.position.z-npc.position.z,distance=Math.hypot(dx,dz);npc.visible=distance<90;if(!npc.visible)continue;if(distance<14){const target=Math.atan2(dx,dz);npc.rotation.y+=Math.atan2(Math.sin(target-npc.rotation.y),Math.cos(target-npc.rotation.y))*.12;}npc.userData.head.rotation.x=this.reducedMotion?0:Math.sin(this.time*.8+i)*.04;}
    if(!this.reducedMotion){this.marker.userData.gem.rotation.y=this.time*.8;this.marker.userData.gem.position.y=3.2+Math.sin(this.time*2)*.2;for(const flag of this.flags){const a=flag.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(this.time*3+a.getX(i)*2)*.14*(a.getX(i)+1.05));a.needsUpdate=true;flag.geometry.computeVertexNormals();}this.clouds.rotation.y=this.time*.0005;}
  }
  resetFrameClock(){this.lastTime=0;this.renderTime=null;this.metricElapsed=0;this.metricCount=0;this.frameSamples=[];this.frameSampleIndex=0;}
  performancePreset(){return {preset:this.quality,effectivePreset:['low','medium','high'][this.batterySaver?0:this.quality==='auto'?this.autoLevel:['low','medium','high'].indexOf(this.quality)],pixelRatio:this.renderer.getPixelRatio(),resolutionScale:this.resolutionScale,batterySaver:this.batterySaver,reducedMotion:this.reducedMotion};}
  readMetrics(){
    const info=this.renderer.info,heap=performance.memory?.usedJSHeapSize;
    return {...frameSummary(this.frameSamples),drawCalls:info.render.calls,triangles:info.render.triangles,geometries:info.memory.geometries,textures:info.memory.textures,width:this.canvas.width,height:this.canvas.height,...this.performancePreset(),...(Number.isFinite(heap)?{heapBytes:heap}:{})};
  }
  recordRenderedFrame(now){
    const benchmark=this.benchmark;
    if(benchmark){
      benchmark.scenes.add(this.gallery?'gallery':'outdoor');
      benchmark.maxDrawCalls=Math.max(benchmark.maxDrawCalls,this.renderer.info.render.calls);benchmark.maxTriangles=Math.max(benchmark.maxTriangles,this.renderer.info.render.triangles);
      const preset={...this.performancePreset(),width:this.canvas.width,height:this.canvas.height},key=JSON.stringify(preset);
      if(!benchmark.presets.has(key)&&benchmark.presets.size<128)benchmark.presets.set(key,preset);
    }
    const interval=this.renderTime===null?null:now-this.renderTime;this.renderTime=now;
    if(!(interval>0))return; // First render after start, visibility or context reset is not a sample.
    if(this.frameSamples.length<600)this.frameSamples.push(interval);else {this.frameSamples[this.frameSampleIndex]=interval;this.frameSampleIndex=(this.frameSampleIndex+1)%600;}
    this.metricElapsed+=interval;this.metricCount++;
    if(benchmark){
      if(benchmark.samples.length<60000)benchmark.samples.push(interval);else {benchmark.samples[benchmark.sampleIndex]=interval;benchmark.sampleIndex=(benchmark.sampleIndex+1)%60000;}
      benchmark.intervalCount++;benchmark.totalMs+=interval;benchmark.elapsed+=interval/1000;
    }
    if(this.metricElapsed>=750){
      this.metrics=this.readMetrics();
      this.adjustQuality(this.metricCount*1000/this.metricElapsed,this.metricElapsed/1000);
      this.metricElapsed=0;this.metricCount=0;this.callbacks.onMetrics?.({...this.metrics});
    }
    if(benchmark&&this.benchmark===benchmark){
      if(benchmark.elapsed>=benchmark.duration)this.finishBenchmark();
      else if(benchmark.elapsed-benchmark.lastProgress>=.25){benchmark.lastProgress=benchmark.elapsed;this.callbacks.onBenchmarkProgress?.({elapsed:benchmark.elapsed,duration:benchmark.duration});}
    }
  }
  startBenchmark(exhibitsArray){
    if(this.disposed||this.contextLost||this.benchmark)return false;
    const snapshot={state:this.getState(),cameraPosition:this.camera.position.clone(),cameraQuaternion:this.camera.quaternion.clone(),position:this.position.clone(),avatarRotation:this.avatar.rotation.y,playing:this.playing,running:this.running,travelling:this.travelling,route:this.route.map(p=>({...p})),routeIndex:this.routeIndex,velocity:this.velocity.clone(),input:{...this.input},presentation:this.presentation?{...this.presentation}:null,arrived:this.arrived,time:this.time,walkPhase:this.walkPhase,jumpHeight:this.jumpHeight,jumpVelocity:this.jumpVelocity,lastRouteTime:this.lastRouteTime,routeHighlightUntil:this.routeHighlightUntil,galleryTravel:this.galleryTravel.map(p=>p.clone()),galleryTargetYaw:this.galleryTargetYaw,galleryReturn:this.galleryReturn?{position:this.galleryReturn.position.clone(),quaternion:this.galleryReturn.quaternion.clone()}:null,quality:this.quality,autoLevel:this.autoLevel,resolutionScale:this.resolutionScale,batterySaver:this.batterySaver,reducedMotion:this.reducedMotion,slowSeconds:this.slowSeconds,fastSeconds:this.fastSeconds};
    const entries=Array.isArray(exhibitsArray)?exhibitsArray:this.galleryEntries;
    if(!this.galleryScene&&entries?.length)this.buildMuseum(entries);
    const path=[{x:LOCATIONS[0].x,z:LOCATIONS[0].z}];
    for(let i=1;i<LOCATIONS.length;i++)path.push(...findRoute(LOCATIONS[i-1],i,this.obstacles).slice(1));
    const lengths=[0];for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
    this.benchmark={snapshot,duration:60,elapsed:0,lastProgress:0,samples:[],sampleIndex:0,intervalCount:0,totalMs:0,maxDrawCalls:0,maxTriangles:0,presets:new Map(),scenes:new Set(),hasGallery:!!this.galleryScene&&this.galleryDisplays.length>0,path,lengths,viewport:{width:this.canvas.clientWidth,height:this.canvas.clientHeight,devicePixelRatio:window.devicePixelRatio||1}};
    this.cancelTravel();this.setInput({});this.presentation=null;this.exhibit=null;this.gallery=false;this.jumpHeight=0;this.jumpVelocity=0;
    this.resetFrameClock();this.updateBenchmark();this.start();this.callbacks.onBenchmarkProgress?.({elapsed:0,duration:60});return true;
  }
  updateBenchmark(dt=0){
    const b=this.benchmark,outdoorDuration=b.hasGallery?48:60,t=clamp(b.elapsed/outdoorDuration,0,1);
    this.presentation=null;this.exhibit=null;this.gallery=b.hasGallery&&b.elapsed>=outdoorDuration;
    if(this.gallery){
      const progress=clamp((b.elapsed-outdoorDuration)/(b.duration-outdoorDuration),0,1);
      if(this.reducedMotion){const shot=Math.min(2,Math.floor(progress*3)),display=this.galleryDisplays[Math.round(shot*(this.galleryDisplays.length-1)/2)];this.galleryPosition.copy(display.stop);this.galleryYaw=display.yaw;}
      else {this.galleryPosition.set(0,0,3+(this.galleryEnd-1)*progress);this.galleryYaw=Math.sin(progress*TAU*2)*1.05;}
      this.galleryPitch=0;this.updateCamera(1);return;
    }
    if(this.reducedMotion){const p=LOCATIONS[Math.min(LOCATIONS.length-1,Math.floor(t*LOCATIONS.length))];this.position.set(p.x,terrainHeight(p.x,p.z),p.z);this.yaw=.45;}
    else {
      const distance=t*b.lengths.at(-1);let i=1;while(i<b.lengths.length-1&&b.lengths[i]<distance)i++;
      const a=b.path[i-1],p=b.path[i]||a,u=(distance-b.lengths[i-1])/(b.lengths[i]-b.lengths[i-1]||1);
      this.position.set(a.x+(p.x-a.x)*u,0,a.z+(p.z-a.z)*u);this.heading=Math.atan2(p.x-a.x,p.z-a.z);this.yaw=.45+b.elapsed*.045;
    }
    this.pitch=.42;this.cameraDistance=23;this.updateAvatar(dt,this.reducedMotion?0:b.lengths.at(-1)/outdoorDuration);this.avatar.rotation.y=this.heading;this.updateCamera(1);this.sun.position.set(this.position.x-70,100,this.position.z-65);this.sun.target.position.copy(this.position);this.updateAmbient();
  }
  cancelBenchmark(){if(!this.benchmark)return false;this.finishBenchmark(true);return true;}
  finishBenchmark(cancelled=false){
    const b=this.benchmark;if(!b)return null;
    const stats=frameSummary(b.samples),report={duration:b.duration,elapsed:b.elapsed,cancelled,sampleCount:b.samples.length,renderedFrameIntervals:b.intervalCount,avgFps:b.totalMs?b.intervalCount*1000/b.totalMs:0,low1Fps:stats.low1Fps,avgFrameTimeMs:b.intervalCount?b.totalMs/b.intervalCount:0,maxDrawCalls:b.maxDrawCalls,maxTriangles:b.maxTriangles,sampleCapacity:60000,samplesTruncated:b.intervalCount>b.samples.length,low1SamplePolicy:'Хадгалагдсан зурагдсан кадрын интервалуудын хамгийн удаан 1 хувь (дээд хязгаар 60000)',userAgent:navigator.userAgent,viewport:b.viewport,presets:[...b.presets.values()],scenes:[...b.scenes]};
    this.benchmark=null;const s=b.snapshot;
    this.presentation=null;this.restore(s.state);this.position.copy(s.position);
    for(const key of ['playing','travelling','routeIndex','arrived','time','walkPhase','jumpHeight','jumpVelocity','lastRouteTime','routeHighlightUntil','galleryTargetYaw','quality','autoLevel','resolutionScale','batterySaver','reducedMotion','slowSeconds','fastSeconds'])this[key]=s[key];
    this.yaw=s.state.camera.yaw;this.pitch=s.state.camera.pitch;this.cameraDistance=s.state.camera.distance;this.heading=s.state.camera.heading;this.mounted=s.state.camera.mounted;
    this.route=s.route;this.drawRoute();this.setGuidance(s.state.guidance);this.trail.visible=this.guidance==='full'||this.routeHighlightUntil>this.time;this.input=s.input;this.velocity.copy(s.velocity);this.presentation=s.presentation;this.galleryTravel=s.galleryTravel;this.galleryReturn=s.galleryReturn;
    this.updateAvatar(0);this.avatar.rotation.y=s.avatarRotation;this.camera.position.copy(s.cameraPosition);this.camera.quaternion.copy(s.cameraQuaternion);this.sun.position.set(this.position.x-70,100,this.position.z-65);this.sun.target.position.copy(this.position);
    this.updateAmbient();this.applyQuality();this.resetFrameClock();if(!s.running){this.running=false;cancelAnimationFrame(this.frameId);}
    // Cancellation restores silently; only a completed 60-visible-second run is a result.
    if(!cancelled){this.callbacks.onBenchmarkProgress?.({elapsed:60,duration:60});this.callbacks.onBenchmarkComplete?.(report);}return report;
  }
  start(){
    if(this.running||this.disposed)return;this.running=true;this.resetFrameClock();
    const frame=now=>{
      if(this.disposed||!this.running)return;this.frameId=requestAnimationFrame(frame);
      if(document.hidden||this.contextLost){this.resetFrameClock();return;}
      if(this.batterySaver&&this.lastTime&&now-this.lastTime<32)return;
      const dt=this.lastTime?Math.min((now-this.lastTime)/1000,.05):.016;this.lastTime=now;
      this.update(dt);this.renderer.render(this.exhibit!==null?this.museumScene:this.gallery?this.galleryScene:this.scene,this.camera);
      this.recordRenderedFrame(performance.now());
    };this.frameId=requestAnimationFrame(frame);
  }
  // targetScreen uses canvas-normalized coordinates (top-left 0,0); offscreen values are not clamped, so the UI can derive an edge-arrow direction.
  getState(){const p=LOCATIONS[this.objective];this.camera.updateMatrixWorld(true);const target=new THREE.Vector3(p.x,terrainHeight(p.x,p.z)+3.2,p.z),view=target.clone().applyMatrix4(this.camera.matrixWorldInverse),ndc=target.project(this.camera),behind=view.z>=0;let sx=Number.isFinite(ndc.x)?ndc.x:Math.sign(view.x)*2,sy=Number.isFinite(ndc.y)?ndc.y:Math.sign(view.y)*2;if(behind){sx=-sx;sy=-sy;if(Math.abs(sx)+Math.abs(sy)<.001)sy=-2;}const targetScreen={x:(sx+1)/2,y:(1-sy)/2,visible:!this.gallery&&this.exhibit===null&&!behind&&ndc.z>=-1&&ndc.z<=1&&Math.abs(ndc.x)<=1&&Math.abs(ndc.y)<=1};return{museum:this.museumState(),gallery:{active:this.gallery,x:this.galleryPosition.x,z:this.galleryPosition.z,yaw:this.galleryYaw,pitch:this.galleryPitch},exhibit:this.exhibit===null?null:{kind:this.exhibit,yaw:this.exhibitYaw,pitch:this.exhibitPitch,distance:this.exhibitDistance},camera:{yaw:this.yaw,pitch:this.pitch,distance:this.cameraDistance,heading:this.heading,mounted:this.mounted},benchmark:this.benchmark?{active:true,elapsed:this.benchmark.elapsed,duration:this.benchmark.duration}:{active:false},targetScreen,guidance:this.guidance,x:this.position.x,z:this.position.z,distance:Math.hypot(p.x-this.position.x,p.z-this.position.z),heading:this.heading,objective:this.objective,route:this.route.map(p=>({...p})),mounted:this.mounted,travelling:this.travelling,locations:LOCATIONS.map(p=>({...p})),discovered:[...this.discovered],metrics:{...this.metrics}};}
  dispose(){if(this.disposed)return;this.cancelBenchmark();this.disposed=true;this.running=false;cancelAnimationFrame(this.frameId);window.removeEventListener('resize',this._resize);document.removeEventListener('visibilitychange',this._visibility);this.canvas.removeEventListener('webglcontextlost',this._lost);this.canvas.removeEventListener('webglcontextrestored',this._restored);this.resizeObserver?.disconnect();const geometries=new Set(this.terrainGeometries),mats=new Set();for(const scene of [this.scene,this.museumScene,this.galleryScene])scene?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);});geometries.forEach(g=>g.dispose());const shared=new Set(materials.values()),textures=new Set();mats.forEach(m=>{if(!shared.has(m)){if(m.map)textures.add(m.map);m.dispose();}});textures.forEach(t=>t.dispose());this.renderer.dispose();}
}
