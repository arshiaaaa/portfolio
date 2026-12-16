(function(){
    var t=document.getElementById('ftTime'); if(!t) return;
    function tick(){
      try{t.textContent=new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto'}).format(new Date());}
      catch(e){t.parentNode.style.display='none';}
    }
    tick(); setInterval(tick,30000);
    var w=document.querySelector('.ft-word');
    if(w) w.addEventListener('mousemove',function(e){var r=w.getBoundingClientRect();w.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');});
    var hb=document.getElementById('ftHeart');
    if(hb) hb.addEventListener('click',function(){
      var r=hb.getBoundingClientRect(),em=['💖','💗','💕','🩷','💞'];
      for(var i=0;i<9;i++){
        var s=document.createElement('span');s.className='ft-fly';s.setAttribute('aria-hidden','true');
        s.textContent=em[Math.floor(Math.random()*em.length)];
        s.style.left=(r.left+r.width/2-10)+'px';s.style.top=(r.top)+'px';
        s.style.setProperty('--dx',(Math.random()*160-80).toFixed(0)+'px');
        s.style.setProperty('--r',(Math.random()*50-25).toFixed(0)+'deg');
        s.style.setProperty('--s',(16+Math.random()*16).toFixed(0)+'px');
        s.style.setProperty('--t',(1.2+Math.random()*.9).toFixed(2)+'s');
        s.style.animationDelay=(i*60)+'ms';
        document.body.appendChild(s);
        s.addEventListener('animationend',function(){this.remove();});
      }
    });
  })();