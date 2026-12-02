/* V18–19: presentation only, with bounded particle counts and reduced-motion support. */
const juice=(()=>{
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles=[],stomachParticles=[],flights=[],eatUntil=0,hitUntil=0,move=0;
  const clock=()=>performance.now()/1000;
  function burst(list,x,y,color,count=8,spread=90){
    if(reduced)count=Math.min(count,4);
    for(let i=0;i<count;i++){const t=Math.random()*Math.PI*2,s=spread*(.35+Math.random()*.65);list.push({x,y,vx:Math.cos(t)*s,vy:Math.sin(t)*s,age:0,life:.25+Math.random()*.35,color,r:2+Math.random()*3});}
    if(list.length>240)list.splice(0,list.length-240);
  }
  function drawList(ctx,list,dt){for(let i=list.length-1;i>=0;i--){const q=list[i];q.age+=dt;if(q.age>=q.life){list.splice(i,1);continue;}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=85*dt;ctx.globalAlpha=1-q.age/q.life;ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,q.r*(1-q.age/q.life*.5),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  function flight(x,y,value){
    const from=M.getBoundingClientRect(),to=$('xpTrack').getBoundingClientRect();if(!from.width||!to.width)return;
    const node=document.createElement('div');node.className='xp-flight';node.textContent='+'+value+' XP';
    const sx=from.left+x/MW*from.width,sy=from.top+y/MH*from.height;
    node.style.left=sx+'px';node.style.top=sy+'px';node.style.setProperty('--dx',(to.left+to.width*.5-sx)+'px');node.style.setProperty('--dy',(to.top+to.height*.5-sy)+'px');
    document.body.appendChild(node);flights.push(node);while(flights.length>12)flights.shift().remove();
    setTimeout(()=>{node.remove();flights=flights.filter(n=>n!==node);},800);
  }
  function flash(id,cls){const n=$(id);if(!n)return;n.classList.remove(cls);void n.offsetWidth;n.classList.add(cls);setTimeout(()=>n.classList.remove(cls),520);}
  return {reduced,reset(){particles=[];stomachParticles=[];flights.forEach(n=>n.remove());flights=[];eatUntil=hitUntil=move=0;},
    moving(v){move=v?1:0;},motion(){return {move,eat:clock()<eatUntil,hit:clock()<hitUntil};},
    hit(e){e.flashUntil=clock()+.09;burst(particles,e.x,e.y,'#fff6da',3,52);},
    white(e){return clock()<(e.flashUntil||0);},
    kill(e){burst(particles,e.x,e.y,e.color,9+e.tier*2,95);},
    playerHit(){hitUntil=clock()+.19;burst(particles,p.x,p.y,'#ff91b0',9,85);},
    eat(){eatUntil=clock()+.24;burst(particles,p.x,p.y,'#ffe2a5',7,55);},
    drop(x,y){burst(stomachParticles,x,y,'#f8c0e1',4,38);},
    merge(x,y,t,chain){burst(stomachParticles,x,y,colors[Math.min(t,colors.length-1)],Math.min(24,10+chain*3),105);if(chain>1)flash('merge','combo-flash');},
    digest(x,y,t){eatUntil=clock()+.34;burst(stomachParticles,x,y,'#ffe4a3',18,115);flight(x,y,xpValues[t]);flash('xpTrack','xp-flash');},
    finalMerge(x,y){flight(x,y,xpValues[xpValues.length-1]*2);flash('xpTrack','xp-flash');},
    level(){flash('xpTrack','xp-flash');burst(particles,p.x,p.y,'#ffe19b',25,140);},
    evolve(){flash('battle','evolution-flash');burst(particles,p.x,p.y,'#ffd16b',36,180);},
    world(ctx,dt){drawList(ctx,particles,dt);},stomach(ctx,dt){drawList(ctx,stomachParticles,dt);}
  };
})();
