function sendLead(kind,extra){try{const c=window.SITE_CONFIG||{};if(!c.leadEndpoint||!lead)return;
  // Sent as a plain form post (FormData): a "simple" cross-site request with no CORS preflight, which every browser
  // delivers, including with keepalive. JSON with a Content-Type header needed a preflight and could be dropped.
  const body=Object.assign({_subject:"55talent: "+kind+" - "+lead.name,_template:"table",type:kind,name:lead.name,email:lead.email,phone:lead.phone,company:lead.company||"",notes:lead.notes||"",page:location.href},extra||{});
  const fd=new FormData(); Object.keys(body).forEach(k=>fd.append(k,body[k]));
  fetch(c.leadEndpoint,{method:"POST",headers:{Accept:"application/json"},body:fd,keepalive:true})
    .then(r=>r.json()).then(j=>{if(String(j.success)!=="true")console.warn("55talent lead not accepted:",j.message||j);})
    .catch(e=>console.warn("55talent lead not sent:",e));}catch(e){console.warn("55talent lead error:",e);}}

const HRS = 160;
// Profile data. Edited from the Admin tab (editors only) and republished with the page.
const DATA = window.FT_DATA||{profiles:[]};
const TIERS=[{min:10,rate:35,label:"10+ yrs"},{min:7,rate:30,label:"7–10 yrs"},{min:5,rate:25,label:"5–7 yrs"},{min:0,rate:19,label:"3–5 yrs"}];
const rateFor=e=>TIERS.find(t=>e>=t.min).rate;
const uniqL=a=>{const s=new Set();return a.filter(x=>{const k=String(x).toLowerCase().replace(/[^a-z0-9+#]/g,"").replace(/(.)js$/,"$1");if(!x||s.has(k))return false;s.add(k);return true;});};
const P=(DATA.profiles||[]).filter(p=>!p.hidden).map(p=>Object.assign({},p,{last:p.last||"",ind:p.ind||[],geo:p.geo||[],certs:p.certs||[],projects:p.projects||[],
  tech:p.tech||[],ai:p.ai||[],prac:p.prac||[],tags:p.tags||[],skills:uniqL([...(p.tags||[]),...(p.tech||[]),...(p.ai||[])]),rate:(+p.rateOverride>0?+p.rateOverride:rateFor(+p.exp||0))}));
const CATS=[...new Set(["AI Engineer","Data Scientist","Data Engineer","Full-stack Developer","Back-end Developer","Front-end Developer","Mobile App Developer","DevOps Engineer","QA Automation Engineer",...P.map(p=>p.cat)])].filter(c=>P.some(p=>p.cat===c));
const AVL=p=>p.avail==="now"?"Available now":p.avail==="soon"?"In 2 weeks":"Ask for availability";
const AVC=["#111c2c","#2563eb","#b4610e","#7a3fb8","#0e7490","#be3455","#4d5bd6","#0369a1"];
function portrait(p){
  if(p.photo&&/^https:\/\//.test(p.photo)) return `<img src="${esc(p.photo)}" alt="Photo of ${esc(p.first)}">`;
  const ini=(((p.first||"?")[0])+(p.last&&p.last!=="-"?p.last[0]:"")).toUpperCase();
  let h=0; for(const c of p.id) h=(h*31+c.charCodeAt(0))>>>0; const col=AVC[h%AVC.length];
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${esc(p.first)}"><rect width="64" height="64" fill="${col}"/><text x="32" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="#ffffff" font-family="system-ui,sans-serif">${ini}</text></svg>`;
}

const POP = ["React","Node.js","Python","Flutter","LLM","RAG","AWS","Kafka"];
const $ = s=>document.querySelector(s);
const state = {q:"",cat:"",exp:0,mode:"hr",rate:35,ind:"",geo:"",avail:"",sort:"match"};
const CALURL=((window.SITE_CONFIG||{}).bookingUrl)||"";
let unlocked = new Set(), lead = null, active = null, intent = "interview";
try{ const s=JSON.parse(localStorage.getItem("ft-unlock")||"null"); if(s){unlocked=new Set(s.ids);lead=s.lead;} }catch(e){}
const save=()=>{try{localStorage.setItem("ft-unlock",JSON.stringify({ids:[...unlocked],lead}))}catch(e){}};
const usd=n=>"$"+n.toLocaleString("en-US");
/* --- currency: USD / GBP / EUR / AED --- */
const FX={USD:{r:1,sym:"$"},EUR:{r:0.8956,sym:"€"},GBP:{r:0.7696,sym:"£"},AED:{r:3.6725*0.8,sym:"AED "}};
let CUR=""; try{CUR=localStorage.getItem("ft-cur")||"";}catch(e){}
// No saved choice: default by the visitor's time zone (UK -> GBP, UAE -> AED, everyone else -> USD).
// Keep in step with tzCur() in common.js.
function tzCur(){let z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
  if(/^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$|^GB$/.test(z)) return "GBP";
  if(z==="Asia/Dubai") return "AED";
  return "USD";}
if(!FX[CUR]) CUR=tzCur(); // a currency the visitor picked before always wins
const hrL=n=>Math.round(n*FX[CUR].r);
const fmt=v=>FX[CUR].sym+v.toLocaleString("en-US");
const hr=n=>fmt(hrL(n));
const mon=(n,d=1)=>fmt(Math.round(hrL(n)*HRS*d));
function paint(){
  document.querySelectorAll("[data-hr]").forEach(el=>{el.textContent=fmt(Math.round(hrL(+el.dataset.hr)*(+(el.dataset.mul||1))*(+(el.dataset.disc||1))));});
  document.querySelectorAll("option[data-hrv]").forEach(o=>{o.textContent=`${o.dataset.lab} · ${hr(+o.dataset.hrv)}/hr`;});
  document.querySelectorAll("select.cur").forEach(sel=>{sel.value=CUR;});
  document.querySelectorAll(".fxnote").forEach(n=>n.hidden=CUR==="USD");
}
function setCur(c){CUR=c;try{localStorage.setItem("ft-cur",c);}catch(e){} paint();
  if(typeof window.onCur==="function")window.onCur();}
document.addEventListener("change",e=>{if(e.target.matches("select.cur"))setCur(e.target.value);});

const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const uniq=k=>[...new Set(P.flatMap(p=>p[k]||[]))].sort();
// The page ships pre-rendered options and chips for search engines; clear them before filling so they are not doubled
$("#ind").options.length=1; $("#geo").options.length=1; $("#quick").querySelectorAll(".chip").forEach(c=>c.remove());
uniq("ind").forEach(v=>$("#ind").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
uniq("geo").forEach(v=>$("#geo").insertAdjacentHTML("beforeend",`<option>${esc(v)}</option>`));
POP.forEach(s=>$("#quick").insertAdjacentHTML("beforeend",`<button type="button" class="chip" data-s="${s}" aria-pressed="false">${s}</button>`));

function renderRoles(){
  const all=[["","All roles",P.length],...CATS.map(c=>[c,c+"s",P.filter(p=>p.cat===c).length])];
  $("#roles").innerHTML=all.map(([v,l,n])=>`<button type="button" role="tab" class="role" data-c="${esc(v)}" aria-selected="${state.cat===v}">${esc(l)} <span>${n}</span></button>`).join("");
}
document.addEventListener("click",e=>{const b=e.target.closest(".role");if(!b)return;state.cat=b.dataset.c;render();});
// Search matches whole words, so "java" does not match "JavaScript". "react" also matches "ReactJS",
// "developers" matches "developer", and a word that appears nowhere as a whole word (e.g. "kube" while typing)
// falls back to matching the start of words.
const tok=s=>String(s).toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
P.forEach(p=>{p._tok=new Set([...p.skills,p.title,...p.ind].flatMap(tok));});
const VOCAB=new Set(P.flatMap(p=>[...p._tok]));
function terms(){return tok(state.q)}
const words=()=>state.q.toLowerCase().split(/[\s,]+/).filter(Boolean); // whole typed words, for the chips
function wordHit(set,w){
  if(set.has(w)||set.has(w+"s")||set.has(w+"js")||(w.length>4&&w.endsWith("s")&&set.has(w.slice(0,-1)))) return true;
  const whole=VOCAB.has(w)||VOCAB.has(w+"s")||VOCAB.has(w+"js")||(w.length>4&&w.endsWith("s")&&VOCAB.has(w.slice(0,-1)));
  return !whole && [...set].some(x=>x.startsWith(w));
}
function score(p,t){
  if(!t.length) return 1;
  let n=0; t.forEach(w=>{ if(wordHit(p._tok,w)) n++; });
  return n/t.length;
}
function render(){
  const t=terms();
  const maxHr = state.rate;
  const ttl=p=>{if(!t.length)return 0;const T=new Set(tok(p.title));return t.every(w=>wordHit(T,w))?1:0;};
  let list=P.map(p=>({p,s:score(p,t),h:ttl(p)})).filter(({p,s})=>
    s>=1 && // every search word must match (e.g. "react node" = React AND Node.js)
    p.exp>=state.exp && p.rate<=maxHr &&
    (!state.ind||p.ind.includes(state.ind)) && (!state.geo||p.geo.includes(state.geo)) &&
    (!state.avail||p.avail===state.avail) && (!state.cat||p.cat===state.cat));
  renderRoles();
  const so=state.sort;
  list.sort((a,b)=> so==="rateAsc"?a.p.rate-b.p.rate : so==="rateDesc"?b.p.rate-a.p.rate : so==="exp"?b.p.exp-a.p.exp : (b.s-a.s)||(b.h-a.h)||(CATS.indexOf(a.p.cat)-CATS.indexOf(b.p.cat))||(b.p.exp-a.p.exp));
  $("#count").textContent = `${list.length} ${state.cat?state.cat+(list.length===1?"":"s"):"engineer"+(list.length===1?"":"s")}${state.q?` for “${state.q}”`:""}`;
  const g=$("#grid"); const sl=$("#shortlist"); if(sl&&sl.parentNode) sl.parentNode.removeChild(sl);
  const placeSL=()=>{if(!sl)return;const cards=g.querySelectorAll("article.card");g.insertBefore(sl,cards.length>6?cards[6]:null);};
  if(!list.length){g.innerHTML=`<div class="empty"><h3 style="font-size:18px;color:var(--ink)">No engineers match these filters</h3><p>Raise the rate limit or clear a filter. Or send us your requirement and we'll shortlist within 24 hours.</p><button class="btn btn-primary" onclick="resetAll()">Clear filters</button></div>`;placeSL();return;}
  g.innerHTML=list.map(({p})=>{
    const open=unlocked.has(p.id);
    const name= open? `${p.first} ${p.last}`.trim() : `${p.first}${p.last?" "+p.last[0]+".":""}`;
    const tags=p.skills.slice(0,8).map(s=>`<span class="tag${t.some(w=>s.toLowerCase().includes(w))?" hit":""}">${esc(s)}</span>`).join("")+(p.skills.length>8?`<span class="tag">+${p.skills.length-8}</span>`:"");
    return `<article class="card">
      <div class="c-top">
        <div class="avatar photo">${portrait(p)}</div>
        <div class="c-title"><h3>${esc(p.title)}</h3><div class="sub">${esc(name)} · <span class="mono">${esc(p.id)}</span></div></div>
        <span class="badge ${p.avail==="now"?"b-now":"b-soon"}" style="margin-left:auto">${AVL(p)}</span>
      </div>
      <p class="intro">${esc(p.intro)}</p>
      <div class="rates">
        <div><small>Experience</small><b>${p.exp} yrs</b></div>
        <div><small>Per hour</small><b>${hr(p.rate)}</b></div>
        <div><small>Per month</small><b>${mon(p.rate)}</b></div>
      </div>
      <div class="tags">${tags}</div>
      <div class="meta">
        <span class="facts">${p.trial!==false?`<span class="fact free">80 hrs free</span>`:""}<span class="fact">Payment cycle: 30 days</span><span class="fact">${esc(p.loc||"India")} · ${esc(p.mode||"Remote")}</span><span class="fact">English: ${esc(p.eng||"Excellent")}</span></span>
        ${p.ind.length?`<span>Industries: <b>${esc(p.ind.join(", "))}</b></span>`:""}
        ${p.geo.length?`<span>Client regions: <b>${esc(p.geo.join(", "))}</b></span>`:""}
      </div>
      <div class="creds">
        ${p.degree?`<span class="cred"><span class="ci">DEG</span>${esc(p.degree.name)}</span>`:""}
        ${p.certs&&p.certs.length?`<span class="cred"><span class="ci">CERT</span>${esc(p.certs[0])}${p.certs.length>1?` <em>+${p.certs.length-1}</em>`:""}</span>`:""}
      </div>
      <div class="c-actions">
        <span class="trial-note">80-hr free trial · 1st month ${mon(p.rate,0.8)} (20% off) · <a class="wa" href="https://wa.me/919818064240?text=${encodeURIComponent(`Hi FiftyFive Tech, I'd like to know more about ${p.title} ${p.id}.`)}" target="_blank" rel="noopener">Chat on WhatsApp</a></span>
        <button class="btn btn-primary" data-act="profile" data-id="${esc(p.id)}">See full profile</button>
        <a class="btn btn-chat" data-book="${esc(p.id)}" href="${esc(CALURL||"/contact/")}" target="_blank" rel="noopener">Book a free interview</a>
      </div>
    </article>`}).join(""); placeSL();
}

function syncRate(){
  $("#rateVal").textContent = state.mode==="hr" ? `${hr(state.rate)}/hr` : `${mon(state.rate)}/mo`;
}
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();state.q=$("#q").value.trim();syncChips();render();});
$("#q").addEventListener("input",e=>{state.q=e.target.value.trim();syncChips();render();});
$("#quick").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;
  const s=b.dataset.s; const cur=words(); const has=cur.includes(s.toLowerCase());
  state.q = has? state.q.split(/\s+/).filter(w=>w.toLowerCase()!==s.toLowerCase()).join(" ") : (state.q+" "+s).trim();
  $("#q").value=state.q; syncChips(); render();});
function syncChips(){const t=words();document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",t.includes(c.dataset.s.toLowerCase())))}
$("#exp").addEventListener("input",e=>{state.exp=+e.target.value;$("#expVal").textContent=`${state.exp}+ yrs`;render();});
$("#rate").addEventListener("input",e=>{state.rate=+e.target.value;syncRate();render();});
$("#rateMode").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;state.mode=b.dataset.m;
  document.querySelectorAll("#rateMode button").forEach(x=>x.setAttribute("aria-pressed",x===b));syncRate();});
["ind","geo","avail","sort"].forEach(k=>$("#"+k).addEventListener("change",e=>{state[k]=e.target.value;render();}));
function resetAll(){Object.assign(state,{q:"",cat:"",exp:0,rate:35,ind:"",geo:"",avail:""});$("#q").value="";$("#exp").value=0;$("#rate").value=35;
  ["ind","geo","avail"].forEach(k=>$("#"+k).value="");$("#expVal").textContent="0+ yrs";syncRate();syncChips();render();}
$("#reset").addEventListener("click",resetAll);
// After a filter changes, bring the top of the results into view so the change is visible
function toResults(){const h=$("#count");if(!h)return;const top=h.getBoundingClientRect().top;if(top<70||top>innerHeight*0.6){const y=scrollY+top-90;window.scrollTo({top:Math.max(0,y),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}
document.addEventListener("change",e=>{if(e.target.closest(".filters")||e.target.id==="sort")toResults();});
document.addEventListener("click",e=>{if(e.target.closest(".role")||e.target.closest("#reset"))toResults();});

$("#grid").addEventListener("click",e=>{const bk=e.target.closest("[data-book]");
  if(bk&&/^https:\/\//.test(CALURL)){e.preventDefault();const p=P.find(x=>x.id===bk.dataset.book);
    if(p) sendLead("Booking calendar opened",{engineer:p.title+" "+p.id,from:"engineer card"});
    const w=window.open(CALURL,"55talent-booking","width=1000,height=820"); if(!w) location.href=CALURL; return;}
  const b=e.target.closest("[data-act]");if(!b)return;
  active=P.find(p=>p.id===b.dataset.id); intent=b.dataset.act;
  if(unlocked.has(active.id)&&lead) return openProfile();
  openLead();});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeAll));
document.querySelectorAll(".overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)closeAll();}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();});
function closeAll(){$("#leadOverlay").hidden=true;$("#profOverlay").hidden=true;}

function openLead(){
  const p=active;
  $("#leadEyebrow").textContent = intent==="trial"?"80-hour free trial":"See full profile";
  $("#leadTitle").textContent = `See ${p.first}'s projects, skills and rates`;
  $("#leadIntent").innerHTML = `<div class="avatar photo" style="width:44px;height:44px">${portrait(p)}</div>
    <div><b>${esc(p.title)}</b> · ${p.exp} yrs · <span class="mono">${hr(p.rate)}/hr</span><br><span class="note">${intent==="trial"?"First 80 hours free, no commitment":"Full project history · free 80-hour trial"}</span></div>`;
  if(lead){$("#lName").value=lead.name;$("#lEmail").value=lead.email;$("#lPhone").value=lead.phone;$("#lCompany").value=lead.company||"";}
  document.querySelectorAll(".err").forEach(x=>x.textContent="");
  $("#leadOverlay").hidden=false; setTimeout(()=>$("#lName").focus(),50);
}
$("#leadForm").addEventListener("submit",e=>{
  e.preventDefault();
  const v={name:$("#lName").value.trim(),email:$("#lEmail").value.trim(),phone:$("#lPhone").value.trim(),company:$("#lCompany").value.trim(),notes:$("#lNotes").value.trim()};
  const errs={};
  if(v.name.length<2) errs.lName="Enter your full name.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) errs.lEmail="Enter a valid email, like name@company.com.";
  if(v.phone && v.phone.replace(/\D/g,"").length<8) errs.lPhone="Enter a mobile number with country code, or leave it empty.";
  document.querySelectorAll(".err").forEach(x=>x.textContent=errs[x.dataset.err]||"");
  if(Object.keys(errs).length) return;
  lead=v; unlocked.add(active.id); save(); sendLead("Profile request",{engineer:active.title+" "+active.id});
  $("#leadOverlay").hidden=true; render(); openProfile();
});

function slots(){
  const out=[], d=new Date(); let added=0;
  while(out.length<6){ d.setDate(d.getDate()+1); const wd=d.getDay(); if(wd===0||wd===6) continue;
    ["10:00 AM","1:00 PM"].forEach(t=>{ if(out.length<6) out.push({day:d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}),t}); }); }
  return out;
}
let _det=null;
function loadDetail(){ if(!_det) _det=fetch("/assets/profiles-detail.json").then(r=>r.json()).then(d=>{P.forEach(p=>{p.projects=d[p.id]||[];});}).catch(()=>{}); return _det; }
function openProfile(){ loadDetail().then(openProfileNow); }
function openProfileNow(){
  const p=active, sl=slots(); let pick=null;
  $("#profBody").innerHTML=`
   <div class="p-hero">
     <div class="avatar photo">${portrait(p)}</div>
     <div><h2 id="pName" style="font-size:26px">${esc((p.first+" "+p.last).trim())}</h2>
       <div class="note" style="font-size:14px">${esc(p.title)} · <span class="mono">${esc(p.id)}</span></div>
       <div class="facts" style="margin-top:8px"><span class="fact free">80 hrs free</span><span class="fact">Payment cycle: 30 days</span><span class="fact">${esc(p.loc||"India")} · ${esc(p.mode||"Remote")}</span><span class="fact">English: ${esc(p.eng||"Excellent")}</span><span class="fact">${esc(p.tz||"")}</span></div></div>
     <button class="btn btn-primary book-btn" id="bookTop" type="button">Book call</button>
   </div>
   <div class="rates">
     <div><small>Experience</small><b>${p.exp} yrs</b></div>
     <div><small>Per hour</small><b>${hr(p.rate)}</b></div>
     <div><small>Per month (160h)</small><b>${mon(p.rate)}</b><small style="color:var(--accent);text-transform:none;letter-spacing:0">1st month ${mon(p.rate,0.8)} · 20% off</small></div>
   </div>
   <div class="p-sec"><h4>Industries worked in</h4><div class="tags">${[...new Set([...p.ind,...(p.projects||[]).map(x=>x.ind)].filter(Boolean))].map(i=>`<span class="tag hit">${esc(i)}</span>`).join("")}${p.geo.length?`<span class="note" style="align-self:center;margin-left:4px">Clients in ${esc(p.geo.join(", "))}</span>`:""}</div></div>
   <div class="p-sec"><h4>About</h4><p style="margin:0">${esc(p.intro)}</p></div>
   ${p.tech&&p.tech.length?`<div class="p-sec"><h4>Technical skills</h4><div class="tags">${p.tech.map(s=>`<span class="tag">${esc(s)}</span>`).join("")}</div></div>`:""}
   ${p.ai&&p.ai.length?`<div class="p-sec"><h4>AI skills</h4><div class="tags">${p.ai.map(s=>`<span class="tag hit">${esc(s)}</span>`).join("")}</div></div>`:""}
   ${p.prac&&p.prac.length?`<div class="p-sec"><h4>Development practices</h4><div class="tags">${p.prac.map(s=>`<span class="tag">${esc(s)}</span>`).join("")}</div></div>`:""}
   <div class="p-sec"><h4>Project details</h4>
     <div class="pjs">${(p.projects||[]).map((x,i)=>`
       <article class="pj">
         <div class="pj-num">Project ${i+1}</div>
         <div class="pj-head"><b>${esc(x.name)}</b>${x.client?`<span class="note">${esc(x.client)}</span>`:""}</div>
         ${[["Industry",x.ind],["Role",x.role],["Duration",x.dur],["Team size",x.team?x.team+" people":""]].some(m=>m[1])?`<dl class="pj-meta">${[["Industry",x.ind],["Role",x.role],["Duration",x.dur],["Team size",x.team?x.team+" people":""]].filter(m=>m[1]).map(m=>`<div><dt>${m[0]}</dt><dd>${esc(m[1])}</dd></div>`).join("")}</dl>`:""}
         ${x.about?`<div class="pj-row"><span class="pj-l">About the project</span><p>${esc(x.about)}</p></div>`:""}
         ${x.skills&&x.skills.length?`<div class="pj-row"><span class="pj-l">Tech stack</span><div class="tags">${x.skills.map(s=>`<span class="tag">${esc(s)}</span>`).join("")}</div></div>`:""}
         <div class="pj-cols" style="grid-template-columns:1fr">
           ${x.resp&&x.resp.length?`<div class="pj-row"><span class="pj-l">Responsibilities</span><ul>${x.resp.map(r=>`<li>${esc(r)}</li>`).join("")}</ul></div>`:""}
           ${x.results?`<div class="pj-row"><span class="pj-l">Key results</span><ul class="wins">${x.results.map(r=>`<li>${esc(r)}</li>`).join("")}</ul></div>`:""}
         </div>
       </article>`).join("")}</div>
   </div>
   <div class="p-sec" id="bookSec">
     <h4>Book a call with ${esc(p.first)}</h4>
     <span class="note">Pick a time that suits you. Calls are 30 minutes over video.</span>
     <div class="slots" id="slots">${sl.map((s,i)=>`<button type="button" class="slot" data-i="${i}" aria-pressed="false"><b>${s.day}</b>${s.t} ET</button>`).join("")}</div>
     <span class="err" id="slotErr"></span>
     <button class="btn btn-primary" id="sendReq" type="button" style="justify-self:start">Book call</button>
   </div>`;
  $("#profOverlay").hidden=false;
  // Real booking: when SITE_CONFIG.bookingUrl is set (a Google Calendar appointment-schedule page), show that calendar
  // instead of the fixed time slots. The visitor books a real free slot and gets an invite; Google notifies us.
  const CAL=(window.SITE_CONFIG||{}).bookingUrl||"";
  if(/^https:\/\//.test(CAL)){
    const sm=matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth";
    const embed=/[?&]gv=true/.test(CAL); // Google's "Website embed" link can show inside the page; a share link opens in a window
    $("#bookSec").innerHTML=embed?`<h4>Book a call with ${esc(p.first)}</h4>
      <span class="note">Pick any free time below. You'll get a calendar invite with a Google Meet link straight away. Times are shown in your time zone.</span>
      <iframe class="bookcal" src="${esc(CAL)}" title="Book a 30-minute call with 55talent" loading="lazy"></iframe>
      <a class="note" href="${esc(CAL)}" target="_blank" rel="noopener">Calendar not loading? Open it in a new tab</a>`
     :`<h4>Book a call with ${esc(p.first)}</h4>
      <div class="bookcard"><div><b>30-minute intro call · Google Meet</b>
        <span class="note">See our live calendar, pick any free time in your time zone, and you'll get a calendar invite with the meeting link straight away. Mention ${esc(p.first)} (${esc(p.id)}) when you book.</span></div>
        <a class="btn btn-primary" id="calOpen" href="${esc(CAL)}" target="_blank" rel="noopener">Choose a time</a></div>`;
    const openCal=e=>{ if(embed){ $("#bookSec").scrollIntoView({behavior:sm,block:"start"}); return; }
      if(e) e.preventDefault(); sendLead("Booking calendar opened",{engineer:p.title+" "+p.id});
      const w=window.open(CAL,"55talent-booking","width=1000,height=820"); if(!w) location.href=CAL; };
    $("#bookTop").addEventListener("click",()=>embed?openCal():$("#bookSec").scrollIntoView({behavior:sm,block:"center"}));
    if(!embed) $("#calOpen").addEventListener("click",openCal);
    return;
  }
  $("#slots").addEventListener("click",e=>{const b=e.target.closest(".slot");if(!b)return;pick=sl[+b.dataset.i];
    document.querySelectorAll(".slot").forEach(x=>x.setAttribute("aria-pressed",x===b));$("#slotErr").textContent="";});
  const book=()=>{
    if(!pick){$("#slotErr").textContent="Choose a time slot below to book the call.";
      $("#bookSec").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"center"});return;}
    const ref="MR-"+Math.random().toString(36).slice(2,7).toUpperCase(); sendLead("Call booked",{engineer:p.title+" "+p.id,slot:pick.day+" "+pick.t+" ET",ref});
    $("#bookSec").innerHTML=`<div class="done"><div class="tick">✓</div>
      <h3 style="font-size:20px">Call booked</h3>
      <p style="margin:0;max-width:46ch">Call with ${esc(p.first)} on <b>${pick.day} at ${pick.t} ET</b>. We'll confirm with ${esc(lead.name.split(" ")[0])} at <b>${esc(lead.email)}</b> ${lead.phone?` and ${esc(lead.phone)}`:""}.</p>
      <span class="ref">${ref}</span>
      <a class="btn btn-primary" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/919818064240?text=${encodeURIComponent(`Call request ${ref}: ${lead.name}${lead.company?" ("+lead.company+")":""}, ${lead.email}, ${lead.phone}. Engineer ${p.title} ${p.id}, ${pick.day} ${pick.t} ET. Notes: ${lead.notes||"-"}`)}">Send to our team on WhatsApp</a>
      <span class="note">Sends your request instantly so we can confirm the slot.</span></div>`;
    const t=$("#bookTop"); t.textContent="Call booked ✓"; t.disabled=true;
  };
  $("#sendReq").addEventListener("click",book);
  $("#bookTop").addEventListener("click",book);
}
window.onCur=()=>{syncRate();render();if(!$("#profOverlay").hidden&&active&&lead)openProfile();};
paint(); syncRate(); render();
if(location.hash==="#rate-card") location.replace("/rate-card/");
(function(){const u=new URLSearchParams(location.search);const q=u.get("q"),id=u.get("id"),role=u.get("role");
  if(role&&CATS.includes(role)){state.cat=role;}
  if(q){state.q=q.trim();$("#q").value=state.q;syncChips();}
  if(q||role){render();}
  if(id){const p=P.find(x=>x.id===id); if(p){active=p;intent="profile"; if(unlocked.has(p.id)&&lead) openProfile(); else openLead();}}
})();

// Header "Find talent" links to /#find: scroll to the search box and put the cursor in it (also when already on this page).
function goFind(){if(location.hash!=="#find")return;const q=$("#q");if(!q)return;
  q.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
  q.focus({preventScroll:true});history.replaceState(null,"",location.pathname+location.search);}
addEventListener("hashchange",goFind); goFind();
document.addEventListener("click",e=>{const a=e.target.closest('a[href="/#find"]');if(a&&location.pathname==="/"){e.preventDefault();location.hash="find";goFind();}});
