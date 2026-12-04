// Currency switch for 55talent content pages (USD / EUR / AED). Prices are written in USD in the HTML and repainted here.
(function(){
  var FX={USD:{r:1,sym:"$"},EUR:{r:0.8956,sym:"€"},AED:{r:3.6725*0.8,sym:"AED "}};
  var CUR=""; try{CUR=localStorage.getItem("ft-cur")||"";}catch(e){}
  if(!FX[CUR]){
    var d=document.documentElement.getAttribute("data-cur");
    if(FX[d]) CUR=d; else { var tz=""; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
      CUR=/^Europe\//.test(tz)?"EUR":/^Asia\/(Dubai|Muscat|Qatar|Riyadh|Bahrain|Kuwait)/.test(tz)?"AED":"USD"; }
  }
  function hrL(n){return Math.round(n*FX[CUR].r);}
  function fmt(v){return FX[CUR].sym+v.toLocaleString("en-US");}
  function paint(){
    document.querySelectorAll("[data-hr]").forEach(function(el){el.textContent=fmt(Math.round(hrL(+el.dataset.hr)*(+(el.dataset.mul||1))*(+(el.dataset.disc||1))));});
    document.querySelectorAll(".cur button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.cur===CUR));});
    document.querySelectorAll(".fxnote").forEach(function(n){n.hidden=CUR==="USD";});
  }
  document.addEventListener("click",function(e){var b=e.target.closest(".cur button"); if(!b) return; CUR=b.dataset.cur; try{localStorage.setItem("ft-cur",CUR);}catch(e){} paint();});
  paint();
})();
