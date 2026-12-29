import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root = document.querySelector('#threeRoot');
const arena = document.querySelector('#arena');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#777e74');
scene.fog = new THREE.Fog('#777e74', 360, 920);
const camera = new THREE.PerspectiveCamera(39, 1, .1, 1800);
let camRadius = 460, camTheta = 0, camPhi = .73;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
root.appendChild(renderer.domElement);
const hemi = new THREE.HemisphereLight(0xdce5d5, 0x363a34, 2.05); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe5c1, 3.2); sun.position.set(-18, 35, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-230; sun.shadow.camera.right=230; sun.shadow.camera.top=230; sun.shadow.camera.bottom=-230; sun.shadow.bias=-.0002; scene.add(sun);
const fill = new THREE.DirectionalLight(0x9cb8c4, 1.15); fill.position.set(22,18,-25); scene.add(fill);
const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const turfMat=mat('#687461'), trackMat=mat('#343a38'), lineMat=mat('#dedac7'), wallMat=mat('#dedbd0'), darkMat=mat('#202625'), redMat=mat('#e65742');
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900,700), turfMat); ground.rotation.x=-Math.PI/2; ground.position.y=-.24; ground.receiveShadow=true; scene.add(ground);
function ovalShape(rx,rz,ix,iz){const s=new THREE.Shape();s.absellipse(0,0,rx,rz,0,Math.PI*2,false,0);const h=new THREE.Path();h.absellipse(0,0,ix,iz,0,Math.PI*2,true,0);s.holes.push(h);const g=new THREE.ShapeGeometry(s,100);g.rotateX(-Math.PI/2);return g}
const track = new THREE.Mesh(ovalShape(180,120,140,80),trackMat); track.position.y=-.18; track.receiveShadow=true; scene.add(track);
function ellipseLine(rx,rz,y,color,width){const pts=[];for(let i=0;i<=160;i++){let a=i/160*Math.PI*2;pts.push(new THREE.Vector3(rx*Math.cos(a),y,rz*Math.sin(a)))}const curve=new THREE.CatmullRomCurve3(pts);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,220,width,5,false),mat(color,.75));mesh.receiveShadow=true;scene.add(mesh);return mesh}
ellipseLine(180,120,-.12,'#b9b9a9',.8);ellipseLine(140,80,-.12,'#b9b9a9',.8);ellipseLine(176,116,-.105,'#eee8d6',.4);ellipseLine(144,84,-.105,'#eee8d6',.4);
// Painted lane dividers and broken start/finish stripe
for(let r=0;r<3;r++){const radius=160-r*2, rz=100-r*2;for(let i=0;i<100;i++){if(i%5>1)continue;const a=i/100*Math.PI*2;const dash=new THREE.Mesh(new THREE.BoxGeometry(6,.08,.65),mat('#c4c3b8'));dash.position.set(radius*Math.cos(a),-.105,rz*Math.sin(a));dash.rotation.y=-a;scene.add(dash)}}
for(let i=0;i<36;i++){const tile=new THREE.Mesh(new THREE.BoxGeometry(2.6,.12,2.4),mat(i%2?'#f1eee3':'#282d2b'));tile.position.set(-46.8+i*2.6,-.07,-100);scene.add(tile)}
// Infield island
const island=new THREE.Mesh(new THREE.CylinderGeometry(30,32,1.4,64),mat('#596a51'));island.position.set(0,-.1,0);island.receiveShadow=true;scene.add(island);
const towerBase=new THREE.Mesh(new THREE.CylinderGeometry(5,7,12,12),mat('#d4d0c1'));towerBase.position.set(0,5.8,0);towerBase.castShadow=true;scene.add(towerBase);
const towerTop=new THREE.Mesh(new THREE.CylinderGeometry(7,5,1.2,12),mat('#a34938'));towerTop.position.set(0,12,0);towerTop.castShadow=true;scene.add(towerTop);
// Bleachers, crowd silhouettes and perimeter wall
const standMat=mat('#505552'), seatMat=mat('#b8b7a8');
for(const side of [-1,1]){const stand=new THREE.Mesh(new THREE.BoxGeometry(255,14,28),standMat);stand.position.set(0,8,side*133);stand.castShadow=true;stand.receiveShadow=true;scene.add(stand);
 for(let row=0;row<5;row++){const step=new THREE.Mesh(new THREE.BoxGeometry(248,1.5,4),mat(row%2?'#666b65':'#5b605a'));step.position.set(0,15+row*2.4,side*(119+row*2.5));scene.add(step)}
 for(let i=0;i<200;i++){const x=(Math.random()-.5)*235,z=side*(121+Math.random()*13),y=13+Math.random()*8;const c=['#d6bca1','#7e958e','#ba5744','#d2b658','#777d92','#d3d0bd'][Math.floor(Math.random()*6)];const person=new THREE.Mesh(new THREE.BoxGeometry(.7,.9,.65),mat(c));person.position.set(x,y,z);scene.add(person)}
 const roof=new THREE.Mesh(new THREE.BoxGeometry(265,1.8,36),mat('#343a38'));roof.position.set(0,27,side*137);roof.castShadow=true;scene.add(roof);
}
for(let i=0;i<64;i++){const a=i/64*Math.PI*2,x=183*Math.cos(a),z=123*Math.sin(a);const post=new THREE.Mesh(new THREE.BoxGeometry(1.2,3.6,1.2),mat(i%2?'#e4e0d3':'#b95240'));post.position.set(x,.1,z);post.castShadow=true;scene.add(post)}
// Floodlight poles around the oval
for(const [x,z] of [[-185,-128],[185,-128],[-185,128],[185,128]]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.2,28,8),mat('#454a47'));pole.position.set(x,14,z);pole.castShadow=true;scene.add(pole);const bar=new THREE.Mesh(new THREE.BoxGeometry(12,.8,1.5),mat('#c6c0a8'));bar.position.set(x,28,z);scene.add(bar);const light=new THREE.PointLight(0xffe5b5,80,95);light.position.set(x,27,z);scene.add(light)}
// Starting cone and pit markings
for(let i=0;i<18;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.2,8),mat(i%2?'#ece7d8':'#e85740'));cone.position.set(-75+i*4.5,.28,-65);cone.castShadow=true;scene.add(cone)}

const TYPES={stock:{name:'STOCK CAR',color:'#e9533e',speed:76,weight:1},muscle:{name:'MUSCLE',color:'#e8b33d',speed:68,weight:1.35},rally:{name:'RALLY SPEC',color:'#53b9a2',speed:82,weight:.8}};
const paintColors=['#e9533e','#e8b33d','#53b9a2','#5a90ce','#a77acb','#e6e1d2','#d8753f','#75a855','#d85f86','#55b4c3','#aeb3b0','#e77c35'];
const drivers=['R. Harlow','M. Vega','J. Cross','T. Mercer','A. Knox','C. Rivers','D. Bishop','L. Fox','P. Sutton','K. Holt','N. Wilder','S. Boone','V. Carter','E. Dawson','G. Reed','B. Quinn'];
const cars=[];let selectedType='stock',spawnMode='random',paused=false,chaos=72,wrecks=0,elapsed=0,carId=0,lastEvent=0,soundOn=false,audioCtx=null,camMode=0;
const makeCar=(typeKey,color,name)=>{
 const type=TYPES[typeKey],group=new THREE.Group();const paint=mat(color,.34,.19),windowMat=mat('#26353a',.22,.38),rubber=mat('#171b1b',.92),metal=mat('#9e9e92',.5,.55),lightmat=new THREE.MeshStandardMaterial({color:'#fff1cb',emissive:'#817452',emissiveIntensity:.8});
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.08,.43,2.16),paint);body.position.y=.48;body.castShadow=true;group.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(.98,.1,.6),mat(color,.4,.1));hood.position.set(0,.72,-.53);hood.castShadow=true;group.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(.74,.37,.86),windowMat);cabin.position.set(0,.84,.16);cabin.castShadow=true;group.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(.67,.07,.62),paint);roof.position.set(0,1.04,.14);roof.castShadow=true;group.add(roof);
 const bumper1=new THREE.Mesh(new THREE.BoxGeometry(1.15,.18,.16),metal);bumper1.position.set(0,.35,-1.13);group.add(bumper1);const bumper2=bumper1.clone();bumper2.position.z=1.13;group.add(bumper2);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.14,.018,1.42),mat('#f1e9d5',.45));stripe.position.set(0,.704,-.1);group.add(stripe);
 for(const x of [-.57,.57])for(const z of [-.68,.68]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.18,14),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.32,z);wheel.castShadow=true;group.add(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.19,12),metal);hub.rotation.z=Math.PI/2;hub.position.set(x*1.01,.32,z);group.add(hub)}
 for(const x of [-.36,.36]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.23,.11,.035),lightmat);lamp.position.set(x,.55,-1.095);group.add(lamp)}
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(1.0,.07,.27),mat('#262b29'));spoiler.position.set(0,.91,.98);group.add(spoiler);
 const number=new THREE.Mesh(new THREE.BoxGeometry(.43,.22,.025),mat('#f1ede1'));number.position.set(0,.76,.53);group.add(number);
 scene.add(group);return {id:++carId,typeKey,type,color,name,group,x:0,z:0,vx:0,vz:0,heading:0,theta:0,speed:type.speed*(.88+Math.random()*.1),phase:Math.random()*6.28,laneOffset:(Math.random()-.5)*12,ai:true,wreck:0,air:0,roll:0,pitch:0,spin:0,age:0,bumper1};
};
const updateCamera=()=>{const target=new THREE.Vector3(0,0,0);if(camMode===1&&cars.length){const c=cars[cars.length-1];target.set(c.x,0,c.z)}const horizontal=camRadius*Math.cos(camPhi);camera.position.set(target.x+horizontal*Math.sin(camTheta),camRadius*Math.sin(camPhi),target.z+horizontal*Math.cos(camTheta));camera.lookAt(target)};
function resize(){const w=arena.clientWidth,h=arena.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(arena);resize();updateCamera();
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;camTheta-=(e.clientX-drag.x)*.006;camPhi=THREE.MathUtils.clamp(camPhi+(e.clientY-drag.y)*.004,.27,1.25);drag.x=e.clientX;drag.y=e.clientY;updateCamera()});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('wheel',e=>{camRadius=THREE.MathUtils.clamp(camRadius+e.deltaY*.18,210,520);updateCamera()},{passive:true});

const $=s=>document.querySelector(s),toastEl=$('#toast');let toastTimer;
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1800)}
function beep(power=.5){if(!soundOn)return;try{audioCtx??=new AudioContext();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(90+power*110,audioCtx.currentTime);osc.frequency.exponentialRampToValueAtTime(42,audioCtx.currentTime+.15);gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.13*power,audioCtx.currentTime+.012);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.22);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+.23)}catch{}}
function pickSpawn(){let x,z;if(spawnMode==='pit'){x=-68+Math.random()*22;z=-102+Math.random()*8}else if(spawnMode==='center'){const a=Math.random()*Math.PI*2,r=18+Math.random()*28;x=Math.cos(a)*r;z=Math.sin(a)*r}else{const a=Math.random()*Math.PI*2;const lane=(Math.random()-.5)*12;x=160*Math.cos(a)-Math.sin(a)*lane;z=100*Math.sin(a)+Math.cos(a)*lane}return{x,z}}
function spawn(typeKey=selectedType){if(cars.length>=16){toast('THE GRID IS FULL — RESET TO MAKE ROOM');return}const type=TYPES[typeKey],car=makeCar(typeKey,paintColors[(cars.length+Math.floor(Math.random()*3))%paintColors.length],drivers[cars.length%drivers.length]);const p=pickSpawn();car.x=p.x;car.z=p.z;car.theta=Math.atan2(p.z/100,p.x/160);car.phase=car.theta;car.heading=Math.atan2(Math.cos(car.theta)/160,-Math.sin(car.theta)/100);if(spawnMode==='center'){car.heading=Math.random()*Math.PI*2;car.speed=type.speed*.48}car.group.position.set(car.x,0,car.z);car.group.rotation.y=car.heading;cars.push(car);updateUI();renderList();toast(`${car.name.toUpperCase()} DROPPED INTO THE ARENA`);return car}
function spawnWave(){for(let i=0;i<6&&cars.length<16;i++)spawn(['stock','muscle','rally'][i%3]);toast('A WHOLE FIELD JUST HIT THE TRACK')}
function markWreck(car){if(car.wreck>0)return;car.wreck=2.5+Math.random()*2.5;car.air=.5+Math.random()*1.5;car.spin=(Math.random()-.5)*9;car.roll=(Math.random()-.5)*.5;car.pitch=(Math.random()-.5)*.3;wrecks++;lastEvent=elapsed;$('#eventText').textContent=`${car.name} just took a wild ride.`;$('#eventTime').textContent='NOW';$('#spotlightEvent').classList.add('active');$('.spotlight-empty').style.display='none';toast(`BIG ONE! ${car.name.toUpperCase()} IS OUT OF CONTROL`);beep(.95);updateUI()}
function collision(a,b){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>1.48||d<.001)return;const nx=dx/d,nz=dz/d,rvx=b.vx-a.vx,rvz=b.vz-a.vz,closing=rvx*nx+rvz*nz;if(closing<-.45){const impulse=Math.min(10,Math.abs(closing)*(.7+chaos/100));const total=a.type.weight+b.type.weight;a.vx-=nx*impulse*b.type.weight/total;a.vz-=nz*impulse*b.type.weight/total;b.vx+=nx*impulse*a.type.weight/total;b.vz+=nz*impulse*a.type.weight/total;a.wreck=Math.max(a.wreck,Math.random()*1.4);b.wreck=Math.max(b.wreck,Math.random()*1.4);a.spin+=(Math.random()-.5)*impulse*.5;b.spin+=(Math.random()-.5)*impulse*.5;if(closing<-3.5&&Math.random()<.2+chaos/220)markWreck(Math.random()<.5?a:b);beep(Math.min(1,impulse/8))}const overlap=1.48-d;a.x-=nx*overlap*.51;a.z-=nz*overlap*.51;b.x+=nx*overlap*.51;b.z+=nz*overlap*.51}
function updateCars(dt){const time=elapsed;for(let i=0;i<cars.length;i++){const c=cars[i];c.age+=dt;if(c.wreck>0){c.wreck-=dt;c.vx*=Math.pow(.987,dt*60);c.vz*=Math.pow(.987,dt*60);c.heading+=c.spin*dt;c.roll+=(Math.sign(c.spin)||1)*dt*1.5;c.air=Math.max(0,c.air-dt);if(c.wreck<=0){c.wreck=0;c.roll=0;c.pitch=0;c.spin=0;c.speed=TYPES[c.typeKey].speed*.65;toast(`${c.name.toUpperCase()} IS BACK IN THE MIX`)}}else{
 const lane=160+(c.laneOffset||0);
 const rzLane=100+(c.laneOffset||0)*.625;
 c.theta=(c.theta+dt*c.speed/(lane*Math.hypot(1,rzLane/lane))*1.12)%(Math.PI*2);
 const desiredX=lane*Math.cos(c.theta),desiredZ=rzLane*Math.sin(c.theta);
 const tangentX=-lane*Math.sin(c.theta),tangentZ=rzLane*Math.cos(c.theta);
 const tangentLength=Math.hypot(tangentX,tangentZ)||1;
 const headingTarget=Math.atan2(tangentX/tangentLength,-tangentZ/tangentLength);
 let delta=((headingTarget-c.heading+Math.PI*3)%(Math.PI*2))-Math.PI;
 c.heading+=THREE.MathUtils.clamp(delta,-dt*2.8,dt*2.8);
 const top=c.speed*(.91+.07*Math.sin(time*.8+c.phase));
 const forwardX=Math.sin(c.heading),forwardZ=-Math.cos(c.heading);
 let targetVx=forwardX*top+(desiredX-c.x)*1.8,targetVz=forwardZ*top+(desiredZ-c.z)*1.8;
 if(c.aiTraffic){const nearest=cars.filter(o=>o!==c).map(o=>({o,d:Math.hypot(o.x-c.x,o.z-c.z)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<18&&nearest.d>.2){const side=Math.sign(forwardX*(nearest.o.z-c.z)-forwardZ*(nearest.o.x-c.x))||1;targetVx+=-forwardZ*side*10;targetVz+=forwardX*side*10}}
 const accel=2.3+chaos/100*2;c.vx+=(targetVx-c.vx)*Math.min(1,dt*accel);c.vz+=(targetVz-c.vz)*Math.min(1,dt*accel);
 if(Math.hypot(c.x/160,c.z/100)>1.32){c.vx-=c.x*.018*dt;c.vz-=c.z*.018*dt}if(c.age>4&&Math.hypot(c.x,c.z)<18){c.x+=8*dt;c.z+=4*dt}
 }
 c.x+=c.vx*dt;c.z+=c.vz*dt;const speed=Math.hypot(c.vx,c.vz);if(!c.wreck&&speed>.4){const target=Math.atan2(c.vx,-c.vz),d=((target-c.heading+Math.PI*3)%(2*Math.PI))-Math.PI;c.heading+=d*Math.min(1,dt*4)}
 const layer=c.wreck>0?Math.max(0,Math.sin((1-Math.max(0,c.wreck-1)/4)*Math.PI))*c.air*.7:0;c.group.position.set(c.x,layer,c.z);c.group.rotation.set(c.pitch,c.heading,c.roll);c.group.children[0].material.color.set(c.color);
 }
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)collision(cars[i],cars[j]);
}
function updateUI(){const count=cars.length;$('#trackCount').innerHTML=`${String(count).padStart(2,'0')} <em>VEHICLES</em>`;$('#gridCount').textContent=String(count).padStart(2,'0');$('#garageCount').textContent=`${count} / 16`;$('#wreckCount').textContent=String(wrecks).padStart(3,'0');const heat=Math.min(5,Math.floor((count*.25+Math.min(wrecks,8)*.55+chaos/45)/1.4));$('#intensityDots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('hot',i<heat));$('#intensityLabel').textContent=['CALM','WARM','LIVELY','ROWdy','WILD','MAYHEM'][heat]||'CALM';$('#intensityLabel').style.color=heat>=4?'#e56a4d':'#d8d4c7';const max=Math.max(0,...cars.map(c=>Math.hypot(c.vx,c.vz)));$('#speedNum').textContent=String(Math.round(max*11.8)).padStart(3,'0')}
function renderList(){const list=$('#driverList');if(!cars.length){list.innerHTML='<div class="empty-grid"><span>◌</span><b>THE TRACK IS YOURS</b><small>Spawn a car to start<br />the show.</small></div>';return}list.innerHTML='';[...cars].reverse().forEach(c=>{const row=document.createElement('div');row.className='driver-row';row.innerHTML=`<span class="driver-color" style="--car:${c.color}"><i></i></span><span class="driver-info"><b>${c.name}</b><small>${c.type.name} · #${String(c.id).padStart(2,'0')}</small></span><span class="driver-status ${c.wreck>0?'wrecked':''}"><i></i>${c.wreck>0?'WRECKED':'RACING'}</span>`;row.addEventListener('click',()=>{camMode=1;updateCamera();toast(`CAMERA LOCKED ON ${c.name.toUpperCase()}`)});list.appendChild(row)})}

const mapCanvas=$('#miniMap'),mapCtx=mapCanvas.getContext('2d');
function drawMap(){const w=mapCanvas.width,h=mapCanvas.height;mapCtx.clearRect(0,0,w,h);mapCtx.fillStyle='#26312b';mapCtx.fillRect(0,0,w,h);mapCtx.save();mapCtx.translate(w/2,h/2);mapCtx.scale(.37,.37);mapCtx.beginPath();mapCtx.ellipse(0,0,180,120,0,0,Math.PI*2);mapCtx.ellipse(0,0,140,80,0,0,Math.PI*2,true);mapCtx.fillStyle='#555b57';mapCtx.fill('evenodd');mapCtx.beginPath();mapCtx.ellipse(0,0,160,100,0,0,Math.PI*2);mapCtx.strokeStyle='#c7c8b9';mapCtx.lineWidth=.25;mapCtx.stroke();mapCtx.beginPath();mapCtx.ellipse(0,0,30,30,0,0,Math.PI*2);mapCtx.fillStyle='#63735a';mapCtx.fill();mapCtx.restore();for(const c of cars){const x=w/2+c.x*(w/360),z=h/2+c.z*(h/240);mapCtx.beginPath();mapCtx.arc(x,z,2.4,0,Math.PI*2);mapCtx.fillStyle=c.wreck>0?'#ff9c69':c.color;mapCtx.fill();mapCtx.strokeStyle='#17201b';mapCtx.lineWidth=1;mapCtx.stroke()}}
let uiTimer=0,prevTime=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-prevTime)/1000||0);prevTime=now;if(!paused){elapsed+=dt;updateCars(dt);uiTimer+=dt;if(uiTimer>.3){updateUI();renderList();drawMap();$('#clock').textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;uiTimer=0}}renderer.render(scene,camera)}requestAnimationFrame(frame);

$('#carPicker').addEventListener('click',e=>{const btn=e.target.closest('.car-option');if(!btn)return;document.querySelectorAll('.car-option').forEach(b=>b.classList.toggle('selected',b===btn));selectedType=btn.dataset.car});document.querySelectorAll('.spawn-choice').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.spawn-choice').forEach(x=>x.classList.toggle('active',x===b));spawnMode=b.dataset.spawn}));
$('#spawnBtn').addEventListener('click',()=>spawn());$('#waveBtn').addEventListener('click',spawnWave);$('#chaosSlider').addEventListener('input',e=>{chaos=+e.target.value;$('#chaosValue').textContent=`${chaos}%`;e.target.style.background=`linear-gradient(90deg,#e85a43 0 ${chaos}%,#343a3a ${chaos}%)`;updateUI()});$('#trafficSlider').addEventListener('input',e=>{const n=+e.target.value;$('#trafficValue').textContent=n;e.target.style.background=`linear-gradient(90deg,#e85a43 0 ${n*10}%,#343a3a ${n*10}%)`;cars.forEach((c,i)=>c.aiTraffic=i<n)});
$('#chaosBtn').addEventListener('click',()=>{if(!cars.length){spawnWave();return}chaos=Math.min(100,chaos+18);$('#chaosSlider').value=chaos;$('#chaosValue').textContent=`${chaos}%`;$('#chaosSlider').style.background=`linear-gradient(90deg,#e85a43 0 ${chaos}%,#343a3a ${chaos}%)`;cars.forEach((c,i)=>{c.speed*=1.15;if(i%3===0){c.vx+=(Math.random()-.5)*6;c.vz+=(Math.random()-.5)*6}});const target=cars[Math.floor(Math.random()*cars.length)];markWreck(target);updateUI()});
$('#pauseBtn').addEventListener('click',()=>{paused=!paused;$('#pauseBtn').textContent=paused?'▶':'Ⅱ';toast(paused?'SIMULATION PAUSED':'SIMULATION RESUMED')});$('#resetBtn').addEventListener('click',()=>{cars.forEach(c=>scene.remove(c.group));cars.length=0;wrecks=0;elapsed=0;paused=false;$('#pauseBtn').textContent='Ⅱ';$('#spotlightEvent').classList.remove('active');$('.spotlight-empty').style.display='flex';camMode=0;updateCamera();updateUI();renderList();drawMap();toast('ARENA CLEARED — YOUR MOVE')});$('#fullscreenBtn').addEventListener('click',()=>{if(!document.fullscreenElement)arena.requestFullscreen?.();else document.exitFullscreen?.()});$('#cameraBtn').addEventListener('click',()=>{camMode=(camMode+1)%2;updateCamera();$('#cameraBtn').innerHTML=camMode?'CHASE CAM <span>⌄</span>':'CAM 01 <span>⌄</span>';toast(camMode?'CHASE CAMERA ENABLED':'WIDE ARENA CAMERA')});$('#soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('#soundBtn').style.color=soundOn?'#ec755f':'#a7adab';if(soundOn){audioCtx??=new AudioContext();audioCtx.resume();beep(.25)}toast(soundOn?'IMPACT AUDIO ON':'IMPACT AUDIO OFF')});$('#sortBtn').addEventListener('click',()=>{cars.reverse();renderList();toast('GRID ORDER REVERSED')});
const modal=$('#modalBackdrop');$('#helpBtn').addEventListener('click',()=>modal.classList.add('open'));$('#aboutBtn').addEventListener('click',()=>modal.classList.add('open'));$('#modalClose').addEventListener('click',()=>modal.classList.remove('open'));$('#gotItBtn').addEventListener('click',()=>modal.classList.remove('open'));modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open')});window.addEventListener('keydown',e=>{if(e.code==='Enter'&&!modal.classList.contains('open')){e.preventDefault();spawn()}if(e.code==='Space'&&!modal.classList.contains('open')){e.preventDefault();$('#pauseBtn').click()}if(e.code==='Escape')modal.classList.remove('open')});
updateUI();renderList();drawMap();
