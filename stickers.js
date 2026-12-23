/* Sticker field: glossy "toolkit" stickers that float in the side gutters of the hero.
   Tap or hover one to read what it means, drag it a little and it springs back, scroll to make them bounce. */
   (function(){
    'use strict';
    var sp=document.getElementById('sp');if(!sp)return;
    var stage=sp.parentNode,photo=stage.querySelector('.hero-photo');var tip=document.createElement('div');tip.className='sp-tip';sp.appendChild(tip);var tipB=null,tipW=0,tipH=0;
    if(!photo)return;
    var root=document.documentElement;
    var mqR=window.matchMedia('(prefers-reduced-motion: reduce)'),mqT=window.matchMedia('(hover: none)');
    function still(){return mqR.matches||root.classList.contains('motion-off')}
    
    var ART=[
     {t:'Ship fast.',s:'<g transform="rotate(45 50 50)"><path d="M50 8c12 10 17 26 15 46H35C33 34 38 18 50 8z" fill="#f4f1ff"/><path d="M50 8c-4 4-8 10-10 17 6-4 14-4 20 0-2-7-6-13-10-17z" fill="#ff7eb6"/><circle cx="50" cy="38" r="7" fill="#8fd3ff" stroke="#6b7bd6" stroke-width="2.5"/><path d="M35 46c-9 4-13 12-13 22l15-7z" fill="#d4a9fe"/><path d="M65 46c9 4 13 12 13 22l-15-7z" fill="#d4a9fe"/><path d="M40 54h20l-4 8H44z" fill="#b8b3d6"/><path d="M42 62c0 10 3 17 8 24 5-7 8-14 8-24z" fill="#ffb84d"/><path d="M46 62c0 6 1.500 10 4 14 2.500-4 4-8 4-14z" fill="#fff3a0"/></g>'},
     {t:'Spark first.',s:'<path d="M50 12c-15 0-26 11-26 25 0 9 5 15 10 21 3 4 4 7 4 11h24c0-4 1-7 4-11 5-6 10-12 10-21 0-14-11-25-26-25z" fill="#fff3a0"/><path d="M34 56c-4-5-7-11-7-18" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/><path d="M44 54l6-10 6 10" stroke="#f0a92e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="38" y="71" width="24" height="8" rx="3" fill="#c9c3e6"/><rect x="41" y="80" width="18" height="7" rx="3.500" fill="#a69fd1"/><path d="M80 8l2.500 6 6 2.500-6 2.500L80 25l-2.500-6-6-2.500 6-2.500z" fill="#fab3db"/>'},
     {t:'Clean code, kind UX.',s:'<rect x="12" y="22" width="76" height="58" rx="10" fill="#2b2540"/><path d="M12 32a10 10 0 0 1 10-10h56a10 10 0 0 1 10 10v4H12z" fill="#443b66"/><circle cx="22" cy="30" r="2.800" fill="#ff7eb6"/><circle cx="31" cy="30" r="2.800" fill="#fff3a0"/><circle cx="40" cy="30" r="2.800" fill="#caf291"/><path d="M36 50l-10 9 10 9M64 50l10 9-10 9" stroke="#b5ecff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M55 47l-10 24" stroke="#fab3db" stroke-width="5" stroke-linecap="round"/>'},
     {t:'Always improving.',s:'<g transform="rotate(45 50 50)"><rect x="40" y="8" width="20" height="16" rx="6" fill="#ff9ec8"/><rect x="40" y="22" width="20" height="7" fill="#c9c3e6"/><rect x="40" y="29" width="20" height="40" fill="#ffd34d"/><rect x="45" y="29" width="5" height="40" fill="#fff" opacity=".4"/><path d="M40 69h20L50 91z" fill="#ffe9c0"/><path d="M45.500 80h9L50 91z" fill="#2b2540"/></g>'},
     {t:'Made with love.',s:'<path d="M50 14c20 0 36 13 36 30S70 74 50 74c-4 0-8-.5-11-1.500L22 84l4-16C18 62 14 54 14 44c0-17 16-30 36-30z" fill="#ff7eb6"/><path d="M50 56C38 48 33 42 33 36c0-5 4-8 8-8 4 0 7 2 9 6 2-4 5-6 9-6 4 0 8 3 8 8 0 6-5 12-17 20z" fill="#fff"/><path d="M24 36c3-10 12-16 22-17" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".5"/>'},
     {t:'Design for everyone.',s:'<circle cx="50" cy="50" r="38" fill="#9fc5ff"/><circle cx="50" cy="50" r="32" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="50" cy="29" r="5.500" fill="#fff"/><path d="M28 40c14 4 30 4 44 0" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M50 42v14M50 56l-9 18M50 56l9 18" stroke="#fff" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'},
     {t:'Research first.',s:'<circle cx="42" cy="42" r="27" fill="#d9f6ff" stroke="#6b7bd6" stroke-width="7"/><path d="M29 36c3-7 10-10 16-8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M31 52l8-9 6 5 9-11" stroke="#ff7eb6" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M62 62l22 22" stroke="#ff7eb6" stroke-width="12" stroke-linecap="round"/><path d="M61 61l8 8" stroke="#6b7bd6" stroke-width="12" stroke-linecap="round"/>'},
     {t:'Numbers tell a story.',s:'<rect x="14" y="56" width="17" height="28" rx="4" fill="#b5ecff"/><rect x="37" y="42" width="17" height="42" rx="4" fill="#caf291"/><rect x="60" y="26" width="17" height="58" rx="4" fill="#fab3db"/><path d="M18 40L40 26l16 8 26-20" stroke="#2b2540" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M72 12h12v12" stroke="#2b2540" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="74" cy="74" r="14" fill="#ffd34d" stroke="#e0a21c" stroke-width="3"/><text x="74" y="80" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="17" fill="#b8770b">$</text>'},
     {t:'Guelph CS grad.',s:'<path d="M26 52v16c0 6 11 11 24 11s24-5 24-11V52L50 62z" fill="#7a63d9"/><path d="M50 20L92 40 50 60 8 40z" fill="#9b87ff"/><path d="M20 38l30-14" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round" fill="none"/><circle cx="50" cy="40" r="4.500" fill="#ffd34d"/><path d="M82 43v23" stroke="#ffd34d" stroke-width="3.500" stroke-linecap="round"/><circle cx="82" cy="70" r="5.500" fill="#ffd34d"/>'},
     {t:'Small steps, big growth.',s:'<path d="M30 60h40l-5 26a4 4 0 0 1-4 3H39a4 4 0 0 1-4-3z" fill="#ff9d8a"/><rect x="27" y="54" width="46" height="9" rx="4.500" fill="#ffb3a3"/><path d="M50 54V34" stroke="#4fa86a" stroke-width="4.500" stroke-linecap="round"/><path d="M50 40C38 42 28 34 26 20c14-1 25 6 24 20z" fill="#8fe3a2"/><path d="M50 34C60 34 72 26 74 12 62 11 50 18 50 34z" fill="#6fd08a"/><circle cx="44" cy="72" r="2" fill="#7a3b2e"/><circle cx="56" cy="72" r="2" fill="#7a3b2e"/><path d="M46 77q4 3 8 0" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>'},
     {t:'Goals before pixels.',s:'<circle cx="46" cy="54" r="34" fill="#ff7eb6"/><circle cx="46" cy="54" r="25" fill="#fff"/><circle cx="46" cy="54" r="16" fill="#ff7eb6"/><circle cx="46" cy="54" r="7" fill="#fff"/><path d="M48 52L80 20" stroke="#2b2540" stroke-width="4" stroke-linecap="round"/><path d="M72 28l6-16 12 12z" fill="#7ee0c6"/>'},
     {t:'XP++ daily.',s:'<circle cx="50" cy="50" r="38" fill="#a6f5c4"/><circle cx="50" cy="50" r="31" fill="none" stroke="#37c27c" stroke-width="3" stroke-dasharray="4 5" stroke-linecap="round"/><path d="M22 32c6-12 18-18 30-18" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/><text x="50" y="58" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="22" fill="#0f4a2d">XP++</text>'},
     {t:'Planet-friendly.',s:'<g transform="translate(50 60) scale(.8) translate(-50 -50)"><circle cx="50" cy="50" r="36" fill="#6ec1ff"/><path d="M30 38c6-10 18-12 24-6 4 6-4 10-8 12-6 2-4 10-12 8-6-2-8-8-4-14z" fill="#8fe3a2"/><path d="M58 56c8-4 16 0 16 8 0 8-8 14-14 12-6-4-6-14-2-20z" fill="#8fe3a2"/><ellipse cx="50" cy="50" rx="14" ry="36" fill="none" stroke="#fff" stroke-width="2" opacity=".3"/><path d="M22 40c6-14 20-22 34-20" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".5"/></g><path d="M50 32V19" stroke="#4fa86a" stroke-width="4" stroke-linecap="round"/><path d="M50 24C42 24 35 19 34 9c9 0 16 5 16 15z" fill="#8fe3a2"/><path d="M50 21C58 21 65 16 66 6c-9 0-16 5-16 15z" fill="#6fd08a"/>'},
     {t:'Secure by design.',s:'<path d="M50 12l32 12v24c0 20-14 33-32 40-18-7-32-20-32-40V24z" fill="#7ee0c6"/><path d="M50 12l32 12v24c0 20-14 33-32 40z" fill="#5fcfb0" opacity=".55"/><path d="M36 50l10 10 18-20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
     {t:'My fuel.',s:'<path d="M22 38h46v28c0 12-8 20-23 20S22 78 22 66z" fill="#ffd6e7"/><path d="M68 46h6c8 0 12 5 12 11s-4 11-12 11h-6" stroke="#ffd6e7" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M45 76c-8-5-12-9-12-14 0-3 2-5 5-5 3 0 5 2 7 5 2-3 4-5 7-5 3 0 5 2 5 5 0 5-4 9-12 14z" fill="#ff7eb6"/><path d="M36 28c-3-4 3-6 0-10M48 28c-3-4 3-6 0-10M60 28c-3-4 3-6 0-10" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".75"/>'},
     {t:'Every click counts.',s:'<path d="M26 14v62l16-15 11 25 13-6-11-24 23-1z" fill="#ffb3dc" stroke="#ff7eb6" stroke-width="4" stroke-linejoin="round"/><path d="M12 22l8 4M18 8l6 8M32 4l1 9" stroke="#ffd34d" stroke-width="4" stroke-linecap="round" fill="none"/>'},
     {t:'Puzzle solver.',s:'<path d="M22 34h18a10 10 0 1 1 20 0h18v18a10 10 0 1 1 0 20v14H60a10 10 0 1 0-20 0H22z" fill="#c79bff"/><circle cx="22" cy="60" r="10" fill="#c79bff"/><path d="M32 44v34" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".45"/>'},
     {t:'Smooth details.',s:'<circle cx="50" cy="50" r="31" fill="none" stroke="#8fe3c8" stroke-width="12" stroke-dasharray="8.600 7.630"/><circle cx="50" cy="50" r="21" fill="none" stroke="#8fe3c8" stroke-width="16"/><circle cx="50" cy="50" r="21" fill="none" stroke="#fff" stroke-width="3" opacity=".4" stroke-dasharray="26 106"/><circle cx="50" cy="50" r="6" fill="#fff3a0"/>'}
    ];
    var SC=[1,.94,1.06,.92,1.04,1,.96,.94,.9,1.08,.96,1.02,.94,1.06,.9,1,1.04,.92];
    var PL=[.2,.8,.45,.95,.1,.6,.9,.3,.65],PR=[.85,.3,.6,.15,.8,.4,.1,.7,.5];
    var gmin=0,B=[],OB=[],wide=true,W=0,H=0,floor=0,S=90,count=18,vis=false,dropped=false,raf=0,lastT=0,calm=0,drag=null,dragId=-1,lastKey='',capT=0,clock=0,bobOn=false,MAXD=150;
    
    /* shared filter: white die-cut outline + soft pink glow */
    sp.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="spf" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feGaussianBlur in="d" stdDeviation="3" result="b"/><feOffset in="b" dy="4" result="o"/><feColorMatrix in="o" type="matrix" values="0 0 0 0 .98 0 0 0 0 .7 0 0 0 0 .86 0 0 0 .24 0" result="g"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="g"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>');
    
    for(var i=0;i<ART.length;i++){
      var el=document.createElement('div');el.className='sp-i';el.dataset.i=i;
      el.innerHTML='<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true">'+ART[i].s+'</svg>';
      sp.appendChild(el);
      B.push({el:el,i:i,sc:SC[i%SC.length],k:i%2,x:0,y:0,vx:0,vy:0,a:0,va:0,r:30,w:80,hold:0,pop:1,off:false,hx:0,hy:0,a0:0,ph:i*1.7,dp:.7+((i*5)%7)/10,tx:0,ty:0,ox:0,oy:0});
    }
    function rnd(a,b){return a+Math.random()*(b-a)}
    function clamp(v,a,b){return v<a?a:v>b?b:v}
    
    /* What the stickers must keep clear of.
       Wide screens: every line of text, the video, pills and buttons (stickers use the gutters).
       Narrow screens: the hero has side padding, and the stickers live in that padding. */
    function measure(){
      wide=window.innerWidth>=1280;
      W=sp.offsetWidth;H=sp.offsetHeight;
      if(W<200||H<300)return false;
      floor=H-4;
      if(wide){
        var sr=sp.getBoundingClientRect(),lo=1e9;OB=[];
        var nodes=stage.querySelectorAll('.hero-photo,.hero-eyebrow,.hero-headline,.hero-role,.hero-pill,.btn-primary,.btn-secondary');
        for(var n=0;n<nodes.length;n++){
          var el=nodes[n],rs;
          if(el.matches('.hero-eyebrow,.hero-headline,.hero-role')){var rg=document.createRange();rg.selectNodeContents(el);rs=rg.getClientRects()}else rs=[el.getBoundingClientRect()];
          for(var q=0;q<rs.length;q++){
            if(rs[q].width<2)continue;
            OB.push({l:rs[q].left-sr.left-26,r:rs[q].right-sr.left+26,t:rs[q].top-sr.top-24,b:rs[q].bottom-sr.top+24});
          }
        }
        if(!OB.length)return false;
        var mn=1e9,mx=-1e9;for(var z=0;z<OB.length;z++){mn=Math.min(mn,OB[z].l);mx=Math.max(mx,OB[z].r)}
        gmin=Math.min(mn,W-mx);
        S=Math.max(66,Math.min(96,Math.round(gmin/2.9)));count=18;
      }else{
        var pad=parseFloat(getComputedStyle(stage).paddingLeft)||46;
        OB=[{l:pad-8,r:W-pad+8,t:-1e5,b:1e5}];
        S=Math.max(34,Math.min(62,Math.round(pad-14)));count=16;
      }
      return true;
    }
    function bandAt(y0,y1){
      var lo=1e9,hi=-1e9,i,o;
      for(i=0;i<OB.length;i++){o=OB[i];if(o.b>=y0&&o.t<=y1){if(o.l<lo)lo=o.l;if(o.r>hi)hi=o.r}}
      if(hi<lo){var bd=1e9,bi=0;for(i=0;i<OB.length;i++){o=OB[i];var dd=o.t>y1?o.t-y1:y0-o.b;if(dd<bd){bd=dd;bi=i}}lo=OB[bi].l;hi=OB[bi].r}
      return{lo:lo,hi:hi};
    }
    
    /* give every sticker a home spot, evenly spaced down its side; soft=true keeps bodies where they are */
    function seed(animate,soft){
      var per=count/2,cell=(floor-62-20)/per;
      for(var i=0;i<B.length;i++){
        var b=B[i];
        if(i>=count){b.off=true;b.el.style.display='none';continue}
        b.off=false;b.el.style.display='';
        b.w=S*b.sc;b.r=b.w*.41;b.el.style.width=b.el.style.height=b.w+'px';
        var j=i>>1,k=b.k;
        b.hy=62+cell*(j+.5);
        var bd=bandAt(b.hy-b.r,b.hy+b.r),span=k===0?bd.lo:W-bd.hi;
        if(span<b.w*(wide?1.2:.95)){b.off=true;b.el.style.display='none';continue}
        var u=wide?(j%2?.78:.22):((j+k)%2?1:0);
        var ux;
        if(wide){
          /* two fixed lanes per gutter, measured from the outer edge of the screen, so left and right mirror each other */
          ux=clamp(gmin*(j%2?.74:.26),b.r+3,Math.max(b.r+3,gmin-b.r-3));
        }else ux=b.r+3+u*Math.max(0,span-2*b.r-6);
        b.hx=k===0?ux:W-ux;
        b.a0=((i*7)%11-5)*.05;
        if(soft)continue;
        b.el.style.opacity='';
        b.x=b.hx;b.y=animate?b.hy-70-rnd(0,50):b.hy;b.vx=b.vy=0;b.a=animate?b.a0+rnd(-.6,.6):b.a0;b.va=0;
        b.hold=animate?(i+1)*.09:0;b.pop=animate?0:1;
        b.el.classList.toggle('on',!animate);
      }
    }
    function step(dt){
      var i,j,a,b;
      for(i=0;i<B.length;i++){
        b=B[i];if(b.off)continue;
        if(b.hold>0){b.hold-=dt;if(b.hold<=0)b.el.classList.add('on');continue}
        if(b.pop<1)b.pop=Math.min(1,b.pop+dt*3.2);
        if(b===drag){
          b.vx=clamp((b.tx-b.x)*22,-2200,2200);b.vy=clamp((b.ty-b.y)*22,-2200,2200);b.va*=.9;
        }else{
          var ex=b.hx+(bobOn?Math.cos(clock*.9+b.ph)*(wide?4:2):0),ey=b.hy+(bobOn?Math.sin(clock*1.15+b.ph)*(wide?6:4):0);
          b.vx+=((ex-b.x)*70-b.vx*7)*dt;b.vy+=((ey-b.y)*70-b.vy*7)*dt;
          b.a=b.a0+((b.a-b.a0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
          b.va+=((b.a0-b.a)*40-b.va*5)*dt;
        }
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;
      }
      for(var it=0;it<3;it++){
        for(i=0;i<B.length;i++){
          a=B[i];if(a.off||a.hold>0)continue;
          for(j=i+1;j<B.length;j++){
            b=B[j];if(b.off||b.hold>0)continue;
            var dx=b.x-a.x,dy=b.y-a.y,mn=a.r+b.r,d2=dx*dx+dy*dy;
            if(d2>=mn*mn||d2===0)continue;
            var d=Math.sqrt(d2),nx=dx/d,ny=dy/d,pen=mn-d;
            var wa=a===drag?0:1,wb=b===drag?0:1,ws=wa+wb;if(!ws)continue;
            a.x-=nx*pen*wa/ws;a.y-=ny*pen*wa/ws;b.x+=nx*pen*wb/ws;b.y+=ny*pen*wb/ws;
            var vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
            if(vn<0){
              var jj=-(1.35)*vn/ws;
              a.vx-=jj*nx*wa;a.vy-=jj*ny*wa;b.vx+=jj*nx*wb;b.vy+=jj*ny*wb;
              var tx=-ny,ty=nx,s=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty-b.va*b.r-a.va*a.r,f=s*.1;
              a.vx+=f*tx*wa;a.vy+=f*ty*wa;b.vx-=f*tx*wb;b.vy-=f*ty*wb;
              a.va+=2*f/a.r;b.va+=2*f/b.r;
            }
          }
        }
        for(i=0;i<B.length;i++){
          b=B[i];if(b.off||b.hold>0)continue;
          if(b.x<b.r){b.x=b.r;if(b.vx<0)b.vx*=-.35}
          if(b.x>W-b.r){b.x=W-b.r;if(b.vx>0)b.vx*=-.35}
          var wb2=bandAt(b.y-b.r,b.y+b.r);
          if(b.k===0){if(b.x>wb2.lo-b.r){b.x=wb2.lo-b.r;if(b.vx>0)b.vx*=-.3}}
          else if(b.x<wb2.hi+b.r){b.x=wb2.hi+b.r;if(b.vx<0)b.vx*=-.3}
          if(b.y>floor-b.r){b.y=floor-b.r;if(b.vy>0)b.vy*=-.3}
          var cl=62+b.r*.6;if(b.y<cl){b.y=cl;b.vy=Math.abs(b.vy)*.3}
        }
      }
    }
    function render(){
      for(var i=0;i<B.length;i++){
        var b=B[i];if(b.off)continue;
        var k=b.pop<1?.4+.6*(1-Math.pow(1-b.pop,3)):1;
        b.el.style.transform='translate3d('+(b.x-b.w/2).toFixed(1)+'px,'+(b.y-b.w/2).toFixed(1)+'px,0) rotate('+b.a.toFixed(3)+'rad) scale('+k.toFixed(3)+')';
      }
      placeTip();
    }
    /* meaning pill: wide screens keep it inside the sticker's own gutter; on phones it sits beside the sticker for a moment */
    function placeTip(){
      if(!tipB)return;
      var cx;
      if(wide){
        var lo=4,hi=W-4,tb=bandAt(tipB.y-tipB.r,tipB.y+tipB.r);
        if(tipB.k===0)hi=tb.lo-4;else lo=tb.hi+4;
        cx=clamp(tipB.x,lo+tipW/2,Math.max(lo+tipW/2,hi-tipW/2));
      }else{
        var left=clamp(tipB.k===0?tipB.x-tipB.r:tipB.x+tipB.r-tipW,4,W-4-tipW);cx=left+tipW/2;
      }
      var nv=document.querySelector('nav,header'),nb=nv?nv.getBoundingClientRect().bottom:0,top0=Math.max(4,nb-sp.getBoundingClientRect().top+6);
      var y=tipB.y-tipB.r-8-tipH;
      if(y<top0)y=tipB.y+tipB.r+8;
      tip.style.transform='translate3d('+(cx-tipW/2).toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
    }
    function say(b){
      var gw=190;
      if(wide){var gb=bandAt(b.y-b.r,b.y+b.r);gw=Math.min(230,(b.k===0?gb.lo:W-gb.hi)-8)}
      tip.style.maxWidth=Math.max(110,gw)+'px';
      tip.textContent=ART[b.i].t;tipB=b;
      tipW=tip.offsetWidth;tipH=tip.offsetHeight;
      tip.classList.add('on');placeTip();
      clearTimeout(capT);capT=setTimeout(function(){tip.classList.remove('on');tipB=null},2600);
    }
    function settle(n){
      for(var i=0;i<B.length;i++){B[i].hold=0;B[i].pop=1;B[i].el.classList.add('on')}
      var ob=bobOn;bobOn=false;
      for(var s=0;s<n;s++)step(1/60);
      bobOn=ob;
      for(i=0;i<B.length;i++){B[i].vx=B[i].vy=B[i].va=0}
      render();
    }
    function resting(){
      if(drag)return false;
      for(var i=0;i<B.length;i++){
        var b=B[i];if(b.off)continue;
        if(b.hold>0||b.pop<1)return false;
        if(Math.abs(b.vx)>18||Math.abs(b.vy)>18||Math.abs(b.va)>.6)return false;
      }
      return true;
    }
    function tick(t){
      raf=0;
      var dt=lastT?Math.min(.033,(t-lastT)/1000):1/60;lastT=t;
      clock+=dt;bobOn=!still();
      step(dt/2);step(dt/2);render();
      if(resting()&&!(vis&&!still())){if(++calm>40){lastT=0;return}}else calm=0;
      raf=requestAnimationFrame(tick);
    }
    function wake(){calm=0;if(!raf){lastT=0;raf=requestAnimationFrame(tick)}}
    function keyOf(){return [wide,W|0,H|0,S,count,OB.length?OB[0].l|0:0].join()}
    function drop(){
      if(!measure())return;
      lastKey=keyOf();
      seed(!still());
      if(still())settle(520);else{render();wake()}
    }
    function relayout(){
      if(!measure())return;
      var key=keyOf();
      if(key===lastKey)return;
      lastKey=key;
      if(dropped){seed(false,true);if(still())settle(520);else wake()}
    }
    
    /* pointer: tap to read, drag a little, let go and it springs home */
    function local(e){var r=sp.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    sp.addEventListener('pointerdown',function(e){
      var el=e.target.closest&&e.target.closest('.sp-i');if(!el||drag)return;
      var b=B[+el.dataset.i],p=local(e);
      drag=b;dragId=e.pointerId;b.ox=b.x-p.x;b.oy=b.y-p.y;b.tx=b.x;b.ty=b.y;
      el.classList.add('drag');
      try{el.setPointerCapture(e.pointerId)}catch(_){}
      say(b);wake();
    });
    sp.addEventListener('dragstart',function(e){e.preventDefault()});
    function release(e){
      if(!drag||(e&&e.pointerId!==dragId))return;
      drag.el.classList.remove('drag');drag=null;dragId=-1;wake();
    }
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);
    sp.addEventListener('pointerover',function(e){
      if(e.pointerType!=='mouse')return;
      var el=e.target.closest&&e.target.closest('.sp-i');if(el)say(B[+el.dataset.i]);
    });
    window.addEventListener('pointermove',function(e){
      if(drag){
        if(e.pointerId===dragId){
          var q=local(e);drag.tx=q.x+drag.ox;drag.ty=q.y+drag.oy;
          var ddx=drag.tx-drag.hx,ddy=drag.ty-drag.hy,dl=Math.hypot(ddx,ddy);
          if(dl>MAXD){drag.tx=drag.hx+ddx/dl*MAXD;drag.ty=drag.hy+ddy/dl*MAXD}
          wake();
        }
        return;
      }
      if(e.pointerType!=='mouse'||!vis||still())return;
      var p=local(e),sp0=Math.min(Math.hypot(e.movementX||0,e.movementY||0),50);
      if(sp0<2)return;
      var moved=false;
      for(var i=0;i<B.length;i++){
        var b=B[i];if(b.off||b.hold>0)continue;
        var dx=b.x-p.x,dy=b.y-p.y,rr=b.r+55,d=Math.hypot(dx,dy);
        if(d>=rr||d<1)continue;
        var k=1-d/rr,imp=(60+sp0*9)*k;
        b.vx=clamp(b.vx+dx/d*imp,-1400,1400);b.vy=clamp(b.vy+dy/d*imp*.8-40*k,-1400,1400);
        b.va+=(dx>0?1:-1)*k*sp0*.05;moved=true;
      }
      if(moved)wake();
    },{passive:true});
    
    /* scrolling gives them a little bounce */
    var ly=window.scrollY;
    window.addEventListener('scroll',function(){
      var y=window.scrollY,d=y-ly;ly=y;
      if(!vis||still()||Math.abs(d)<3)return;
      var dd=clamp(d,-60,60);
      for(var q=0;q<B.length;q++){var c=B[q];if(!c.off&&c!==drag&&c.hold<=0)c.vy=clamp(c.vy+dd*c.dp*6,-900,900)}
      wake();
    },{passive:true});
    setInterval(function(){if(vis&&!still()&&dropped&&!raf)wake()},4200);
    
    /* start when the hero is on screen */
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(en){
        vis=en[0].isIntersecting;
        if(vis&&!dropped){dropped=true;drop()}else if(vis)wake();
      },{threshold:.05}).observe(stage);
    }else{vis=true;dropped=true;drop()}
    
    var rt=0;
    function later(){clearTimeout(rt);rt=setTimeout(relayout,160)}
    window.addEventListener('resize',later);
    if('ResizeObserver' in window){var ro=new ResizeObserver(later);ro.observe(stage);ro.observe(photo)}
    photo.addEventListener('loadedmetadata',later,true);
    mqR.addEventListener&&mqR.addEventListener('change',function(){if(dropped){seed(false);settle(520)}});
    })();