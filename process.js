/* Process: a curvy road with a pastel car parked at each step, and one more cruising along it.
   Built from the existing #steps list, so without JS the five cards still read in order. All drawing is decorative (aria-hidden). */
   (function(){
    var steps=document.getElementById('steps'); if(!steps) return;
    var lis=[].slice.call(steps.children).filter(function(c){return c.classList.contains('step')}); if(lis.length<2) return;
    var NS='http://www.w3.org/2000/svg',overlay=null,raf=0,drive=0,visible=true;
    var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    var kinds=['sedan','van','sporty','sedan','van'];
    function n(tag,attrs){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);return e}
  
    /* a little top-down car facing right, centred on 0,0 */
    function car(color,kind){
      var g=n('g',{}),dk='#1f1f26';
      var L=kind==='van'?27:kind==='sporty'?25:23,W=kind==='van'?12:kind==='sporty'?10:11;
      [[-L*.62,-W-2],[L*.3,-W-2],[-L*.62,W-2],[L*.3,W-2]].forEach(function(p){g.appendChild(n('rect',{x:p[0],y:p[1],width:9,height:4,rx:1.6,fill:dk}))});
      if(kind==='sporty') g.appendChild(n('path',{d:'M-25,-10 H11 Q24,-9 26,0 Q24,9 11,10 H-25 Q-28,0 -25,-10Z',fill:color,stroke:dk,'stroke-width':1.6,'stroke-linejoin':'round'}));
      else g.appendChild(n('rect',{x:-L,y:-W,width:L*2,height:W*2,rx:kind==='van'?7:9,fill:color,stroke:dk,'stroke-width':1.6}));
      if(kind==='van') g.appendChild(n('rect',{x:-L+3,y:-W+3,width:L*2-14,height:W*2-6,rx:4,fill:'rgba(255,255,255,.45)'}));
      else if(kind==='sporty') g.appendChild(n('rect',{x:-24,y:-2,width:46,height:4,fill:'rgba(255,255,255,.55)'}));
      else g.appendChild(n('rect',{x:-9,y:-8,width:17,height:16,rx:5,fill:'rgba(255,255,255,.45)'}));
      var wx=kind==='van'?L-14:kind==='sporty'?8:8;
      g.appendChild(n('path',{d:'M'+wx+',-7 L'+(wx+6)+',-5.5 L'+(wx+6)+',5.5 L'+wx+',7Z',fill:'#2b3140','fill-opacity':.85}));
      g.appendChild(n('path',{d:'M'+(-L+4)+',-6 L'+(-L+1)+',-5 L'+(-L+1)+',5 L'+(-L+4)+',6Z',fill:'#2b3140','fill-opacity':.7}));
      [-6.5,6.5].forEach(function(y){g.appendChild(n('circle',{cx:L-2,cy:y,r:2.2,fill:'#fff6b0'}));g.appendChild(n('rect',{x:-L,y:y-2,width:2,height:4,fill:'#ff6b8a'}))});
      return g;
    }
    function rand(seed){var s=seed;return function(){s=(s*9301+49297)%233280;return s/233280}}
    function dpath(pts,dx){return pts.map(function(p,i){return (i?'L':'M')+(p[0]+dx).toFixed(1)+','+p[1].toFixed(1)}).join('')}
  
    function build(){
      var inner=steps.closest('.process-inner')||steps.parentNode;
      var W=steps.offsetWidth,H=steps.offsetHeight; if(!W||!H) return;
      var off=parseFloat(getComputedStyle(inner).paddingLeft)||0;
      var desktop=window.matchMedia('(min-width:1001px)').matches;
      steps.classList.add('road-on');
      if(overlay) overlay.remove();
      overlay=document.createElement('div');overlay.className='rd';overlay.setAttribute('aria-hidden','true');
      overlay.style.left=-off+'px';overlay.style.width=(W+2*off)+'px';overlay.style.height=H+'px';
      var sr=steps.getBoundingClientRect();
      var rects=lis.map(function(li){var r=li.getBoundingClientRect();return {l:r.left-sr.left,r:r.right-sr.left,t:r.top-sr.top,b:r.bottom-sr.top}});
      var pts=[],stops=[],roadW=desktop?72:56,lane=roadW*.28,sc=desktop?1.2:1.0;
  
      if(desktop){
        var top=rects.slice(0,3),bot=rects.slice(3);
        var yTopBottom=Math.max.apply(null,top.map(function(r){return r.b})),yBotTop=Math.min.apply(null,bot.map(function(r){return r.t}));
        var mid=(yTopBottom+yBotTop)/2,half=(yBotTop-yTopBottom)/2,leg=Math.min(52,half-roadW/2-26),y1=mid-leg,y2=mid+leg,xL=-off+4,xR=W+4;
        var amp=Math.min(15,leg*.4),lam=360;
        function wave(x,x0,x1,ph){var tp=Math.min(1,(x-x0)/90,(x1-x)/90);return amp*Math.sin((x-x0)/lam*Math.PI*2)*Math.max(0,tp)}
        var x;
        for(x=xL;x<=xR;x+=8) pts.push([x,y1+wave(x,xL,xR,0)]);
        var cx=xR,r=leg; /* U-turn on the right */
        for(var a=-Math.PI/2;a<=Math.PI/2;a+=Math.PI/24) pts.push([cx+Math.cos(a)*r*1.1,mid+Math.sin(a)*r]);
        for(x=xR;x>=xL;x-=8) pts.push([x,y2+wave(x,xL,xR,0)]);
        lis.forEach(function(li,i){
          var rc=rects[i],px=(rc.l+rc.r)/2,up=i<3;
          stops.push({x:px,leg:up?1:2,card:rc,up:up});
        });
      } else {
        var xc=24,ampm=9;
        for(var y=-30;y<=H+30;y+=8) pts.push([xc+ampm*Math.sin(y/78),y]);
        lis.forEach(function(li,i){var rc=rects[i];stops.push({y:rc.t+38,card:rc,mobile:true})});
      }
  
      /* drawing */
      var svg=n('svg',{width:W+2*off,height:H,viewBox:(-off)+' 0 '+(W+2*off)+' '+H});
      var d=dpath(pts,0);
      var defs=n('defs',{}),mk=n('linearGradient',{id:'rdFade',x1:0,x2:1,y1:0,y2:0});
      svg.appendChild(defs);
      /* scenery first, so the road sits over it */
      var rnd=rand(7),trees=n('g',{}),tries=0,placed=0,want=desktop?26:14;
      function farFromRoad(x,y,m){for(var i=0;i<pts.length;i+=2){var dx=pts[i][0]-x,dy=pts[i][1]-y;if(dx*dx+dy*dy<m*m)return false}return true}
      function inCard(x,y,m){return rects.some(function(r){return x>r.l-m&&x<r.r+m&&y>r.t-m&&y<r.b+m})}
      while(placed<want&&tries<900){
        tries++;var tx=(desktop?-off+30:-off+8)+rnd()*(W+2*off-(desktop?60:16)),ty=rnd()*H,rr=7+rnd()*7;
        if(!farFromRoad(tx,ty,roadW/2+rr+12)||inCard(tx,ty,rr+10)) continue;
        placed++;var c=['#a6e3b4','#caf291','#8fd9b6','#b4ecff'][Math.floor(rnd()*4)];
        trees.appendChild(n('circle',{cx:tx,cy:ty+3,r:rr,fill:'rgba(0,0,0,.25)'}));
        trees.appendChild(n('circle',{cx:tx,cy:ty,r:rr,fill:c}));
        trees.appendChild(n('circle',{cx:tx-rr*.3,cy:ty-rr*.3,r:rr*.35,fill:'rgba(255,255,255,.45)'}));
      }
      svg.appendChild(trees);
      svg.appendChild(n('path',{d:d,fill:'none',stroke:'#4b4b5c','stroke-width':roadW+8,'stroke-linecap':'round','stroke-linejoin':'round'}));
      svg.appendChild(n('path',{d:d,fill:'none',stroke:'#2f2f3a','stroke-width':roadW,'stroke-linecap':'round','stroke-linejoin':'round'}));
      svg.appendChild(n('path',{d:d,fill:'none',stroke:'#fef9a8','stroke-width':3,'stroke-dasharray':'14 12','stroke-linecap':'butt','stroke-opacity':.85}));
  
      /* parked cars + a dashed link to each card */
      function nearest(px,py,legSel){var best=0,bd=1e9;for(var i=0;i<pts.length;i++){var dx=pts[i][0]-px,dy=pts[i][1]-py,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=i}}return best}
      lis.forEach(function(li,i){
        var s=stops[i],color=(li.style.getPropertyValue('--c')||'#fab3db').trim(),k,px,py,ang,tx,ty,nx,ny;
        if(s.mobile){ k=nearest(xc,s.y); } else { k=-1;var want_y=s.leg===1?y1:y2,bd=1e9;pts.forEach(function(p,j){if(Math.abs(p[1]-want_y)<roadW&&Math.abs(p[0]-s.x)<bd){bd=Math.abs(p[0]-s.x);k=j}}) }
        var a0=pts[Math.max(0,k-1)],a1=pts[Math.min(pts.length-1,k+1)];
        tx=a1[0]-a0[0];ty=a1[1]-a0[1];var len=Math.hypot(tx,ty)||1;tx/=len;ty/=len;
        nx=-ty;ny=tx;                        /* normal */
        var sign=s.mobile?-1:-1; /* toward the card: up for the top row, down for the bottom row, right on phones */
        if(s.mobile) sign=-1;
        var p=pts[k];px=p[0]+nx*lane*(s.mobile?-1:sign);py=p[1]+ny*lane*(s.mobile?-1:sign);
        ang=Math.atan2(ty,tx)*180/Math.PI;
        /* link line from the car to the card edge */
        var lx0,ly0,lx1,ly1;
        if(s.mobile){lx0=px+20;ly0=py;lx1=s.card.l;ly1=py}
        else if(s.up){lx0=px;ly0=py-19;lx1=px;ly1=s.card.b}
        else{lx0=px;ly0=py+19;lx1=px;ly1=s.card.t}
        svg.appendChild(n('line',{x1:lx0,y1:ly0,x2:lx1,y2:ly1,stroke:color,'stroke-width':3,'stroke-dasharray':'2 7','stroke-linecap':'round'}));
        var cg=car(color,kinds[i%kinds.length]);cg.setAttribute('transform','translate('+px.toFixed(1)+','+py.toFixed(1)+') rotate('+ang.toFixed(1)+') scale('+sc+')');
        svg.appendChild(cg);
      });
      overlay.appendChild(svg);
  
      /* the cruiser: driven in JS along an exact right-hand-lane copy of the road, so it can never leave its lane */
      var cr=document.createElement('div');cr.className='rd-car';
      var cs=n('svg',{viewBox:'-36 -19 72 38'});var cg2=car('#fab3db','sporty');cg2.setAttribute('transform','scale('+sc+')');cs.appendChild(cg2);cr.appendChild(cs);
      overlay.appendChild(cr);
      var tang=pts.map(function(p,i){var a=pts[Math.max(0,i-4)],b=pts[Math.min(pts.length-1,i+4)];return Math.atan2(b[1]-a[1],b[0]-a[0])});
      var lanePts=pts.map(function(p,i){var t=tang[i];return [p[0]-Math.sin(t)*lane,p[1]+Math.cos(t)*lane]});
      var cum=[0];for(var q=1;q<lanePts.length;q++)cum.push(cum[q-1]+Math.hypot(lanePts[q][0]-lanePts[q-1][0],lanePts[q][1]-lanePts[q-1][1]));
      var total=cum[cum.length-1],speed=desktop?105:80,s=total*.04,idx=0,last=0;
      cancelAnimationFrame(drive);
      if(!reduce.matches){
        var frame=function(now){
          drive=requestAnimationFrame(frame);
          if(!visible) {last=0;return}
          var dt=last?Math.min(.05,(now-last)/1000):0;last=now;
          s+=speed*dt;if(s>=total){s-=total;idx=0}
          while(idx<cum.length-2&&cum[idx+1]<s)idx++;
          var k=(s-cum[idx])/((cum[idx+1]-cum[idx])||1),A=lanePts[idx],B=lanePts[idx+1];
          var x=A[0]+(B[0]-A[0])*k,y=A[1]+(B[1]-A[1])*k,ang=tang[idx]+(function(d){while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d})(tang[idx+1]-tang[idx])*k;
          var fade=Math.min(1,s/70,(total-s)/70);
          cr.style.opacity=fade.toFixed(2);
          cr.style.transform='translate('+(x+off).toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(ang*180/Math.PI).toFixed(1)+'deg)';
        };
        drive=requestAnimationFrame(frame);
      }
      steps.appendChild(overlay);
      overlay.style.webkitMaskImage=overlay.style.maskImage='linear-gradient(90deg,transparent 0,#000 '+Math.min(off,70)+'px,#000 calc(100% - '+Math.min(off,70)+'px),transparent 100%)';
      if(!desktop){overlay.style.webkitMaskImage=overlay.style.maskImage='none'}
    }
    function later(){cancelAnimationFrame(raf);raf=requestAnimationFrame(build)}
    if('IntersectionObserver' in window) new IntersectionObserver(function(e){visible=e[0].isIntersecting}).observe(steps);
    build();
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(later);
    window.addEventListener('resize',later);
    if(window.ResizeObserver) new ResizeObserver(later).observe(steps);
  })();