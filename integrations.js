/* Health Settings: account (Supabase per-user DB), 5 AI options, and
   Fitbit / WHOOP / Gabbit live sync for people this app is shared with.
   The app owner does NOT need a Fitbit/WHOOP: each shared user signs up
   with their own email, taps Connect once, approves their OWN wearable
   account, and data then syncs automatically (on open, every 15 min while
   open, and via Sync). Wearable tokens are exchanged and stored ONLY by
   the Supabase Edge Function (supabase/functions/wearables) against that
   user's account — never in this public code, never shared between users.
   Owner one-time setup (developer apps + secrets): see SETUP.md. */
(function(){
"use strict";
/* OWNER: fill these PUBLIC values once after SETUP.md (safe to commit:
   Supabase anon key + OAuth client IDs are public identifiers).
   Client SECRETS go only in Supabase Edge Function secrets, never here. */
const OWNER={
 supabaseUrl:"",        // e.g. https://xxxx.supabase.co
 supabaseAnonKey:"",    // anon public key
 googleClientId:"",     // Google Cloud OAuth client (Fitbit via Google Health API)
 whoopClientId:""       // WHOOP developer app client id
};
const K="health-integrations-v2";
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const save=v=>localStorage.setItem(K,JSON.stringify(v));
let cfg=load(); cfg.ai=cfg.ai||{}; cfg.db=cfg.db||{}; cfg.wear=cfg.wear||{};
cfg.db.url=cfg.db.url||OWNER.supabaseUrl; cfg.db.anon=cfg.db.anon||OWNER.supabaseAnonKey;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const AI=[
 {id:"chatgpt",name:"ChatGPT (OpenAI)",key:true,link:"https://platform.openai.com/api-keys",hint:"Paste your OpenAI API key"},
 {id:"gemini",name:"Gemini (Google)",key:true,link:"https://aistudio.google.com/app/apikey",hint:"Paste your free Gemini key"},
 {id:"claude",name:"Claude (Anthropic)",key:true,link:"https://console.anthropic.com/settings/keys",hint:"Paste your Anthropic API key"},
 {id:"copilot",name:"Microsoft Copilot",key:false,link:"https://copilot.microsoft.com",hint:"No public API key — sign in with your Microsoft account in Copilot app/web"},
 {id:"metaai",name:"Meta AI",key:false,link:"https://www.meta.ai",hint:"No public API key — sign in with your Meta account in Meta AI app/web"}];
const WEAR=[
 {id:"fitbit",name:"Fitbit",note:"Connect your Google account (Fitbit now uses Google Health API). Steps, active kcal, sleep, HRV, resting HR, SpO₂ sync automatically."},
 {id:"whoop",name:"WHOOP",note:"Connect your WHOOP account. Recovery, strain, sleep, HRV, resting HR, SpO₂ sync automatically."},
 {id:"gabbit",name:"Gabbit Ring",note:"No public Gabbit API. In the Gabit app turn ON Apple Health (iPhone) / Health Connect (Android) sharing, then connect Google Health below — ring data shared to Health Connect syncs in. A web app cannot read Apple Health directly (iOS limit), so on iPhone Gabbit-only data needs the native wrapper; nothing is typed manually."}];
function wearStatus(id){const w=cfg.wear[id]||{};
 return w.connected?`connected${w.lastSync?" · synced "+new Date(w.lastSync).toLocaleTimeString():""}`:"not connected"}
function cardHTML(){
 const ai=AI.map(p=>`<div class="flex" style="justify-content:space-between"><span><strong>${p.name}</strong><br><span class="muted small">${p.hint}</span></span>
  <span class="pill">${p.key?(cfg.ai[p.id]?"key saved":"no key"):"sign-in link"}</span></div>
  ${p.key?`<label>${p.name} key <input type="password" data-ai-key="${p.id}" value="${esc(cfg.ai[p.id]||"")}" autocomplete="off"></label>`:""}
  <p class="muted small"><a href="${p.link}" target="_blank" rel="noopener noreferrer">Open / get access ↗</a></p>`).join("");
 const wear=WEAR.map(w=>`<div class="flex" style="justify-content:space-between"><span><strong>${w.name}</strong><br><span class="muted small">${w.note}</span></span>
  <span class="pill">${wearStatus(w.id)}</span></div>
  <div class="flex"><button class="ghost" type="button" data-wear-connect="${w.id}">Connect ${w.name}</button>
  <button class="ghost" type="button" data-wear-sync="${w.id}">Sync now</button>
  ${cfg.wear[w.id]?.connected?`<button class="ghost danger" type="button" data-wear-disconnect="${w.id}">Disconnect</button>`:""}</div>`).join("");
 return `<form id="integrations-form" class="form">
  <h3>Your account</h3>
  <p class="muted small">Sign up with your own email — your data and wearable connections are private to your account (Row-Level Security). Nobody else, including the app owner, sees them.</p>
  ${OWNER.supabaseUrl?"":`<label>Supabase URL <input data-db="url" value="${esc(cfg.db.url||"")}" placeholder="https://xxxx.supabase.co"></label>
  <label>Supabase anon key <input data-db="anon" type="password" value="${esc(cfg.db.anon||"")}"></label>`}
  <label>Email <input data-db="email" type="email" value="${esc(cfg.db.email||"")}"></label>
  <label>Password <input data-db="password" type="password" autocomplete="current-password"></label>
  <div class="flex"><button class="ghost" type="button" id="db-signup">Sign up</button>
  <button class="ghost" type="button" id="db-signin">Sign in</button>
  <button class="primary" type="button" id="db-sync">Sync my data ↑↓</button>
  <span class="pill">${cfg.db.session?"signed in":"not signed in"}</span></div>
  <h3>Wearables · live sync</h3>
  <p class="muted small">Connect once with your own account — after that sync is automatic on open and every 15 minutes. No manual entry. Fitbit/WHOOP/Gabbit data wins over Apple Health field-by-field; Apple Health fills only gaps, steps/calories never double-counted, source labelled per field.</p>${wear}
  <h3>AI extensions (Android + iOS)</h3>${ai}
  <div class="flex"><button class="primary" type="submit">Save settings</button><span class="muted small" id="int-msg"></span></div>
  <p class="muted small">Privacy: no owner's personal data is in this repo (demo seed only, labelled). AI keys stay on your device; wearable tokens stay server-side under your account only.</p></form>`;
}
const msg=t=>{const e=document.getElementById("int-msg");if(e)e.textContent=t};
function readForm(){const f=document.getElementById("integrations-form");if(!f)return;
 f.querySelectorAll("[data-ai-key]").forEach(i=>cfg.ai[i.dataset.aiKey]=i.value.trim());
 f.querySelectorAll("[data-db]").forEach(i=>cfg.db[i.dataset.db]=i.value.trim());save(cfg)}
async function dbAuth(path){
 readForm();
 if(!cfg.db.url||!cfg.db.anon)throw new Error("App owner must finish SETUP.md (Supabase) first");
 const r=await fetch(`${cfg.db.url}/auth/v1/${path}`,{method:"POST",headers:{apikey:cfg.db.anon,"Content-Type":"application/json"},
  body:JSON.stringify({email:cfg.db.email,password:cfg.db.password})});
 const d=await r.json(); if(!r.ok)throw new Error(d.msg||d.message||"Auth failed");
 if(d.access_token){cfg.db.session={token:d.access_token,refresh:d.refresh_token,userId:d.user.id,exp:Date.now()+(d.expires_in||3600)*1000};save(cfg)} return d;
}
async function freshToken(){ // refresh Supabase session if near expiry
 if(!cfg.db.session)throw new Error("Sign in first (Settings → Your account)");
 if(cfg.db.session.exp&&Date.now()<cfg.db.session.exp-60000)return cfg.db.session.token;
 const r=await fetch(`${cfg.db.url}/auth/v1/token?grant_type=refresh_token`,{method:"POST",
  headers:{apikey:cfg.db.anon,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:cfg.db.session.refresh})});
 const d=await r.json(); if(!r.ok)throw new Error("Session expired — sign in again");
 cfg.db.session={token:d.access_token,refresh:d.refresh_token,userId:d.user.id,exp:Date.now()+(d.expires_in||3600)*1000};save(cfg);
 return cfg.db.session.token;
}
async function dbSync(){
 const token=await freshToken();
 const app=window.__healthApp, headers={apikey:cfg.db.anon,Authorization:`Bearer ${token}`,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"};
 const state=JSON.parse(JSON.stringify(app.getState())); delete state.ai; // never sync API keys
 let r=await fetch(`${cfg.db.url}/rest/v1/health_state`,{method:"POST",headers,body:JSON.stringify({user_id:cfg.db.session.userId,state,updated_at:new Date().toISOString()})});
 if(!r.ok)throw new Error("Upload failed — owner: did you run supabase/schema.sql?");
 return "Synced to your private account ✓";
}
/* ---- Wearables: OAuth connect (user's own account) + automatic sync ---- */
const redirectURI=()=>location.origin+location.pathname;
function connect(id){
 if(!cfg.db.session)throw new Error("Sign in first, then Connect — tokens are stored under your account");
 const nonce=Math.random().toString(36).slice(2,10);
 sessionStorage.setItem("wear-oauth",JSON.stringify({id,nonce}));
 let u;
 if(id==="fitbit"||id==="gabbit"){ // Google Health API (Fitbit + Health Connect-shared Gabbit)
  if(!OWNER.googleClientId)throw new Error("Owner must add Google Client ID (SETUP.md) before anyone can connect Fitbit");
  const scopes=["activity_and_fitness","health_metrics_and_measurements","sleep"]
   .map(s=>`https://www.googleapis.com/auth/googlehealth.${s}.readonly`).join(" ");
  u="https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({
   client_id:OWNER.googleClientId,redirect_uri:redirectURI(),response_type:"code",
   scope:scopes,access_type:"offline",prompt:"consent",state:`${id}.${nonce}`});
 }else{
  if(!OWNER.whoopClientId)throw new Error("Owner must add WHOOP Client ID (SETUP.md) before anyone can connect WHOOP");
  u="https://api.prod.whoop.com/oauth/oauth2/auth?"+new URLSearchParams({
   client_id:OWNER.whoopClientId,redirect_uri:redirectURI(),response_type:"code",
   scope:"read:recovery read:sleep read:cycles read:workout offline",state:`${id}.${nonce}`});
 }
 location.href=u;
}
async function edge(body){ // Supabase Edge Function: token exchange/storage + provider fetch
 const token=await freshToken();
 const r=await fetch(`${cfg.db.url}/functions/v1/wearables`,{method:"POST",
  headers:{apikey:cfg.db.anon,Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
  body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.error||"Wearable service error — owner: deploy supabase/functions/wearables (SETUP.md)");
 return d;
}
async function handleRedirect(){
 const q=new URLSearchParams(location.search),code=q.get("code"),state=q.get("state")||"";
 if(!code)return;
 history.replaceState({},"",location.pathname);
 const saved=JSON.parse(sessionStorage.getItem("wear-oauth")||"{}");
 const id=state.split(".")[0]||saved.id;
 if(!id||state.split(".")[1]!==saved.nonce){msg("Connect cancelled (state mismatch) — try again");return}
 sessionStorage.removeItem("wear-oauth");
 try{await edge({action:"exchange",provider:id==="gabbit"?"fitbit":id,code,redirect_uri:redirectURI()});
  cfg.wear[id]={...cfg.wear[id],connected:true};save(cfg);
  msg(`${id} connected ✓ syncing…`);await syncWear(id);location.reload();
 }catch(e){msg(e.message)}
}
/* Source priority per field: Fitbit / WHOOP / Gabbit (dedicated wearable,
   more detailed) ALWAYS win over Apple Health. Apple Health only fills
   fields no wearable supplied. Steps/calories are replaced by the winning
   source, never added together (no double-counting). Every field keeps
   its source label in day.fieldSources. */
const PRIORITY={whoop:3,fitbit:3,gabbit:3,apple_health:1,manual:2,demo:0};
function applyMetrics(id,m){ if(!m)return;
 const app=window.__healthApp,day=app.ensureDay(app.todayKey());
 day.fieldSources=day.fieldSources||{}; day.vitals=day.vitals||{};
 const prio=PRIORITY[id]??2;
 const set=(field,apply)=>{const cur=day.fieldSources[field];
  if(cur==null||prio>=(PRIORITY[cur]??2)){apply();day.fieldSources[field]=id}};
 if(m.steps!=null)set("steps",()=>day.steps=m.steps);
 if(m.activeKcal!=null)set("activeKcal",()=>day.activeKcal=m.activeKcal);
 if(m.sleep?.hours)set("sleep",()=>day.sleep={bed:m.sleep.bed,wake:m.sleep.wake,hours:m.sleep.hours,source:id});
 const vit=(f,v,r)=>{if(v!=null)set(f,()=>day.vitals[f]=r(v))};
 vit("hrv",m.hrv,Math.round); vit("rhr",m.rhr,Math.round);
 vit("spo2",m.spo2,v=>Math.round(v*10)/10);
 vit("recovery",m.recovery,Math.round);
 vit("strain",m.strain,v=>Math.round(v*10)/10);
 day.vitals.source=day.fieldSources.hrv||day.fieldSources.recovery||id;
 if(id!=="apple_health"){cfg.wear[id]={...cfg.wear[id],connected:true,lastSync:Date.now()};save(cfg)}
 app.save();app.renderAll();
}
/* Apple Health (iPhone): a web app cannot read HealthKit directly, so a
   native wrapper / future iOS build passes metrics here. Priority rules
   above guarantee wearable fields are never overwritten by Apple Health;
   Apple Health fills only the gaps. */
function applyAppleHealth(m){applyMetrics("apple_health",m)}
async function syncWear(id){
 const d=await edge({action:"sync",provider:id==="gabbit"?"fitbit":id});
 applyMetrics(id,d.metrics);return `${id} synced ✓`;
}
async function syncAll(){ // automatic: on open + every 15 min + Sync pill
 const ids=Object.keys(cfg.wear).filter(id=>cfg.wear[id]?.connected);
 if(!ids.length||!cfg.db.session)return null;
 let ok=0;for(const id of ids){try{await syncWear(id);ok++}catch(e){}}
 return ok?`Synced ${ok} device(s) ✓`:null;
}
function bind(){
 const f=document.getElementById("integrations-form"); if(!f||f.dataset.bound)return; f.dataset.bound=1;
 f.addEventListener("submit",e=>{e.preventDefault();readForm();msg("Saved on this device ✓")});
 const on=(sel,fn)=>f.querySelector(sel)?.addEventListener("click",async()=>{try{msg(await fn()||"Done ✓")}catch(e){msg(e.message)}});
 on("#db-signup",async()=>{await dbAuth("signup");return"Check email to confirm, then Sign in"});
 on("#db-signin",async()=>{await dbAuth("token?grant_type=password");await syncAll().catch(()=>{});location.reload()});
 on("#db-sync",dbSync);
 f.querySelectorAll("[data-wear-connect]").forEach(b=>b.onclick=()=>{try{connect(b.dataset.wearConnect)}catch(e){msg(e.message)}});
 f.querySelectorAll("[data-wear-sync]").forEach(b=>b.onclick=async()=>{try{msg(await syncWear(b.dataset.wearSync))}catch(e){msg(e.message)}});
 f.querySelectorAll("[data-wear-disconnect]").forEach(b=>b.onclick=async()=>{
  const id=b.dataset.wearDisconnect;
  try{await edge({action:"disconnect",provider:id==="gabbit"?"fitbit":id})}catch(e){}
  cfg.wear[id]={connected:false};save(cfg);location.reload()});
}
window.HealthIntegrations={cardHTML,syncAll,applyAppleHealth,applyMetrics,init(){
 handleRedirect();
 new MutationObserver(bind).observe(document.body,{childList:true,subtree:true});bind();
 syncAll().catch(()=>{});                       // live sync on open
 setInterval(()=>syncAll().catch(()=>{}),15*60*1000); // and every 15 min
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncAll().catch(()=>{})});
}};
})();
