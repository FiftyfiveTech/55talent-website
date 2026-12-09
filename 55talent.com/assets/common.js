// Currency switch for 55talent content pages (USD / GBP / EUR / AED). Prices are written in USD in the HTML and repainted here.
(function(){
  var FX={USD:{r:1,sym:"$"},EUR:{r:0.8956,sym:"€"},GBP:{r:0.7696,sym:"£"},AED:{r:3.6725*0.8,sym:"AED "}};
  var CUR=""; try{CUR=localStorage.getItem("ft-cur")||"";}catch(e){}
  if(!FX[CUR]) CUR="USD"; // USD unless the visitor picked another currency before
  function hrL(n){return Math.round(n*FX[CUR].r);}
  function fmt(v){return FX[CUR].sym+v.toLocaleString("en-US");}
  function paint(){
    document.querySelectorAll("[data-hr]").forEach(function(el){el.textContent=fmt(Math.round(hrL(+el.dataset.hr)*(+(el.dataset.mul||1))*(+(el.dataset.disc||1))));});
    document.querySelectorAll("select.cur").forEach(function(sel){sel.value=CUR;});
    document.querySelectorAll(".fxnote").forEach(function(n){n.hidden=CUR==="USD";});
  }
  document.addEventListener("change",function(e){if(!e.target.matches("select.cur")) return; CUR=e.target.value; try{localStorage.setItem("ft-cur",CUR);}catch(e){} paint();});
  paint();
})();
