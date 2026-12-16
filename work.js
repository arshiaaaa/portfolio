/* Work: the polaroid wall becomes a film strip of slides plus a projector screen (built from the wall's own markup).
   Without JS the wall stays as-is. "Show all as a wall" brings it back.
   Optional per-project facts live on the wall's <li> as data-role, data-time and data-result. */
   (function(){
    var wall=document.querySelector('#work .wall'); if(!wall) return;
    var items=[].slice.call(wall.children).map(function(li){
      var a=li.querySelector('a.pola'); if(!a) return null;
      var img=a.querySelector('img'),t=a.querySelector('.pola-title'),d=a.querySelector('.pola-desc');
      return {cls:(li.className.match(/pc-\w+/)||[''])[0],href:a.getAttribute('href')||'',
        src:img?img.getAttribute('src'):'',title:t?t.textContent:'',desc:d?d.textContent:'',
        tags:[].map.call(a.querySelectorAll('.pola-tag'),function(x){return x.textContent}),
        role:li.getAttribute('data-role')||'',time:li.getAttribute('data-time')||'',result:li.getAttribute('data-result')||''};
    }).filter(Boolean);
    if(items.length<2) return;
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
    function picture(box,it,phCls){
      var fb=function(){box.innerHTML='';box.appendChild(el('span',phCls,it.title))};
      if(it.src){var im=document.createElement('img');im.alt='';im.src=it.src;im.addEventListener('error',fb);box.appendChild(im)}else fb();
    }
  
    var root=el('div','fs');
    var wrap=el('div','fs-stripwrap'),strip=el('div','fs-strip'),reel=el('div','fs-reel');
    reel.setAttribute('role','tablist');reel.setAttribute('aria-label','Selected projects, as slides on a film strip');
    strip.appendChild(reel);wrap.appendChild(strip);
    var L=el('button','fs-arrow l','←'),R=el('button','fs-arrow r','→');
    L.type=R.type='button';L.setAttribute('aria-label','Scroll the film strip left');R.setAttribute('aria-label','Scroll the film strip right');
    wrap.appendChild(L);wrap.appendChild(R);root.appendChild(wrap);
  
    var screen=el('div','fs-screen'),slide=el('div','fs-slide');
    slide.id='fsPanel';slide.setAttribute('role','tabpanel');slide.tabIndex=-1;screen.appendChild(slide);root.appendChild(screen);
  
    var frames=[],cur=0;
    items.forEach(function(it,i){
      var f=el('button','fs-frame '+it.cls);f.type='button';f.id='fst'+i;f.setAttribute('role','tab');f.setAttribute('aria-controls','fsPanel');
      var im=el('span','fs-img');picture(im,it,'fs-ph');f.appendChild(im);
      var cap=el('span','fs-cap');var n=el('b','',('0'+(i+1)).slice(-2));n.setAttribute('aria-hidden','true');cap.appendChild(n);cap.appendChild(el('span','',it.title));f.appendChild(cap);
      reel.appendChild(f);frames.push(f);
      f.addEventListener('click',function(){select(i,false,true)});
    });
  
    function show(it,animate){
      slide.innerHTML='';slide.className='fs-slide '+it.cls;
      var big=el('div','fs-big');picture(big,it,'fs-bigph');slide.appendChild(big);
      var info=el('div','fs-info');
      var left=el('div');left.appendChild(el('h3','fs-title',it.title));
      var tg=el('div','fs-tags');it.tags.forEach(function(t){tg.appendChild(el('span','fs-tag',t))});left.appendChild(tg);
      left.appendChild(el('p','fs-desc',it.desc));info.appendChild(left);
      var side=el('div','fs-side');
      var facts=[['Role',it.role],['Timeline',it.time],['Result',it.result]].filter(function(f){return f[1]});
      if(facts.length){var dl=el('dl','fs-facts');facts.forEach(function(f){dl.appendChild(el('dt','',f[0]));dl.appendChild(el('dd','',f[1]))});side.appendChild(dl)}
      var cta=el('a','fs-cta','View case study');cta.href=it.href;cta.setAttribute('aria-label','View case study: '+it.title);side.appendChild(cta);
      info.appendChild(side);slide.appendChild(info);
      if(animate&&!reduce.matches){void slide.offsetWidth;slide.classList.add('on')}
    }
    function select(i,focus,animate){
      cur=i;
      frames.forEach(function(f,k){var on=k===i;f.setAttribute('aria-selected',on?'true':'false');f.tabIndex=on?0:-1});
      slide.setAttribute('aria-labelledby','fst'+i);
      screen.className='fs-screen '+items[i].cls;
      show(items[i],animate);
      frames[i].scrollIntoView({block:'nearest',inline:'center',behavior:reduce.matches?'auto':'smooth'});
      if(focus)frames[i].focus({preventScroll:true});
    }
    reel.addEventListener('keydown',function(e){
      var n=items.length,k=e.key,to=null;
      if(k==='ArrowRight')to=(cur+1)%n;else if(k==='ArrowLeft')to=(cur-1+n)%n;else if(k==='Home')to=0;else if(k==='End')to=n-1;
      if(to!==null){e.preventDefault();select(to,true,true)}
    });
    function arrows(){L.disabled=strip.scrollLeft<4;R.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-4}
    L.addEventListener('click',function(){strip.scrollBy({left:-strip.clientWidth*.8,behavior:reduce.matches?'auto':'smooth'})});
    R.addEventListener('click',function(){strip.scrollBy({left:strip.clientWidth*.8,behavior:reduce.matches?'auto':'smooth'})});
    strip.addEventListener('scroll',arrows,{passive:true});window.addEventListener('resize',arrows);
  
    var extra=el('div','fs-extra');
    var toggle=el('button','fs-link','Show all as a wall');toggle.type='button';toggle.setAttribute('aria-pressed','false');extra.appendChild(toggle);
    wall.parentNode.insertBefore(root,wall);wall.parentNode.insertBefore(extra,wall);
    wall.hidden=true;
    toggle.addEventListener('click',function(){
      var spread=toggle.getAttribute('aria-pressed')!=='true';
      toggle.setAttribute('aria-pressed',spread?'true':'false');
      root.hidden=spread;wall.hidden=!spread;
      if(spread)[].forEach.call(wall.querySelectorAll('.rv'),function(x){x.classList.add('show')});
      else arrows();
    });
    select(0,false,false);arrows();
  })();