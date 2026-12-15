/* V20: original procedural audio, no external assets. Web Audio begins only after interaction. */
const sound=(()=>{
  let ctx,master,music,sfx,timer=null,beat=0,lastHit=0,lastKill=0,lastPick=0,muted=false,vol=.45,playing=false;
  try{muted=localStorage.getItem('sss-muted')==='1';const saved=localStorage.getItem('sss-volume');if(saved!==null&&Number.isFinite(Number(saved)))vol=Math.max(0,Math.min(1,Number(saved)));}catch{}
  const update=()=>{if(master)master.gain.setTargetAtTime(muted?0:vol,ctx.currentTime,.04);};
  function unlock(){try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ctx=new C();master=ctx.createGain();music=ctx.createGain();sfx=ctx.createGain();master.gain.value=muted?0:vol;music.gain.value=.19;sfx.gain.value=.48;music.connect(master);sfx.connect(master);master.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true;}catch{return false;}}
  function tone(hz,dur,amp,type='sine',delay=0,to=hz,bus=sfx){if(!ctx||ctx.state!=='running'||!bus||muted)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.02);}
  const note=n=>440*Math.pow(2,(n-69)/12);
  const melody=[72,76,79,76,74,77,81,77,72,76,79,84,71,74,77,79,69,72,76,72,67,71,74,71,69,72,76,79,67,71,74,77];
  const bass=[48,50,48,43,45,43,45,43];
  function tick(){if(!playing||!ctx||ctx.state!=='running')return;const n=melody[beat%melody.length];tone(note(n),.17,.12,'sine',0,note(n),music);if(beat%4===0){const b=bass[Math.floor(beat/4)%bass.length];tone(note(b),.6,.14,'triangle',0,note(b),music);tone(note(b+7),.48,.045,'sine',.025,note(b+7),music);}beat=(beat+1)%melody.length;}
  function play(on){playing=on;if(!on){if(timer!==null)clearInterval(timer);timer=null;return;}if(timer===null){tick();timer=setInterval(tick,240);}}
  function event(name,n=1){if(!ctx||muted)return;const now=ctx.currentTime;switch(name){
    case 'hit':if(now-lastHit<.10)return;lastHit=now;tone(440,.07,.07,'triangle',0,210);break;
    case 'kill':if(now-lastKill<.075)return;lastKill=now;tone(250,.11,.13,'sine',0,530);break;
    case 'pick':if(now-lastPick<.10)return;lastPick=now;tone(780,.12,.11,'sine',0,1120);break;
    case 'drop':tone(260,.10,.11,'sine',0,165);break;
    case 'merge':tone(420+Math.min(n,6)*65,.16,.15,'triangle',0,840+Math.min(n,6)*65);break;
    case 'digest':tone(660,.17,.14,'sine',0,1320);tone(990,.22,.08,'sine',.08,1480);break;
    case 'spit':tone(n>1?130:220,.12,.09,'triangle',0,95);tone(185,.19,.10,'sine',.07,560);tone(520,.08,.045,'sine',.20,240);break;
    case 'hurt':tone(170,.16,.16,'triangle',0,70);break;
    case 'level':for(const [i,k] of [72,76,79,84].entries())tone(note(k),.23,.12,'sine',i*.085);break;
    case 'evolve':for(const [i,k] of [60,67,72,76,79,84].entries())tone(note(k),.45,.13,'triangle',i*.09);break;
    case 'chest':tone(520,.15,.12,'sine',0,1040);tone(1040,.2,.08,'sine',.12,1560);break;
    case 'end':tone(330,.4,.12,'sine',0,165);break;
  }}
  function save(){try{localStorage.setItem('sss-muted',muted?'1':'0');localStorage.setItem('sss-volume',String(vol));}catch{}}
  function bind(){const btn=document.getElementById('soundToggle'),slider=document.getElementById('soundVolume');if(!btn||!slider)return;function render(){btn.textContent=muted?'🔇 음소거':'🔊 소리 켜짐';btn.setAttribute('aria-pressed',String(!muted));slider.value=String(Math.round(vol*100));}btn.addEventListener('click',()=>{unlock();muted=!muted;update();save();render();});slider.addEventListener('input',()=>{unlock();vol=Number(slider.value)/100;update();save();render();});render();document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});}
  return {unlock,play,event,bind};
})();
