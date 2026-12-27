'use strict';
(() => {
  const page = document.querySelector('.page-case');
  if (!page) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = page.querySelector('.case-nav');
  const links = [...(nav?.querySelectorAll('a[href^="#"]') || [])];
  const sections = links.map(a => document.querySelector(a.hash)).filter(Boolean);
  const rail = nav?.querySelector('ul');
  let activeSection, targetSection = null, navRaf = 0, scrollTimer = 0;
  const offset = () => (page.querySelector('.site-header')?.getBoundingClientRect().height || 0) + 16;
  function setActive(section) {
    if (!section) return;
    activeSection = section;
    for (const a of links) {
      if (a.hash === '#' + section.id) {
        a.setAttribute('aria-current','location');
        if (rail && a.offsetHeight) {
          rail.style.setProperty('--rail-indicator-top', (a.offsetTop + a.offsetHeight * .25) + 'px');
          rail.style.setProperty('--rail-indicator-height', (a.offsetHeight * .5) + 'px');
          rail.style.setProperty('--rail-indicator-ready', '1');
        }
      } else a.removeAttribute('aria-current');
    }
  }
  function highlight() {
    if (targetSection) return;
    const top = offset() + 3;
    let active = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top <= top) active = section;
    setActive(active);
  }
  function release() {
    targetSection = null;
    clearTimeout(scrollTimer);
    highlight();
  }
  function checkArrival() {
    if (!targetSection) return;
    if (Math.abs(targetSection.getBoundingClientRect().top - offset()) <= 3) release();
  }
  function queueHighlight() {
    if (navRaf) return;
    navRaf=requestAnimationFrame(()=>{navRaf=0; if (targetSection) checkArrival(); else highlight();});
  }
  for (const a of links) a.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const section = sections.find(item => '#' + item.id === a.hash);
    if (!section) return;
    event.preventDefault();
    clearTimeout(scrollTimer);
    targetSection = section;
    setActive(section);
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    window.scrollTo({top:window.scrollY + section.getBoundingClientRect().top - offset(), behavior:reduced.matches?'instant':'smooth'});
    scrollTimer=setTimeout(release, 2200);
    queueHighlight();
  });
  function interrupt() {
    if (!targetSection) return;
    window.scrollTo({top:window.scrollY,behavior:'instant'});
    release();
  }
  addEventListener('wheel',interrupt,{passive:true});
  addEventListener('touchstart',interrupt,{passive:true});
  addEventListener('pointerdown',event=>{if(!nav?.contains(event.target))interrupt();},{passive:true});
  addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(event.key))interrupt();});
  addEventListener('scroll',queueHighlight,{passive:true});
  addEventListener('scrollend',checkArrival,{passive:true});
  addEventListener('resize',()=>{if(targetSection)interrupt();queueHighlight();},{passive:true});
  addEventListener('hashchange',()=>{targetSection=null;clearTimeout(scrollTimer);queueHighlight();});
  if(rail) new ResizeObserver(()=>{if(targetSection)setActive(targetSection);else highlight();}).observe(rail);
  document.fonts.ready.then(queueHighlight);
  highlight();
  for (const button of page.querySelectorAll('.case-accordion__trigger')) {
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    if(!panel)continue;
    button.addEventListener('click',()=> {
      const open=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(open));
      panel.classList.toggle('is-open',open);
      panel.inert=!open;
    });
  }
  for(const wrapper of page.querySelectorAll('[data-carousel]')){
    const view=wrapper.querySelector('.case-carousel__viewport'),dots=wrapper.querySelector('.case-carousel__dots');
    const before=wrapper.querySelector('.case-carousel__arrow--prev'),after=wrapper.querySelector('.case-carousel__arrow--next');
    const items=[...view.children];
    let starts=[],groupSize=0,active=0,raf=0,drag=null,squelch=false,settleTimer=0;
    const motion=()=>reduced.matches?'instant':'smooth';
    function geometry(){
      const n=Math.max(1,Number(getComputedStyle(wrapper).getPropertyValue('--visible'))||1);
      const maximum=Math.max(0,view.scrollWidth-view.clientWidth);
      const first=items[0]?.offsetLeft||0;
      const groupIndices=Array.from({length:Math.ceil(items.length/n)},(_,i)=>Math.min(i*n,Math.max(0,items.length-n)));
      starts=groupIndices.map(i=>Math.min(maximum,Math.max(0,items[i].offsetLeft-first)));
      items.forEach((item,i)=>item.classList.toggle("is-group-start",groupIndices.includes(i)));
      const media=items[0]?.querySelector('.project-card__visual, .case-screen__img')||items[0];
      if(media){
        const m=media.getBoundingClientRect(), item=items[0].getBoundingClientRect(), frame=wrapper.getBoundingClientRect();
        wrapper.style.setProperty('--arrow-y',(m.top-frame.top+m.height/2)+'px');
        wrapper.style.setProperty('--arrow-inset-start',Math.max(0,m.left-item.left)+'px');
        wrapper.style.setProperty('--arrow-inset-end',Math.max(0,item.right-m.right)+'px');
      }
      if(dots && (groupSize!==n||dots.children.length!==starts.length)){
        groupSize=n;
        dots.replaceChildren(...starts.map((_,i)=>{
          const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',String(i+1)+' / '+String(starts.length));dot.addEventListener('click',()=>go(i));return dot;
        }));
      }
      groupSize=n; sync();
    }
    function sync(){
      const x=view.scrollLeft;
      let best=0;
      for(let i=1;i<starts.length;i++) if(Math.abs(x-starts[i])<Math.abs(x-starts[best]))best=i;
      active=best;
      before.disabled=x<2;after.disabled=x>=view.scrollWidth-view.clientWidth-2;
      [...(dots?.children||[])].forEach((d,i)=>d.setAttribute('aria-current',String(i===active)));
    }
    function go(i){const target=Math.max(0,Math.min(starts.length-1,i));view.scrollTo({left:starts[target]||0,behavior:motion()});}
    before.addEventListener('click',()=>go(active-1));after.addEventListener('click',()=>go(active+1));
    function settle(){if(drag||!starts.length)return;sync();if(Math.abs(view.scrollLeft-starts[active])>2)go(active);}
    view.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync();});clearTimeout(settleTimer);settleTimer=setTimeout(settle,180);},{passive:true});
    view.addEventListener('scrollend',settle,{passive:true});
    view.addEventListener('keydown',e=>{if(e.target!==view)return;let to;if(e.key==='ArrowRight')to=active+1;else if(e.key==='ArrowLeft')to=active-1;else if(e.key==='Home')to=0;else if(e.key==='End')to=starts.length-1;else return;e.preventDefault();go(to);});
    view.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,scroll:view.scrollLeft,id:e.pointerId,moved:false};squelch=false;});
    view.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const delta=e.clientX-drag.x;if(Math.abs(delta)>5&&!drag.moved){drag.moved=true;view.setPointerCapture(e.pointerId);view.classList.add('is-dragging');}if(drag.moved){e.preventDefault();view.scrollLeft=drag.scroll-delta;}});
    function end(e){if(!drag)return;const moved=drag.moved;drag=null;if(moved){squelch=true;view.classList.remove('is-dragging');sync();go(active);setTimeout(()=>squelch=false,350);}}
    view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('lostpointercapture',end);
    view.addEventListener('click',e=>{if(squelch){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
    view.addEventListener('dragstart',e=>e.preventDefault());
    const resize=new ResizeObserver(geometry);resize.observe(view);if(items[0])resize.observe(items[0]);
    view.querySelectorAll('img').forEach(im=>im.addEventListener('load',geometry,{once:true}));
    geometry();
  }
})();
