/* Exploded UI layers: drag to tilt, tap to explode, pick a layer to read about it. */
(function(){
    var root=document.getElementById('xl');if(!root)return;
    var stage=root.querySelector('.xl-stage'),btn=root.querySelector('.xl-toggle'),cap=root.querySelector('.xl-cap'),
    chips=[].slice.call(root.querySelectorAll('.xl-chip')),lws=[].slice.call(root.querySelectorAll('.xl-lw'));
    var TEXT=['Research: interviews and testing to find what people actually need.','Wireframe: structure and flow first, before any colour.','Code: clean, accessible front-end that makes the design real.','UI: the polished layer you see, designed with the user in mind.'];
    var HINT='Drag to tilt it. Tap to explode it into layers.';
    var DEF={stack:{rx:14,ry:-16,rz:0},out:{rx:58,ry:0,rz:-38}};
    var S={out:false,rx:14,ry:-16,rz:0,sel:-1};
    function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
    function paint(){root.style.setProperty('--rx',S.rx+'deg');root.style.setProperty('--ry',S.ry+'deg');root.style.setProperty('--rz',S.rz+'deg');}
    function select(i){S.sel=i;root.classList.toggle('has-sel',i>-1);
     lws.forEach(function(l,k){l.classList.toggle('sel',k===i);});
     chips.forEach(function(c,k){c.setAttribute('aria-pressed',k===i?'true':'false');});
     cap.textContent=i>-1?TEXT[i]:(S.out?'Pick a layer to see what it does.':HINT);}
    function setOut(v){S.out=v;var d=v?DEF.out:DEF.stack;S.rx=d.rx;S.ry=d.ry;S.rz=d.rz;
     root.classList.toggle('is-out',v);btn.setAttribute('aria-pressed',v?'true':'false');btn.textContent=v?'Put it back together':'Explode layers';
     if(!v)select(-1);else select(S.sel);paint();}
    btn.addEventListener('click',function(){setOut(!S.out);});
    chips.forEach(function(c,k){c.addEventListener('click',function(){var again=S.sel===k;if(!S.out)setOut(true);select(again?-1:k);});});
    /* drag + tap */
    var down=null,moved=false;
    stage.addEventListener('pointerdown',function(e){if(e.button>0)return;down={x:e.clientX,y:e.clientY,t:e.pointerType,el:e.target};moved=false;try{stage.setPointerCapture(e.pointerId);}catch(x){}});
    stage.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-down.x,dy=e.clientY-down.y;
     if(!moved&&Math.abs(dx)+Math.abs(dy)<7)return;if(!moved){moved=true;stage.classList.add('drag');root.classList.add('drag-on');}
     down.x=e.clientX;down.y=e.clientY;
     if(S.out){S.rz+=dx*.55;if(down.t!=='touch')S.rx=clamp(S.rx-dy*.4,22,82);}
     else{S.ry=clamp(S.ry+dx*.5,-55,55);if(down.t!=='touch')S.rx=clamp(S.rx-dy*.4,-30,45);}
     paint();});
    function end(e){if(!down)return;var el=down.el;down=null;stage.classList.remove('drag');root.classList.remove('drag-on');
     if(moved||!e||e.type==='pointercancel')return;
     var lw=el&&el.closest?el.closest('.xl-lw'):null;
     if(!S.out){setOut(true);}
     else if(lw){var i=lws.indexOf(lw);select(S.sel===i?-1:i);}
     else{setOut(false);}}
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
    /* keyboard */
    stage.addEventListener('keydown',function(e){var k=e.key,st=6;
     if(k==='Enter'||k===' '){e.preventDefault();setOut(!S.out);return;}
     if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();var s=k==='ArrowLeft'?-st:st;if(S.out)S.rz+=s;else S.ry=clamp(S.ry+s,-55,55);paint();}
     if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();var t=k==='ArrowUp'?st:-st;S.rx=S.out?clamp(S.rx+t,22,82):clamp(S.rx+t,-30,45);paint();}});
    /* fit to narrow containers */
    function fit(){var w=root.clientWidth||360;root.style.setProperty('--fit',Math.min(1,w/360).toFixed(3));}
    fit();if('ResizeObserver' in window)new ResizeObserver(fit).observe(root);else addEventListener('resize',fit);
    select(-1);paint();
    })();