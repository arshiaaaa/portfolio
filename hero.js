/* Hero: the floating icons drift a little (max ~16px) opposite the mouse.
   Skipped on touch screens and for visitors who prefer reduced motion. */
   (function(){
    var hero=document.getElementById('hero'), box=hero&&hero.querySelector('.hero-icons'); if(!box) return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var tx=0,ty=0,cx=0,cy=0,raf=0;
    function tick(){
      cx+=(tx-cx)*.08; cy+=(ty-cy)*.08;
      box.style.setProperty('--mx',cx.toFixed(3)); box.style.setProperty('--my',cy.toFixed(3));
      raf=(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)?requestAnimationFrame(tick):0;
    }
    function go(){ if(!raf) raf=requestAnimationFrame(tick); }
    hero.addEventListener('mousemove',function(e){
      var r=hero.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width)*2-1; ty=((e.clientY-r.top)/r.height)*2-1; go();
    });
    hero.addEventListener('mouseleave',function(){tx=0;ty=0;go()});
  })();