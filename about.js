/* About desk: each object opens a short note in a native <dialog>
   (focus trap, Esc, backdrop and focus-return come from the browser). */
   (function(){
    document.documentElement.classList.add('ab-js');
    var dlg=document.getElementById('abDlg'); if(!dlg) return;
    var $=function(id){return document.getElementById(id)};
    var card=$('abCard');
    /* the desk's wooden top runs off the right edge of the screen: measure how far that is */
    (function(){
      var vis=document.querySelector('.about-visual'); if(!vis) return;
      function bleed(){
        var r=vis.getBoundingClientRect();
        vis.style.setProperty('--bleed',Math.max(0,document.documentElement.clientWidth-r.right)+'px');
      }
      bleed();window.addEventListener('resize',bleed);window.addEventListener('load',bleed);
      if(window.ResizeObserver) new ResizeObserver(bleed).observe(document.documentElement);
    })();
  
    $('abImg').addEventListener('error',function(){this.hidden=true});
    function open(btn){
      $('abKick').textContent=btn.dataset.kick||'';
      $('abTitle').textContent=btn.dataset.title||'';
      $('abText').textContent=btn.dataset.text||'';
      $('abEmoji').textContent=btn.dataset.emoji||'';
      var img=$('abImg');
      if(btn.dataset.img){img.src=btn.dataset.img;img.alt=btn.dataset.alt||'';img.hidden=false}else{img.hidden=true;img.removeAttribute('src');img.alt=''}
      card.style.setProperty('--nc',btn.dataset.color||'#fef9a8');
      if(typeof dlg.showModal==='function') dlg.showModal(); else dlg.setAttribute('open','');
    }
    document.querySelectorAll('.desk .ob').forEach(function(b){b.addEventListener('click',function(){open(b)})});
    $('abClose').addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){ if(e.target===dlg) dlg.close(); });
  })();