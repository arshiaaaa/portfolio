/* Work: every project is a DVD case on a shelf. Click one to see the disc and the details in a dialog.
   Built from the polaroid wall's own markup, so without JS the wall stays as-is.
 */
   (function(){
    var wall=document.querySelector('#work .wall'); if(!wall) return;
    var items=[].slice.call(wall.children).map(function(li){
      var a=li.querySelector('a.pola'); if(!a) return null;
      var img=a.querySelector('img'),t=a.querySelector('.pola-title'),d=a.querySelector('.pola-desc');
      return {href:a.getAttribute('href')||'',src:img?img.getAttribute('src'):'',title:t?t.textContent:'',desc:d?d.textContent:'',
        tags:[].map.call(a.querySelectorAll('.pola-tag'),function(x){return x.textContent}),
        pc:(getComputedStyle(li).getPropertyValue('--pc')||'').trim()||'#d4a9fe'};
    }).filter(Boolean);
    if(items.length<2||typeof HTMLDialogElement==='undefined') return;
  
    var tilts=[-1.2,.8,-.6,1.1,-.9,.6,-1];
    function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
    function paint(node,i){node.style.setProperty('--pc',items[i].pc)}
    function art(box,it,phCls){
      var fb=function(){box.innerHTML='';box.appendChild(el('span',phCls,it.title))};
      if(it.src){var im=document.createElement('img');im.alt='';im.src=it.src;im.addEventListener('error',fb);box.appendChild(im)}else fb();
    }
    function disc(it){
      var d=el('span','dv-disc'),s=el('span','dv-spin'),l=el('span','dv-label');d.setAttribute('aria-hidden','true');
      art(l,it,'dv-lph');s.appendChild(l);d.appendChild(s);return d;
    }
    function box(it,i,n){
      var b=el('span','dv-box');
      var sp=el('span','dv-spine');sp.appendChild(el('b','',it.title));b.appendChild(sp);
      var fr=el('span','dv-front');
      fr.appendChild(el('span','dv-strip','Project '+('0'+(i+1)).slice(-2)));
      var a=el('span','dv-art');art(a,it,'dv-ph');fr.appendChild(a);
      fr.appendChild(el('span','dv-cap',it.title));
      b.appendChild(fr);b.appendChild(el('span','dv-sheen'));
      return b;
    }
  
    /* ── the shelf ── */
    var root=el('div','dv');
    root.appendChild(el('p','dv-hint','Pick a disc to see what’s on it.'));
    var shelf=el('ul','dv-shelf');shelf.setAttribute('aria-label','Selected projects, as DVDs on a shelf');
    var cases=[];
    items.forEach(function(it,i){
      var li=el('li','dv-slot'),b=el('button','dv-case');b.type='button';paint(b,i);
      b.style.setProperty('--t',tilts[i%tilts.length]+'deg');
      b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','Open '+it.title);
      var dd=disc(it);b.appendChild(dd);
      var bx=box(it,i);bx.setAttribute('aria-hidden','true');b.appendChild(bx);
      li.appendChild(b);shelf.appendChild(li);cases.push(b);
      b.addEventListener('click',function(){openAt(i,b)});
    });
    root.appendChild(shelf);
  
    /* ── the dialog ── */
    var dlg=el('dialog','dv-dlg'),card=el('div','dv-card');
    dlg.setAttribute('aria-labelledby','dvTitle');
    var close=el('button','dv-close','Close');close.type='button';close.setAttribute('aria-label','Close project');
    var stage=el('div','dv-stage'),info=el('div','dv-info');
    var nav=el('div','dv-nav'),prev=el('button','dv-step','← Previous'),next=el('button','dv-step','Next →');
    prev.type=next.type='button';nav.appendChild(prev);nav.appendChild(next);
    card.appendChild(close);card.appendChild(stage);card.appendChild(info);dlg.appendChild(card);
    var cur=0,opener=null;
  
    function render(i){
      cur=i;var it=items[i];paint(card,i);
      stage.innerHTML='';
      var big=el('div','dv-big');big.appendChild(disc(it));
      var bx=box(it,i);bx.setAttribute('aria-hidden','true');big.appendChild(bx);stage.appendChild(big);
      info.innerHTML='';
      var tg=el('div','dv-tags');it.tags.forEach(function(t){tg.appendChild(el('span','dv-tag',t))});if(it.tags.length)info.appendChild(tg);
      var h=el('h3','dv-title',it.title);h.id='dvTitle';info.appendChild(h);
      info.appendChild(el('p','dv-desc',it.desc));
      var cta=el('a','dv-cta','View case study →');cta.href=it.href;cta.setAttribute('aria-label','View case study: '+it.title);info.appendChild(cta);
      prev.setAttribute('aria-label','Previous project: '+items[(i-1+items.length)%items.length].title);
      next.setAttribute('aria-label','Next project: '+items[(i+1)%items.length].title);
      info.appendChild(nav);
      card.classList.remove('swap');void card.offsetWidth;card.classList.add('swap');
    }
    function openAt(i,from){opener=from||cases[i];render(i);if(!dlg.open)dlg.showModal()}
    prev.addEventListener('click',function(){render((cur-1+items.length)%items.length)});
    next.addEventListener('click',function(){render((cur+1)%items.length)});
    close.addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.addEventListener('close',function(){var t=cases[cur]||opener;if(t)t.focus({preventScroll:true})});
    document.body.appendChild(dlg);
  
  
    /* match each case to its cover: sample the image's dominant colour (works when the image is same-origin, i.e. on your site);
       otherwise the project colour from the wall (--pc) is used */
    function sample(i){
      var it=items[i]; if(!it.src) return;
      var im=new Image(); im.onload=function(){
        try{
          var c=document.createElement('canvas'),n=28;c.width=c.height=n;var x=c.getContext('2d');x.drawImage(im,0,0,n,n);
          var d=x.getImageData(0,0,n,n).data,r=0,g=0,b=0,w=0;
          for(var k=0;k<d.length;k+=4){
            if(d[k+3]<200) continue;
            var R=d[k]/255,G=d[k+1]/255,B=d[k+2]/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));
            if(l<.12||l>.92) continue;
            var wt=.05+s*s; r+=R*wt;g+=G*wt;b+=B*wt;w+=wt;
          }
          if(!w) return;
          var hex='#'+[r,g,b].map(function(v){return ('0'+Math.round(v/w*255).toString(16)).slice(-2)}).join('');
          it.pc=hex;cases[i].style.setProperty('--pc',hex);
          if(dlg.open&&cur===i) card.style.setProperty('--pc',hex);
        }catch(e){}
      };
      im.src=it.src;
    }
    items.forEach(function(_,i){sample(i)});
  
    wall.parentNode.insertBefore(root,wall);
    wall.hidden=true;
  })();