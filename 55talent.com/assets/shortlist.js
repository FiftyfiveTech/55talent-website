// "Get 3 matching profiles" form (form.shortlist). Sends a "Shortlist request" lead to SITE_CONFIG.leadEndpoint
// (FormSubmit, emails the sales inbox) as FormData, like sendLead() in finder.js. Used on the home page and the role,
// country and contract pages.
(function(){
  function msg(f,t,ok){var m=f.querySelector(".sl-msg");if(m){m.textContent=t;m.className="sl-msg note"+(ok?" ok":" bad");}}
  document.addEventListener("submit",function(e){
    var f=e.target; if(!f.classList||!f.classList.contains("shortlist")) return;
    e.preventDefault();
    var role=(f.role.value||"").trim(), email=(f.email.value||"").trim(), notes=(f.notes.value||"").trim();
    if(f._honey && f._honey.value) return; // spam bot filled the hidden field
    if(role.length<2){msg(f,"Tell us the role or skills you need.");f.role.focus();return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg(f,"Enter a valid work email, like name@company.com.");f.email.focus();return;}
    var c=window.SITE_CONFIG||{}, btn=f.querySelector("button");
    var body={_subject:"55talent: Shortlist request - "+role,_template:"table",type:"Shortlist request",role:role,email:email,notes:notes,page:location.href};
    var fd=new FormData(); Object.keys(body).forEach(function(k){fd.append(k,body[k]);});
    if(btn) btn.disabled=true;
    var done=function(){msg(f,"Thanks. We'll email 3 matching engineers with their rates to "+email+" within one business day.",true);f.reset();if(btn)btn.disabled=false;};
    if(!c.leadEndpoint){done();return;}
    fetch(c.leadEndpoint,{method:"POST",headers:{Accept:"application/json"},body:fd,keepalive:true})
      .then(function(r){return r.json();})
      .then(function(j){if(String(j.success)!=="true")console.warn("55talent shortlist not accepted:",j.message||j);done();})
      .catch(function(err){console.warn("55talent shortlist not sent:",err);msg(f,"Sorry, that didn't send. Please email sales@fiftyfivetech.io.");if(btn)btn.disabled=false;});
  });
})();
