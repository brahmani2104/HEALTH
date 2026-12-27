/* Health — standalone recreation matching the Muse Health app spec.
   No backend/accounts/personal data: localStorage only, DEMO seed labelled.
   Recovery: relevant available signals only, missing weights renormalise,
   HRV/RHR only if manually entered — never faked. No sleep stages.
   AI photo analysis: bring-your-own-key (Gemini/OpenAI), browser-only;
   key lives only in this browser's localStorage, never in the repo. */
"use strict";
const STORE_KEY="health-app-v2", DAY=86400000;
const FOODS={
"chicken curry":{kcal:190,protein:19,unitG:{plate:300,bowl:200,piece:80}},
"fish curry":{kcal:145,protein:16,unitG:{plate:300,bowl:200,piece:80}},
"prawn curry":{kcal:150,protein:18,unitG:{plate:300,bowl:200,piece:30}},
"egg curry":{kcal:165,protein:11,unitG:{plate:250,bowl:180,piece:55}},
"mutton curry":{kcal:230,protein:20,unitG:{plate:300,bowl:200,piece:80}},
"chicken biryani":{kcal:192,protein:8,unitG:{plate:500,bowl:300}},
"mutton biryani":{kcal:215,protein:9,unitG:{plate:500,bowl:300}},
"egg biryani":{kcal:180,protein:7,unitG:{plate:450,bowl:300}},
"rice":{kcal:130,protein:2.7,unitG:{plate:300,bowl:200,cup:180}},
"lemon rice":{kcal:155,protein:3,unitG:{plate:300,bowl:200}},
"tamarind rice":{kcal:160,protein:3.2,unitG:{plate:300,bowl:200}},
"curd rice":{kcal:110,protein:3.5,unitG:{plate:300,bowl:220}},
"sambar":{kcal:65,protein:3,unitG:{bowl:200,cup:180}},
"rasam":{kcal:35,protein:1.2,unitG:{bowl:200,cup:180}},
"dal curry":{kcal:120,protein:6,unitG:{bowl:200,plate:250}},
"vegetable curry":{kcal:95,protein:2.5,unitG:{bowl:180,plate:250}},
"poriyal":{kcal:110,protein:2.8,unitG:{bowl:150,plate:200}},
"kootu":{kcal:100,protein:4.5,unitG:{bowl:180}},
"avial":{kcal:130,protein:3,unitG:{bowl:180}},
"dosa":{kcal:168,protein:4,unitG:{piece:90,plate:180}},
"masala dosa":{kcal:195,protein:4.5,unitG:{piece:160,plate:160}},
"idli":{kcal:128,protein:4,unitG:{piece:40,plate:160}},
"vada":{kcal:290,protein:7,unitG:{piece:60,plate:120}},
"pongal":{kcal:150,protein:4.5,unitG:{plate:300,bowl:220}},
"upma":{kcal:135,protein:3.8,unitG:{plate:280,bowl:200}},
"poha":{kcal:140,protein:3,unitG:{plate:250,bowl:180}},
"chapati":{kcal:265,protein:8,unitG:{piece:40,plate:120}},
"parotta":{kcal:320,protein:7,unitG:{piece:70,plate:140}},
"appam":{kcal:160,protein:3.5,unitG:{piece:70,plate:140}},
"puttu":{kcal:190,protein:4,unitG:{piece:120,plate:200}},
"boiled egg":{kcal:155,protein:13,unitG:{piece:50}},
"omelette":{kcal:185,protein:12,unitG:{piece:60,plate:120}},
"grilled chicken":{kcal:175,protein:30,unitG:{piece:120,plate:200}},
"fried fish":{kcal:210,protein:24,unitG:{piece:90,plate:180}},
"chicken 65":{kcal:260,protein:24,unitG:{plate:200,bowl:150}},
"momos":{kcal:145,protein:6,unitG:{piece:35,plate:280}},
"sandwich":{kcal:240,protein:9,unitG:{piece:120,plate:240}},
"curd":{kcal:62,protein:3.1,unitG:{bowl:150,cup:150}},
"paneer curry":{kcal:210,protein:11,unitG:{bowl:180,plate:250}},
"whey protein":{kcal:400,protein:80,unitG:{piece:30,cup:30}},
"milk":{kcal:62,protein:3.2,unitG:{cup:200}},
"banana":{kcal:89,protein:1.1,unitG:{piece:120}},
"apple":{kcal:52,protein:.3,unitG:{piece:180}},
"salad":{kcal:20,protein:1,unitG:{plate:150,bowl:100}},
"peanuts":{kcal:567,protein:26,unitG:{bowl:40,cup:50}},
"cake":{kcal:405,protein:5.5,unitG:{piece:80,plate:120}},
"ice cream":{kcal:216,protein:3.8,unitG:{cup:150,bowl:150}},
"filter coffee":{kcal:45,protein:1.5,unitG:{cup:120}},
"tea":{kcal:40,protein:1.2,unitG:{cup:150}}};
const EXERCISES={"Treadmill walk":5,"Treadmill run":9.8,"Cycling":7.5,"Mat core":3.8,"Walking (10k steps)":3.5,"Terrace walking":3.5,"Dumbbells — back":5,"Dumbbells — thighs & legs":5.5,"Elliptical":6.5,"Rowing":7,"Stair climber":8.8};
const FAST_STAGES=[
{until:4,name:"Fed / digesting",body:"Insulin is up; your body is using the meal you just ate.",feel:"Full, steady energy.",fuel:"Meal glucose"},
{until:12,name:"Insulin falling",body:"Insulin drops and stored glycogen becomes the main fuel.",feel:"Normal; hunger comes in waves.",fuel:"Glycogen"},
{until:16,name:"Fat burning rises",body:"Glycogen runs low and lipolysis (fat release) increases.",feel:"Lighter, sometimes sharper focus.",fuel:"Fat + glycogen"},
{until:24,name:"Ketones rising",body:"The liver makes more ketones from fat for fuel.",feel:"Hunger often fades; stay hydrated.",fuel:"Fat + ketones"},
{until:Infinity,name:"Deeper ketosis",body:"Ketones higher still. Autophagy may increase — human evidence is limited.",feel:"Take it easy; break the fast if unwell.",fuel:"Fat + ketones"}];
const CYCLE_PHASES={
Menstrual:{body:"Uterine lining sheds; estrogen and progesterone are low.",feel:"Energy low, cramps possible, appetite may rise, sleep can be lighter.",tip:"Gentle walk / mobility; iron-rich food helps."},
Follicular:{body:"Estrogen rises as a follicle matures.",feel:"Energy and mood usually rise; training feels easier.",tip:"Good window to push gym a little."},
Ovulation:{body:"An egg is released; estrogen peaks then falls.",feel:"Peak energy and confidence for many people.",tip:"Strongest training days; stay hydrated."},
Luteal:{body:"Progesterone rises after ovulation, then falls before your period.",feel:"Energy dips, cravings/bloating possible, sleep lighter.",tip:"Moderate training; protein + water help cravings."}};
const SUGGESTIONS=[
{name:"chicken curry",grams:180,kcal:342,protein:34},
{name:"boiled egg",grams:150,kcal:233,protein:20,label:"boiled eggs ×3"},
{name:"fish curry",grams:200,kcal:290,protein:32},
{name:"whey protein",grams:30,kcal:120,protein:24,label:"whey shake"},
{name:"prawn curry",grams:180,kcal:270,protein:32},
{name:"curd",grams:200,kcal:124,protein:6,label:"curd bowl"}];
/* helpers + formats (missing = —) */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),round=v=>Math.round(v);
const fmtInt=v=>v==null||isNaN(v)?"—":round(v).toLocaleString("en-IN");
const fmtKcal=v=>v==null?"—":fmtInt(v)+" kcal";
const fmt1=v=>v==null?"—":Number(v).toFixed(1);
const fmtKg=v=>v==null?"—":Number(v).toFixed(2).replace(/\.?0+$/,"");
const fmtHM=h=>h==null?"—":`${Math.floor(h)}h ${String(Math.round((h%1)*60)%60).padStart(2,"0")}m`;
function agoText(iso){if(!iso)return"not yet";const m=Math.max(0,Math.round((Date.now()-new Date(iso))/60000));
 return m<1?"just now":m<60?m+" min ago":m<1440?Math.floor(m/60)+"h "+(m%60)+"m ago":Math.floor(m/1440)+"d ago"}
function syncLineHTML(){const iso=state.lastSavedAt,stale=iso&&(Date.now()-new Date(iso)>3*3600e3);
 const sleep=day().sleep;
 return`<p class="sync-line ${stale?"stale":""}" title="${iso?new Date(iso).toLocaleString():""}">Saved on this phone ${agoText(iso)}${sleep?` · Sleep ${esc(sleep.source||"manual")} ${fmtTime(sleep.bed)} → ${fmtTime(sleep.wake)}`:""}${stale?" · tap ↻ Sync":""}</p>`}
const RANGES=[["1M",30],["3M",90],["6M",180],["1Y",365],["All",Infinity]];
function rangeChips(kind,cur){return`<div class="chips">${RANGES.map(([l])=>`<button type="button" class="chip-btn ${cur===l?"active":""}" data-range-${kind}="${l}">${l}</button>`).join("")}</div>`}
function inRange(key,range){const n=RANGES.find(r=>r[0]===range)?.[1]??Infinity;return n===Infinity||key>=addDays(todayKey(),-(n-1))}
const fmtL=ml=>ml==null?"—":(ml/1000).toFixed(1)+"L";
function toKey(d){const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`}
const todayKey=()=>toKey(new Date());
function addDays(k,n){const d=new Date(k+"T12:00:00");d.setDate(d.getDate()+n);return toKey(d)}
const fmtDate=k=>new Date(k+"T12:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
const fmtTime=iso=>iso?new Date(iso).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}):"—";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>p+Date.now()+Math.floor(Math.random()*999);
function hms(hours){const s=Math.max(0,Math.floor(hours*3600));return `${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function toLocalInput(iso){if(!iso)return"";const d=new Date(iso);return `${toKey(d)}T${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`}
/* state */
const DEFAULT_TARGETS={startWeightKg:72,targetWeightKg:68,kcal:1550,protein:110,waterMl:3000,steps:10000,restingKcal:1455,sleepNeedH:7.75,lunch:"13:00",snack:"17:00",dinner:"20:00",stop:"20:30",fastingH:16};
const AI_DEFAULTS={provider:"gemini",apiKey:"",modelGemini:"gemini-2.0-flash",modelOpenai:"gpt-4o-mini"};
function blankDay(){return{steps:null,activeKcal:null,waterMl:0,weightKg:null,sleep:null,meals:[],gym:[],mealPhotos:[],vitals:{hrv:null,rhr:null,spo2:null,recovery:null,strain:null,source:null},fasting:{start:null,end:null,targetH:16,firstMeal:null,lastMeal:null},waterTicks:{warm:false,beforeLunch:false,beforeDinner:false}}}
function demoState(){
 const days={},pat=[7.2,6.8,7.9,8.1,6.5,7.4,7,8.3,7.6,6.9,7.8,7.1,8,7.5,7.3,6.7,7.9,8.2,7,7.6,7.4];
 for(let i=20;i>=0;i--){const key=addDays(todayKey(),-i),hours=pat[20-i],wake=new Date(key+"T07:00:00"),bed=new Date(wake-hours*36e5);
  days[key]={...blankDay(),steps:5200+((20-i)*613)%5600,waterMl:i===0?1250:2200+((20-i)*211)%900,
  weightKg:i%3===0?Math.round((71.6-(20-i)*.055)*10)/10:null,
  sleep:{bed:bed.toISOString(),wake:wake.toISOString(),hours,source:"demo"},
  fasting:{start:null,end:null,targetH:16,firstMeal:"13:00",lastMeal:"20:00"},
  waterTicks:{warm:i!==0,beforeLunch:i>0,beforeDinner:false}};}
 const t=days[todayKey()];
 t.meals=[{id:"demo1",meal:"lunch",name:"rice",qty:1,unit:"plate",grams:300,kcal:390,protein:8.1,time:"13:10",photo:null},
 {id:"demo2",meal:"lunch",name:"chicken curry",qty:150,unit:"g",grams:150,kcal:285,protein:28.5,time:"13:10",photo:null}];
 t.gym=[{id:"demo-g1",exercise:"Terrace walking",minutes:35,sets:null,reps:null,kg:null,deviceKcal:null,kcal:128,note:"demo",photo:null}];
 const fs=new Date();fs.setHours(20,0,0,0);if(fs>new Date())fs.setDate(fs.getDate()-1);
 t.fasting.start=fs.toISOString();
 const flow={};for(let i=0;i<5;i++)flow[addDays(todayKey(),-18+i)]="flow"; // demo cycle
 return{demo:true,theme:"dark",targets:{...DEFAULT_TARGETS},ai:{...AI_DEFAULTS},days,
 cycle:{enabled:true,flow,selected:todayKey(),month:todayKey().slice(0,7),pendingStart:null},
 layout:{order:{},closed:{}},enoughDismissed:null,historyDate:todayKey()};}
let state=load();
function load(){try{const r=localStorage.getItem(STORE_KEY);if(r){const s=JSON.parse(r);s.targets={...DEFAULT_TARGETS,...s.targets};s.ai={...AI_DEFAULTS,...(s.ai||{})};return s}}catch(e){}
 const s=demoState();localStorage.setItem(STORE_KEY,JSON.stringify(s));return s}
function save(){state.lastSavedAt=new Date().toISOString();try{localStorage.setItem(STORE_KEY,JSON.stringify(state))}catch(e){alert("Storage full — remove a photo or reset demo data in More.")}}
function day(key=todayKey()){if(!state.days[key])state.days[key]=blankDay();
 const d=state.days[key];d.meals??=[];d.gym??=[];d.mealPhotos??=[];d.vitals??={hrv:null,rhr:null};
 d.fasting??={start:null,end:null,targetH:16,firstMeal:null,lastMeal:null};d.waterTicks??={warm:false,beforeLunch:false,beforeDinner:false};return d}
function latestWeight(){const ks=Object.keys(state.days).sort();for(let i=ks.length-1;i>=0;i--)if(state.days[ks[i]].weightKg!=null)return state.days[ks[i]].weightKg;return state.targets.startWeightKg}
/* derived maths */
const eaten=d=>d.meals.reduce((a,m)=>a+m.kcal,0);
const proteinEaten=d=>d.meals.reduce((a,m)=>a+m.protein,0);
const gymKcal=d=>d.gym.reduce((a,g)=>a+g.kcal,0);
const stepKcal=d=>d.steps==null?0:round(d.steps*0.00038*latestWeight());
const distanceKm=d=>d.steps==null?null:d.steps*0.00075;
function activeKcal(d){return Math.max(stepKcal(d),gymKcal(d),d.activeKcal||0)} // no double count
function burn(d){return state.targets.restingKcal+activeKcal(d)}
function strain(d){const a=activeKcal(d);return a?Math.round(clamp(21*(1-Math.exp(-a/450)),0,21)*10)/10:0}
function sleepDebt(key=todayKey()){let debt=0,n=0;for(let i=0;i<7;i++){const h=state.days[addDays(key,-i)]?.sleep?.hours;if(h!=null){debt+=Math.max(0,state.targets.sleepNeedH-h);n++}}return{debt,n}}
function recovery(key=todayKey()){
 const d=day(key),prev=day(addDays(key,-1)),F=[];
 if(d.sleep?.hours!=null){const{debt,n}=sleepDebt(key),need=state.targets.sleepNeedH+Math.min(debt/2,1.5);
  F.push({name:"Sleep",weight:40,score:clamp(d.sleep.hours/need*100,0,100),detail:`${fmt1(d.sleep.hours)}h of ${fmt1(need)}h need (incl. debt)`,calibrating:n<7});}
 if(prev.steps!=null||prev.gym.length){const s=strain(prev);
  F.push({name:"Yesterday's strain",weight:25,score:clamp(100-Math.max(0,s-10)*6,25,100),detail:`strain ${fmt1(s)} / 21`});}
 if(prev.meals.length){const p=proteinEaten(prev)/state.targets.protein,def=burn(prev)-eaten(prev);
  const ds=def>700?55:def<0?70:95;
  F.push({name:"Protein & deficit",weight:20,score:clamp(p*60+ds*.4,0,100),detail:`${fmtInt(proteinEaten(prev))}g protein · ${fmtInt(def)} kcal deficit`});}
 if(prev.waterMl)F.push({name:"Water",weight:10,score:clamp(prev.waterMl/state.targets.waterMl*100,0,100),detail:`${fmtL(prev.waterMl)} of ${fmtL(state.targets.waterMl)}`});
 const ws=Object.keys(state.days).sort().map(k=>state.days[k].weightKg).filter(w=>w!=null);
 if(ws.length>=2){const tr=ws[ws.length-1]-ws[0];
  F.push({name:"Weight trend",weight:5,score:tr<=0?90:65,detail:`${tr<=0?"▼":"▲"} ${fmt1(Math.abs(tr))} kg vs first weigh-in`});}
 if(d.vitals?.hrv||d.vitals?.rhr){ // only if manually entered, vs own baseline
  const past=Object.keys(state.days).filter(k=>k<key).map(k=>state.days[k].vitals).filter(Boolean);
  const avgH=past.map(v=>v.hrv).filter(Boolean),avgR=past.map(v=>v.rhr).filter(Boolean);
  let sc=75,det=[];
  if(d.vitals.hrv){det.push(`HRV ${d.vitals.hrv} ms`);if(avgH.length)sc=clamp(75+(d.vitals.hrv-avgH.reduce((a,b)=>a+b,0)/avgH.length)*1.5,20,100)}
  if(d.vitals.rhr)det.push(`RHR ${d.vitals.rhr} bpm`);
  F.push({name:"HRV / resting HR (entered)",weight:10,score:sc,detail:det.join(" · ")});}
 const totalW=F.reduce((a,f)=>a+f.weight,0)||1;
 const pct=F.length?round(F.reduce((a,f)=>a+f.score*f.weight/totalW,0)):null;
 F.forEach(f=>f.points=Math.round(f.score*f.weight/totalW*10)/10);
 const band=pct==null?null:pct>=67?"green":pct>=34?"yellow":"red";
 const nights=Object.values(state.days).filter(x=>x.sleep?.hours!=null).length;
 return{pct,band,factors:F,signals:F.length,ofSignals:(d.vitals?.hrv||d.vitals?.rhr)?6:5,
  confidence:F.length>=4?"high":F.length>=3?"medium":"low",calibrating:nights<7};}
const bandWord=b=>({green:"Primed",yellow:"Maintaining",red:"Rest"}[b]||"—");
function fastInfo(d=day()){const f=d.fasting;if(!f.start)return null;
 const end=f.end?new Date(f.end):new Date(),hours=Math.max(0,(end-new Date(f.start))/36e5);
 const stage=FAST_STAGES.find(s=>hours<s.until)||FAST_STAGES.at(-1);
 const kcalBurnt=round(state.targets.restingKcal/24*hours+activeKcal(d)/2);
 const fatShare=clamp(25+hours*3.5,25,80),ketShare=hours<12?0:clamp((hours-12)*2.5,0,20);
 return{hours,stage,nextIn:stage.until===Infinity?null:stage.until-hours,kcalBurnt,
 fatG:[round(kcalBurnt*.55/7.7),round(kcalBurnt*.8/7.7)],fatShare,ketShare,
 glucoseShare:Math.max(0,100-fatShare-ketShare),live:!f.end,targetH:f.targetH||state.targets.fastingH||16}}
function periodStarts(){const fd=Object.keys(state.cycle.flow).filter(k=>state.cycle.flow[k]==="flow").sort();
 return fd.filter(k=>state.cycle.flow[addDays(k,-1)]!=="flow")}
function avgCycle(starts){if(starts.length<2)return 28;
 const g=starts.slice(1).map((s,i)=>(new Date(s)-new Date(starts[i]))/DAY);
 return clamp(round(g.reduce((a,b)=>a+b,0)/g.length),21,40)}
function cycleInfo(key){const starts=periodStarts();if(!starts.length)return null;
 const start=[...starts].reverse().find(s=>s<=key)||starts[0],avg=avgCycle(starts);
 let cd=Math.floor((new Date(key)-new Date(start))/DAY)+1;
 if(cd>avg&&key>start){const cycles=Math.floor((cd-1)/avg);cd-=cycles*avg}
 const phase=cd<=5?"Menstrual":cd<=avg-15?"Follicular":cd<=avg-13?"Ovulation":"Luteal";
 const nextStart=addDays(start,avg*Math.ceil(Math.max(1,Math.floor((new Date(key)-new Date(start))/DAY)+1)/avg));
 return{cycleDay:cd,phase,avg,nextPeriod:nextStart,ovulation:addDays(nextStart,-14)}}
function verdictFor(key){const d=day(key),def=round(burn(d)-eaten(d)),rec=recovery(key);
 const pace=def>0?(def*7/7700).toFixed(2):"0.00";
 const lines=[def>0?`Deficit ${fmtInt(def)} kcal · ≈${pace} kg/week pace to ${fmt1(state.targets.targetWeightKg)} kg`:`Surplus ${fmtInt(-def)} kcal — pace paused today`,
 `Protein ${fmtInt(proteinEaten(d))}/${state.targets.protein}g · Steps ${fmtInt(d.steps)} · Gym ${fmtKcal(gymKcal(d))}`,
 `Water ${fmtL(d.waterMl)}/${fmtL(state.targets.waterMl)} · Sleep ${d.sleep?fmtHM(d.sleep.hours):"—"} · Recovery ${rec.pct==null?"—":rec.pct+"%"}`];
 const fix=proteinEaten(d)<state.targets.protein*.7?"Fix: protein is low — anchor the next meal with protein."
  :d.waterMl<state.targets.waterMl*.7?"Fix: water behind — drink a glass now."
  :(d.steps||0)<6000?"Fix: steps low — a terrace walk closes the gap."
  :def<=0?"Fix: trim ~300 kcal tomorrow, keep protein."
  :"Keep: this day supports the goal. Repeat it.";
 return{lines,fix,pace,deficit:def}}

/* AI photo analysis (bring-your-own-key, browser-only, no backend).
   The key is stored only in localStorage on this device. A photo is sent
   to the chosen provider only when the user taps Analyse. */
let aiDraft=null,aiNotice="",mealPhotoDraft=null,equipDraft=null;
function aiSettings(){return{...AI_DEFAULTS,...(state.ai||{})}}
function aiProviderLabel(a=aiSettings()){return a.provider==="openai"?"OpenAI":"Gemini (Google AI)"}
function aiModel(a=aiSettings()){return a.provider==="openai"?(a.modelOpenai||AI_DEFAULTS.modelOpenai):(a.modelGemini||AI_DEFAULTS.modelGemini)}
function splitDataUrl(u){const m=/^data:([^;]+);base64,(.*)$/s.exec(u||"");return m?{mime:m[1],data:m[2]}:null}
function extractJSON(text){
 if(!text)throw new Error("The AI returned an empty reply. Try again or enter items manually.");
 let t=String(text).trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"").trim();
 const first=t.indexOf("{"),last=t.lastIndexOf("}");
 if(first<0||last<=first)throw new Error("Could not read the AI reply as JSON. Try Analyse again or enter items manually.");
 return JSON.parse(t.slice(first,last+1));}
function aiErrorMessage(status,detail){
 const d=detail?` (${detail})`:"";
 if(status===400)return`Bad request — check the model name in Settings → AI.${d}`;
 if(status===401||status===403)return`API key rejected — check the key in Settings → AI.${d}`;
 if(status===404)return`Model not found — check the model name in Settings → AI.${d}`;
 if(status===429)return`Quota / rate limit reached on your provider account. Wait, or check billing/quota.${d}`;
 return`AI request failed (HTTP ${status}).${d}`;}
async function callVision(prompt,dataUrl){
 const a=aiSettings();
 if(!a.apiKey)throw new Error("No API key saved yet. Add one in Settings → AI, or enter items manually below.");
 const img=splitDataUrl(dataUrl);
 if(!img)throw new Error("That photo could not be read. Try another photo.");
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),60000);
 try{
  let res;
  if(a.provider==="openai"){
   res=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",signal:ctrl.signal,
    headers:{"Content-Type":"application/json",Authorization:`Bearer ${a.apiKey}`},
    body:JSON.stringify({model:aiModel(a),temperature:0.2,response_format:{type:"json_object"},
     messages:[{role:"user",content:[{type:"text",text:prompt},
      {type:"image_url",image_url:{url:dataUrl,detail:"auto"}}]}]})});
  }else{
   res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(aiModel(a))}:generateContent`,
    {method:"POST",signal:ctrl.signal,
     headers:{"Content-Type":"application/json","x-goog-api-key":a.apiKey},
     body:JSON.stringify({contents:[{parts:[{text:prompt},
      {inline_data:{mime_type:img.mime,data:img.data}}]}],
      generationConfig:{temperature:0.2,responseMimeType:"application/json"}})});
  }
  const payload=await res.json().catch(()=>null);
  if(!res.ok)throw new Error(aiErrorMessage(res.status,payload?.error?.message||payload?.error?.status||""));
  if(a.provider==="openai"){
   const c=payload?.choices?.[0]?.message?.content;
   return Array.isArray(c)?c.map(x=>x.text||"").join(""):(c||"");}
  return(payload?.candidates?.[0]?.content?.parts||[]).map(x=>x.text||"").join("");
 }catch(e){
  if(e.name==="AbortError")throw new Error("AI request timed out. Check connection and try again, or enter items manually.");
  if(e instanceof TypeError)throw new Error("Could not reach the AI provider (network/CORS). Check connection, or enter items manually.");
  throw e;
 }finally{clearTimeout(timer)}}
const numOrNull=v=>{const n=Number(v);return v==null||v===""||isNaN(n)?null:n};
function normalizeMealAnalysis(raw){
 const items=(Array.isArray(raw?.items)?raw.items:[]).map(it=>({
  name:String(it.name||"food").trim()||"food",
  grams:Math.max(0,round(numOrNull(it.grams)??0)),
  qty:numOrNull(it.qty),unit:String(it.unit||"g"),
  kcal:Math.max(0,round(numOrNull(it.kcal)??0)),
  protein:Math.max(0,Math.round((numOrNull(it.protein)??0)*10)/10)}))
  .filter(it=>it.kcal>0||it.grams>0);
 if(!items.length)throw new Error("No food items were recognised in that photo. Try a clearer photo or enter items manually.");
 return{items,confidence:String(raw.confidence||"medium"),
  totalKcal:round(numOrNull(raw.totalKcal)??items.reduce((a,i)=>a+i.kcal,0)),
  totalProtein:Math.round((numOrNull(raw.totalProtein)??items.reduce((a,i)=>a+i.protein,0))*10)/10,
  kcalRange:Array.isArray(raw.kcalRange)?raw.kcalRange.map(v=>round(numOrNull(v)??0)):null,
  notes:String(raw.notes||"")};}
function normalizeEquipAnalysis(raw){
 let speed=numOrNull(raw?.speedKmh),dist=numOrNull(raw?.distanceKm);
 if(speed==null&&numOrNull(raw?.speedMph)!=null)speed=numOrNull(raw.speedMph)*1.60934;
 if(dist==null&&numOrNull(raw?.distanceMiles)!=null)dist=numOrNull(raw.distanceMiles)*1.60934;
 if(String(raw?.speedUnit||"").toLowerCase().includes("mph")&&speed!=null)speed*=1.60934;
 if(String(raw?.distanceUnit||"").toLowerCase().includes("mile")&&dist!=null)dist*=1.60934;
 return{equipment:String(raw?.equipment||"Equipment").trim()||"Equipment",
  minutes:numOrNull(raw?.minutes),speedKmh:speed==null?null:Math.round(speed*10)/10,
  incline:numOrNull(raw?.incline),distanceKm:dist==null?null:Math.round(dist*100)/100,
  resistance:String(raw?.resistance??"").trim(),
  deviceKcal:numOrNull(raw?.deviceKcal)==null?null:round(numOrNull(raw.deviceKcal)),
  confidence:String(raw?.confidence||"medium"),
  unclear:Array.isArray(raw?.unclear)?raw.unclear.map(String):[]};}
const MEAL_PROMPT=`Analyse this meal photo for a calorie tracker. Identify each food visible.
Estimate the amount of each item in grams (also give qty/unit as pieces/plate/bowl/cup when natural).
Give kcal and protein grams for the amount shown. South Indian curries are cooked with oil
(gingelly/sesame or groundnut oil, tempering) — include that oil in the calories; do not add oil separately.
Reply with ONLY strict JSON, no markdown, in exactly this shape:
{"items":[{"name":"chicken curry","grams":200,"qty":200,"unit":"g","kcal":380,"protein":38}],
"totalKcal":380,"totalProtein":38,"kcalRange":[320,440],"confidence":"medium","notes":"short note"}
confidence is "high", "medium" or "low". kcalRange is a plausible low-high range for the whole photo.`;
const EQUIP_PROMPT=`Read this gym equipment screen photo (treadmill, cycling, elliptical, rower, stair climber or similar).
Extract only values actually shown; use null for anything not shown or unreadable — never guess.
Convert speed to km/h and distance to km if shown in mph/miles (still also fill speedMph/distanceMiles if those were the shown units).
Reply with ONLY strict JSON, no markdown, in exactly this shape:
{"equipment":"Treadmill","minutes":32.3,"speedKmh":6,"speedMph":null,"incline":10,"distanceKm":3.22,"distanceMiles":null,"resistance":"","deviceKcal":285,"confidence":"high","unclear":["resistance"]}
unclear lists field names that were blurry or not visible. confidence is "high", "medium" or "low".`;
function readPhotoResized(file,maxPx=1024){return new Promise(res=>{
 if(!file)return res(null);
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);
  const scale=Math.min(1,maxPx/Math.max(img.width,img.height));
  const c=document.createElement("canvas");
  c.width=Math.max(1,round(img.width*scale));c.height=Math.max(1,round(img.height*scale));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  res(c.toDataURL("image/jpeg",0.82));};
 img.onerror=()=>{URL.revokeObjectURL(url);readPhoto({files:[file]}).then(res)};
 img.src=url;})}
function endFastForMeal(timeStr){const d=day();
 endFastForMeal(timeStr);}
function aiKeyHintHTML(){return aiSettings().apiKey?"":
 `<p class="muted small">AI needs your own free API key — add it in <button type="button" class="chip-btn" data-goto-settings>Settings → AI</button> or enter items manually.</p>`}
/* rendering shell: movable + collapsible cards per tab */
let activeTab="today";
const TABS=[["today","Today",'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'],
["sleep","Sleep",'<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>'],
["strain","Strain",'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>'],
["food","Food",'<path d="M5 3v8M9 3v8M7 11v10M17 3c-2 0-3 3-3 6 0 2 1 3 3 3v9M17 3v18"/>'],
["history","History",'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10h8M8 14h5"/>'],
["settings","Settings",'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>'],
["more","More",'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']];
function card(tab,id,title,summary,body,cls=""){return`<article class="card ${cls}" data-card="${id}" data-tab="${tab}">
 <header class="card-head"><span class="drag" title="Drag to move">⠿</span><h2>${title}</h2>
 <span class="summary">${summary||""}</span><button class="collapse" aria-label="Open / close">⌄</button></header>
 <div class="card-body">${body}</div></article>`}
function grid(tab,cards){const order=state.layout.order[tab];
 if(order)cards.sort((a,b)=>{const ia=order.indexOf(a.id),ib=order.indexOf(b.id);return(ia<0?99:ia)-(ib<0?99:ib)});
 return`<div class="card-grid" data-sortable="${tab}">${cards.map(c=>card(tab,c.id,c.title,c.summary,c.body,c.cls)).join("")}</div>`}
function sevenDayPill(fn){const vals=[];for(let i=6;i>=0;i--){const v=fn(addDays(todayKey(),-i));if(v!=null)vals.push(v)}
 return vals.length?`<span class="pill">7d avg ${fmt1(vals.reduce((a,b)=>a+b,0)/vals.length)}</span>`:""}
function dial(id,label,value,sub,fraction,color){const r=40,c=2*Math.PI*r;
 return`<button class="dial" data-dial="${id}"><svg viewBox="0 0 100 100">
 <circle cx="50" cy="50" r="${r}" fill="none" stroke="#2b302c" stroke-width="8"/>
 <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
 stroke-dasharray="${clamp(fraction,0,1)*c} ${c}" transform="rotate(-90 50 50)"/></svg>
 <div class="value">${value}</div><div class="label">${label}</div><div class="sub">${sub}</div></button>`}
function stat(v,k){return`<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`}
/* TODAY */
function todayCards(){const d=day(),rec=recovery(),s=strain(d),sleepH=d.sleep?.hours;
 const guidance=rec.band==="green"?"Primed — train as planned.":rec.band==="yellow"?"Maintaining — moderate today, cap volume."
  :rec.band==="red"?"Rest — gentle walk or mobility only.":"Log sleep / food / water to build Recovery.";
 const hero=`<div class="dials">
  ${dial("recovery","Recovery",rec.pct==null?"—":rec.pct+"%",rec.pct==null?"no signals":`${bandWord(rec.band)} · tap why`,(rec.pct||0)/100,rec.band==="green"?"var(--green)":rec.band==="yellow"?"var(--yellow)":"var(--red)")}
  ${dial("strain","Strain",fmt1(s),"of 21",s/21,"var(--sky)")}
  ${dial("sleep","Sleep",sleepH==null?"—":fmtHM(sleepH),sleepH==null?"—":`${round(sleepH/state.targets.sleepNeedH*100)}% of need`,(sleepH||0)/state.targets.sleepNeedH,"var(--violet)")}</div>
  <p class="center" style="margin:8px 0 4px"><strong>${guidance}</strong></p>
  ${syncLineHTML()}<p class="center muted small">${rec.signals}/${rec.ofSignals} signals · ${rec.confidence} confidence${rec.calibrating?" · calibrating (<7 nights)":""}</p>`;
 const left=round(state.targets.kcal-eaten(d));
 const stats=`<div class="flex" style="margin-bottom:10px">${sevenDayPill(k=>state.days[k]?eaten(state.days[k]):null)}<span class="pill">kcal eaten</span></div>
  <div class="stat-row">${stat(fmtInt(left),"kcal left")}${stat(fmtInt(proteinEaten(d))+"g","protein / "+state.targets.protein+"g")}
  ${stat(fmtL(d.waterMl),"water / "+fmtL(state.targets.waterMl))}${stat(fmtKg(latestWeight())+" kg","weight → "+fmt1(state.targets.targetWeightKg))}
  ${stat(fmtInt(d.steps),"steps")}${stat(fmtInt(burn(d)),"burnt est.")}${stat(fmtInt(burn(d)-eaten(d)),"deficit")}</div>
  <form id="vitals-form" class="form" style="margin-top:12px"><div class="row">
   <label>HRV ms (optional, manual) <input name="hrv" type="number" min="1" value="${d.vitals.hrv??""}" placeholder="—"></label>
   <label>Resting HR bpm (optional) <input name="rhr" type="number" min="30" value="${d.vitals.rhr??""}" placeholder="—"></label>
   <button class="ghost" type="submit">Save vitals</button></div>
   <p class="muted small">Vitals show only if you enter them — never faked.</p></form>`;
 const v=verdictFor(todayKey());
 const verdict=`<div class="verdict">${v.lines.map(l=>`<div>${l}</div>`).join("")}<div><strong>${v.fix}</strong></div></div>`;
 return[{id:"hero",title:"Today",summary:fmtDate(todayKey()),body:hero,cls:"hero"},
 {id:"fasting-timer",title:"Fasting",summary:fastSummary(),body:fastingHTML(false),cls:"fasting-hero"},
 {id:"today-numbers",title:"Numbers",summary:`${fmtInt(eaten(d))} kcal`,body:stats},
 {id:"weight",title:"Weight",summary:fmtKg(latestWeight())+" kg",body:weightHTML()},
 {id:"verdict",title:"Verdict",summary:`${fmtInt(v.deficit)} deficit`,body:verdict}];}
function weightHTML(){const all=Object.keys(state.days).sort().filter(k=>state.days[k].weightKg!=null)
 .map(k=>({k,w:state.days[k].weightKg}));
 const range=state.weightRange||"All",entries=all.filter(e=>inRange(e.k,range));
 const avg7=all.filter(e=>e.k>=addDays(todayKey(),-6));
 const avg=avg7.length?avg7.reduce((a,e)=>a+e.w,0)/avg7.length:null;
 let forecast="Log weigh-ins over 7+ days for a forecast date.";
 if(all.length>=3){const span=(new Date(all.at(-1).k)-new Date(all[0].k))/864e5;
  if(span>=7){const pace=(all.at(-1).w-all[0].w)/span*7,left=all.at(-1).w-state.targets.targetWeightKg;
   if(left<=0)forecast="Goal reached 🎉";
   else if(pace<-0.05){const days=left/-pace*7,dt=new Date(Date.now()+days*864e5);
    forecast=`Pace ${pace.toFixed(2)} kg/week → ${fmtKg(state.targets.targetWeightKg)} kg around ${dt.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}`;}
   else forecast=`Pace ${pace.toFixed(2)} kg/week — not yet heading to goal.`;}}
 let chart="<p class='muted small'>Log a weigh-in to see the trend.</p>";
 if(entries.length>1){const min=Math.min(...entries.map(p=>p.w),state.targets.targetWeightKg)-.4,max=Math.max(...entries.map(p=>p.w))+.4;
  const W=Math.max(640,entries.length*46),x=i=>20+i*((W-40)/(entries.length-1)),y=w=>130-(w-min)/(max-min)*105;
  const gy=y(state.targets.targetWeightKg);
  chart=`<div class="chart-scroll"><svg viewBox="0 0 ${W} 150" style="width:${W}px;max-width:none"><line x1="20" x2="${W-20}" y1="${gy}" y2="${gy}" stroke="var(--accent)" stroke-dasharray="5 5"/>
   <text x="${W-20}" y="${gy-6}" text-anchor="end" font-size="11" fill="var(--muted)">goal ${fmtKg(state.targets.targetWeightKg)} kg</text>
   <polyline points="${entries.map((p,i)=>`${x(i)},${y(p.w)}`).join(" ")}" fill="none" stroke="var(--sky)" stroke-width="3" stroke-linejoin="round"/>
   ${entries.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.w)}" r="4" fill="var(--sky)"><title>${fmtDate(p.k)} · ${fmtKg(p.w)} kg</title></circle>`).join("")}</svg></div>`;}
 return`${rangeChips("weight",range)}${chart}
  <p class="muted small">7-day average ${avg==null?"—":fmtKg(avg)+" kg"} · ${forecast}</p>
  <form id="weight-form" class="form"><div class="row">
  <label>Date <input type="date" name="date" value="${todayKey()}"></label>
  <label>Weight kg <input type="number" name="kg" step="0.01" min="30" max="250" placeholder="70.00" required></label>
  <button class="primary" type="submit">Log</button></div></form>
  <ul class="list scroll-list">${[...entries].reverse().map(e=>`<li><span>${fmtDate(e.k)}</span><span>${fmtKg(e.w)} kg
   <button class="act" data-del-weight="${e.k}" aria-label="Delete weigh-in">✕</button></span></li>`).join("")}</ul>`}
/* fasting (timer + detail) */
function fastSummary(){const i=fastInfo();return i?`${hms(i.hours)} · ${i.stage.name}`:"not fasting"}
function fastingHTML(detail){const d=day(),info=fastInfo(d);
 if(!info)return`<p class="muted">No fast running.</p><button class="primary" data-fast="start">Start fast</button>
  ${d.fasting.firstMeal?`<p class="muted small">First meal ${d.fasting.firstMeal} · last ${d.fasting.lastMeal||"—"}</p>`:""}`;
 const pct=clamp(info.hours/info.targetH*100,0,100);
 let h=`<div class="big">${hms(info.hours)}</div>
  <div class="bar ${pct>=100?"green":"yellow"}"><div style="width:${pct}%"></div></div>
  <p><strong>${info.stage.name}</strong> <span class="muted">· target ${info.targetH}h${info.live?` · ${hms(Math.max(0,info.targetH-info.hours))} left`:" · ended"}${info.nextIn!=null&&info.live?` · next stage in ~${fmt1(info.nextIn)}h`:""}</span></p>`;
 if(detail){const windowH=d.fasting.firstMeal&&d.fasting.lastMeal?
   ((new Date("2000-01-01T"+d.fasting.lastMeal)-new Date("2000-01-01T"+d.fasting.firstMeal))/36e5):null;
  h+=`<div class="flex"><span class="pill">First ${d.fasting.firstMeal||"—"}</span>
   <span class="pill">Window ${windowH==null?"—":fmt1(windowH)+"h"}</span><span class="pill">Last ${d.fasting.lastMeal||"—"}</span>
   <span class="pill">Target</span><span class="stepper"><button data-fast="target-" aria-label="Target minus">−</button><strong>${info.targetH}h</strong><button data-fast="target+" aria-label="Target plus">+</button></span></div>
  <p class="muted" style="margin-top:10px">${info.stage.body}<br>Feel: ${info.stage.feel}<br>Fuel: ${info.stage.fuel}</p>
  <div class="chips">${FAST_STAGES.map(s=>`<button class="chip-btn ${s===info.stage?"active":""}" data-stage="${esc(s.name)}">${s.name}</button>`).join("")}</div>
  <div id="stage-info" class="muted small"></div>
  <div class="stat-row" style="margin-top:10px">${stat("~"+fmtInt(info.kcalBurnt),"kcal burnt in fast est.")}
   ${stat(info.fatG[0]+"–"+info.fatG[1]+"g","body fat est. range")}${stat(hms(info.hours),"lasted")}</div>
  <p class="muted small" style="margin:10px 0 0">Fuel mix now (est.)</p>
  <div class="fuel-mix"><div style="width:${info.glucoseShare}%;background:var(--yellow)"></div>
   <div style="width:${info.fatShare}%;background:var(--green)"></div>
   <div style="width:${info.ketShare}%;background:var(--violet)"></div></div>
  <p class="muted small">glucose/glycogen ${round(info.glucoseShare)}% · fat ${round(info.fatShare)}% · ketones ${round(info.ketShare)}%</p>
  ${info.hours>24?`<p class="muted small">Over 24h — consider eating; longer isn't always better.</p>`:""}
  <form id="fast-times" class="form"><div class="row">
   <label>Started <input type="datetime-local" name="start" value="${toLocalInput(d.fasting.start)}"></label>
   <label>Ended <input type="datetime-local" name="end" value="${toLocalInput(d.fasting.end)}"></label></div>
   <div class="flex"><button class="ghost" type="submit">Save times</button>
   ${info.live?`<button class="ghost" type="button" data-fast="break">Break fast</button>
   <button class="ghost" type="button" data-fast="extend">+1h extend</button>`:
   `<button class="ghost" type="button" data-fast="start">Start fast</button>`}</div></form>`;}
 else if(info.live)h+=`<div class="flex"><button class="ghost" data-fast="break">Break fast</button>
  <button class="ghost" data-fast="extend">+1h extend</button></div>`;
 return h}
/* SLEEP */
function sleepCards(){const d=day(),rec=recovery(),{debt}=sleepDebt();
 const range=state.sleepRange||"All";
 const allKeys=Object.keys(state.days).sort().filter(k=>state.days[k].sleep);
 const first=allKeys[0]||todayKey();
 const spanDays=Math.max(14,Math.round((new Date(todayKey())-new Date(first))/864e5)+1);
 const want=RANGES.find(r=>r[0]===range)?.[1]??Infinity;
 const n=Math.min(spanDays,want===Infinity?spanDays:want);
 const keys=Array.from({length:n},(_,i)=>addDays(todayKey(),i-(n-1)));
 const H=200,pad=24,bw=Math.max(16,Math.min(42,592/Math.max(n,1))),W=Math.max(640,pad*2+bw*n),maxH=10;
 const bars=keys.map((key,i)=>{const dd=state.days[key],hours=dd?.sleep?.hours,r=recovery(key);
  const color=r.band==="green"?"var(--green)":r.band==="yellow"?"var(--yellow)":r.band==="red"?"var(--red)":"var(--track)";
  const h=hours==null?4:hours/maxH*(H-52);
  return`<rect class="sleep-bar" data-key="${key}" x="${pad+i*bw+3}" y="${H-30-h}" width="${bw-6}" height="${h}" rx="5" fill="${color}" opacity="${hours==null?.35:.92}"/>
  <text x="${pad+i*bw+bw/2}" y="${H-11}" text-anchor="middle" font-size="10" fill="var(--muted)">${new Date(key+"T12:00:00").getDate()}</text>`}).join("");
 const needY=H-30-state.targets.sleepNeedH/maxH*(H-52);
 const chart=`${rangeChips("sleep",range)}<div class="sleep-chart chart-scroll" id="sleep-chart"><svg viewBox="0 0 ${W} ${H}" style="width:${W}px;max-width:none">
  <line x1="${pad}" x2="${W-pad}" y1="${needY}" y2="${needY}" stroke="var(--muted)" stroke-dasharray="4 4"/>
  <text x="${W-pad}" y="${needY-5}" text-anchor="end" font-size="10" fill="var(--muted)">need ${fmt1(state.targets.sleepNeedH)}h</text>${bars}</svg>
  <div id="sleep-tooltip" class="tooltip" hidden></div></div>
  <div class="legend"><span><i style="background:var(--green)"></i>Recovery 67–100</span>
  <span><i style="background:var(--yellow)"></i>34–66</span><span><i style="background:var(--red)"></i>0–33</span>
  <span>dashed = need · hover/tap/drag a bar</span></div>`;
 const last7=Array.from({length:7},(_,i)=>addDays(todayKey(),i-6)).map(k=>state.days[k]?.sleep?.hours).filter(h=>h!=null);
 const avg=last7.length?last7.reduce((a,b)=>a+b,0)/last7.length:null;
 const hero=`<div class="dials" style="grid-template-columns:1fr">${dial("sleep","Sleep",d.sleep?fmtHM(d.sleep.hours):"—",
   d.sleep?`${round(d.sleep.hours/state.targets.sleepNeedH*100)}% of need`:"—",(d.sleep?.hours||0)/state.targets.sleepNeedH,"var(--violet)")}</div>
  <div class="stat-row">${stat(fmt1(state.targets.sleepNeedH)+"h","need")}${stat(fmt1(debt)+"h","7d debt")}
  ${stat(d.sleep?fmtTime(d.sleep.bed)+" → "+fmtTime(d.sleep.wake):"—","bed → wake")}
  ${stat(d.sleep?esc(d.sleep.source||"manual"):"—","source")}${stat(avg?fmt1(avg)+"h":"—","7d average")}
  ${stat(rec.pct==null?"—":rec.pct+"%","recovery")}</div>
  ${syncLineHTML()}<p class="muted small">Estimate from phone use / manual entry — no sleep stages without a watch.</p>`;
 const list=`<ul class="list scroll-list">${[...allKeys].reverse().map(k=>{const sl=state.days[k].sleep;
  return`<li><span>${fmtDate(k)}</span><span>${fmtTime(sl.bed)} → ${fmtTime(sl.wake)} · ${fmtHM(sl.hours)}</span></li>`}).join("")}</ul>`;
 const edit=list+`<form id="sleep-edit" class="form"><div class="row">
  <label>Bed <input type="datetime-local" name="bed" value="${toLocalInput(d.sleep?.bed)}" required></label>
  <label>Wake <input type="datetime-local" name="wake" value="${toLocalInput(d.sleep?.wake)}" required></label></div>
  <button class="ghost" type="submit">Save sleep (manual)</button></form>`;
 return[{id:"sleep-hero",title:"Sleep",summary:d.sleep?fmtHM(d.sleep.hours):"—",body:hero,cls:"hero"},
 {id:"sleep-chart",title:"Sleep history · "+range,summary:avg?"avg "+fmtHM(avg):"",body:chart},
 {id:"sleep-edit",title:"Edit sleep",summary:"manual",body:edit}];}
/* STRAIN + GYM + COACH */
let gymDraft={exercise:"Treadmill walk"};
function strainCards(){const d=day(),s=strain(d),rec=recovery();
 const hero=`<div class="dials" style="grid-template-columns:1fr">${dial("strain","Strain",fmt1(s),"of 21",s/21,"var(--sky)")}</div>
  <div class="stat-row">${stat(fmtInt(d.steps),"steps / "+fmtInt(state.targets.steps))}
  ${stat(d.steps==null?"—":fmt1(distanceKm(d))+" km","distance est.")}
  ${stat(fmtInt(activeKcal(d)),"active kcal")}${stat(fmtInt(gymKcal(d)),"gym kcal")}
  ${stat(fmtInt(burn(d)),"total burn est.")}${stat(fmtInt(state.targets.restingKcal),"resting")}</div>
  ${syncLineHTML()}<p class="muted small">Active = larger of steps estimate vs gym — no double-count. Standalone: steps are demo/manual (Sync pill), no Apple Health.</p>
  <form id="steps-form" class="form"><div class="row">
   <label>Steps today (manual) <input name="steps" type="number" min="0" value="${d.steps??""}" placeholder="—"></label>
   <button class="ghost" type="submit">Save steps</button></div></form>`;
 const quick=["Treadmill walk","Cycling","Mat core","Walking (10k steps)","Dumbbells — back","Dumbbells — thighs & legs"];
 const gym=`<div class="chips">${quick.map(q=>`<button class="chip-btn ${gymDraft.exercise===q?"active":""}" data-quick-gym="${esc(q)}">${q.replace(" (10k steps)","")}</button>`).join("")}</div>
  <form id="gym-form" class="form">
   <label>Exercise <select name="exercise" id="gym-exercise">${Object.keys(EXERCISES).map(e=>`<option ${e===gymDraft.exercise?"selected":""}>${e}</option>`).join("")}</select></label>
   <div class="row"><label>Min <input name="minutes" type="number" min="1" max="600" placeholder="30"></label>
   <label>Hrs <input name="hours" type="number" min="0" step="0.25" placeholder="0.5"></label>
   <label>Sets <input name="sets" type="number" min="1" max="30" placeholder="3"></label>
   <label>Reps <input name="reps" type="number" min="1" max="200" placeholder="12"></label></div>
   <div class="row"><label>Dumbbell kg <input name="kg" type="number" min="0" step="0.5" placeholder="—"></label>
   <label>Device kcal <input name="deviceKcal" type="number" min="0" placeholder="screen kcal"></label>
   <label>Speed / incline / level <input name="note" placeholder="6 km/h · 10%"></label></div>
   <p class="muted small" id="gym-preview">Burn preview: —</p>
   <div class="flex"><button class="primary" type="submit">Log gym</button>
   <button class="ghost" type="button" id="repeat-gym">Repeat last session</button></div></form>
  ${equipPhotoHTML()}
  <ul class="list">${d.gym.map(g=>`<li>${g.photo?`<img class="thumb" src="${g.photo}" alt="">`:""}
   <span>${esc(g.exercise)}${g.minutes?` · ${g.minutes} min`:""}${g.sets?` · ${g.sets}×${g.reps}`:""}${g.kg?` · ${g.kg}kg`:""}${g.note?`<br><span class="muted small">${esc(g.note)}</span>`:""}</span>
   <span>${fmtInt(g.kcal)} kcal <button class="act" data-edit-gym="${g.id}" title="Edit">✎</button>
   <button class="act" data-dup-gym="${g.id}" title="Duplicate">⧉</button>
   <button class="act" data-del-gym="${g.id}" title="Delete">✕</button></span></li>`).join("")||"<li class='muted'>No gym logged today.</li>"}</ul>`;
 const dow=(new Date().getDay()+6)%7,plans=["Dumbbells — thighs & legs","Treadmill walk","Mat core","Cycling","Dumbbells — back","Walking 10k","Rest / mobility"];
 const session=rec.band==="red"?"Rest / mobility + gentle walk":rec.band==="yellow"?"Moderate: "+plans[dow]+" (cap volume)":"Train: "+plans[dow];
 const coach=`<div class="week-strip">${["Mo","Tu","We","Th","Fr","Sa","Su"].map((x,i)=>`<div class="week-day ${i===dow?"today":""}">${x}<br>${plans[i].split(" ")[0]}</div>`).join("")}</div>
  <p><strong>${session}</strong></p><p class="muted small">Kit only: treadmill · cycling · mat core · 10k walking · dumbbells (back, thighs, legs). Recovery ${rec.pct??"—"}%.</p>`;
 return[{id:"strain-hero",title:"Strain",summary:fmt1(s)+" / 21",body:hero,cls:"hero"},
 {id:"gym",title:"Gym",summary:gymKcal(d)?fmtInt(gymKcal(d))+" kcal":"",body:gym},
 {id:"coach",title:"Coach",summary:bandWord(rec.band),body:coach}];}

function equipPhotoHTML(){const e=equipDraft;
 let h=`<div class="ai-panel"><div class="meal-head"><span>📷 Equipment photo · AI</span>
  <span class="pill">${aiSettings().apiKey?esc(aiProviderLabel()):"no key"}</span></div>
  ${aiKeyHintHTML()}
  <label class="file-label">Upload / take equipment screen photo
   <input id="equip-photo-input" type="file" accept="image/*"></label>`;
 if(e?.photo)h+=`<div class="flex" style="margin-top:10px"><img class="thumb-large" src="${e.photo}" alt="Equipment photo">
  <button class="primary" type="button" id="equip-analyse" ${e.status==="loading"?"disabled":""}>${e.status==="loading"?"Analysing…":"Analyse"}</button>
  <button class="ghost" type="button" id="equip-discard">Discard</button></div>`;
 if(e?.error)h+=`<div class="error-box">${esc(e.error)}<br><span class="muted small">Fallback: type the screen values in the gym form above.</span></div>`;
 if(e?.status==="review"&&e.result){const r=e.result;
  h+=`<form id="equip-review" class="form" style="margin-top:10px">
   <p class="muted small">Check the values — edit anything blurry before adding. Confidence: ${esc(r.confidence)}${r.unclear.length?` · unclear: ${esc(r.unclear.join(", "))}`:""}</p>
   <label>Equipment <input name="equipment" value="${esc(r.equipment)}" required></label>
   <div class="row"><label>Minutes <input name="minutes" type="number" min="0" step="0.1" value="${r.minutes??""}"></label>
   <label>Speed km/h <input name="speedKmh" type="number" min="0" step="0.1" value="${r.speedKmh??""}"></label>
   <label>Incline % <input name="incline" type="number" min="0" step="0.5" value="${r.incline??""}"></label></div>
   <div class="row"><label>Distance km <input name="distanceKm" type="number" min="0" step="0.01" value="${r.distanceKm??""}"></label>
   <label>Resistance / level <input name="resistance" value="${esc(r.resistance)}"></label>
   <label>Device kcal <input name="deviceKcal" type="number" min="0" value="${r.deviceKcal??""}"></label></div>
   <div class="flex"><button class="primary" type="submit">Add to gym</button>
   <button class="ghost" type="button" id="equip-discard2">Discard</button></div></form>`;}
 return h+"</div>"}
function gymPreviewKcal(fd){const ex=fd.get("exercise"),mins=Number(fd.get("minutes"))||(Number(fd.get("hours"))*60)||
 ((Number(fd.get("sets"))&&Number(fd.get("reps")))?Number(fd.get("sets"))*Number(fd.get("reps"))*.12:20);
 return Number(fd.get("deviceKcal"))||round((EXERCISES[ex]||5)*3.5*latestWeight()/200*mins)}
/* FOOD */
let offFood=null; // Open Food Facts pick {name,kcal100,protein100}
let foodDraft={meal:"lunch",name:"chicken curry",qty:150,unit:"g",sharing:false,people:2,sharePct:50,suggestIdx:0,suggestPortion:1,suggestMeal:"snack"};
function enoughInfo(){const d=day(),pb=burn(d);
 const goal=round(clamp(state.targets.kcal+Math.max(0,pb-1900)*.5,1400,2100));
 const left=round(goal-eaten(d)),proteinLeft=Math.max(0,round(state.targets.protein-proteinEaten(d)));
 const deficit=round(pb-eaten(d)),hour=new Date().getHours()+new Date().getMinutes()/60;
 let verdict="Enough ✓",cls="green";
 if(left>250||(proteinLeft>35&&d.meals.length>=2)){verdict="Eat a bit more";cls="yellow"}
 if(left<-100){verdict="Too much for today";cls="red"}
 if(hour>20.5&&verdict==="Eat a bit more"&&left<450){verdict="Done ✓";cls="green"}
 const activity=strain(d)>=12?"High activity":strain(d)>=7?"Active":"Light day";
 return{goal,left,proteinLeft,deficit,pb:round(pb),verdict,cls,activity,
 suggest:verdict==="Eat a bit more"&&state.enoughDismissed!==todayKey(),
 dismissed:state.enoughDismissed===todayKey()}}
function foodCards(){const d=day(),info=enoughInfo();
 const sug=SUGGESTIONS[foodDraft.suggestIdx%SUGGESTIONS.length];
 const sugKcal=round(sug.kcal*foodDraft.suggestPortion),sugPro=round(sug.protein*foodDraft.suggestPortion);
 const enough=`<div class="flex"><span class="pill">${info.activity}</span><span class="pill">Strain ${fmt1(strain(d))}</span>
  <button class="chip-btn" id="enough-why">Why?</button></div>
  <div class="big band-${info.cls}" style="margin-top:8px">${info.verdict}</div>
  <div class="bar ${info.cls}"><div style="width:${clamp(eaten(d)/info.goal*100,0,100)}%"></div></div>
  <div class="stat-row">${stat(fmtInt(eaten(d))+" / "+fmtInt(info.goal),"kcal / goal")}
  ${stat(fmtInt(info.left),"kcal left")}${stat(info.proteinLeft+"g","protein left")}
  ${stat(fmtInt(info.deficit),"deficit")}${stat(fmtInt(info.pb),"projected burn")}
  ${stat(info.deficit>0?(info.deficit*7/7700).toFixed(2)+" kg/wk":"—","pace est.")}</div>
  <div id="enough-why-body" class="muted small" hidden style="margin-top:8px">Goal starts ${fmtInt(state.targets.kcal)} kcal, rises on high-activity days (projected burn ${fmtInt(info.pb)}).
  Fastest safe deficit ≈400–600 kcal/day. Protein target ${state.targets.protein}g.</div>
  ${info.suggest?`<p style="margin-top:12px">Try: <strong>${esc(sug.label||sug.name)}</strong> — ${fmtInt(sugKcal)} kcal · ${sugPro}g protein</p>
   <div class="flex"><span class="stepper"><button data-sug="portion-" aria-label="Portion minus">−</button><strong>${foodDraft.suggestPortion}×</strong><button data-sug="portion+" aria-label="Portion plus">+</button></span>
   <span class="segmented" style="min-width:170px"><button data-sug-meal="snack" class="${foodDraft.suggestMeal==="snack"?"active":""}">Snack</button>
   <button data-sug-meal="dinner" class="${foodDraft.suggestMeal==="dinner"?"active":""}">Dinner</button></span></div>
   <div class="flex" style="margin-top:10px"><button class="primary" data-sug="log">Log it</button>
   <button class="ghost" data-sug="another">Another</button><button class="ghost" data-sug="dismiss">Not hungry</button></div>`
  :info.dismissed?`<p class="muted small" style="margin-top:10px">Suggestion dismissed. <button class="chip-btn" data-sug="show">Show</button></p>`:""}
  ${d.waterMl<state.targets.waterMl*.6?`<p class="muted small" style="margin-top:10px">Water behind (${fmtL(d.waterMl)}). <button class="chip-btn" data-water-add="250">+250 ml</button></p>`:""}`;
 const recent=[...new Set(Object.values(state.days).flatMap(x=>x.meals.map(m=>m.name)))].slice(-6);
 const preview=foodPreview();
 const food=`<div class="segmented" id="meal-seg">${["lunch","snack","dinner"].map(m=>
   `<button data-meal="${m}" class="${foodDraft.meal===m?"active":""}">${m[0].toUpperCase()+m.slice(1)}</button>`).join("")}</div>
  <div class="chips">${recent.map(n=>`<button class="chip-btn" data-recent="${esc(n)}">${esc(n)}</button>`).join("")}</div>
  <form id="food-form" class="form">
   <div class="row"><label>Time <input name="time" type="time" value="${state.targets[foodDraft.meal]}"></label>
   <label>Search food <input name="search" id="food-search" placeholder="chicken, dosa, rice…"></label></div>
   <div class="chips" id="food-results"></div>
   <div class="flex"><button type="button" class="ghost" id="off-search">Search Open Food Facts (no key)</button>
   <span class="muted small">Packaged foods: kcal/protein per 100g, source labelled.</span></div>
   <div id="off-results" class="muted small"></div>
   <label>Food <input name="name" id="food-name" value="${esc(foodDraft.name)}" autocomplete="off" required></label>
   <div class="chips" id="food-suggest"></div>
   <div class="row"><label>Qty <input name="qty" id="food-qty" type="number" min="0.25" step="0.25" value="${foodDraft.qty}"></label>
   <label>Unit <select name="unit" id="food-unit">${[["g","grams"],["piece","pieces"],["plate","plate"],["bowl","bowl"],["cup","cup"]]
     .map(([v,l])=>`<option value="${v}" ${foodDraft.unit===v?"selected":""}>${l}</option>`).join("")}</select></label></div>
   <label>Quantity slider <input type="range" id="food-slider" min="0.25" max="${foodDraft.unit==="g"?500:4}" step="0.25" value="${foodDraft.qty}"></label>
   <p class="muted small" id="food-preview">${preview}</p>
   <div class="row"><label>Manual kcal (unknown food) <input name="manualKcal" type="number" min="0" placeholder="optional"></label>
   <label>Manual protein g <input name="manualProtein" type="number" min="0" step="0.1" placeholder="optional"></label></div>
   <p class="muted small">~${Object.keys(FOODS).length} preset South Indian foods, curry oil built in. Unknown food: try Open Food Facts above, or enter manual kcal.</p>
   <div class="segmented" id="share-seg"><button type="button" data-sharing="0" class="${!foodDraft.sharing?"active":""}">Not sharing</button>
   <button type="button" data-sharing="1" class="${foodDraft.sharing?"active":""}">Sharing</button></div>
   ${foodDraft.sharing?`<div class="flex"><span>People</span><span class="stepper"><button type="button" data-people="-">−</button><strong>${foodDraft.people}</strong><button type="button" data-people="+">+</button></span>
   <label style="flex:1">My share ${foodDraft.sharePct}% <input type="range" id="share-pct" min="10" max="90" step="5" value="${foodDraft.sharePct}"></label></div>`:""}
   <button class="primary" type="submit">Log food</button></form>
  ${mealPhotoHTML()}
  ${d.mealPhotos.length?`<div class="flex" style="margin-top:10px">${d.mealPhotos.map(p=>`<img class="thumb" src="${p.photo}" alt="${esc(p.meal)} photo" title="${esc(p.meal)} · ${p.people} people · ${p.sharePct}%">`).join("")}</div>`:""}
  <div id="food-list">${mealListHTML(d)}</div>`;
 const pct=clamp(d.waterMl/state.targets.waterMl*100,0,100);
 const water=`<div class="flex" style="margin-bottom:8px">${sevenDayPill(k=>state.days[k]?state.days[k].waterMl/1000:null)}<span class="pill">litres</span></div>
  <div class="big">${fmtL(d.waterMl)} <span class="muted" style="font-size:1rem">/ ${fmtL(state.targets.waterMl)} · ${round(pct)}%</span></div>
  <div class="bar"><div style="width:${pct}%"></div></div>
  <p class="muted small">${fmtL(Math.max(0,state.targets.waterMl-d.waterMl))} left · ≈${Math.round(d.waterMl/250)} glasses</p>
  <div class="flex"><button class="ghost" data-water-add="-250">−250</button>
  <button class="ghost" data-water-add="250">+ Glass 250 ml</button>
  <button class="ghost" data-water-add="500">+500 ml</button></div>
  <div class="form" style="margin-top:12px">${[["warm","Warm water after waking"],["beforeLunch","Water 30 min before lunch"],["beforeDinner","Water 30 min before dinner"]]
   .map(([k,l])=>`<label class="check"><input type="checkbox" data-tick="${k}" ${d.waterTicks[k]?"checked":""}> ${l}</label>`).join("")}</div>`;
 return[{id:"enough",title:"Enough?",summary:info.verdict,body:enough,cls:"enough-hero"},
 {id:"fasting-detail",title:"Fasting",summary:fastSummary(),body:fastingHTML(true),cls:"fasting-hero"},
 {id:"food-log",title:"Food",summary:`${fmtInt(eaten(d))} kcal · ${fmtInt(proteinEaten(d))}g`,body:food},
 {id:"water",title:"Water",summary:fmtL(d.waterMl),body:water}];}

function mealPhotoTotals(){const items=mealPhotoDraft?.items||[];
 const wholeK=items.reduce((a,i)=>a+(Number(i.kcal)||0),0);
 const wholeP=items.reduce((a,i)=>a+(Number(i.protein)||0),0);
 const share=foodDraft.sharing?foodDraft.sharePct/100:1;
 return{wholeK:round(wholeK),wholeP:Math.round(wholeP*10)/10,
  yourK:round(wholeK*share),yourP:Math.round(wholeP*share*10)/10}}
function mealPhotoHTML(){const m=mealPhotoDraft;
 let h=`<div class="ai-panel"><div class="meal-head"><span>📷 Meal photo · AI</span>
  <span class="pill">${aiSettings().apiKey?esc(aiProviderLabel()):"no key"}</span></div>
  ${aiKeyHintHTML()}
  <div class="row"><label class="file-label">Upload / take meal photo
   <input id="meal-photo-input" type="file" accept="image/*"></label>
  <label>Meal time <input id="meal-photo-time" type="time" value="${m?.time||state.targets[foodDraft.meal]}"></label></div>
  <p class="muted small">Logs to <strong>${foodDraft.meal}</strong>${foodDraft.sharing?` · your share ${foodDraft.sharePct}% of ${foodDraft.people} people`:" · not sharing"} (change above).</p>
  <div class="flex"><a class="link-btn" href="https://lens.google.com/upload" target="_blank" rel="noopener noreferrer">Open Google Lens</a>
  <span class="muted small">No key? Identify the dish in Lens, then type/select it in the food form above.</span></div>`;
 if(m?.photo)h+=`<div class="flex" style="margin-top:10px"><img class="thumb-large" src="${m.photo}" alt="Meal photo">
  <button class="primary" type="button" id="meal-analyse" ${m.status==="loading"?"disabled":""}>${m.status==="loading"?"Analysing…":"Analyse"}</button>
  <button class="ghost" type="button" id="meal-discard">Discard</button></div>`;
 if(m?.error)h+=`<div class="error-box">${esc(m.error)}<br><span class="muted small">Fallback: log the items manually in the form above.</span></div>`;
 if(m?.status==="review"){const t=mealPhotoTotals();
  h+=`<div style="margin-top:10px"><p class="muted small">Check items — edit, delete or add missed food. Confidence: ${esc(m.confidence||"medium")}${m.kcalRange?` · whole photo ≈${fmtInt(m.kcalRange[0])}–${fmtInt(m.kcalRange[1])} kcal`:""}${m.notes?` · ${esc(m.notes)}`:""}</p>
  ${m.items.map((it,i)=>`<div class="review-item" data-review="${i}">
   <input data-rf="name" value="${esc(it.name)}" aria-label="Food name">
   <input data-rf="grams" type="number" min="0" value="${it.grams}" aria-label="Grams" title="grams">
   <input data-rf="kcal" type="number" min="0" value="${it.kcal}" aria-label="kcal" title="kcal">
   <input data-rf="protein" type="number" min="0" step="0.1" value="${it.protein}" aria-label="Protein g" title="protein g">
   <button class="act" type="button" data-del-review="${i}" aria-label="Delete item">✕</button></div>`).join("")}
  <p class="muted small">columns: food · grams · kcal · protein g${m.items.some(i=>i.qty&&i.unit!=="g")?` · AI also saw: ${m.items.filter(i=>i.qty&&i.unit!=="g").map(i=>`${esc(i.name)} ${i.qty} ${esc(i.unit)}`).join(", ")}`:""}</p>
  <p id="meal-photo-totals"><strong>Whole photo ${fmtInt(t.wholeK)} kcal · ${fmt1(t.wholeP)}g protein</strong>
   ${foodDraft.sharing?`<br>Your ${foodDraft.sharePct}% share: <strong>${fmtInt(t.yourK)} kcal · ${fmt1(t.yourP)}g</strong>`:""}</p>
  <div class="flex"><button class="primary" type="button" id="meal-photo-save">Save to ${foodDraft.meal}</button>
  <button class="ghost" type="button" id="meal-add-missed">+ Add missed</button>
  <button class="ghost" type="button" id="meal-discard2">Discard</button></div></div>`;}
 return h+"</div>"}
function mealListHTML(d){return["lunch","snack","dinner"].map(meal=>{
 const items=d.meals.filter(m=>m.meal===meal);if(!items.length)return"";
 return`<div class="meal-head"><span>${meal[0].toUpperCase()+meal.slice(1)} ${items[0].time||""}</span>
 <span>${fmtInt(items.reduce((a,m)=>a+m.kcal,0))} kcal</span></div>
 <ul class="list">${items.map(m=>`<li>${m.photo?`<img class="thumb" src="${m.photo}" alt="">`:""}
 <span>${esc(m.name)} · ${m.qty} ${m.unit}</span><span>${fmtInt(m.kcal)} kcal · ${fmt1(m.protein)}g
 <button class="act" data-edit-meal="${m.id}" title="Edit qty">✎</button>
 <button class="act" data-dup-meal="${m.id}" title="Duplicate">⧉</button>
 <button class="act" data-del-meal="${m.id}" title="Delete">✕</button></span></li>`).join("")}</ul>`}).join("")
 ||"<p class='muted'>Nothing logged yet today.</p>"}
function foodCalc(name,qty,unit){const preset=FOODS[name.trim().toLowerCase()];
 const grams=unit==="g"?qty:qty*(preset?.unitG?.[unit]||{piece:60,plate:300,bowl:200,cup:180}[unit]||100);
 const off=!preset&&offFood&&name.trim().toLowerCase()===offFood.name.toLowerCase()?offFood:null;
 const per=preset||(off?{kcal:off.kcal100,protein:off.protein100}:{kcal:150,protein:8});
 let kcal=per.kcal*grams/100,protein=per.protein*grams/100;
 if(foodDraft.sharing){kcal*=foodDraft.sharePct/100;protein*=foodDraft.sharePct/100}
 return{grams:round(grams),kcal:round(kcal),protein:Math.round(protein*10)/10,known:!!preset||!!off,source:preset?"built-in South Indian preset (oil included)":off?"Open Food Facts":"rough estimate"}}
function foodPreview(){const c=foodCalc(foodDraft.name,foodDraft.qty,foodDraft.unit);
 return`Preview: ${c.grams}g · ${fmtInt(c.kcal)} kcal · ${fmt1(c.protein)}g protein${foodDraft.sharing?` (your ${foodDraft.sharePct}% share)`:""} · source: ${c.source}${c.known?"":" — manual kcal better"}`}
function addMeal({meal,name,qty,unit,time,photo,manualKcal,manualProtein,gramsOverride}){
 const c=foodCalc(name,qty,unit),d=day(),now=new Date();
 const timeStr=time||`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
 d.meals.push({id:uid("m"),meal,name:name.trim().toLowerCase(),qty,unit,grams:gramsOverride||c.grams,
  kcal:manualKcal||c.kcal,protein:manualProtein??c.protein,time:timeStr,photo:photo||null});
 if(photo)d.mealPhotos.push({id:uid("p"),meal,photo,people:foodDraft.sharing?foodDraft.people:1,sharePct:foodDraft.sharing?foodDraft.sharePct:100});
 if(!d.fasting.firstMeal||timeStr<d.fasting.firstMeal)d.fasting.firstMeal=timeStr;
 if(!d.fasting.lastMeal||timeStr>d.fasting.lastMeal)d.fasting.lastMeal=timeStr;
 if(d.fasting.start&&!d.fasting.end){const end=new Date(`${todayKey()}T${timeStr}:00`);
  if(end>new Date(d.fasting.start))d.fasting.end=end.toISOString()}
 save();renderAll()}
/* HISTORY */
function historyCards(){const key=state.historyDate||todayKey(),d=day(key),rec=recovery(key),v=verdictFor(key);
 const ci=state.cycle.enabled?cycleInfo(key):null;
 const chips=Array.from({length:14},(_,i)=>addDays(todayKey(),i-13)).map(k=>
  `<button class="chip-btn ${k===key?"active":""}" data-history-date="${k}">${fmtDate(k)}</button>`).join("");
 const controls=`<form id="history-form" class="form"><label>Date <input type="date" name="date" value="${key}" max="${todayKey()}"></label></form>
  <div class="chips">${chips}</div>`;
 const fastH=d.fasting.start?fastInfo(d)?.hours:null;
 const summary=`<div class="stat-row">${stat(fmtInt(eaten(d)),"kcal eaten")}${stat(fmtInt(proteinEaten(d))+"g","protein")}
  ${stat(fmtInt(burn(d)),"burnt est.")}${stat(fmtInt(d.steps),"steps")}
  ${stat(d.sleep?fmtHM(d.sleep.hours):"—","sleep")}${stat(fmtL(d.waterMl),"water")}
  ${stat(fastH==null?"—":hms(fastH),"fast")}${stat(d.weightKg==null?"—":fmt1(d.weightKg)+" kg","weight")}
  ${stat(rec.pct==null?"—":rec.pct+"%","recovery")}${stat(ci?`Day ${ci.cycleDay} ${ci.phase}`:"—","cycle")}</div>
  ${d.fasting.firstMeal?`<p class="muted small">Ate ${d.fasting.firstMeal}–${d.fasting.lastMeal||"—"}</p>`:""}`;
 const detail=`${mealListHTML(d)}
  ${d.gym.length?`<div class="meal-head"><span>Gym</span><span>${fmtInt(gymKcal(d))} kcal</span></div>
   <ul class="list">${d.gym.map(g=>`<li><span>${esc(g.exercise)}${g.minutes?` · ${g.minutes} min`:""}</span><span>${fmtInt(g.kcal)} kcal</span></li>`).join("")}</ul>`:""}
  <div class="verdict" style="margin-top:12px">${v.lines.map(l=>`<div>${l}</div>`).join("")}<div><strong>${v.fix}</strong></div></div>`;
 return[{id:"history-controls",title:"History",summary:fmtDate(key),body:controls},
 {id:"history-summary",title:fmtDate(key),summary:rec.pct==null?"":"Recovery "+rec.pct+"%",body:summary},
 {id:"history-detail",title:"Detail",summary:`${fmtInt(eaten(d))} kcal`,body:detail}];}
/* MORE */

function aiCardHTML(){if(!aiDraft)aiDraft={...aiSettings()};const a=aiDraft;
 const model=a.provider==="openai"?a.modelOpenai:a.modelGemini;
 return`<form id="ai-form" class="form">
  <div class="segmented" id="ai-provider-seg">
   <button type="button" data-ai-provider="gemini" class="${a.provider==="gemini"?"active":""}">Gemini (Google AI)</button>
   <button type="button" data-ai-provider="openai" class="${a.provider==="openai"?"active":""}">OpenAI</button></div>
  <label>API key <input name="apiKey" type="password" autocomplete="off" spellcheck="false"
   value="${esc(a.apiKey)}" placeholder="${a.provider==="openai"?"sk-…":"AIza…"}"></label>
  <label>Model <input name="model" value="${esc(model)}" spellcheck="false"></label>
  <div class="flex"><button class="primary" type="submit">Save key</button>
  <button class="ghost" type="button" id="ai-clear">Clear</button>
  <span class="pill">${aiSettings().apiKey?"key saved on this device":"no key saved"}</span></div>
  ${aiNotice?`<p class="muted small">${esc(aiNotice)}</p>`:""}
  <p class="muted small">Key is stored <strong>only in this browser's localStorage</strong> on your device —
  never in the GitHub repo, never sent anywhere except to ${a.provider==="openai"?"OpenAI":"Google"} when you tap Analyse on a photo.
  Don't commit it or share screenshots of it.</p>
  <p class="muted small"><strong>Google option (default, free):</strong> 1) Open Google AI Studio and create a free Gemini key.
  2) Paste it above. 3) Tap <strong>Save key</strong> — then Analyse any meal/equipment photo.</p>
  <p class="muted small"><strong>Why not a Muse key?</strong> There is no Muse API key that can be put in public GitHub
  code — anyone could copy and abuse it. Muse photo analysis works only inside the Muse app.
  Google Search/Lens also has no free programmatic calorie API, so this site uses Google's Gemini AI
  (your free key) plus an Open Google Lens button by the meal photo.</p>
  <p class="muted small">Get a key: Gemini (free tier) — <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/app/apikey</a><br>
  OpenAI — <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">platform.openai.com/api-keys</a></p>
 </form>`}
function moreCards(){const t=state.targets;
 const appearance=`<div class="segmented" id="theme-seg">${["auto","light","dark"].map(x=>
  `<button data-theme-choice="${x}" class="${state.theme===x?"active":""}">${x[0].toUpperCase()+x.slice(1)}</button>`).join("")}</div>`;
 const targets=`<form id="targets-form" class="form"><div class="row">
  <label>Start weight kg <input name="startWeightKg" type="number" step="0.1" value="${t.startWeightKg}"></label>
  <label>Target weight kg <input name="targetWeightKg" type="number" step="0.1" value="${t.targetWeightKg}"></label>
  <label>kcal / day <input name="kcal" type="number" value="${t.kcal}"></label>
  <label>Protein g <input name="protein" type="number" value="${t.protein}"></label></div>
  <div class="row"><label>Water ml <input name="waterMl" type="number" step="100" value="${t.waterMl}"></label>
  <label>Steps <input name="steps" type="number" step="500" value="${t.steps}"></label>
  <label>Resting kcal <input name="restingKcal" type="number" value="${t.restingKcal}"></label>
  <label>Sleep need h <input name="sleepNeedH" type="number" step="0.25" value="${t.sleepNeedH}"></label></div>
  <div class="row"><label>Lunch <input name="lunch" type="time" value="${t.lunch}"></label>
  <label>Snack <input name="snack" type="time" value="${t.snack}"></label>
  <label>Dinner <input name="dinner" type="time" value="${t.dinner}"></label>
  <label>Stop eating <input name="stop" type="time" value="${t.stop}"></label>
  <label>Fasting h <input name="fastingH" type="number" min="8" max="36" value="${t.fastingH}"></label></div>
  <div class="flex"><button class="primary" type="submit">Save targets</button>
  <button class="ghost" type="button" id="targets-reset">Reset</button></div></form>`;
 const data=`<p class="muted small">Demo seed labelled; entries + AI key persist in localStorage (${STORE_KEY}) on this device only. No personal data in this repo.</p>
  <div class="flex"><button class="ghost" id="reset-layout">Reset layout</button>
  <button class="ghost danger" id="reset-demo">Reset demo data</button></div>`;
 const ci=state.cycle.enabled?cycleInfo(todayKey()):null;
 return[{id:"appearance",title:"Appearance",summary:state.theme,body:appearance},
 {id:"ai-photo",title:"AI photo analysis",summary:aiSettings().apiKey?aiProviderLabel()+" · key saved":"no key",body:aiCardHTML()},
 {id:"targets",title:"Targets",summary:`${fmtInt(t.kcal)} kcal · ${t.protein}g`,body:targets},
 {id:"cycle",title:"Cycle",summary:state.cycle.enabled?(ci?`Day ${ci.cycleDay} · ${ci.phase}`:"on"):"off",body:cycleHTML()},
  {id:"data",title:"Data",summary:"local only",body:data}];}
function settingsCards(){return[{id:"integrations",title:"Settings",summary:"Account · AI · Fitbit / WHOOP / Gabbit live sync",body:window.HealthIntegrations?HealthIntegrations.cardHTML():""}]}
function cycleHTML(){if(!state.cycle.enabled)
  return`<p class="muted">Off. Turn on to log period dates and see your phase.</p>
   <button class="primary" id="cycle-on">Turn on Cycle</button>`;
 const[y,m]=state.cycle.month.split("-").map(Number),first=new Date(y,m-1,1);
 const offset=(first.getDay()+6)%7,daysIn=new Date(y,m,0).getDate();
 const info=cycleInfo(state.cycle.selected),todayInfo=cycleInfo(todayKey());
 let cells=["Mo","Tu","We","Th","Fr","Sa","Su"].map(x=>`<div class="cal-dow">${x}</div>`).join("");
 for(let i=0;i<offset;i++)cells+="<div></div>";
 for(let date=1;date<=daysIn;date++){const key=`${y}-${String(m).padStart(2,"0")}-${String(date).padStart(2,"0")}`;
  const flow=state.cycle.flow[key]==="flow",di=cycleInfo(key);
  const predicted=!flow&&di&&key>=todayKey()&&key>=di.nextPeriod&&key<addDays(di.nextPeriod,5);
  const ov=!flow&&di&&key===di.ovulation;
  cells+=`<button class="cal-day ${flow?"flow":""} ${predicted?"predicted":""} ${ov?"ovulation":""} ${key===todayKey()?"today":""} ${key===state.cycle.selected?"selected":""} ${key===state.cycle.pendingStart?"pending":""}"
   data-cal-day="${key}" title="${di?`Day ${di.cycleDay} · ${di.phase}`:""}">${date}</button>`;}
 const strip=Array.from({length:14},(_,i)=>addDays(todayKey(),i-7)).map(k=>{
  const di=cycleInfo(k);return`<button class="strip-day ${state.cycle.flow[k]==="flow"?"flow":""} ${k===state.cycle.selected?"selected":""}"
  data-cal-day="${k}">${new Date(k+"T12:00:00").toLocaleDateString(undefined,{weekday:"narrow"})}<br><strong>${new Date(k+"T12:00:00").getDate()}</strong><br>${di?di.phase.slice(0,4):"—"}</button>`}).join("");
 return`${todayInfo?`<p><strong>Day ${todayInfo.cycleDay} · ${todayInfo.phase}</strong>
   <span class="muted">· next period ~${fmtDate(todayInfo.nextPeriod)} · ovulation ~${fmtDate(todayInfo.ovulation)}</span></p>`
   :`<p class="muted">Log a period to see your phase.</p>`}
  <div class="flex"><button class="ghost" id="cycle-info-btn">ⓘ How may I feel today</button>
  <button class="ghost" id="cycle-off">Turn off</button></div>
  <form id="cycle-range" class="form" style="margin-top:12px"><div class="row">
   <label>Start <input type="date" name="start" required></label>
   <label>End <input type="date" name="end" required></label></div>
   <button class="primary" type="submit">Log period</button></form>
  <div class="day-strip">${strip}</div>
  <div class="cal-head"><button class="ghost" id="cal-prev" aria-label="Previous month">‹</button>
   <strong>${first.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</strong>
   <button class="ghost" id="cal-next" aria-label="Next month">›</button></div>
  <div class="cal-grid">${cells}</div>
  <div class="hover-pill" id="cycle-hover"></div>
  <div id="cycle-day-info">${info?cycleDayHTML(state.cycle.selected,info):""}</div>
  <div class="chips">${Object.keys(CYCLE_PHASES).map(p=>
   `<button class="chip-btn ${info?.phase===p?"active":""}" data-phase="${p}">${p}</button>`).join("")}</div>
  <div id="phase-info" class="muted small"></div>
  <div class="legend"><span><i style="background:var(--red)"></i>logged flow</span>
   <span>red outline = predicted period</span><span>blue outline = ovulation</span></div>`}
function cycleDayHTML(key,info){const p=CYCLE_PHASES[info.phase];
 return`<p><strong>${fmtDate(key)}</strong> · Day ${info.cycleDay} · ${info.phase}${state.cycle.flow[key]==="flow"?" · period":""}<br>
 <span class="muted">${p.feel} ${p.tip}</span></p>`}
/* sheets */
function showSheet(html){$("#sheet-content").innerHTML=html;$("#sheet-backdrop").hidden=false}
function showRecoveryWhy(){const rec=recovery();
 if(rec.pct==null)return showSheet(`<h2>Recovery</h2><p class="muted">No signals yet — log sleep, food, water or activity. Nothing is faked.</p>`);
 const worst=[...rec.factors].sort((a,b)=>a.score-b.score)[0];
 showSheet(`<h2>Recovery <span class="band-${rec.band}">${rec.pct}% · ${bandWord(rec.band)}</span></h2>
 <p class="muted small">${rec.signals}/${rec.ofSignals} signals · ${rec.confidence} confidence${rec.calibrating?" · calibrating (<7 nights)":""}.
 Bands: green 67–100 Primed · yellow 34–66 Maintaining · red 0–33 Rest.</p>
 ${rec.factors.map(f=>`<div class="factor"><span><strong>${f.name}</strong> <span class="muted small">(weight ${f.weight})</span><br>
  <span class="muted small">${f.detail}</span><span class="bar" style="display:block"><span style="display:block;height:100%;width:${clamp(f.score,0,100)}%;background:var(--accent);border-radius:999px"></span></span></span>
  <span class="pts">+${fmt1(f.points)}</span></div>`).join("")}
 <p><strong>Biggest lever:</strong> ${worst.name} — ${worst.detail}.</p>
 <p>${rec.band==="green"?"Train as planned today.":rec.band==="yellow"?"Moderate today — cap volume, walk to 10k.":"Rest today — gentle walk or mobility."}</p>
 <p class="muted small">Honesty note: WHOOP's heaviest inputs are HRV + resting HR from a wrist sensor. Here those count only if you enter them manually; otherwise Recovery uses sleep, strain, nutrition, water and weight trend vs your own baseline.</p>`)}
/* render + bind */
function renderAll(){const pages={today:todayCards,sleep:sleepCards,strain:strainCards,food:foodCards,history:historyCards,more:moreCards,settings:settingsCards};
 $("#app").innerHTML=grid(activeTab,pages[activeTab]());
 $$(".card[data-card]").forEach(c=>c.classList.toggle("closed",!!state.layout.closed[c.dataset.card]));
 $("#tab-title").textContent=TABS.find(t=>t[0]===activeTab)[1];
 $("#tab-subtitle").textContent=`${fmtDate(todayKey())}${state.demo?" · demo data":""}`;
 $("#tab-bar").innerHTML=TABS.map(([id,label,icon])=>
  `<button data-tab="${id}" class="${id===activeTab?"active":""}"><svg viewBox="0 0 24 24">${icon}</svg>${label}</button>`).join("");
 applyTheme();bind();}
function switchTab(tab){activeTab=tab;renderAll();window.scrollTo({top:0})}
function applyTheme(){const choice=state.theme||"dark";
 const resolved=choice==="auto"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):choice;
 document.documentElement.dataset.theme=resolved;
 $("#theme-toggle").textContent=resolved==="dark"?"☀":"☾";}
function readPhoto(input){return new Promise(res=>{const f=input?.files?.[0];if(!f)return res(null);
 const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res(null);r.readAsDataURL(f)})}
function bind(){
 $$(".tab-bar button").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
 $$("[data-dial]").forEach(el=>{let timer=null;
  el.addEventListener("pointerdown",()=>{if(el.dataset.dial==="recovery")timer=setTimeout(showRecoveryWhy,550)});
  ["pointerup","pointerleave"].forEach(ev=>el.addEventListener(ev,()=>clearTimeout(timer)));
  el.onclick=()=>{if(el.dataset.dial==="recovery")showRecoveryWhy();
   else switchTab(el.dataset.dial==="sleep"?"sleep":"strain")}});
 /* collapse + pointer drag reorder (touch + mouse), same tab only */
 $$(".card[data-card]").forEach(card=>{
  card.querySelector(".collapse").onclick=()=>{card.classList.toggle("closed");
   state.layout.closed[card.dataset.card]=card.classList.contains("closed");save()};
  const handle=card.querySelector(".drag");
  handle.addEventListener("pointerdown",e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);
   card.classList.add("dragging");
   const move=ev=>{const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest(".card[data-card]");
    if(over&&over!==card&&over.parentNode===card.parentNode){
     const r=over.getBoundingClientRect();
     card.parentNode.insertBefore(card,ev.clientY>r.top+r.height/2?over.nextSibling:over)}};
   const up=()=>{handle.removeEventListener("pointermove",move);handle.removeEventListener("pointerup",up);
    card.classList.remove("dragging");
    state.layout.order[activeTab]=$$(".card[data-card]").map(c=>c.dataset.card);save()};
   handle.addEventListener("pointermove",move);handle.addEventListener("pointerup",up);});});
 /* fasting */
 $$("[data-fast]").forEach(b=>b.onclick=()=>{const f=day().fasting,a=b.dataset.fast;
  if(a==="start"){f.start=new Date().toISOString();f.end=null}
  if(a==="break")f.end=new Date().toISOString();
  if(a==="extend")f.targetH=(f.targetH||16)+1;
  if(a==="target+")f.targetH=Math.min(36,(f.targetH||16)+1);
  if(a==="target-")f.targetH=Math.max(8,(f.targetH||16)-1);
  save();renderAll()});
 $("#fast-times")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target),f=day().fasting;
  if(fd.get("start"))f.start=new Date(fd.get("start")).toISOString();
  f.end=fd.get("end")?new Date(fd.get("end")).toISOString():null;save();renderAll()});
 $$("[data-stage]").forEach(b=>b.onclick=()=>{const s=FAST_STAGES.find(x=>x.name===b.dataset.stage);
  $("#stage-info").innerHTML=`<strong>${s.name}</strong><br>Body: ${s.body}<br>Feel: ${s.feel}<br>Fuel: ${s.fuel}`});
 /* today */
 $("#vitals-form")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  day().vitals={hrv:Number(fd.get("hrv"))||null,rhr:Number(fd.get("rhr"))||null};save();renderAll()});
 $("#weight-form")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  day(fd.get("date")).weightKg=Number(fd.get("kg"));save();renderAll()});
 $$("[data-range-weight]").forEach(b=>b.onclick=()=>{state.weightRange=b.dataset.rangeWeight;save();renderAll()});
 $$("[data-range-sleep]").forEach(b=>b.onclick=()=>{state.sleepRange=b.dataset.rangeSleep;save();renderAll()});
 $$("[data-del-weight]").forEach(b=>b.onclick=()=>{day(b.dataset.delWeight).weightKg=null;save();renderAll()});
 /* sleep chart tooltip hover/tap/drag */
 const tip=$("#sleep-tooltip");
 if(tip)$$(".sleep-bar").forEach(bar=>{const show=()=>{const key=bar.dataset.key,d=state.days[key],r=recovery(key);
   tip.innerHTML=d?.sleep?`<strong>${fmtDate(key)}</strong><br>Recovery ${r.pct??"—"}%<br>${fmtTime(d.sleep.bed)} → ${fmtTime(d.sleep.wake)} · ${fmtHM(d.sleep.hours)}`
    :`<strong>${fmtDate(key)}</strong><br>No sleep logged`;
   const wrap=$("#sleep-chart").getBoundingClientRect(),rect=bar.getBoundingClientRect();
   tip.style.left=`${clamp(rect.left-wrap.left+rect.width/2,60,wrap.width-60)}px`;
   tip.style.top=`${rect.top-wrap.top}px`;tip.hidden=false};
  bar.addEventListener("mouseenter",show);bar.addEventListener("click",show);
  bar.addEventListener("pointermove",show);
  bar.addEventListener("mouseleave",()=>tip.hidden=true)});
 $("#sleep-edit")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  const bed=new Date(fd.get("bed")),wake=new Date(fd.get("wake"));
  day().sleep={bed:bed.toISOString(),wake:wake.toISOString(),hours:(wake-bed)/36e5,source:"manual"};
  save();renderAll()});
 /* strain/gym */
 $("#steps-form")?.addEventListener("submit",e=>{e.preventDefault();
  const v=new FormData(e.target).get("steps");day().steps=v===""?null:Number(v);save();renderAll()});
 $$("[data-quick-gym]").forEach(b=>b.onclick=()=>{gymDraft.exercise=b.dataset.quickGym;renderAll()});
 const gymForm=$("#gym-form");
 if(gymForm){const preview=()=>{$("#gym-preview").textContent=
   `Burn preview: ~${fmtInt(gymPreviewKcal(new FormData(gymForm)))} kcal (MET estimate, device kcal overrides)`};
  gymForm.addEventListener("input",preview);preview();
  gymForm.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(gymForm);
   const photo=null;
   const minutes=Number(fd.get("minutes"))||(Number(fd.get("hours"))?round(Number(fd.get("hours"))*60):null);
   day().gym.push({id:uid("g"),exercise:fd.get("exercise"),minutes,
    sets:Number(fd.get("sets"))||null,reps:Number(fd.get("reps"))||null,
    kg:Number(fd.get("kg"))||null,deviceKcal:Number(fd.get("deviceKcal"))||null,
    kcal:gymPreviewKcal(fd),note:fd.get("note")||"",photo});
   save();renderAll()});}
 $("#repeat-gym")?.addEventListener("click",()=>{for(let i=1;i<14;i++){const prev=state.days[addDays(todayKey(),-i)];
   if(prev?.gym?.length){day().gym.push(...prev.gym.map(g=>({...g,id:uid("g")})));break}}
  save();renderAll()});
 $$("[data-del-gym]").forEach(b=>b.onclick=()=>{day().gym=day().gym.filter(g=>g.id!==b.dataset.delGym);save();renderAll()});
 $$("[data-dup-gym]").forEach(b=>b.onclick=()=>{const g=day().gym.find(x=>x.id===b.dataset.dupGym);
  if(g)day().gym.push({...g,id:uid("g")});save();renderAll()});
 $$("[data-edit-gym]").forEach(b=>b.onclick=()=>{const g=day().gym.find(x=>x.id===b.dataset.editGym);if(!g)return;
  const mins=prompt("Minutes",g.minutes||"");if(mins===null)return;
  const dev=prompt("Device kcal (blank = MET estimate)",g.deviceKcal||"");if(dev===null)return;
  g.minutes=Number(mins)||g.minutes;g.deviceKcal=Number(dev)||null;
  g.kcal=g.deviceKcal||round((EXERCISES[g.exercise]||5)*3.5*latestWeight()/200*(g.minutes||20));
  save();renderAll()});
 /* enough */
 $("#enough-why")?.addEventListener("click",()=>{const el=$("#enough-why-body");el.hidden=!el.hidden});
 $$("[data-sug]").forEach(b=>b.onclick=()=>{const a=b.dataset.sug,sug=SUGGESTIONS[foodDraft.suggestIdx%SUGGESTIONS.length];
  if(a==="portion+")foodDraft.suggestPortion=Math.min(2,foodDraft.suggestPortion+.5);
  if(a==="portion-")foodDraft.suggestPortion=Math.max(.5,foodDraft.suggestPortion-.5);
  if(a==="another")foodDraft.suggestIdx++;
  if(a==="dismiss")state.enoughDismissed=todayKey();
  if(a==="show")state.enoughDismissed=null;
  if(a==="log"){addMeal({meal:foodDraft.suggestMeal,name:sug.name,qty:round(sug.grams*foodDraft.suggestPortion),
    unit:"g",time:state.targets[foodDraft.suggestMeal]});return}
  save();renderAll()});
 $$("[data-sug-meal]").forEach(b=>b.onclick=()=>{foodDraft.suggestMeal=b.dataset.sugMeal;renderAll()});
 /* food */
 $$("#meal-seg button").forEach(b=>b.onclick=()=>{foodDraft.meal=b.dataset.meal;renderAll()});
 $$("[data-recent]").forEach(b=>b.onclick=()=>{foodDraft.name=b.dataset.recent;renderAll()});
 const search=$("#food-search");
 if(search){const showResults=q=>{const hits=Object.keys(FOODS).filter(f=>f.includes(q.toLowerCase())).slice(0,8);
   $("#food-results").innerHTML=(q?hits:Object.keys(FOODS).slice(0,8))
    .map(f=>`<button type="button" class="chip-btn" data-food-pick="${esc(f)}">${f}</button>`).join("");
   $$("[data-food-pick]").forEach(b=>b.onclick=()=>{foodDraft.name=b.dataset.foodPick;renderAll()})};
  search.addEventListener("input",()=>showResults(search.value));showResults("");}
 $("#off-search")?.addEventListener("click",async()=>{
  const q=($("#food-search")?.value||$("#food-name")?.value||"").trim(),box=$("#off-results");
  if(!q){box.textContent="Type a packaged food name in Search first.";return}
  box.textContent="Searching Open Food Facts…";
  try{
   const url="https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(q)
    +"&search_simple=1&action=process&json=1&page_size=8&fields=product_name,brands,nutriments";
   const res=await fetch(url);if(!res.ok)throw new Error("HTTP "+res.status);
   const data=await res.json();
   const hits=(data.products||[]).map(pr=>({name:(pr.product_name||"").trim(),
     brand:(pr.brands||"").split(",")[0].trim(),
     kcal100:numOrNull(pr.nutriments?.["energy-kcal_100g"]),
     protein100:numOrNull(pr.nutriments?.proteins_100g)}))
    .filter(h=>h.name&&h.kcal100!=null).slice(0,6);
   if(!hits.length){box.textContent="No Open Food Facts match with calories. Try the built-in presets or manual kcal.";return}
   box.innerHTML=hits.map((h,i)=>`<button type="button" class="chip-btn" data-off-pick="${i}">
     ${esc(h.name)}${h.brand?" · "+esc(h.brand):""} — ${round(h.kcal100)} kcal · ${fmt1(h.protein100||0)}g /100g</button>`).join(" ");
   $$("[data-off-pick]").forEach(b=>b.onclick=()=>{const h=hits[Number(b.dataset.offPick)];
    offFood={name:h.name,kcal100:h.kcal100,protein100:h.protein100||0};
    foodDraft.name=h.name;if(foodDraft.unit==="g")foodDraft.qty=100;renderAll() /* unit stays selected */});
  }catch(err){box.textContent="Open Food Facts search failed (network/CORS). Use built-in presets or manual kcal."}});
 const syncFoodDraft=()=>{foodDraft.name=$("#food-name").value;foodDraft.qty=Number($("#food-qty").value)||1;
  foodDraft.unit=$("#food-unit").value;$("#food-preview").textContent=foodPreview();
  const slider=$("#food-slider");slider.max=foodDraft.unit==="g"?500:4;slider.value=foodDraft.qty};
 ["food-name","food-qty","food-unit"].forEach(id=>$("#"+id)?.addEventListener("input",syncFoodDraft));
 const nameInput=$("#food-name");
 if(nameInput){const norm=t=>t.toLowerCase().replace(/[^a-z ]/g,"").replace(/(.)\1+/g,"$1");
  const dist=(a,b)=>{const d=Array.from({length:b.length+1},(_,i)=>i);
   for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;
    for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return d[b.length]};
  const showSuggest=()=>{const q=norm(nameInput.value.trim());const box=$("#food-suggest");if(!box)return;
   if(q.length<2){box.innerHTML="";return}
   const hits=Object.keys(FOODS).map(f=>({f,score:f.includes(q)?0:Math.min(...f.split(" ").map(w=>dist(q,w)),dist(q,norm(f)))}))
    .filter(h=>h.score<=2).sort((a,b)=>a.score-b.score).slice(0,6);
   box.innerHTML=hits.map(h=>`<button type="button" class="chip-btn" data-suggest-pick="${esc(h.f)}">${h.f} · ${FOODS[h.f].kcal} kcal · ${FOODS[h.f].protein}g /100g</button>`).join("")
    +(hits.length?"":`<span class="muted small">No preset match — try Open Food Facts search above.</span>`);
   $$("[data-suggest-pick]").forEach(b=>b.onclick=()=>{foodDraft.name=b.dataset.suggestPick;renderAll()})};
  nameInput.addEventListener("input",showSuggest);}
 $("#food-slider")?.addEventListener("input",e=>{$("#food-qty").value=e.target.value;syncFoodDraft()});
 $$("#share-seg button").forEach(b=>b.onclick=()=>{foodDraft.sharing=b.dataset.sharing==="1";
  foodDraft.sharePct=foodDraft.sharing?round(100/foodDraft.people):100;renderAll()});
 $$("[data-people]").forEach(b=>b.onclick=()=>{foodDraft.people=clamp(foodDraft.people+(b.dataset.people==="+"?1:-1),2,20);
  foodDraft.sharePct=round(100/foodDraft.people);renderAll()});
 $("#share-pct")?.addEventListener("input",e=>{foodDraft.sharePct=Number(e.target.value);syncFoodDraft();
  e.target.closest("label").firstChild.textContent=`My share ${foodDraft.sharePct}% `});
 $("#food-form")?.addEventListener("submit",e=>{e.preventDefault();syncFoodDraft();
  const fd=new FormData(e.target),photo=null;
  addMeal({meal:foodDraft.meal,name:foodDraft.name,qty:foodDraft.qty,unit:foodDraft.unit,
   time:fd.get("time")||null,photo,manualKcal:Number(fd.get("manualKcal"))||null,
   manualProtein:fd.get("manualProtein")===""?null:Number(fd.get("manualProtein"))})});
 $$("[data-del-meal]").forEach(b=>b.onclick=()=>{day().meals=day().meals.filter(m=>m.id!==b.dataset.delMeal);save();renderAll()});
 $$("[data-dup-meal]").forEach(b=>b.onclick=()=>{const m=day().meals.find(x=>x.id===b.dataset.dupMeal);
  if(m)day().meals.push({...m,id:uid("m")});save();renderAll()});
 $$("[data-edit-meal]").forEach(b=>b.onclick=()=>{const m=day().meals.find(x=>x.id===b.dataset.editMeal);if(!m)return;
  const qty=prompt(`Qty (${m.unit})`,m.qty);if(qty===null||!(Number(qty)>0))return;
  const ratio=Number(qty)/m.qty;m.qty=Number(qty);m.grams=round(m.grams*ratio);
  m.kcal=round(m.kcal*ratio);m.protein=Math.round(m.protein*ratio*10)/10;save();renderAll()});

 /* AI photo analysis */
 $$("[data-goto-settings]").forEach(b=>b.onclick=()=>switchTab("settings"));
 const mealInput=$("#meal-photo-input");
 if(mealInput)mealInput.onchange=async()=>{const photo=await readPhotoResized(mealInput.files?.[0]);
  if(photo)mealPhotoDraft={photo,status:"idle",error:"",items:[],time:$("#meal-photo-time")?.value||state.targets[foodDraft.meal]};
  renderAll()};
 $("#meal-photo-time")?.addEventListener("change",e=>{if(mealPhotoDraft)mealPhotoDraft.time=e.target.value});
 $("#meal-analyse")?.addEventListener("click",async()=>{if(!mealPhotoDraft?.photo)return;
  mealPhotoDraft.status="loading";mealPhotoDraft.error="";renderAll();
  try{const text=await callVision(MEAL_PROMPT,mealPhotoDraft.photo);
   const r=normalizeMealAnalysis(extractJSON(text));
   Object.assign(mealPhotoDraft,{status:"review",items:r.items,confidence:r.confidence,
    kcalRange:r.kcalRange,notes:r.notes,error:""});
  }catch(err){mealPhotoDraft.status="error";mealPhotoDraft.error=err.message}
  renderAll()});
 const discardMeal=()=>{mealPhotoDraft=null;renderAll()};
 $("#meal-discard")?.addEventListener("click",discardMeal);
 $("#meal-discard2")?.addEventListener("click",discardMeal);
 $$("[data-review]").forEach(row=>{const i=Number(row.dataset.review);
  row.querySelectorAll("[data-rf]").forEach(inp=>inp.addEventListener("input",()=>{
   const f=inp.dataset.rf;
   mealPhotoDraft.items[i][f]=f==="name"?inp.value:(Number(inp.value)||0);
   const t=mealPhotoTotals(),el=$("#meal-photo-totals");
   if(el)el.innerHTML=`<strong>Whole photo ${fmtInt(t.wholeK)} kcal · ${fmt1(t.wholeP)}g protein</strong>`+
    (foodDraft.sharing?`<br>Your ${foodDraft.sharePct}% share: <strong>${fmtInt(t.yourK)} kcal · ${fmt1(t.yourP)}g</strong>`:"");}))});
 $$("[data-del-review]").forEach(b=>b.onclick=()=>{mealPhotoDraft.items.splice(Number(b.dataset.delReview),1);renderAll()});
 $("#meal-add-missed")?.addEventListener("click",()=>{
  mealPhotoDraft.items.push({name:"",grams:100,qty:null,unit:"g",kcal:0,protein:0});renderAll()});
 $("#meal-photo-save")?.addEventListener("click",()=>{if(!mealPhotoDraft?.items?.length)return;
  const d=day(),share=foodDraft.sharing?foodDraft.sharePct/100:1;
  const timeStr=mealPhotoDraft.time||$("#meal-photo-time")?.value||state.targets[foodDraft.meal];
  for(const it of mealPhotoDraft.items){if(!it.name.trim())continue;
   d.meals.push({id:uid("m"),meal:foodDraft.meal,name:it.name.trim().toLowerCase(),
    qty:it.grams,unit:"g",grams:it.grams,kcal:round(it.kcal*share),
    protein:Math.round(it.protein*share*10)/10,time:timeStr,photo:mealPhotoDraft.photo});}
  d.mealPhotos.push({id:uid("p"),meal:foodDraft.meal,photo:mealPhotoDraft.photo,
   people:foodDraft.sharing?foodDraft.people:1,sharePct:foodDraft.sharing?foodDraft.sharePct:100});
  endFastForMeal(timeStr);mealPhotoDraft=null;save();renderAll()});
 const equipInput=$("#equip-photo-input");
 if(equipInput)equipInput.onchange=async()=>{const photo=await readPhotoResized(equipInput.files?.[0]);
  if(photo)equipDraft={photo,status:"idle",error:"",result:null};renderAll()};
 $("#equip-analyse")?.addEventListener("click",async()=>{if(!equipDraft?.photo)return;
  equipDraft.status="loading";equipDraft.error="";renderAll();
  try{const text=await callVision(EQUIP_PROMPT,equipDraft.photo);
   equipDraft.result=normalizeEquipAnalysis(extractJSON(text));
   equipDraft.status="review";equipDraft.error="";
  }catch(err){equipDraft.status="error";equipDraft.error=err.message}
  renderAll()});
 const discardEquip=()=>{equipDraft=null;renderAll()};
 $("#equip-discard")?.addEventListener("click",discardEquip);
 $("#equip-discard2")?.addEventListener("click",discardEquip);
 $("#equip-review")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  const name=String(fd.get("equipment")||"Equipment").trim();
  const minutes=numOrNull(fd.get("minutes")),deviceKcal=numOrNull(fd.get("deviceKcal"));
  const parts=[];
  if(fd.get("speedKmh"))parts.push(`${fd.get("speedKmh")} km/h`);
  if(fd.get("incline"))parts.push(`incline ${fd.get("incline")}%`);
  if(fd.get("distanceKm"))parts.push(`${fd.get("distanceKm")} km`);
  if(fd.get("resistance"))parts.push(`level ${fd.get("resistance")}`);
  const lower=name.toLowerCase();
  const metKey=Object.keys(EXERCISES).find(k=>lower.includes(k.split(" ")[0].toLowerCase()))
   ||(lower.includes("treadmill")?"Treadmill walk":lower.includes("cycl")||lower.includes("bike")?"Cycling"
   :lower.includes("elliptical")?"Elliptical":lower.includes("row")?"Rowing"
   :lower.includes("stair")?"Stair climber":"Walking (10k steps)");
  const kcal=deviceKcal!=null?round(deviceKcal)
   :round((EXERCISES[metKey]||5)*3.5*latestWeight()/200*(minutes||20));
  day().gym.push({id:uid("g"),exercise:name,minutes:minutes==null?null:round(minutes),
   sets:null,reps:null,kg:null,deviceKcal:deviceKcal==null?null:round(deviceKcal),
   kcal,note:parts.join(" · "),photo:equipDraft.photo});
  equipDraft=null;save();renderAll()});
 /* AI settings (More) */
 const aiForm=$("#ai-form");
 if(aiForm){const syncAiDraft=()=>{if(!aiDraft)aiDraft={...aiSettings()};
   aiDraft.apiKey=aiForm.elements.apiKey.value;
   if(aiDraft.provider==="openai")aiDraft.modelOpenai=aiForm.elements.model.value.trim()||AI_DEFAULTS.modelOpenai;
   else aiDraft.modelGemini=aiForm.elements.model.value.trim()||AI_DEFAULTS.modelGemini;};
  aiForm.addEventListener("input",syncAiDraft);
  $$("[data-ai-provider]").forEach(b=>b.onclick=()=>{syncAiDraft();
   aiDraft.provider=b.dataset.aiProvider;aiNotice="";renderAll()});
  aiForm.addEventListener("submit",e=>{e.preventDefault();syncAiDraft();
   state.ai={provider:aiDraft.provider,apiKey:aiDraft.apiKey.trim(),
    modelGemini:aiDraft.modelGemini,modelOpenai:aiDraft.modelOpenai};
   aiNotice=state.ai.apiKey?`Saved. ${aiProviderLabel(state.ai)} · ${aiModel()} — now Analyse a meal/equipment photo.`:"Saved with no key — AI analysis is off.";
   save();renderAll()});
  $("#ai-clear")?.addEventListener("click",()=>{syncAiDraft();aiDraft.apiKey="";
   state.ai={...aiSettings(),apiKey:""};aiNotice="Key cleared from this device.";save();renderAll()});}
 /* water */
 $$("[data-water-add]").forEach(b=>b.onclick=()=>{day().waterMl=Math.max(0,day().waterMl+Number(b.dataset.waterAdd));save();renderAll()});
 $$("[data-tick]").forEach(c=>c.onchange=()=>{day().waterTicks[c.dataset.tick]=c.checked;save()});
 /* history */
 $$("[data-history-date]").forEach(b=>b.onclick=()=>{state.historyDate=b.dataset.historyDate;save();renderAll()});
 $("#history-form")?.addEventListener("change",e=>{state.historyDate=new FormData(e.target).get("date");save();renderAll()});
 /* more */
 $$("#theme-seg button").forEach(b=>b.onclick=()=>{state.theme=b.dataset.themeChoice;save();renderAll()});
 $("#targets-form")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  for(const k of Object.keys(DEFAULT_TARGETS)){const v=fd.get(k);
   state.targets[k]=["lunch","snack","dinner","stop"].includes(k)?v:(Number(v)>0?Number(v):state.targets[k])}
  save();renderAll()});
 $("#targets-reset")?.addEventListener("click",()=>{state.targets={...DEFAULT_TARGETS};save();renderAll()});
 $("#reset-layout")?.addEventListener("click",()=>{state.layout={order:{},closed:{}};save();renderAll()});
 $("#reset-demo")?.addEventListener("click",()=>{if(confirm("Reset all data back to demo seed?")){
  localStorage.removeItem(STORE_KEY);location.reload()}});
 bindCycle();}
function bindCycle(){
 $("#cycle-on")?.addEventListener("click",()=>{state.cycle.enabled=true;save();renderAll()});
 $("#cycle-off")?.addEventListener("click",()=>{state.cycle.enabled=false;save();renderAll()});
 $("#cycle-info-btn")?.addEventListener("click",()=>{const info=cycleInfo(todayKey()),rec=recovery();
  showSheet(info?`<h2>Today · Day ${info.cycleDay} · ${info.phase}</h2>
   <p>${CYCLE_PHASES[info.phase].body}</p><p>${CYCLE_PHASES[info.phase].feel}</p>
   <p class="muted">${CYCLE_PHASES[info.phase].tip}</p>
   <p class="muted small">Recovery today ${rec.pct??"—"}% · next period ~${fmtDate(info.nextPeriod)} · predictions are estimates.</p>`
   :`<h2>Cycle</h2><p class="muted">Log a period first.</p>`)});
 $("#cycle-range")?.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);
  let k=fd.get("start");const end=fd.get("end");if(!k||!end||end<k)return;
  while(k<=end){state.cycle.flow[k]="flow";k=addDays(k,1)}
  state.cycle.selected=end;state.cycle.pendingStart=null;save();renderAll()});
 const shift=n=>{const[y,m]=state.cycle.month.split("-").map(Number),d=new Date(y,m-1+n,1);
  state.cycle.month=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;save();renderAll()};
 $("#cal-prev")?.addEventListener("click",()=>shift(-1));
 $("#cal-next")?.addEventListener("click",()=>shift(1));
 $$("[data-phase]").forEach(b=>b.onclick=()=>{const p=CYCLE_PHASES[b.dataset.phase];
  $("#phase-info").innerHTML=`<strong>${b.dataset.phase}</strong><br>Body: ${p.body}<br>Feel: ${p.feel}<br>Tip: ${p.tip}`});
 $$("[data-cal-day]").forEach(btn=>{let lastTap=0;
  btn.addEventListener("mouseenter",()=>{const key=btn.dataset.calDay,info=cycleInfo(key),pill=$("#cycle-hover");
   if(pill)pill.innerHTML=info?`<span class="pill">${fmtDate(key)} · Day ${info.cycleDay} · ${info.phase}${state.cycle.flow[key]==="flow"?" · period":""}</span>`:""});
  btn.addEventListener("click",()=>{const now=Date.now(),key=btn.dataset.calDay;
   if(now-lastTap<380&&state.cycle.selected===key&&state.cycle.flow[key]==="flow"){
    delete state.cycle.flow[key];state.cycle.pendingStart=null;lastTap=0;save();renderAll();return}
   lastTap=now;
   if(state.cycle.pendingStart&&key>state.cycle.pendingStart){ // second tap fills range
    let k=state.cycle.pendingStart;while(k<=key){state.cycle.flow[k]="flow";k=addDays(k,1)}
    state.cycle.pendingStart=null;state.cycle.selected=key;save();renderAll();return}
   state.cycle.selected=key;state.cycle.pendingStart=key;save();
   const info=cycleInfo(key),el=$("#cycle-day-info");
   if(el&&info)el.innerHTML=cycleDayHTML(key,info);
   $$("[data-cal-day]").forEach(x=>x.classList.toggle("selected",x.dataset.calDay===key));
   $$("[data-cal-day]").forEach(x=>x.classList.toggle("pending",x.dataset.calDay===key));});});}
/* PWA install hint */
let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;showInstallHint()});
function showInstallHint(){
 if(localStorage.getItem("health-install-dismissed"))return;
 if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)return;
 let el=document.getElementById("install-hint");if(el)return;
 el=document.createElement("div");el.id="install-hint";el.className="install-hint";
 const ios=/iphone|ipad/i.test(navigator.userAgent);
 el.innerHTML=`<span>📲 Install Health: ${ios?"Share ⬆ → <strong>Add to Home Screen</strong>":"add to home screen for full-screen app"}</span>
  ${deferredInstall?'<button class="primary" id="install-btn">Install</button>':""}
  <button class="ghost" id="install-dismiss" aria-label="Dismiss">✕</button>`;
 document.body.appendChild(el);
 el.querySelector("#install-dismiss").onclick=()=>{localStorage.setItem("health-install-dismissed","1");el.remove()};
 const btn=el.querySelector("#install-btn");
 if(btn)btn.onclick=async()=>{deferredInstall.prompt();await deferredInstall.userChoice;el.remove()};}
/* init */
document.addEventListener("DOMContentLoaded",()=>{
 $("#theme-toggle").onclick=()=>{state.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";save();renderAll()};
 $("#sync-pill").onclick=async()=>{const b=$("#sync-pill");b.textContent="↻ Syncing…";
  try{const r=window.HealthIntegrations?await HealthIntegrations.syncAll():null;
   b.textContent=r?"✓ Synced":"↻ Sync";if(!r)switchTab("settings");}
  catch(e){b.textContent="↻ Sync";showSheet(`<h2>Sync</h2><p class="muted">${esc(e.message)}</p><p class="muted small">Connect Fitbit / WHOOP / Gabbit in Settings — after one-time connect, sync is automatic.</p>`)}};
 document.addEventListener("submit",e=>{if(e.target.id==="sync-form"){e.preventDefault();
  day().steps=Number(new FormData(e.target).get("steps"))||null;save();
  $("#sheet-backdrop").hidden=true;renderAll()}});
 $("#sheet-close").onclick=()=>$("#sheet-backdrop").hidden=true;
 $("#sheet-backdrop").addEventListener("click",e=>{if(e.target.id==="sheet-backdrop")e.currentTarget.hidden=true});
 renderAll();showInstallHint();
 if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
 setInterval(()=>{const typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||"");
  if(!typing&&(activeTab==="today"||activeTab==="food"))renderAll()},60000);});

window.__healthApp={getState:()=>state,save,renderAll,todayKey,ensureDay};
if(window.HealthIntegrations)HealthIntegrations.init();
