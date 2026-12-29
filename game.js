(() => {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const ui = {
    start: $('startBtn'), startText: $('startText'), simState: $('simState'), simSubstate: $('simSubstate'),
    distance: $('distance'), wind: $('windSpeed'), pressure: $('pressure'), rating: $('rating'), windBar: $('windBar'),
    rangeFill: $('rangeFill'), rangePin: document.querySelector('.range-pin'), timeline: $('timelineProgress'), timelinePin: document.querySelector('.timeline-marker'),
    status: $('statusLabel'), localTime: $('localTime'), clock: $('clock'), radar: $('radarTime'), view: $('viewLabel'),
    hint: $('sceneHint'), toast: $('toast'), note: $('fieldNote'), objectiveCount: $('objectiveCount'), probeCount: $('probeCount'),
    alertTitle: $('alertTitle'), alertText: $('alertText'), pressureDelta: $('pressureDelta')
  };
  const state = { running:false, ended:false, progress:0, speed:1, windOn:true, gridOn:false, probes:[], particles:[], time:0, last:0, toastTimer:0, sound:false, audio:null };
  let W=800,H=400,DPR=1;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  function resize(){const r=canvas.getBoundingClientRect();DPR=Math.min(devicePixelRatio||1,2);W=Math.max(1,r.width);H=Math.max(1,r.height);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)}
  new ResizeObserver(resize).observe(canvas); resize();
  function mixColor(a,b,t){const aa=parseInt(a.slice(1),16),bb=parseInt(b.slice(1),16),ar=aa>>16,ag=aa>>8&255,ab=aa&255,br=bb>>16,bg=bb>>8&255,bb_=bb&255;return `rgb(${Math.round(lerp(ar,br,t))},${Math.round(lerp(ag,bg,t))},${Math.round(lerp(ab,bb_,t))})`}
  // Screen-space storm center (fraction of scene width) shared by clouds, funnel, wind and probe readings.
  const stormCenterX=p=>.82-p*.20;
  function drawSky(g, ground){
    const p=state.progress;
    const sky=ctx.createLinearGradient(0,0,0,ground);sky.addColorStop(0,mixColor('#8da2a0','#46575c',p*.82));sky.addColorStop(.46,mixColor('#bdc6b8','#89938d',p*.85));sky.addColorStop(1,'#d0c8b3');ctx.fillStyle=sky;ctx.fillRect(0,0,W,ground+2);
    // distant rain curtains and soft shafts
    for(let i=0;i<15;i++){const x=((i*173-W*.11)% (W*1.1));const top=H*(.25+hash(i+3)*.14);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x-25,ground*.79);ctx.lineTo(x-42,ground*.79);ctx.lineTo(x-12,top);ctx.fillStyle=`rgba(59,73,76,${.025+p*.06})`;ctx.fill()}
    // Broken stratocumulus cloud deck
    for(let layer=0;layer<3;layer++){
      const y=ground*(.25+layer*.105);ctx.beginPath();ctx.moveTo(0,y+23);ctx.lineTo(0,y+8);
      for(let x=0;x<=W+18;x+=18){const nx=x+layer*61;const swell=Math.sin(nx*.011+layer*2.7)*8+Math.sin(nx*.031+1.6)*4+hash(Math.floor(nx/18)+layer*97)*8;ctx.lineTo(x,y+swell-7)}
      ctx.lineTo(W,y+34);ctx.lineTo(0,y+34);ctx.closePath();ctx.fillStyle=layer===0?`rgba(232,231,211,${.12+p*.1})`:`rgba(80,94,97,${.07+p*.13})`;ctx.fill();
    }
    // Tornadic storm's broad dark wall cloud to the right
    const cx=W*stormCenterX(p), cloudY=ground*.35;const cloudGrad=ctx.createLinearGradient(0,cloudY-65,0,cloudY+45);cloudGrad.addColorStop(0,`rgba(43,54,59,${.22+p*.38})`);cloudGrad.addColorStop(.65,`rgba(44,55,59,${.28+p*.38})`);cloudGrad.addColorStop(1,'rgba(78,88,88,.08)');
    ctx.beginPath();ctx.moveTo(cx-W*.47,cloudY+23);ctx.bezierCurveTo(cx-W*.36,cloudY-10,cx-W*.30,cloudY-24,cx-W*.20,cloudY-20);ctx.bezierCurveTo(cx-W*.12,cloudY-78,cx-W*.01,cloudY-66,cx+W*.04,cloudY-42);ctx.bezierCurveTo(cx+W*.14,cloudY-66,cx+W*.31,cloudY-26,cx+W*.43,cloudY-30);ctx.lineTo(W,cloudY+45);ctx.lineTo(0,cloudY+46);ctx.closePath();ctx.fillStyle=cloudGrad;ctx.fill();
    // Mammatus/cloud texture streaks
    ctx.save();ctx.globalAlpha=.08+p*.05;for(let i=0;i<30;i++){let x=cx-W*.38+hash(i+8)*W*.72,y=cloudY-25+hash(i+28)*38;ctx.beginPath();ctx.ellipse(x,y,7+hash(i+67)*13,3+hash(i+97)*5,0,0,Math.PI*2);ctx.fillStyle='#28363b';ctx.fill()}ctx.restore();
    // distant horizon haze
    const haze=ctx.createLinearGradient(0,ground*.59,0,ground*.89);haze.addColorStop(0,'rgba(219,219,196,0)');haze.addColorStop(1,`rgba(223,204,163,${.42-p*.19})`);ctx.fillStyle=haze;ctx.fillRect(0,ground*.58,W,ground*.32);
  }
  function drawTerrain(ground){
    const h=H;const land=ctx.createLinearGradient(0,ground,0,h);land.addColorStop(0,'#777660');land.addColorStop(.17,'#75745e');land.addColorStop(1,'#484b3e');ctx.fillStyle=land;ctx.fillRect(0,ground,W,h-ground);
    // field bands
    for(let i=0;i<7;i++){const y=ground+14+i*i*1.35;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=W;x+=40)ctx.lineTo(x,y+Math.sin(x*.018+i)*2);ctx.strokeStyle=`rgba(194,177,129,${.08-i*.006})`;ctx.lineWidth=1;ctx.stroke()}
    // distant tree line silhouettes
    for(let i=0;i<Math.ceil(W/16);i++){let x=i*16-4,base=ground+2+hash(i)*4,size=5+hash(i+42)*13;ctx.fillStyle=i%4===0?'#45544c':'#526052';ctx.beginPath();ctx.moveTo(x-size*.55,base);ctx.lineTo(x-size*.35,base-size*.48);ctx.lineTo(x-size*.27,base-size*.51);ctx.lineTo(x-size*.14,base-size);ctx.lineTo(x,base-size*.72);ctx.lineTo(x+size*.22,base-size*1.1);ctx.lineTo(x+size*.34,base-size*.61);ctx.lineTo(x+size*.54,base-size*.55);ctx.lineTo(x+size*.5,base);ctx.closePath();ctx.fill()}
    // terrain foreground lip
    ctx.fillStyle='#333c35';ctx.fillRect(0,ground+15,W,3);
    // road toward horizon, shoulder and dashed center
    const roadY=ground+31;ctx.beginPath();ctx.moveTo(W*.10,roadY);ctx.lineTo(W*.40,ground);ctx.lineTo(W*.55,ground);ctx.lineTo(W*.89,roadY);ctx.lineTo(W*.89,roadY+14);ctx.lineTo(W*.10,roadY+14);ctx.closePath();ctx.fillStyle='#4b4e49';ctx.fill();ctx.strokeStyle='#c1b790';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(W*.4,ground+1);ctx.lineTo(W*.1,roadY);ctx.moveTo(W*.55,ground+1);ctx.lineTo(W*.89,roadY);ctx.stroke();
    ctx.setLineDash([12,10]);ctx.beginPath();ctx.moveTo(W*.475,ground+3);ctx.lineTo(W*.5,roadY+14);ctx.strokeStyle='#c7b988';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
    // road-side grass
    for(let i=0;i<Math.floor(W/6);i++){const x=hash(i+4)*W,y=ground+18+hash(i+79)*23;ctx.beginPath();ctx.moveTo(x,y+4);ctx.lineTo(x-2+hash(i)*5,y-2-hash(i+29)*5);ctx.strokeStyle=i%2?'#9b986c':'#a0a076';ctx.globalAlpha=.4;ctx.stroke();ctx.globalAlpha=1}
    // Observer vehicle in left foreground
    const vx=W*.15,vy=ground+10,s=Math.max(.65,Math.min(1.05,W/700));ctx.save();ctx.translate(vx,vy);ctx.scale(s,s);ctx.fillStyle='#242d2d';ctx.fillRect(0,0,96,23);ctx.fillStyle='#303c3c';ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(27,-13);ctx.lineTo(69,-13);ctx.lineTo(83,0);ctx.closePath();ctx.fill();ctx.fillStyle='#81908a';ctx.globalAlpha=.62;ctx.fillRect(30,-10,16,8);ctx.fillRect(49,-10,16,8);ctx.globalAlpha=1;ctx.fillStyle='#b4c36e';ctx.fillRect(89,7,5,4);ctx.fillStyle='#101616';ctx.beginPath();ctx.arc(20,23,8,0,Math.PI*2);ctx.arc(73,23,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#929b91';ctx.beginPath();ctx.arc(20,23,3.5,0,Math.PI*2);ctx.arc(73,23,3.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d2d7cd';ctx.font='7px monospace';ctx.fillText('INTERCEPTOR 07',8,17);ctx.restore();
    // shelter sign / small farmhouse
    const hx=W*.73,hy=ground-1;ctx.fillStyle='#6b6252';ctx.fillRect(hx,hy-19,25,19);ctx.beginPath();ctx.moveTo(hx-4,hy-18);ctx.lineTo(hx+12,hy-31);ctx.lineTo(hx+29,hy-18);ctx.closePath();ctx.fillStyle='#494b43';ctx.fill();ctx.fillStyle='#cfb37a';ctx.fillRect(hx+5,hy-12,5,5);ctx.fillRect(hx+16,hy-12,5,5);ctx.fillStyle='#302f2a';ctx.fillRect(hx+10,hy-8,6,8);ctx.fillStyle='#d6e1d3';ctx.font='7px monospace';ctx.fillText('CELLAR',hx-6,hy-35);
    // transmission tower at far field
    const tx=W*.32,ty=ground+1;ctx.strokeStyle='#59625b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx-10,ty);ctx.lineTo(tx,ty-52);ctx.lineTo(tx+10,ty);ctx.moveTo(tx-6,ty-24);ctx.lineTo(tx+6,ty-24);ctx.moveTo(tx-4,ty-36);ctx.lineTo(tx+4,ty-36);ctx.moveTo(tx-8,ty-10);ctx.lineTo(tx+8,ty-10);ctx.moveTo(tx-10,ty);ctx.lineTo(tx+10,ty);ctx.stroke();ctx.beginPath();ctx.arc(tx,ty-53,2,0,Math.PI*2);ctx.fillStyle='#d4dfc6';ctx.fill();
  }
  const funnelProfile=t=>.12+.90*Math.pow(clamp(1-t,0,1),.72)+Math.sin(Math.PI*clamp(t,0,1))*.06;
  function stormGeometry(ground){const p=state.progress,cx=W*stormCenterX(p),top=ground*lerp(.49,.35,Math.pow(p,.82)),height=ground-top,width=Math.max(4.5,height*lerp(.055,.295,Math.pow(p,.88)));return{cx,top,ground,height,width}}
  function drawTornado(ground,now){
    const {cx,top,height,width}=stormGeometry(ground),p=state.progress;if(height<3)return;
    ctx.save();
    // distant rain/dust curtain under funnel
    if(p>.17){const alpha=clamp((p-.17)*.45,0,.26);ctx.fillStyle=`rgba(82,82,69,${alpha})`;ctx.beginPath();ctx.ellipse(cx,ground-1,width*2.6,Math.max(3,height*.035),0,0,Math.PI*2);ctx.fill()}
    // main rotating condensation funnel silhouette
    const grad=ctx.createLinearGradient(cx-width,top,cx+width,ground);grad.addColorStop(0,'rgba(49,57,58,.68)');grad.addColorStop(.3,'rgba(54,61,60,.78)');grad.addColorStop(.68,'rgba(67,69,64,.85)');grad.addColorStop(1,'rgba(79,76,65,.72)');
    const edge=(t,side)=>{const wobble=Math.sin(t*18+now*.00035)*.045+Math.sin(t*39-now*.00023)*.025;return cx+side*width*(funnelProfile(t)+wobble)};
    ctx.beginPath();ctx.moveTo(edge(0,-1),top);for(let i=1;i<=26;i++){const t=i/26,y=top+height*t;ctx.lineTo(edge(t,-1),y)}for(let i=26;i>=0;i--){const t=i/26,y=top+height*t;ctx.lineTo(edge(t,1),y)}ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    // rotating striations, tapered with funnel cross section
    ctx.save();ctx.beginPath();for(let i=0;i<=24;i++){const t=i/24;ctx.lineTo(edge(t,-1),top+height*t)}for(let i=24;i>=0;i--){const t=i/24;ctx.lineTo(edge(t,1),top+height*t)}ctx.closePath();ctx.clip();
    const turns=4+Math.floor(p*4);for(let j=0;j<turns;j++){ctx.beginPath();for(let k=0;k<=60;k++){const t=k/60,yy=top+height*t;const prof=funnelProfile(t);const phase=t*turns*Math.PI*2+now*.0005*(1+p*2)+j*Math.PI*2/turns;const xx=cx+Math.sin(phase)*width*prof*.67; if(k===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.strokeStyle=j%2?'rgba(207,200,176,.12)':'rgba(224,215,192,.18)';ctx.lineWidth=Math.max(.7,width*.065);ctx.stroke()}
    // translucent side light on rotating wall
    ctx.beginPath();ctx.moveTo(cx-width*.55,top+height*.12);ctx.bezierCurveTo(cx-width*.40,top+height*.32,cx-width*.23,top+height*.52,cx-width*.07,top+height*.82);ctx.strokeStyle='rgba(225,224,205,.20)';ctx.lineWidth=Math.max(1,width*.09);ctx.stroke();ctx.restore();
    // ragged condensation around the funnel's foot
    const dustN=Math.floor(8+p*35);for(let i=0;i<dustN;i++){const a=hash(i+3)*Math.PI*2,rr=width*(.36+hash(i+23)*1.25),x=cx+Math.cos(a)*rr,y=ground-2-hash(i+83)*Math.max(2,height*.04);ctx.beginPath();ctx.ellipse(x,y,1+hash(i+123)*3,1+hash(i+221)*2,0,0,Math.PI*2);ctx.fillStyle=`rgba(183,167,128,${.15+hash(i+63)*.28})`;ctx.fill()}
    // cloud base connection
    if(p>.32){ctx.fillStyle='rgba(51,60,61,.19)';ctx.beginPath();ctx.ellipse(cx,top+3,width*1.6,Math.max(2,width*.32),0,0,Math.PI*2);ctx.fill()}
    ctx.restore();
  }
  function drawWind(ground,now){
    if(!state.windOn)return;const p=state.progress;const {cx,width}=stormGeometry(ground);const alpha=clamp(.22+p*.5,.22,.68);ctx.save();
    // converging wind ribbons around the storm
    for(let i=0;i<9;i++){const y=ground-20-i*(ground*.062),startX=W*(.20+(i%3)*.095),endX=cx-width*(.7+hash(i+3)*.3),amp=3+hash(i+47)*10;ctx.beginPath();ctx.moveTo(startX,y);ctx.bezierCurveTo(lerp(startX,endX,.38),y+Math.sin(now*.001+i)*amp,lerp(startX,endX,.7),y-amp*.4,endX,y+Math.cos(i+now*.001)*3);ctx.strokeStyle=`rgba(217,243,156,${alpha*.36})`;ctx.lineWidth=1;ctx.stroke();
      for(let j=0;j<3;j++){const t=(now*.00009*(.3+p)+hash(i*7+j)*1.2)%1,x=lerp(startX,endX,t),yy=y+Math.sin(t*5+i+now*.001)*amp*.45;ctx.fillStyle=`rgba(227,247,180,${alpha*(.62+hash(j+9)*.30)})`;ctx.beginPath();ctx.arc(x,yy,1.1,0,Math.PI*2);ctx.fill()}}
    // sparse directional vectors at field height
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){const x=W*.12+col*W*.093+((row%2)*12),y=ground-22-row*20;const dx=14+p*22,dy=Math.sin((x-cx)*.013+row)*4;ctx.strokeStyle=`rgba(230,244,197,${.18+p*.36})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.lineTo(x+dx-4,y+dy-2);ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx-4,y+dy+2);ctx.stroke()}
    ctx.restore();
  }
  function drawProbes(ground){const placed=[];state.probes.forEach((p,i)=>{const x=p.x*W,y=ground;ctx.save();ctx.strokeStyle='#f1b176';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y-1);ctx.lineTo(x,y-10);ctx.stroke();ctx.fillStyle='#f4bb7d';ctx.beginPath();ctx.arc(x,y-12,3,0,Math.PI*2);ctx.fill();const label=`P${i+1}  ${p.reading} MPH`;ctx.font='7px monospace';const bw=Math.ceil(ctx.measureText(label).width)+9,bx=clamp(x-bw/2,3,W-bw-3);let row=0;while(placed.some(b=>b.row===row&&bx<b.x+b.w+3&&bx+bw+3>b.x))row++;placed.push({row,x:bx,w:bw});const by=y-27-row*13;ctx.fillStyle='#111817e0';ctx.fillRect(bx,by,bw,13);ctx.strokeStyle='rgba(244,187,125,.42)';ctx.lineWidth=.6;ctx.strokeRect(bx+.5,by+.5,bw-1,12);ctx.fillStyle='#f6d5aa';ctx.fillText(label,bx+4.5,by+9);ctx.restore()})}
  function drawGrid(ground){if(!state.gridOn)return;ctx.save();ctx.strokeStyle='rgba(228,243,220,.19)';ctx.lineWidth=.6;for(let x=0;x<W;x+=W/10){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,ground);ctx.stroke()}for(let y=ground*.18;y<ground;y+=ground*.16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.restore()}
  function draw(now=0){if(!W||!H)return;const ground=H*.78;ctx.clearRect(0,0,W,H);drawSky(ctx,ground);drawTerrain(ground);drawTornado(ground,now);drawWind(ground,now);drawProbes(ground);drawGrid(ground);}
  function updateUI(){
    const p=state.progress,dist=4.2-p*3.72,wind=Math.round(18+p*250),pres=Math.round(1008-p*48);
    const deployed=state.probes.length,remaining=3-deployed,peak=deployed?Math.max(...state.probes.map(q=>q.reading)):0,gust=state.probes.some(q=>q.reading>=65),complete=deployed===3&&gust,warning=p<.38;
    ui.distance.textContent=dist.toFixed(1);ui.wind.textContent=wind;ui.pressure.textContent=pres;ui.windBar.style.width=`${Math.min(100,wind/250*100)}%`;ui.rangeFill.style.width=`${p*87+8}%`;ui.rangePin.style.left=`${p*87+8}%`;ui.timeline.style.width=`${p*100}%`;ui.timelinePin.style.left=`${p*100}%`;ui.rating.textContent=wind<65?'EF0':wind<110?'EF1':wind<140?'EF2':wind<170?'EF3':'EF4';ui.pressureDelta.textContent=p<.08?'STEADY':`−${Math.round(p*48)} MB`;ui.view.textContent=`NNE · ${dist.toFixed(1)} KM`;ui.localTime.textContent=`${String(18+Math.floor(p*2)).padStart(2,'0')}:${String((42+Math.floor(p*39))%60).padStart(2,'0')}`;
    const deployHint=remaining>0?`CLICK THE GROUND TO DEPLOY A SENSOR PROBE <span>·</span> ${remaining} AVAILABLE`:'PROBE NETWORK ARMED <span>·</span> COLLECTING STORM DATA';
    const warningTitle=warning?'TORNADO WARNING · WATCH THE TRACK':'TORNADO ON THE GROUND · TAKE COVER';
    const warningText=warning?'Rotation confirmed. Deploy probes along the path.':'Violent winds in the field. Complete data capture now.';
    if(!state.running&&!state.ended){
      const paused=p>0;
      ui.status.textContent=paused?'SIMULATION PAUSED':'SANDBOX STANDBY';
      ui.simState.textContent='SIMULATION PAUSED';
      ui.simSubstate.textContent=paused?`STORM HOLDING · T+${timeStamp(state.time)} · RESUME TO CONTINUE`:'STORM IS DISTANT · OBSERVE CONDITIONS';
      ui.alertTitle.textContent=paused?warningTitle:'SEVERE WEATHER WATCH';
      ui.alertText.textContent=paused?warningText:'Conditions favorable for tornadogenesis.';
      ui.hint.innerHTML=paused&&remaining===0?'ALL PROBES DEPLOYED <span>·</span> RESUME SIMULATION TO INTERCEPT':remaining>0?`CLICK THE GROUND TO DEPLOY A SENSOR PROBE <span>·</span> ${remaining} AVAILABLE`:'ALL PROBES DEPLOYED <span>·</span> RESUME TO CONTINUE';
      if(paused)ui.note.textContent=deployed>0?`Storm holding · peak recorded gust ${peak} mph across ${deployed} probe${deployed===1?'':'s'}.`:'Storm holding · deploy probes before resuming.';
    }else if(state.running){
      ui.status.textContent='LIVE SIMULATION';
      ui.simState.textContent='SIMULATION RUNNING';
      ui.simSubstate.textContent=`STORM APPROACHING · T+${timeStamp(state.time)}`;
      ui.alertTitle.textContent=warningTitle;
      ui.alertText.textContent=warningText;
      ui.hint.innerHTML=deployHint;
      ui.note.textContent=deployed>0?`Probe network live · peak recorded gust ${peak} mph across ${deployed} probe${deployed===1?'':'s'}.`:'Awaiting deployment. Click the landscape to place a probe.';
    }else{
      ui.status.textContent=complete?'INTERCEPT COMPLETE':deployed===3?'INTERCEPT INCOMPLETE':'SESSION ENDED';
      ui.simState.textContent=complete?'DATA COLLECTION COMPLETE':deployed===3?'INTERCEPT INCOMPLETE':'STORM HAS PASSED';
      ui.simSubstate.textContent=complete?'ALL FIELD OBJECTIVES ACHIEVED':deployed===3?'GUST TARGET MISSED · RESET TO TRY AGAIN':'RESET TO RUN ANOTHER INTERCEPT';
      ui.alertTitle.textContent=complete?'SUCCESSFUL INTERCEPT':deployed===3?'GUST TARGET MISSED':'FIELD SESSION CLOSED';
      ui.alertText.textContent=complete?'Probe network captured the storm passage.':deployed===3?'The full network deployed, but no probe logged 65+ mph.':'The storm crossed the observation zone.';
      ui.hint.innerHTML=complete?'SESSION COMPLETE <span>·</span> RESET TO TRY AGAIN':'SESSION ENDED <span>·</span> RESET TO TRY AGAIN';
      ui.note.textContent=complete?'Intercept complete · three-probe network recorded the storm passage.':deployed===3?'Intercept incomplete · probes were outside the storm\'s strongest winds.':'Storm passed · reset to run another intercept.';
    }
    ui.objectiveCount.textContent=`${[deployed>0,gust,deployed===3].filter(Boolean).length}/3`;
    ui.probeCount.textContent=deployed===3?'ALL PROBES DEPLOYED':`0${remaining} UNDEPLOYED`;
    for(let i=1;i<=3;i++){const el=$(`obj${i}`);el.classList.toggle('done',i===1?deployed>0:i===2?gust:deployed===3);el.querySelector('.objective-state').textContent=el.classList.contains('done')?'DONE':(i===2&&deployed>0?(state.ended?'MISSED':'TRACK'):'OPEN')}
    document.querySelectorAll('.probe-slot').forEach((el,i)=>{el.classList.toggle('deployed',!!state.probes[i]);el.classList.toggle('available',!state.probes[i]);el.querySelector('b').textContent=state.probes[i]?'LIVE':'READY'});
    ui.startText.textContent=state.running?'PAUSE SIMULATION':state.ended?(complete?'SESSION COMPLETE':'SESSION ENDED'):p>0?'RESUME SIMULATION':'START SIMULATION';
    ui.start.classList.toggle('running',state.running);
    ui.start.querySelector('.start-icon').textContent=state.running?'Ⅱ':state.ended?(complete?'✓':'×'):'▶';
    ui.start.disabled=state.ended;
  }
  function timeStamp(t){const s=Math.floor(t);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
  let toastTimer;function toast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2100)}
  function frame(t){if(state.last){const dt=Math.min(.1,(t-state.last)/1000);if(state.running){state.time+=dt*state.speed;state.progress=Math.min(1,state.progress+dt*state.speed/95);for(const probe of state.probes){const stormX=stormCenterX(state.progress);const liveReading=Math.round(18+state.progress*210*Math.exp(-Math.abs(probe.x-stormX)*4.2));probe.reading=Math.max(probe.reading,liveReading)}if(state.progress>=1){state.running=false;state.ended=true;const complete=state.probes.length===3&&state.probes.some(q=>q.reading>=65);toast(complete?'INTERCEPT COMPLETE · DATA SECURED':state.probes.length===3?'INTERCEPT INCOMPLETE · GUST TARGET MISSED':'STORM PASSED · SESSION CLOSED');updateClock();}}}state.last=t;draw(t);updateUI();requestAnimationFrame(frame)}requestAnimationFrame(frame);
  function deploy(e){if(state.ended){toast('SESSION ENDED · RESET TO RUN AGAIN');return}if(state.probes.length>=3){toast('ALL THREE PROBES ARE IN THE FIELD');return}const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(y<.75||y>.98){toast('SELECT A CLEAR SPOT ON THE GROUND');return}const local=clamp(Math.abs((x-stormCenterX(state.progress))*1.6),0,1);const reading=Math.round(12+state.progress*145*(1-local*.62));state.probes.push({x:clamp(x,.025,.975),reading});ui.note.textContent=`Probe ${String(state.probes.length).padStart(2,'0')} live · ${reading} mph local wind reading.`;toast(`PROBE ${String(state.probes.length).padStart(2,'0')} DEPLOYED · ${reading} MPH`);updateUI()}
  canvas.addEventListener('click',deploy);
  ui.start.addEventListener('click',()=>{if(state.ended)return;state.running=!state.running;if(state.running){toast('SIMULATION LIVE · STORM TRACK ACTIVE')}else toast('SIMULATION PAUSED');updateUI();updateClock()});
  $('resetBtn').addEventListener('click',()=>{state.running=false;state.ended=false;state.progress=0;state.probes=[];state.time=0;state.speed=1;$('speedText').textContent='1.0';ui.note.textContent='Awaiting deployment. Click the landscape to place a probe.';toast('FIELD SESSION RESET · RADAR LINK ACTIVE');updateUI();updateClock()});
  $('windToggle').addEventListener('click',e=>{state.windOn=!state.windOn;e.currentTarget.classList.toggle('active',state.windOn)});
  $('gridToggle').addEventListener('click',e=>{state.gridOn=!state.gridOn;e.currentTarget.classList.toggle('active',state.gridOn)});
  $('speedBtn').addEventListener('click',()=>{state.speed=state.speed===1?2:state.speed===2?5:state.speed===5?.5:1;$('speedText').textContent=state.speed.toFixed(1)});
  $('expandBtn').addEventListener('click',()=>{$('sceneFrame').classList.toggle('expanded')});
  $('helpBtn').addEventListener('click',()=>{$('helpModal').classList.add('open');$('helpModal').setAttribute('aria-hidden','false')});
  function closeHelp(){$('helpModal').classList.remove('open');$('helpModal').setAttribute('aria-hidden','true')};$('closeHelp').addEventListener('click',closeHelp);$('helpModal').addEventListener('click',e=>{if(e.target===$('helpModal'))closeHelp()});
  document.addEventListener('keydown',e=>{if(e.code==='Escape'){closeHelp();$('sceneFrame').classList.remove('expanded')}if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();ui.start.click()}if(e.key.toLowerCase()==='r')$('resetBtn').click()});
  $('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').style.color=state.sound?'var(--lime)':'';if(state.sound){try{const AC=window.AudioContext||window.webkitAudioContext;if(!state.audio){const ac=new AC(),osc=ac.createOscillator(),gain=ac.createGain(),filter=ac.createBiquadFilter();osc.type='triangle';osc.frequency.value=47;filter.type='lowpass';filter.frequency.value=120;gain.gain.value=.012;osc.connect(filter).connect(gain).connect(ac.destination);osc.start();state.audio={ac,gain}}state.audio.ac.resume();state.audio.gain.gain.setTargetAtTime(.016,.1,.4)}catch(_){toast('AUDIO NOT AVAILABLE IN THIS BROWSER')}}else if(state.audio){state.audio.gain.gain.setTargetAtTime(0,.1,.2)}});
  let wallStart=Date.now();function updateClock(){const d=new Date();ui.clock.textContent=`${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}:${String(d.getUTCSeconds()).padStart(2,'0')}Z`;ui.radar.textContent=state.running||state.ended?timeStamp(state.time):state.progress>0?timeStamp(state.time)+' HOLD':'--:--:--'}setInterval(updateClock,1000);updateClock();
  updateUI();
})();
