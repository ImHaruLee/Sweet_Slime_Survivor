/* V23: versioned, validated local profile; no permanent combat boosts. */
const UNLOCKS={
 milky:{label:'기본 제공',test:s=>true},
 pudding:{label:'5단계 디저트 합체',test:s=>s.maxTier>=4},
 mint:{label:'한 판 설탕 부스러기 200개 수집',test:s=>s.bestSugar>=200},
 berry:{label:'케이크 여왕 슬라임 첫 격파 및 마지막 유물 상자 확인',test:s=>s.wins>=1},
 choco:{label:'누적 적 1,000마리 처치',test:s=>s.kills>=1000},
 soda:{label:'한 판 연쇄 합체 4회',test:s=>s.bestChain>=4}
};
const progress=(()=>{
 const key='sss-profile-v1', kinds=['skill','evolution','dessert','enemy','boss','relic'];
 const blank=()=>({version:1,runs:0,wins:0,kills:0,bestTime:0,bestLevel:1,bestSugar:0,maxTier:0,bestChain:0,discovered:Object.fromEntries(kinds.map(k=>[k,[]]))});
 let data=blank(),available=true,active=false,runSugar=0,runTier=0,runChain=0,runDiscover={},lastResult=null;
 try{const raw=localStorage.getItem(key);if(raw){const v=JSON.parse(raw);if(v&&v.version===1){for(const k of ['runs','wins','kills','bestTime','bestLevel','bestSugar','maxTier','bestChain'])if(Number.isFinite(v[k])&&v[k]>=0)data[k]=Math.min(1e9,Math.floor(v[k]));for(const k of kinds)if(Array.isArray(v.discovered?.[k]))data.discovered[k]=[...new Set(v.discovered[k].filter(x=>typeof x==='string'&&x.length<80))].slice(0,200);}}}catch{available=false;}
 const unlocked=id=>!!UNLOCKS[id]?.test(data);
 function save(){try{localStorage.setItem(key,JSON.stringify(data));available=true;}catch{available=false;}}
 function begin(){if(active)return;active=true;runSugar=runTier=runChain=0;runDiscover=Object.fromEntries(kinds.map(k=>[k,new Set()]));lastResult=null;discover('skill',activeCharacter.start);discover('dessert','0');}
 function discover(k,id){if(active&&runDiscover[k])runDiscover[k].add(String(id));}
 function merged(t,chain){runTier=Math.max(runTier,Math.min(t,5));runChain=Math.max(runChain,chain);discover('dessert',Math.min(t,5));}
 function finish(won=false){if(!active)return lastResult;active=false;const before=Object.keys(UNLOCKS).filter(unlocked);
  data.runs++;data.wins+=won?1:0;data.kills+=kills;data.bestTime=Math.max(data.bestTime,Math.floor(elapsed));data.bestLevel=Math.max(data.bestLevel,level);data.bestSugar=Math.max(data.bestSugar,runSugar);data.maxTier=Math.max(data.maxTier,runTier);data.bestChain=Math.max(data.bestChain,runChain);
  for(const k of kinds)data.discovered[k]=[...new Set([...data.discovered[k],...runDiscover[k]])];save();
  lastResult={won,time:Math.floor(elapsed),kills,level,sugar:runSugar,tier:runTier,chain:runChain,...campaign.summary(),unlocked:Object.keys(UNLOCKS).filter(id=>unlocked(id)&&!before.includes(id))};return lastResult;
 }
 function result(){if(!lastResult)return '';const r=lastResult;return '생존 '+Math.floor(r.time/60)+'분 '+r.time%60+'초 · Lv.'+r.level+' · '+r.kills+'마리 처치<br>보스 '+r.bosses+' · 유물 '+r.relics.length+'/'+MAX_RELICS+' · 최대 합체 '+(r.tier+1)+'단계 · 연쇄 ×'+r.chain+(r.unlocked.length?'<br>✨ 해금: '+r.unlocked.map(id=>CHARACTERS.find(c=>c.id===id).name).join(', '):'');}
 return {begin,finish,discover,merged,sugar:()=>{if(active)runSugar++;},unlocked,record:()=>data,seen:(k,id)=>data.discovered[k]?.includes(String(id))||runDiscover[k]?.has(String(id)),result,available:()=>available,reset(){data=blank();active=false;runSugar=runTier=runChain=0;runDiscover={};lastResult=null;save();}};
})();
