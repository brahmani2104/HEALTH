/* Health integrations: 5 AI providers, Supabase per-user cloud DB, wearables.
   No keys/secrets are embedded. Every user enters their own key/account on
   their own device; keys stay in localStorage and are never committed. */
(function(){
"use strict";
const K="health-integrations-v1";
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const save=v=>localStorage.setItem(K,JSON.stringify(v));
let cfg=load(); cfg.ai=cfg.ai||{}; cfg.db=cfg.db||{}; cfg.wear=cfg.wear||{};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* 5 AI options available on Android + iOS. ChatGPT/Gemini/Claude accept a
   personal API key. Copilot and Meta AI have no public consumer API key, so
   they are sign-in links (open the app/web) — stated honestly in the UI. */
const AI=[
 {id:"chatgpt",name:"ChatGPT (OpenAI)",key:true,link:"https://platform.openai.com/api-keys",hint:"Paste your OpenAI API key"},
 {id:"gemini",name:"Gemini (Google)",key:true,link:"https://aistudio.google.com/app/apikey",hint:"Paste your free Gemini key"},
 {id:"claude",name:"Claude (Anthropic)",key:true,link:"https://console.anthropic.com/settings/keys",hint:"Paste your Anthropic API key"},
 {id:"copilot",name:"Microsoft Copilot",key:false,link:"https://copilot.microsoft.com",hint:"No public API key — sign in with your Microsoft account in Copilot app/web"},
 {id:"metaai",name:"Meta AI",key:false,link:"https://www.meta.ai",hint:"No public API key — sign in with your Meta account in Meta AI app/web"}];
const WEAR=[
 {id:"fitbit",name:"Fitbit",note:"OAuth (PKCE). Register a free app at dev.fitbit.com, paste Client ID."},
 {id:"whoop",name:"WHOOP",note:"OAuth. Register at developer.whoop.com; token exchange needs a small backend/proxy (client secret must never be in this public code)."},
 {id:"gabbit",name:"Gabbit Ring",note:"No public Gabbit API found — toggle saves preference; use manual entry / CSV import until Gabbit opens an API."}];
function cardHTML(){
 const ai=AI.map(p=>`<div class="flex" style="justify-content:space-between"><span><strong>${p.name}</strong><br><span class="muted small">${p.hint}</span></span>
  <span class="pill">${p.key?(cfg.ai[p.id]?"key saved":"no key"):"sign-in link"}</span></div>
  ${p.key?`<label>${p.name} key <input type="password" data-ai-key="${p.id}" value="${esc(cfg.ai[p.id]||"")}" autocomplete="off"></label>`:""}
  <p class="muted small"><a href="${p.link}" target="_blank" rel="noopener noreferrer">Open / get access ↗</a></p>`).join("");
 const wear=WEAR.map(w=>`<div class="flex" style="justify-content:space-between"><span><strong>${w.name}</strong><br><span class="muted small">${w.note}</span></span>
  <label><input type="checkbox" data-wear="${w.id}" ${cfg.wear[w.id]?.on?"checked":""}> On</label></div>
  ${w.id!=="gabbit"?`<label>${w.name} Client ID <input data-wear-client="${w.id}" value="${esc(cfg.wear[w.id]?.clientId||"")}" autocomplete="off"></label>
  <div class="flex"><button class="ghost" type="button" data-wear-connect="${w.id}">Connect ${w.name}</button>
  <button class="ghost" type="button" data-wear-sync="${w.id}">Sync now</button>
  <span class="pill">${cfg.wear[w.id]?.token?"connected":"not connected"}</span></div>`:""}`).join("");
 return `<form id="integrations-form" class="form">
  <h3>AI extensions (Android + iOS)</h3>${ai}
  <h3>Your cloud account (secure DB)</h3>
  <p class="muted small">Each person signs up with their own email; Row-Level Security means they only ever see their own rows. Setup: see SETUP.md (Supabase, free). Paste your project URL + anon (public) key — never a service-role key.</p>
  <label>Supabase URL <input data-db="url" value="${esc(cfg.db.url||"")}" placeholder="https://xxxx.supabase.co"></label>
  <label>Supabase anon key <input data-db="anon" type="password" value="${esc(cfg.db.anon||"")}"></label>
  <label>Email <input data-db="email" type="email" value="${esc(cfg.db.email||"")}"></label>
  <label>Password <input data-db="password" type="password" autocomplete="current-password"></label>
  <div class="flex"><button class="ghost" type="button" id="db-signup">Sign up</button>
  <button class="ghost" type="button" id="db-signin">Sign in</button>
  <button class="primary" type="button" id="db-sync">Sync my data ↑↓</button>
  <span class="pill">${cfg.db.session?"signed in":"local only"}</span></div>
  <h3>Wearables</h3>${wear}
  <div class="flex"><button class="primary" type="submit">Save settings</button><span class="muted small" id="int-msg"></span></div>
  <p class="muted small">Privacy: no personal data is in this repo (demo seed only, labelled). Your entries, keys and tokens stay on your device unless you sign in and tap Sync, then only your account can read them.</p></form>`;
}
const msg=t=>{const e=document.getElementById("int-msg");if(e)e.textContent=t};
async function dbAuth(path){
 const r=await fetch(`${cfg.db.url}/auth/v1/${path}`,{method:"POST",headers:{apikey:cfg.db.anon,"Content-Type":"application/json"},
  body:JSON.stringify({email:cfg.db.email,password:cfg.db.password})});
 const d=await r.json(); if(!r.ok)throw new Error(d.msg||d.message||"Auth failed");
 if(d.access_token){cfg.db.session={token:d.access_token,userId:d.user.id};save(cfg)} return d;
}
async function dbSync(){
 if(!cfg.db.session)throw new Error("Sign in first");
 const app=window.__healthApp, headers={apikey:cfg.db.anon,Authorization:`Bearer ${cfg.db.session.token}`,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"};
 const state=JSON.parse(JSON.stringify(app.getState())); delete state.ai; // never sync API keys
 let r=await fetch(`${cfg.db.url}/rest/v1/health_state`,{method:"POST",headers,body:JSON.stringify({user_id:cfg.db.session.userId,state,updated_at:new Date().toISOString()})});
 if(!r.ok)throw new Error("Upload failed — did you run supabase/schema.sql?");
 r=await fetch(`${cfg.db.url}/rest/v1/health_state?select=state&user_id=eq.${cfg.db.session.userId}`,{headers});
 const rows=await r.json(); return rows.length?"Synced to your private account ✓":"Uploaded ✓";
}
function b64url(buf){return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
async function pkce(){const v=b64url(crypto.getRandomValues(new Uint8Array(32)));
 const c=b64url(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));return{v,c}}
async function connect(id){
 const clientId=cfg.wear[id]?.clientId; if(!clientId)throw new Error("Paste Client ID first, Save settings");
 const {v,c}=await pkce(); cfg.wear[id].verifier=v; save(cfg);
 const redirect=location.origin+location.pathname;
 const u=id==="fitbit"
  ?`https://www.fitbit.com/oauth2/authorize?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirect)}&scope=activity%20sleep%20heartrate&code_challenge=${c}&code_challenge_method=S256`
  :`https://api.prod.whoop.com/oauth/oauth2/auth?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirect)}&scope=read:recovery%20read:sleep%20read:cycles&state=${id}`;
 location.href=u;
}
async function handleRedirect(){
 const q=new URLSearchParams(location.search),code=q.get("code"); if(!code)return;
 const id=cfg.wear.fitbit?.verifier?"fitbit":"whoop";
 try{
  if(id==="fitbit"){ // public PKCE client: no secret in code
   const r=await fetch("https://api.fitbit.com/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({client_id:cfg.wear.fitbit.clientId,grant_type:"authorization_code",code,code_verifier:cfg.wear.fitbit.verifier,redirect_uri:location.origin+location.pathname})});
   const d=await r.json(); if(d.access_token){cfg.wear.fitbit.token=d.access_token;save(cfg)}
  } else msg("WHOOP code received — exchange it via your backend proxy (see SETUP.md), then paste token in settings storage.");
 }catch(e){} history.replaceState({},"",location.pathname);
}
async function syncWear(id){
 const app=window.__healthApp,today=app.todayKey(),day=app.ensureDay(today);
 if(id==="fitbit"){
  const t=cfg.wear.fitbit?.token; if(!t)throw new Error("Connect Fitbit first");
  const h={Authorization:`Bearer ${t}`};
  const a=await(await fetch(`https://api.fitbit.com/1/user/-/activities/date/${today}.json`,{headers:h})).json();
  if(a.summary){day.steps=a.summary.steps??day.steps;day.activeKcal=a.summary.activityCalories??day.activeKcal}
  const s=await(await fetch(`https://api.fitbit.com/1.2/user/-/sleep/date/${today}.json`,{headers:h})).json();
  const main=(s.sleep||[]).find(x=>x.isMainSleep); if(main)day.sleep={bed:main.startTime,wake:main.endTime,hours:main.minutesAsleep/60,source:"fitbit"};
 } else if(id==="whoop"){
  const t=cfg.wear.whoop?.token; if(!t)throw new Error("WHOOP token needed (backend exchange, SETUP.md)");
  const h={Authorization:`Bearer ${t}`};
  const r=await(await fetch("https://api.prod.whoop.com/developer/v1/recovery?limit=1",{headers:h})).json();
  const rec=r.records?.[0]?.score; if(rec)day.whoop={recovery:rec.recovery_score,hrv:rec.hrv_rmssd_milli,rhr:rec.resting_heart_rate};
 } else throw new Error("Gabbit has no public API yet — manual entry for now");
 app.save(); app.renderAll(); return `${id} synced ✓`;
}
function bind(){
 const f=document.getElementById("integrations-form"); if(!f||f.dataset.bound)return; f.dataset.bound=1;
 f.addEventListener("submit",e=>{e.preventDefault();
  f.querySelectorAll("[data-ai-key]").forEach(i=>cfg.ai[i.dataset.aiKey]=i.value.trim());
  f.querySelectorAll("[data-db]").forEach(i=>cfg.db[i.dataset.db]=i.value.trim());
  f.querySelectorAll("[data-wear]").forEach(i=>{cfg.wear[i.dataset.wear]={...cfg.wear[i.dataset.wear],on:i.checked}});
  f.querySelectorAll("[data-wear-client]").forEach(i=>{const id=i.dataset.wearClient;cfg.wear[id]={...cfg.wear[id],clientId:i.value.trim()}});
  save(cfg);msg("Saved on this device ✓")});
 const on=(sel,fn)=>f.querySelector(sel)?.addEventListener("click",async()=>{try{msg(await fn()||"Done ✓")}catch(e){msg(e.message)}});
 on("#db-signup",async()=>{f.requestSubmit();await dbAuth("signup");return"Check email to confirm, then Sign in"});
 on("#db-signin",async()=>{f.requestSubmit();await dbAuth("token?grant_type=password");location.reload()});
 on("#db-sync",dbSync);
 f.querySelectorAll("[data-wear-connect]").forEach(b=>b.onclick=()=>connect(b.dataset.wearConnect).catch(e=>msg(e.message)));
 f.querySelectorAll("[data-wear-sync]").forEach(b=>b.onclick=async()=>{try{msg(await syncWear(b.dataset.wearSync))}catch(e){msg(e.message)}});
}
window.HealthIntegrations={cardHTML,init(){handleRedirect();new MutationObserver(bind).observe(document.body,{childList:true,subtree:true});bind()}};
})();
