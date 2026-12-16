/* Work: a laptop with a dock. Each project is an app in the dock; clicking one opens its window on the screen.
   Built from the polaroid wall's own markup, so without JS the wall stays as-is. "Show all as a wall" brings it back.
   Optional per-project facts live on the wall's <li> as data-role, data-time and data-result. */
   (function(){
    var wall=document.querySelector('#work .wall'); if(!wall) return;
    var items=[].slice.call(wall.children).map(function(li){
      var a=li.querySelector('a.pola'); if(!a) return null;
      var img=a.querySelector('img'),t=a.querySelector('.pola-title'),d=a.querySelector('.pola-desc');
      return {href:a.getAttribute('href')||'',src:img?img.getAttribute('src'):'',title:t?t.textContent:'',desc:d?d.textContent:'',
        tags:[].map.call(a.querySelectorAll('.pola-tag'),function(x){return x.textContent}),
        role:li.getAttribute('data-role')||'',time:li.getAttribute('data-time')||'',result:li.getAttribute('data-result')||''};
    }).filter(Boolean);
    if(items.length<2) return;
  
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    var fine=window.matchMedia('(hover:hover) and (pointer:fine)');
    var small=window.matchMedia('(max-width:700px)');
    var tints=[['#ff6fb5','#9b6bff','#3fd7ff'],['#9b6bff','#3fd7ff','#3ee6a0'],['#3fd7ff','#3ee6a0','#ffd23f'],['#ffd23f','#ff8a5b','#ff6fb5'],['#3ee6a0','#3fd7ff','#9b6bff'],['#ff8a5b','#ff6fb5','#9b6bff'],['#6bb8ff','#ff6fb5','#ffd23f']];
    function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
    function initials(s){var w=s.replace(/[^A-Za-z0-9 ]/g,' ').trim().split(/\s+/);return ((w[0]||'?')[0]+(w[1]?w[1][0]:(w[0]||'')[1]||'')).toUpperCase()}
  
    /* ── the laptop ── */
    var root=el('div','mb');
    var lid=el('div','mb-lid');lid.appendChild(el('span','mb-cam'));
    var screen=el('div','mb-screen');
    var bar=el('div','mb-menu');bar.setAttribute('aria-hidden','true');
    var appName=el('b','mb-app','Portfolio');bar.appendChild(el('span','mb-logo','✦'));bar.appendChild(appName);
    ['File','Edit','View','Window','Help'].forEach(function(m){bar.appendChild(el('span','mb-mi',m))});
    var clock=el('span','mb-clock');bar.appendChild(clock);
    screen.appendChild(bar);
    var note=el('div','mb-note');
    note.appendChild(el('b','','Welcome 👋'));note.appendChild(el('span','','Each shiny disc is one of my projects. Click one to play it.'));
    screen.appendChild(note);
    var desk=el('div','mb-desk');screen.appendChild(desk);
  
    var dockWrap=el('nav','mb-dockwrap');dockWrap.setAttribute('aria-label','Project discs');
    var dock=el('ul','mb-dock');dockWrap.appendChild(dock);screen.appendChild(dockWrap);
    lid.appendChild(screen);root.appendChild(lid);
    var base=el('div','mb-base');base.appendChild(el('span','mb-notch'));root.appendChild(base);
  
    var icons=[],wins=[],zc=10,count=0;
    function tick(){var d=new Date();clock.textContent=d.toLocaleDateString([], {weekday:'short'})+' '+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
    tick();setInterval(tick,30000);
  
    items.forEach(function(it,i){
      var li=el('li','mb-slot'),b=el('button','mb-icon');b.type='button';
      b.setAttribute('aria-label','Open '+it.title);b.setAttribute('aria-expanded','false');
      var t=tints[i%tints.length];b.style.setProperty('--a',t[0]);b.style.setProperty('--b',t[1]);b.style.setProperty('--c',t[2]);
      var disc=el('span','mb-disc');disc.setAttribute('aria-hidden','true');b.appendChild(disc);var ini=el('span','mb-ini',initials(it.title));ini.setAttribute('aria-hidden','true');b.appendChild(ini);
      var tip=el('span','mb-tip',it.title);tip.setAttribute('aria-hidden','true');
      li.appendChild(tip);li.appendChild(b);li.appendChild(el('span','mb-dot'));
      dock.appendChild(li);icons.push(b);
      b.addEventListener('click',function(){launch(i)});
    });
  
    /* dock magnification (mouse only) */
    dock.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse'||!fine.matches||reduce.matches) return;
      icons.forEach(function(b){
        var r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2)),k=Math.max(0,1-d/120);
        b.style.setProperty('--s',(1+.5*k*k).toFixed(3));
      });
    });
    dock.addEventListener('pointerleave',function(){icons.forEach(function(b){b.style.removeProperty('--s')})});
  
    /* ── windows ── */
    function frontTitle(){
      var top=null;wins.forEach(function(w){if(w&&!w.hidden&&(!top||+w.style.zIndex>+top.style.zIndex))top=w});
      appName.textContent=top?top.getAttribute('data-title'):'Portfolio';
      wins.forEach(function(w){if(w)w.classList.toggle('is-front',w===top)});
      note.classList.toggle('is-away',!!top);
    }
    function bring(w){w.style.zIndex=++zc;frontTitle()}
    function build(i){
      var it=items[i],w=el('div','mb-win');
      w.setAttribute('role','dialog');w.setAttribute('aria-modal','false');w.setAttribute('data-title',it.title);
      w.id='mbWin'+i;w.setAttribute('aria-labelledby','mbWinT'+i);
      w.style.setProperty('--off',((count++)%3)*24+'px');
      var tb=el('div','mb-tb'),lights=el('div','mb-lights');
      var c=el('button','mb-lt mb-close');c.type='button';c.setAttribute('aria-label','Close '+it.title);
      var m=el('button','mb-lt mb-min');m.type='button';m.setAttribute('aria-label','Minimize '+it.title);
      var z=el('button','mb-lt mb-zoom');z.type='button';z.setAttribute('aria-label','Zoom '+it.title);
      lights.appendChild(c);lights.appendChild(m);lights.appendChild(z);tb.appendChild(lights);
      var tt=el('h3','mb-wt',it.title);tt.id='mbWinT'+i;tt.tabIndex=-1;tb.appendChild(tt);w.appendChild(tb);
      var body=el('div','mb-body'),pic=el('div','mb-pic');
      if(it.src){var im=document.createElement('img');im.alt='';im.src=it.src;im.addEventListener('error',function(){pic.innerHTML='';pic.appendChild(el('span','mb-ph',it.title))});pic.appendChild(im)}else pic.appendChild(el('span','mb-ph',it.title));
      body.appendChild(pic);
      var info=el('div','mb-info');
      var tg=el('div','mb-tags');it.tags.forEach(function(x){tg.appendChild(el('span','mb-tag',x))});if(it.tags.length)info.appendChild(tg);
      info.appendChild(el('p','mb-desc',it.desc));
      var facts=[['Role',it.role],['Timeline',it.time],['Result',it.result]].filter(function(f){return f[1]});
      if(facts.length){var dl=el('dl','mb-facts');facts.forEach(function(f){dl.appendChild(el('dt','',f[0]));dl.appendChild(el('dd','',f[1]))});info.appendChild(dl)}
      var cta=el('a','mb-cta','View case study →');cta.href=it.href;cta.setAttribute('aria-label','View case study: '+it.title);info.appendChild(cta);
      body.appendChild(info);w.appendChild(body);
      w.addEventListener('pointerdown',function(){if(!w.classList.contains('is-front'))bring(w)});
      c.addEventListener('click',function(){closeWin(i)});
      m.addEventListener('click',function(){minWin(i)});
      z.addEventListener('click',function(){w.classList.toggle('is-max')});
      w.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();closeWin(i,true)}});
      w.hidden=true;screen.appendChild(w);wins[i]=w;return w;
    }
    function originFrom(i,w){
      var ib=icons[i].getBoundingClientRect(),wb=w.getBoundingClientRect();
      w.style.transformOrigin=(ib.left+ib.width/2-wb.left)+'px '+(ib.top+ib.height/2-wb.top)+'px';
    }
    function animate(w,cls,done){
      if(reduce.matches){done&&done();return}
      w.classList.add(cls);
      var end=function(){w.removeEventListener('animationend',end);w.classList.remove(cls);done&&done()};
      w.addEventListener('animationend',end);
    }
    function launch(i){
      var b=icons[i],w=wins[i]||build(i);
      if(!w.hidden){bring(w);w.querySelector('.mb-wt').focus({preventScroll:true});return}
      var wasMin=w.getAttribute('data-min')==='1';
      var go=function(){
        w.hidden=false;w.removeAttribute('data-min');bring(w);b.setAttribute('aria-expanded','true');b.parentNode.classList.add('run');
        originFrom(i,w);animate(w,'opening');
        w.querySelector('.mb-wt').focus({preventScroll:true});
      };
      if(reduce.matches||!fine.matches&&false){go();return}
      b.classList.add('bounce');
      setTimeout(function(){b.classList.remove('bounce');go()},wasMin?0:420);
    }
    function minWin(i){
      var w=wins[i];originFrom(i,w);
      animate(w,'closing',function(){w.hidden=true;w.setAttribute('data-min','1');icons[i].setAttribute('aria-expanded','false');frontTitle();icons[i].focus({preventScroll:true})});
    }
    function closeWin(i,viaKey){
      var w=wins[i];originFrom(i,w);
      animate(w,'closing',function(){
        w.hidden=true;w.removeAttribute('data-min');w.classList.remove('is-max');
        icons[i].setAttribute('aria-expanded','false');icons[i].parentNode.classList.remove('run');
        frontTitle();icons[i].focus({preventScroll:true});
      });
    }
  
    /* ── show the wall instead ── */
    var extra=el('div','fs-extra');
    var toggle=el('button','fs-link','Show all as a wall');toggle.type='button';toggle.setAttribute('aria-pressed','false');extra.appendChild(toggle);
    wall.parentNode.insertBefore(root,wall);wall.parentNode.insertBefore(extra,wall);
    wall.hidden=true;
    toggle.addEventListener('click',function(){
      var spread=toggle.getAttribute('aria-pressed')!=='true';
      toggle.setAttribute('aria-pressed',spread?'true':'false');
      root.hidden=spread;wall.hidden=!spread;
      if(spread)[].forEach.call(wall.querySelectorAll('.rv'),function(x){x.classList.add('show')});
    });
  })();