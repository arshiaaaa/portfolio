/* Capabilities toolbox: three drawers. Turns each drawer face into a real button (aria-expanded). Without JS every drawer stays open. */
(function(){
    var box=document.getElementById('toolbox'); if(!box) return;
    document.documentElement.classList.add('tb-js');
    var drawers=[].slice.call(box.querySelectorAll('.dr'));
    drawers.forEach(function(d,i){
      var h=d.querySelector('.dr-h'),face=h.querySelector('.dr-face'),tray=d.querySelector('.dr-tray');
      var btn=document.createElement('button'); btn.type='button'; btn.className='dr-face';
      while(face.firstChild) btn.appendChild(face.firstChild);
      h.replaceChild(btn,face);
      tray.id='drTray'+i; btn.id='drBtn'+i; btn.setAttribute('aria-controls',tray.id);
      tray.setAttribute('role','region'); tray.setAttribute('aria-labelledby',btn.id);
      set(d,i===0);
      btn.addEventListener('click',function(){ set(d,btn.getAttribute('aria-expanded')!=='true'); });
    });
    function set(d,open){
      d.querySelector('.dr-face').setAttribute('aria-expanded',open?'true':'false');
      d.classList.toggle('is-open',open);
      d.querySelector('.dr-tray').inert=!open;
    }
    box.addEventListener('keydown',function(e){
      var t=e.target; if(!t.classList||!t.classList.contains('dr-face')) return;
      var btns=drawers.map(function(d){return d.querySelector('.dr-face')}),i=btns.indexOf(t),n=-1;
      if(e.key==='ArrowDown') n=(i+1)%btns.length; else if(e.key==='ArrowUp') n=(i-1+btns.length)%btns.length;
      else if(e.key==='Home') n=0; else if(e.key==='End') n=btns.length-1;
      if(n>-1){ e.preventDefault(); btns[n].focus(); }
    });
  })();