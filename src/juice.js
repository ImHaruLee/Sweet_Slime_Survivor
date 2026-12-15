/* V18–19: presentation only, with bounded particle counts and reduced-motion support. */
const juice=(()=>{
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles=[],stomachParticles=[],flights=[],ejections=[],eatUntil=0,hitUntil=0,move=0;
  const clock=()=>performance.now()/1000;
  function burst(list,x,y,color,count=8,spread=90){
    if(reduced)count=Math.min(count,4);
    for(let i=0;i<count;i++){const t=Math.random()*Math.PI*2,s=spread*(.35+Math.random()*.65);list.push({x,y,vx:Math.cos(t)*s,vy:Math.sin(t)*s,age:0,life:.25+Math.random()*.35,color,r:2+Math.random()*3});}
    if(list.length>240)list.splice(0,list.length-240);
  }
  function drawList(ctx,list,dt){for(let i=list.length-1;i>=0;i--){const q=list[i];q.age+=dt;if(q.age>=q.life){list.splice(i,1);continue;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=85*dt;ctx.globalAlpha=1-q.age/q.life;ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,q.r*(1-q.age/q.life*.5),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  // Presentation-only snapshots: removed desserts never participate in collisions,
  // merging, XP or field drops while they are being expelled.
  function spit(items,all=false){
    const sorted=[...items].sort((a,b)=>dessertTop(a)-dessertTop(b));
    if(!sorted.length)return;
    const opening=stomachGeometry(MW,MH,activeCharacter).points;
    const mouthCenter=(opening[0][0]+opening[opening.length-1][0])/2;
    const left=Math.min(opening[0][0],opening[opening.length-1][0]),right=Math.max(opening[0][0],opening[opening.length-1][0]);
    const spacing=all?Math.min(.042,.22/Math.max(1,sorted.length-1)):0;
    sorted.forEach((o,i)=>{
      const r=o.r,rx=dessertRX(o),ry=dessertRY(o);
      const center=all?mouthCenter:Math.max(left,Math.min(right,o.x));
      const delay=reduced?0:i*spacing,prep=reduced?0:all?.10:.075;
      const travel=reduced?.14:all?.44+Math.min(.07,o.y/MH*.07):.32;
      ejections.push({x:o.x,y:o.y,r,rx,ry,t:o.t,rot:o._rot||0,age:-delay,prep,travel,center,openingY:opening[0][1],all,sprayed:false});
    });
    // Bound the visual queue even if several automatic expulsions overlap.
    if(ejections.length>120)ejections.splice(0,ejections.length-120);
  }
  function spitting(){return ejections.some(q=>q.all);}
  function spray(q,x,y){
    if(reduced)return;
    const count=q.all?4:8;
    for(let i=0;i<count;i++){
      const ang=-Math.PI/2+(Math.random()-.5)*1.55,s=90+Math.random()*140;
      stomachParticles.push({x:x+(Math.random()-.5)*q.r*.5,y,vx:Math.cos(ang)*s,vy:Math.sin(ang)*s,age:0,life:.18+Math.random()*.24,color:i%2?'#fff8ed':'#f8c0e1',r:1.8+Math.random()*2.6});
    }
    if(stomachParticles.length>240)stomachParticles.splice(0,stomachParticles.length-240);
  }
  function drawEjections(ctx,dt){
    for(let i=ejections.length-1;i>=0;i--){
      const q=ejections[i];q.age+=dt;
      if(q.age>=q.prep+q.travel){ejections.splice(i,1);continue;}
      const u=Math.max(0,Math.min(1,(q.age-q.prep)/q.travel));
      if(reduced){ctx.save();ctx.globalAlpha=1-u;ctx.translate(q.x,q.y);ctx.scale(q.rx/q.r,q.ry/q.r);dessert(ctx,0,0,q.r,q.t);ctx.restore();continue;}
      const ready=q.age>=q.prep;
      const prep=q.age<0?0:Math.min(1,q.age/q.prep);
      const pull=Math.pow(u,1.55),gather=1-Math.pow(1-u,2);
      const exitY=-q.r-10;
      const x=q.x+(q.center-q.x)*gather+(ready?Math.sin(u*Math.PI)*Math.sin(q.x*.09)*q.r*.13:Math.sin(prep*Math.PI*3)*q.r*.025);
      const y=ready?q.y+(exitY-q.y)*pull:q.y+Math.sin(prep*Math.PI)*Math.min(4,q.r*.08);
      const shrink=1-.42*Math.pow(u,1.4),stretch=ready?1+.30*Math.sin(Math.PI*u):1-.12*Math.sin(prep*Math.PI);
      const alpha=1-Math.max(0,(u-.8)/.2);
      if(ready&&!q.sprayed&&y<=q.openingY){q.sprayed=true;spray(q,x,q.openingY);}
      ctx.save();ctx.globalAlpha=alpha;
      if(ready&&u>.15&&u<.88){ctx.strokeStyle='#fff3e4';ctx.lineWidth=2;ctx.globalAlpha=alpha*.32;for(let k=-1;k<=1;k++){const sx=x+k*q.r*.26;ctx.beginPath();ctx.moveTo(sx,y+q.r*.48);ctx.lineTo(sx,y+q.r*.48+12+u*22);ctx.stroke();}ctx.globalAlpha=alpha;}
      ctx.translate(x,y);ctx.scale(q.rx/q.r*shrink/stretch,q.ry/q.r*shrink*stretch);ctx.rotate(q.rot+Math.sin(q.x*.05)*u*.42);dessert(ctx,0,0,q.r,q.t);ctx.restore();
    }
  }
  function flight(x,y,value){
    const from=M.getBoundingClientRect(),to=$('xpTrack').getBoundingClientRect();if(!from.width||!to.width)return;
    const node=document.createElement('div');node.className='xp-flight';node.textContent='+'+value+' XP';
    const sx=from.left+x/MW*from.width,sy=from.top+y/MH*from.height;
    node.style.left=sx+'px';node.style.top=sy+'px';node.style.setProperty('--dx',(to.left+to.width*.5-sx)+'px');node.style.setProperty('--dy',(to.top+to.height*.5-sy)+'px');
    document.body.appendChild(node);flights.push(node);while(flights.length>12)flights.shift().remove();
    setTimeout(()=>{node.remove();flights=flights.filter(n=>n!==node);},800);
  }
  function flash(id,cls){const n=$(id);if(!n)return;n.classList.remove(cls);void n.offsetWidth;n.classList.add(cls);setTimeout(()=>n.classList.remove(cls),520);}
  return {reduced,reset(){particles=[];stomachParticles=[];ejections=[];flights.forEach(n=>n.remove());flights=[];eatUntil=hitUntil=move=0;},
    moving(v){move=v?1:0;},motion(){return {move,eat:clock()<eatUntil,hit:clock()<hitUntil};},
    hit(e){const now=clock();if(e.boss){/* Fixed 80ms flash, then 170ms of normal art. Continuous hits never extend the flash. */if(now>=(e.nextFlashAt||0)){e.flashUntil=now+.08;e.nextFlashAt=now+.25;}}else e.flashUntil=now+.09;burst(particles,e.x,e.y,'#fff6da',3,52);},
    white(e){return clock()<(e.flashUntil||0);},
    kill(e){burst(particles,e.x,e.y,e.color,9+e.tier*2,95);},
    playerHit(){hitUntil=clock()+.19;burst(particles,p.x,p.y,'#ff91b0',9,85);},
    eat(){eatUntil=clock()+.24;burst(particles,p.x,p.y,'#ffe2a5',7,55);},
    drop(x,y){burst(stomachParticles,x,y,'#f8c0e1',4,38);},
    merge(x,y,t,chain){burst(stomachParticles,x,y,colors[Math.min(t,colors.length-1)],Math.min(24,10+chain*3),105);if(chain>1)flash('merge','combo-flash');},
    finalMerge(x,y){eatUntil=clock()+.34;burst(stomachParticles,x,y,'#ffe4a3',18,115);flight(x,y,FINAL_DIGEST_XP);flash('xpTrack','xp-flash');},
    level(){flash('xpTrack','xp-flash');burst(particles,p.x,p.y,'#ffe19b',25,140);},
    evolve(){flash('battle','evolution-flash');burst(particles,p.x,p.y,'#ffd16b',36,180);},
    spit,spitting,
    world(ctx,dt){drawList(ctx,particles,dt);},stomach(ctx,dt){drawEjections(ctx,dt);drawList(ctx,stomachParticles,dt);}
  };
})();
