(function(){
 var t=null;try{t=localStorage.getItem("fm_token")}catch(e){}
 var page=location.pathname.split("/").pop()||"index.html";
 function a(h,txt){return '<a class="l'+(page===h||(h==="index.html"&&page==="")?" on":"")+'" href="'+h+'">'+txt+'</a>'}
 var html='<div class="in"><a class="brand" href="index.html">🏠 FlatMatch</a>'+a("index.html","Home")+a("match.html","Find Matches")+a("login.html",t?"My Profile":"Log in / Sign up")+(t?'<a class="l" href="#" id="lo">Log out</a>':"")+'</div>';
 var n=document.getElementById("nav");if(n){n.className="nav";n.innerHTML=html}
 var lo=document.getElementById("lo");
 if(lo)lo.onclick=function(e){e.preventDefault();try{localStorage.removeItem("fm_token");localStorage.removeItem("fm_state")}catch(x){}location.href="index.html"};
})();
window.toast=function(msg,type){var d=document.getElementById("toast");if(!d){d=document.createElement("div");d.id="toast";document.body.appendChild(d)}
 d.className="toast show "+(type||"");d.textContent=msg;clearTimeout(d._t);d._t=setTimeout(function(){d.className="toast"},3200)};
