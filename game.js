import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bcbd7);
scene.fog=new THREE.Fog(0x9bcbd7,100,620);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,1400);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight(0xc4e6ed,0x806344,2.1));
const sun=new THREE.DirectionalLight(0xffdfaa,3.0);sun.position.set(-80,120,100);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;scene.add(sun);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats={rail:mat(0x494647,.42,.8),tie:mat(0x4e3b2d),ballast:mat(0x776b59),black:mat(0x161b1c,.36,.52),iron:mat(0x4a4b49,.3,.75),red:mat(0xb72d20,.47),orange:mat(0xf19a30,.52),cream:mat(0xf4e4c3,.58),gold:mat(0xf7ba4e,.45,.26),glass:mat(0x243b3d,.25),wheel:mat(0x262727,.35,.72),wood:mat(0x8c5a35),green:mat(0x657747),green2:mat(0x879154),cactus:mat(0x4d7045),sand:mat(0xb99a6b),rock:mat(0x8a775e),cloud:mat(0xf9f3e7)};
function mesh(geometry,material,parent=scene){const m=new THREE.Mesh(geometry,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(parent,x,y,z,sx,sy,sz,material){const m=mesh(new THREE.BoxGeometry(sx,sy,sz),material,parent);m.position.set(x,y,z);return m}
function cyl(parent,x,y,z,rt,rb,h,material,radial=16,rotX=0){const m=mesh(new THREE.CylinderGeometry(rt,rb,h,radial),material,parent);m.position.set(x,y,z);m.rotation.x=rotX;return m}
function sphere(parent,x,y,z,sx,sy,sz,material){const m=mesh(new THREE.SphereGeometry(1,12,8),material,parent);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m}

// A wide, horizon-to-horizon Texas world with warm scrub, distant mesas, and a route that changes as it crosses the state.
const ground=mesh(new THREE.PlaneGeometry(3000,3000),mat(0xa58a65));ground.rotation.x=-Math.PI/2;ground.position.y=-.55;ground.receiveShadow=true;
const farGround=mesh(new THREE.PlaneGeometry(4000,4000),mat(0xa68c68));farGround.rotation.x=-Math.PI/2;farGround.position.y=-3.4;
const sunDisc=new THREE.Mesh(new THREE.CircleGeometry(13,48),new THREE.MeshBasicMaterial({color:0xffe6aa}));sunDisc.position.set(-175,100,-530);scene.add(sunDisc);
const mesaMat=mat(0x9f896a),mesaCap=mat(0xb39a76);
const cloudGroup=new THREE.Group();scene.add(cloudGroup);
for(let i=0;i<16;i++){const x=(i%8)*100-340,z=-240-(i%4)*120,y=64+(i%3)*15;const c=new THREE.Group();cloudGroup.add(c);for(let n=0;n<4;n++)sphere(c,n*7,y*.025,0,9-n*.7,2.5+n*.5,4,mats.cloud);c.position.set(x,y,z);}
// mesa silhouettes frame the track, but leave a clear open horizon.
for(let i=0;i<15;i++){const side=i%2?1:-1,z=-180-Math.floor(i/2)*85,x=side*(130+(i%3)*25);const w=38+(i*17%28),h=22+(i*23%39);const g=new THREE.Group();scene.add(g);cyl(g,x,h*.45,z,w*.65,w,h,mesaMat,7);cyl(g,x+side*8,h*.82,z-2,w*.46,w*.5,h*.14,mesaCap,7);g.position.z=0;}

// Hand-built Southern Pacific GS-4 Daylight number 4449: color-blocked streamlined boiler, cab, running gear and tender.
const train=new THREE.Group();scene.add(train);
const loco=new THREE.Group();train.add(loco);
// frame and running boards
box(loco,0,1.18,0,2.23,.54,8.35,mats.black);box(loco,0,1.53,-.42,2.4,.15,8.4,mats.red);
// red/white/orange daylight side bands on the long boiler casing
cyl(loco,0,2.26,-1.15,.91,.91,4.35,mats.red,32,Math.PI/2);
cyl(loco,0,2.26,-1.18,.925,.925,2.55,mats.orange,32,Math.PI/2);
cyl(loco,0,2.26,-1.18,.937,.937,1.05,mats.cream,32,Math.PI/2);
cyl(loco,0,2.26,-1.18,.947,.947,.30,mats.orange,32,Math.PI/2);
// tapered streamlined nose and pilot
const nose=cyl(loco,0,1.9,-3.48,.61,.90,1.12,mats.red,24,Math.PI/2);nose.scale.set(1,1.12,1);
cyl(loco,0,1.77,-4.05,.51,.61,.38,mats.orange,24,Math.PI/2);box(loco,0,.79,-4.2,2.4,.18,.52,mats.black);
// smokebox/front with the distinctive plated number board and warm headlamp
cyl(loco,0,2.25,-3.82,.73,.75,.35,mats.black,32,Math.PI/2);
cyl(loco,0,2.25,-4.02,.52,.52,.10,mats.iron,32,Math.PI/2);
box(loco,0,2.83,-3.93,.62,.22,.11,mats.cream);box(loco,0,2.83,-3.87,.45,.105,.04,mats.red);
const numberText=document.createElement('canvas');numberText.width=256;numberText.height=96;const nctx=numberText.getContext('2d');nctx.fillStyle='#f7e8c9';nctx.fillRect(0,0,256,96);nctx.fillStyle='#ac2c1f';nctx.font='bold 67px Georgia';nctx.textAlign='center';nctx.textBaseline='middle';nctx.fillText('4449',128,51);const numTex=new THREE.CanvasTexture(numberText);const numberPlate=new THREE.Mesh(new THREE.PlaneGeometry(.53,.19),new THREE.MeshBasicMaterial({map:numTex}));numberPlate.position.set(0,2.83,-3.955);numberPlate.rotation.y=Math.PI;scene.add(numberPlate);train.add(numberPlate);
const headlamp=mesh(new THREE.SphereGeometry(.18,16,12),new THREE.MeshStandardMaterial({color:0xffe3a1,emissive:0xffad43,emissiveIntensity:2}),loco);headlamp.position.set(0,2.3,-4.14);
const lampLight=new THREE.PointLight(0xffc46a,1.5,23);lampLight.position.set(0,2.35,-4.55);loco.add(lampLight);
// boiler details, handrails, domes, whistle, head-end smokestack
cyl(loco,0,3.17,-1.03,.22,.28,.48,mats.gold,20);cyl(loco,0,3.38,-1.03,.28,.22,.12,mats.black,20);
cyl(loco,0,3.05,-2.16,.19,.25,.35,mats.black,20);cyl(loco,0,3.24,-2.16,.25,.18,.10,mats.gold,20);
cyl(loco,0,3.34,-2.72,.13,.14,.42,mats.black,16);cyl(loco,0,3.56,-2.72,.28,.13,.18,mats.black,20);
cyl(loco,0,3.53,-.24,.08,.09,.19,mats.gold,12);cyl(loco,0,3.64,-.24,.13,.08,.08,mats.gold,12);
// front cowcatcher bars
for(let i=-4;i<=4;i++){const r=box(loco,i*.22,.59,-4.43,.045,.58,.055,mats.iron);r.rotation.x=-.25}
// cab with open window cutouts and white/orange side stripes
box(loco,0,2.3,1.52,2.0,1.84,1.67,mats.red);box(loco,0,3.17,1.52,2.03,.15,1.72,mats.cream);box(loco,0,3.28,1.52,2.04,.10,1.73,mats.orange);
box(loco,0,2.9,.68,2.03,.14,.16,mats.cream);box(loco,0,2.79,2.36,2.03,.14,.16,mats.orange);
// windows sit on sides and rear face
for(const s of [-1,1]){box(loco,s*1.012,2.7,1.2,.025,.72,.55,mats.glass);box(loco,s*1.018,2.7,1.9,.025,.72,.54,mats.glass);box(loco,s*1.04,2.7,1.53,.04,.84,.09,mats.gold);box(loco,s*1.04,2.7,1.53,.045,.08,1.28,mats.gold);}
box(loco,0,2.7,2.36,1.1,.72,.025,mats.glass);box(loco,0,3.1,2.37,1.17,.08,.045,mats.gold);
// six large drivers each side, plus fine rods that animate with the wheels
const wheelPairs=[[-2.65,.83],[-1.42,.85],[-.18,.85],[1.06,.85]];const wheels=[];const rods=[];
for(const side of [-1,1]){for(const [z,y] of wheelPairs){const w=cyl(loco,side*1.16,y,z,.69,.69,.20,mats.wheel,24,Math.PI/2);wheels.push(w);cyl(loco,side*1.275,y,z,.29,.29,.026,mats.iron,20,Math.PI/2);cyl(loco,side*1.30,y,z,.12,.12,.03,mats.gold,16,Math.PI/2);for(let j=0;j<12;j++){const a=j*Math.PI/6;const spoke=box(loco,side*1.31,y+Math.sin(a)*.4,z+Math.cos(a)*.4,.035,.035,.52,mats.iron);spoke.rotation.x=a;}}
 const rod=box(loco,side*1.34,.88,-.80, .065,.07,4.1,mats.iron);rods.push(rod);}
// trailing truck
for(const side of [-1,1])for(const z of [2.4,3.1])cyl(loco,side*.95,.68,z,.37,.37,.17,mats.wheel,20,Math.PI/2);
// tender behind the engine, black top, red daylight stripe, and coal
const tender=new THREE.Group();train.add(tender);tender.position.z=4.75;
box(tender,0,1.4,0,2.34,1.55,3.65,mats.black);box(tender,0,2.22,0,2.2,.16,3.5,mats.red);box(tender,0,2.32,0,2.22,.11,3.52,mats.cream);box(tender,0,2.39,0,2.22,.08,3.52,mats.orange);box(tender,0,2.17,.25,1.86,.52,2.45,mat(0x242522));
for(let i=0;i<32;i++){const x=(Math.random()-.5)*1.6,z=(Math.random()-.5)*2.1;const coal=sphere(tender,x,2.48+Math.random()*.15,z,.17,.1,.16,mat(i%2?0x292a27:0x363633));}
for(const s of [-1,1])for(const z of [-1.12,1.15])cyl(tender,s*1.12,.7,z,.39,.39,.18,mats.wheel,20,Math.PI/2);
// Running board pinstripes and brass details on each side.
for(const s of [-1,1]){box(loco,s*1.02,1.62,-.3, .035,.07,7.45,mats.gold);for(let z=-2.8;z<.4;z+=.45)cyl(loco,s*1.0,2.26,z,.035,.035,.08,mats.gold,8,Math.PI/2);}

// Track components in recyclable landscape segments, continuously stretching into the horizon.
const trackGroup=new THREE.Group();scene.add(trackGroup);
let gameProgress=0;
const SEG=52,SEGCOUNT=20,segments=[];
function makeCactus(parent,x,z,scale=1){const g=new THREE.Group();parent.add(g);g.position.set(x,.05,z);g.scale.setScalar(scale);cyl(g,0,.8,0,.18,.22,1.6,mats.cactus,9);cyl(g,-.28,.72,0,.11,.14,.77,mats.cactus,8);cyl(g,-.49,.89,0,.11,.11,.43,mats.cactus,8);cyl(g,.28,1.02,0,.11,.15,.8,mats.cactus,8);cyl(g,.48,1.2,0,.11,.11,.42,mats.cactus,8);}
function makeBush(parent,x,z,scale=1,material=mats.green){const g=new THREE.Group();parent.add(g);g.position.set(x,.0,z);sphere(g,0,.42,0,.48*scale,.52*scale,.45*scale,material);sphere(g,.32*scale,.31,.05,.35*scale,.39*scale,.33*scale,material);}
function makePole(parent,x,z){const g=new THREE.Group();parent.add(g);g.position.set(x,0,z);cyl(g,0,4.0,0,.095,.12,8,mat(0x66523a),8);box(g,0,7.55,0,2.5,.12,.12,mat(0x66523a));for(const xx of [-.8,0,.8])cyl(g,xx,7.35,0,.035,.04,.42,mats.iron,7);}
function makeTree(parent,x,z,scale=1,green=mats.green){const g=new THREE.Group();parent.add(g);g.position.set(x,0,z);g.scale.setScalar(scale);cyl(g,0,1,0,.18,.25,2,mat(0x705238),8);sphere(g,0,2.2,0,1.05,1.3,1.05,green);sphere(g,-.65,1.85,.1,.75,.9,.8,green);sphere(g,.6,1.95,-.2,.73,.91,.78,green);}
for(let idx=0;idx<SEGCOUNT;idx++){const g=new THREE.Group();trackGroup.add(g);g.position.z=-idx*SEG;segments.push(g);
 // gravel bed and cross ties, two steel rails and rail highlights
 const bed=box(g,0,-.28,-SEG/2,5.8,.26,SEG,mats.ballast);bed.receiveShadow=true;
 for(let t=0;t<27;t++){const z=-t*1.95;box(g,0,-.095,z,2.85,.16,.28,mats.tie);}
 for(const x of [-.79,.79]){const r=box(g,x,.01,-SEG/2,.13,.13,SEG,mats.rail);r.receiveShadow=true;box(g,x,.084,-SEG/2,.045,.025,SEG,mat(0x99918a,.35,.8));}
 // Telegraph line on the right, with occasional poles
 if(idx%2===0)makePole(g,6.6,-25);
 // Texas scrubland. Every segment is seeded by its index for stable, varied placement.
 let seed=idx*567+43;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<16;j++){const side=rand()<.5?-1:1,x=side*(6+rand()*36),z=-rand()*SEG;const region=Math.min(1,idx/(SEGCOUNT-1)); if(region>.58&&rand()<.66){makeTree(g,x,z,.6+rand()*.65,rand()<.5?mats.green:mats.green2)}else if(rand()<.38)makeCactus(g,x,z,.62+rand()*.9);else makeBush(g,x,z,.65+rand()*.95,rand()<.5?mats.green:mats.green2);}
 // Dusty road and a hint of ranch fencing on select stretches.
 if(idx%4===2){const s=idx%8?1:-1;const road=box(g,s*16,-.48,-SEG/2,2.2,.06,SEG,mats.rock);road.receiveShadow=true;for(let p=0;p<7;p++)box(g,s*11,-.03,-p*7-3,.12,.76,.14,mat(0x765d42));}
}

// Map inset: stylized outline of Texas, route and current position.
const mapCanvas=document.querySelector('#map'),mctx=mapCanvas.getContext('2d');
function drawMap(){const w=mapCanvas.width,h=mapCanvas.height;mctx.clearRect(0,0,w,h);mctx.fillStyle='rgba(200,204,183,.13)';mctx.beginPath();mctx.moveTo(63,12);mctx.lineTo(151,12);mctx.lineTo(153,54);mctx.lineTo(165,76);mctx.lineTo(161,96);mctx.lineTo(150,108);mctx.lineTo(146,139);mctx.lineTo(130,148);mctx.lineTo(117,135);mctx.lineTo(108,115);mctx.lineTo(93,100);mctx.lineTo(83,83);mctx.lineTo(75,62);mctx.lineTo(67,49);mctx.closePath();mctx.fill();mctx.strokeStyle='rgba(240,232,210,.43)';mctx.lineWidth=1.2;mctx.stroke();mctx.strokeStyle='rgba(245,164,76,.8)';mctx.lineWidth=2;mctx.beginPath();mctx.moveTo(76,46);mctx.bezierCurveTo(93,50,100,81,117,91);mctx.bezierCurveTo(131,100,143,111,151,117);mctx.stroke();const t=Math.min(1,gameProgress/445.5),x=76+(151-76)*t,y=46+(117-46)*t-8*Math.sin(t*Math.PI);mctx.fillStyle='#f2a24b';mctx.beginPath();mctx.arc(x,y,4.2,0,Math.PI*2);mctx.fill();mctx.shadowColor='#f2a24b';mctx.shadowBlur=10;mctx.beginPath();mctx.arc(x,y,2,0,Math.PI*2);mctx.fill();mctx.shadowBlur=0;mctx.fillStyle='rgba(255,255,255,.55)';mctx.font='9px monospace';mctx.fillText('EL PASO',32,40);mctx.fillText('HOUSTON',158,131);mctx.fillText('TEXAS',97,75);}

let speed=0,targetSpeed=0,fuel=96,brake=18,whistleTimer=0,gameOver=false,cameraMode=0,lastTime=0,toastTimer=0;
const keys=new Set();let audioCtx=null,soundOn=true,engineOsc=null,engineGain=null;
function audioStart(){if(!soundOn)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();if(!engineOsc){engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();engineOsc.type='sawtooth';engineOsc.frequency.value=44;engineGain.gain.value=.018;const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=170;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start();}}catch{}}
function whistle(){audioStart();if(!audioCtx||!soundOn)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(420,audioCtx.currentTime);osc.frequency.exponentialRampToValueAtTime(335,audioCtx.currentTime+1.25);gain.gain.setValueAtTime(.055,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+1.4);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+1.42);}
function showToast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1600)}
function setThrottle(n){targetSpeed=THREE.MathUtils.clamp(n,0,80);if(targetSpeed>speed)brake=Math.max(0,brake-8);audioStart()}
const MAX=80;
function onKey(e,down){if(['ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();const k=e.key.toLowerCase();if(down&&keys.has(k))return;down?keys.add(k):keys.delete(k);if(!down)return;if(k==='w'||k==='arrowup')setThrottle(targetSpeed+8);if(k==='s'||k==='arrowdown'){setThrottle(Math.max(0,targetSpeed-8));brake=Math.min(100,brake+22)}if(k===' '){targetSpeed=0;brake=Math.min(100,brake+35)}if(k==='a'||k==='d'){whistle();showToast('4449 — WHISTLE BLOWING')}if(k==='c')toggleCamera();if(k==='m')toggleSound();}
window.addEventListener('keydown',e=>onKey(e,true));window.addEventListener('keyup',e=>onKey(e,false));
function toggleCamera(){cameraMode=(cameraMode+1)%3;showToast(['CHASE CAMERA','CAB CAMERA','WIDE CAMERA'][cameraMode]);}
function toggleSound(){soundOn=!soundOn;if(engineGain)engineGain.gain.setTargetAtTime(soundOn?.018:0,audioCtx.currentTime,.12);document.querySelector('#soundButton span').textContent=soundOn?'SOUND ON':'SOUND OFF';showToast(soundOn?'SOUND ENABLED':'SOUND MUTED');if(soundOn)audioStart()}
document.querySelector('#soundButton').addEventListener('click',toggleSound);
document.querySelector('#throttleButton').addEventListener('click',()=>setThrottle(targetSpeed+8));document.querySelector('#brakeButton').addEventListener('click',()=>{setThrottle(Math.max(0,targetSpeed-8));brake=Math.min(100,brake+20)});
document.querySelector('#dismissObjective').addEventListener('click',()=>document.querySelector('#objective').classList.add('hidden'));
document.querySelector('#restartButton').addEventListener('click',()=>{gameProgress=0;speed=0;targetSpeed=0;fuel=96;brake=18;gameOver=false;document.querySelector('#arrival').classList.remove('show');document.querySelector('#objective').classList.remove('hidden');train.position.z=0});

const $=s=>document.querySelector(s);
function formatClock(){const total=8*60+42+gameProgress*1.65;const hours=Math.floor(total/60)%12||12,minutes=Math.floor(total%60);return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')} ${total>=12*60?'PM':'AM'}`;}
function updateHud(){const mph=Math.round(speed);$('#speedValue').textContent=String(mph).padStart(2,'0');$('#speedFill').style.width=`${mph/MAX*100}%`;$('#fuelFill').style.transform=`rotate(${-135+fuel*2.7}deg)`;$('#fuelValue').innerHTML=`${Math.round(fuel)}<span>%</span>`;$('#brakeFill').style.transform=`rotate(${-135+brake*2.7}deg)`;$('#brakeValue').innerHTML=`${Math.round(brake)}<span>%</span>`;$('#mileMarker').textContent=`MP ${String(Math.floor(gameProgress*10)/10).padStart(5,'0')} · TEXAS & PACIFIC`;
 const p=gameProgress/445.5;let location='EL PASO',region='WEST TEXAS';if(p>.17){location='PECOS';region='WEST TEXAS'}if(p>.34){location='SAN ANGELO';region='HILL COUNTRY'}if(p>.53){location='AUSTIN';region='CENTRAL TEXAS'}if(p>.72){location='COLLEGE STATION';region='EAST TEXAS'}if(p>.92){location='HOUSTON';region='GULF COAST'}$('#locationName').textContent=location;$('#regionLabel').textContent=region;$('#timeValue').textContent=formatClock();drawMap();}
function updateWorld(dt){const travel=speed*dt*.19;train.position.z-=travel;gameProgress+=speed*dt/3600*140;fuel=Math.max(0,fuel-speed*dt*.002);if(engineOsc&&audioCtx)engineOsc.frequency.setTargetAtTime(38+speed*1.1,audioCtx.currentTime,.08);
 const phase=((Math.abs(train.position.z)/SEG)%SEG);for(let i=0;i<segments.length;i++){segments[i].position.z=-phase-i*SEG;if(segments[i].position.z>25)segments[i].position.z-=SEG*SEGCOUNT;}
 // If the trip has advanced, cycle scenery palette from desert into oak prairie, then green Gulf lowlands.
 const progress=gameProgress/445.5;scene.fog.color.set(progress>.75?0xa9d0d5:progress>.48?0xa8cdd1:0x9bcbd7);ground.material.color.set(progress>.78?0x8a9165:progress>.50?0x9a906b:0xa58a65);
 loco.children.forEach(o=>{if(o.geometry&&o.geometry.type==='CylinderGeometry'&&o.position.y<1.6&&o.position.y>.4&&Math.abs(o.position.x)>1.1)o.rotation.z+=dt*speed*.08});for(const rod of rods)rod.rotation.z=Math.sin(train.position.z*.28)*.035;
 if(whistleTimer>0)whistleTimer-=dt;
 if(gameProgress>=445.5&&!gameOver){gameOver=true;targetSpeed=0;document.querySelector('#arrival').classList.add('show');}
}
const lookAt=new THREE.Vector3();
function updateCamera(dt){const desired=new THREE.Vector3();if(cameraMode===0){desired.set(0,6.3,15.8);lookAt.set(0,1.65,-4.1)}else if(cameraMode===1){desired.set(0,3.2,1.1);lookAt.set(0,2.2,-28)}else{desired.set(8.5,10,19);lookAt.set(0,1.1,-13)}desired.add(train.position);const ease=1-Math.pow(.001,dt);camera.position.lerp(desired,ease);const target=lookAt.clone().add(train.position);camera.lookAt(target);}
function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-lastTime)/1000||0);lastTime=t;
 if(!gameOver){if(keys.has('w')||keys.has('arrowup'))targetSpeed=Math.min(MAX,targetSpeed+dt*6);if(keys.has('s')||keys.has('arrowdown')){targetSpeed=Math.max(0,targetSpeed-dt*9);brake=Math.min(100,brake+dt*20)}const accel=targetSpeed>speed?4.8:8.5;speed=THREE.MathUtils.damp(speed,targetSpeed,accel,dt);if(speed>0&&brake>0)brake=Math.max(0,brake-dt*5);updateWorld(dt);updateHud();}
 updateCamera(dt);renderer.render(scene,camera);}
requestAnimationFrame(t=>{lastTime=t;$('#loading').classList.add('done');setTimeout(()=>$('#loading').remove(),800);tick(t)});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
drawMap();
