/* Say hello postcard: flip, validate, fold into an envelope, slide away. */
(function(){
  var root=document.documentElement; root.classList.add('pc-js');
  var form=document.getElementById('pcForm'); if(!form) return;
  var $=function(id){return document.getElementById(id)};
  var stage=$('pcStage'),card=$('pcCard'),front=$('pcFront'),back=$('pcBack');
  var flipBtn=$('pcFlip'),backBtn=$('pcBackBtn'),sendBtn=$('pcSend'),again=$('pcAgain');
  var name=$('pcName'),email=$('pcEmail'),msg=$('pcMsg'),errBox=$('pcError'),status=$('pcStatus');
  var done=$('pcDone'),doneHead=$('pcDoneHead'),doneText=$('pcDoneText'),mailBtn=$('pcMailBtn');
  var endpoint=(form.getAttribute('data-endpoint')||'').trim();
  var mailTo=form.getAttribute('data-mailto')||'';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var busy=false,timers=[];
  front.inert=false;

  function size(){
    if(busy) return;
    var cw=card.offsetWidth,ch=card.offsetHeight; if(!cw||!ch) return;
    var ew=Math.min(cw*.9,440),eh=ew*.66;
    var s=Math.min(ew*.88/cw,eh*.78/ch);
    stage.style.setProperty('--ew',ew+'px');stage.style.setProperty('--eh',eh+'px');
    stage.style.setProperty('--s',s);stage.style.setProperty('--dy',(-eh*.4)+'px');
  }
  size(); window.addEventListener('resize',size);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(size);

  function say(t){status.textContent='';setTimeout(function(){status.textContent=t},30)}
  function setFlip(on,focusAfter){
    stage.classList.toggle('is-back',on);
    back.inert=!on; front.inert=on;
    if(focusAfter){ (on?msg:flipBtn).focus({preventScroll:true}); }
  }
  flipBtn.addEventListener('click',function(){setFlip(true,true)});
  front.addEventListener('click',function(e){ if(e.target===flipBtn) return; setFlip(true,true) });
  backBtn.addEventListener('click',function(){setFlip(false,true)});

  function fieldErr(input,text){
    var e=$(input.id+'Err'); if(!e) return;
    e.textContent=text||''; e.hidden=!text;
    if(text) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
  }
  function validate(){
    var bad=[];
    var n=name.value.trim(),m=msg.value.trim(),em=email.value.trim();
    fieldErr(name,n?'':'Please add your name.'); if(!n) bad.push(name);
    var okEmail=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
    fieldErr(email,okEmail?'':(em?'That email doesn’t look right.':'Please add your email so I can reply.')); if(!okEmail) bad.push(email);
    fieldErr(msg,m?'':'Please write a little note.'); if(!m) bad.push(msg);
    return bad;
  }
  msg.addEventListener('keydown',function(e){ if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){ e.preventDefault(); form.requestSubmit(); } });
  name.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); email.focus(); } });
  [name,email,msg].forEach(function(i){i.addEventListener('input',function(){ if(i.getAttribute('aria-invalid')) fieldErr(i,'') })});

  function later(fn,ms){timers.push(setTimeout(fn,ms))}
  function play(cb){
    if(reduce.matches){ stage.classList.add('no-anim','step1','step2','step3','step4','is-away'); later(cb,150); return; }
    stage.classList.add('step1'); later(function(){stage.classList.add('step2')},750);
    later(function(){stage.classList.add('step3')},1450);
    later(function(){stage.classList.add('step4')},2000);
    later(function(){stage.classList.add('is-away')},2500);
    later(cb,3400);
  }
  function showDone(mode,who){
    stage.classList.add('is-done'); card.inert=true;
    if(mode==='mail'){
      doneHead.textContent='Almost there! ✉️';
      doneText.textContent='Your email app is opening with everything filled in. Just press send. If nothing opens, use the button below.';
      mailBtn.hidden=false;
      setTimeout(function(){ window.location.href=mailBtn.href; },700);
    } else {
      doneHead.textContent='Sent! 💌';
      doneText.textContent='Thanks'+(who?', '+who:'')+'. Your postcard is on its way and I’ll write back soon.';
      mailBtn.hidden=true;
    }
    say(doneHead.textContent+' '+doneText.textContent);
    doneHead.focus({preventScroll:true});
    busy=false;
  }
  function mailtoHref(){
    var body=msg.value.trim()+'\n\nFrom: '+name.value.trim()+' <'+email.value.trim()+'>';
    return 'mailto:'+mailTo+'?subject='+encodeURIComponent('Postcard from '+name.value.trim())+'&body='+encodeURIComponent(body);
  }
  function fail(text){
    busy=false; sendBtn.disabled=false; sendBtn.textContent='Send postcard ♥';
    errBox.hidden=false; errBox.innerHTML='';
    errBox.appendChild(document.createTextNode(text+' '));
    var a=document.createElement('a'); a.href=mailtoHref(); a.textContent='Email me instead'; a.className='pc-link'; errBox.appendChild(a);
    sendBtn.focus({preventScroll:true});
  }

  form.addEventListener('submit',function(e){
    e.preventDefault(); if(busy) return;
    errBox.hidden=true;
    var bad=validate();
    if(bad.length){ bad[0].focus(); say('Please fix '+bad.length+' field'+(bad.length>1?'s':'')+' on the postcard.'); return; }
    var who=name.value.trim().split(/\s+/)[0];
    var hp=form.elements.website; 
    busy=true; sendBtn.disabled=true; sendBtn.textContent='Sending…'; size();
    if(hp&&hp.value){ play(function(){showDone('ok',who)}); return; } /* bot: look successful, send nothing */
    if(!endpoint){
      mailBtn.href=mailtoHref(); say('Folding your postcard into an envelope.');
      card.inert=true; play(function(){showDone('mail',who)}); return;
    }
    say('Sending your postcard.');
    fetch(endpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}})
      .then(function(r){ if(!r.ok) throw new Error(r.status); card.inert=true; play(function(){showDone('ok',who)}); })
      .catch(function(){ fail('Hmm, that didn’t go through.'); });
  });

  again.addEventListener('click',function(){
    timers.forEach(clearTimeout); timers=[];
    form.reset(); [name,email,msg].forEach(function(i){fieldErr(i,'')});
    stage.classList.remove('step1','step2','step3','step4','is-away','is-done','is-back','no-anim');
    card.inert=false; setFlip(false,false);
    sendBtn.disabled=false; sendBtn.textContent='Send postcard ♥'; errBox.hidden=true; mailBtn.hidden=true;
    busy=false; size(); flipBtn.focus({preventScroll:true}); say('Fresh postcard ready.');
  });
})();