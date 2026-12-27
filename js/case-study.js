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
  const desktopLoop = matchMedia('(min-width: 75rem)');
  const manualPreview = new URLSearchParams(location.search).get('carousel') === 'manual';
  for (const wrapper of page.querySelectorAll('[data-carousel]')) {
    const view = wrapper.querySelector('.case-carousel__viewport');
    const dots = wrapper.querySelector('.case-carousel__dots');
    const before = wrapper.querySelector('.case-carousel__arrow--prev');
    const after = wrapper.querySelector('.case-carousel__arrow--next');
    const toggle = wrapper.querySelector('.case-carousel__motion-toggle');
    const items = [...view.children];
    const canLoop = wrapper.hasAttribute('data-infinite-carousel') && !manualPreview;
    let starts = [], groupSize = 0, active = 0, raf = 0, drag = null, squelch = false;
    let loop = false, clones = [], cycle = 0, step = 0, position = 0, written = 0;
    let autoRaf = 0, lastTime = 0, inView = false, hovering = false, focused = false;
    let paused = reduced.matches, manualUntil = 0, tween = null, settleTimer = 0;
    const speed = 30; // CSS pixels per second, independent of display refresh rate.
    const motion = () => reduced.matches ? 'instant' : 'smooth';
    const mod = (x, n) => ((x % n) + n) % n;
    function write(x) {
      position = x;
      view.scrollTo({left: x, behavior: 'instant'});
      written = view.scrollLeft;
    }
    function normalize(x) { return cycle ? cycle + mod(x - cycle, cycle) : x; }
    function clone(item) {
      const copy = item.cloneNode(true);
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('data-loop-clone', '');
      copy.inert = true;
      copy.querySelectorAll('img').forEach(image => {image.alt = ''; image.loading = 'eager';});
      return copy;
    }
    function setLoopMode(on) {
      if (on === loop) return;
      const phase = cycle ? mod(view.scrollLeft-cycle, cycle)/cycle : 0;
      const oldX = view.scrollLeft;
      tween = null;
      clearTimeout(settleTimer);
      if (on) {
        const leading = items.map(clone), trailing = items.map(clone);
        clones = [...leading, ...trailing];
        view.prepend(...leading); view.append(...trailing);
        wrapper.dataset.carouselMode = 'loop';
        loop = true;
        toggle.hidden = false;
        cycle = 0;
        geometry();
        if (cycle) write(normalize(cycle + oldX));
      } else {
        const previous = cycle;
        clones.forEach(node => node.remove());
        clones = [];
        delete wrapper.dataset.carouselMode;
        loop = false; cycle = 0; toggle.hidden = true;
        geometry();
        const newX = previous ? phase * (items.length * step) : 0;
        view.scrollTo({left: Math.min(view.scrollWidth-view.clientWidth, newX), behavior:'instant'});
        sync();
      }
      schedule();
    }
    function updateToggle() {
      if (!toggle) return;
      toggle.querySelector('[data-i18n="case_pause_motion"]').hidden = paused;
      toggle.querySelector('[data-i18n="case_resume_motion"]').hidden = !paused;
      toggle.dataset.paused = String(paused);
    }
    function geometry() {
      const n = Math.max(1, Number(getComputedStyle(wrapper).getPropertyValue('--visible')) || 1);
      const maximum = Math.max(0, view.scrollWidth - view.clientWidth);
      const first = items[0]?.getBoundingClientRect(), second = items[1]?.getBoundingClientRect();
      if (first && second) step = second.left - first.left;
      const anchor = items[0]?.offsetLeft || 0;
      starts = Array.from({length:Math.ceil(items.length/n)}, (_,i)=>Math.min(maximum,Math.max(0,items[i*n].offsetLeft-anchor)));
      const media = items[0]?.querySelector('.project-card__visual, .case-screen__img') || items[0];
      if (media) {
        const m=media.getBoundingClientRect(), item=items[0].getBoundingClientRect(), frame=wrapper.getBoundingClientRect();
        wrapper.style.setProperty('--arrow-y',(m.top-frame.top+m.height/2)+'px');
        wrapper.style.setProperty('--arrow-inset-start',Math.max(0,m.left-item.left)+'px');
        wrapper.style.setProperty('--arrow-inset-end',Math.max(0,item.right-m.right)+'px');
      }
      if (groupSize!==n || dots.children.length!==starts.length) {
        groupSize=n;
        dots.replaceChildren(...starts.map((_,i)=>{
          const dot=document.createElement('button'); dot.type='button';
          dot.setAttribute('aria-label',String(i+1)+' / '+String(starts.length));
          dot.addEventListener('click',()=>go(i)); return dot;
        }));
      }
      if (loop && clones.length) {
        const measured = items[0].getBoundingClientRect().left - clones[0].getBoundingClientRect().left;
        if (measured > 0 && Math.abs(measured-cycle) > .25) {
          const phase = cycle ? mod(view.scrollLeft-cycle,cycle)/cycle : 0;
          cycle = measured;
          tween = null;
          write(cycle + phase*cycle);
        }
      }
      sync();
    }
    function sync() {
      if (loop) {before.disabled=false; after.disabled=false; return;}
      const x=view.scrollLeft;
      let best=0;
      for(let i=1;i<starts.length;i++) if(Math.abs(x-starts[i])<Math.abs(x-starts[best]))best=i;
      active=best;
      before.disabled=x<2; after.disabled=x>=view.scrollWidth-view.clientWidth-2;
      [...dots.children].forEach((d,i)=>d.setAttribute('aria-current',String(i===active)));
    }
    function go(i) {
      const target=Math.max(0,Math.min(starts.length-1,i));
      view.scrollTo({left:starts[target]||0,behavior:motion()});
    }
    function pauseManual() {
      if (!loop) return;
      tween = null; manualUntil = performance.now()+2200;
      position = view.scrollLeft; written = position; lastTime=0;
      schedule();
    }
    function eligible() {
      return loop && cycle>0 && inView && !document.hidden && !paused && !hovering && !focused && !drag;
    }
    function schedule() {
      if (!autoRaf && loop && (tween || eligible())) autoRaf=requestAnimationFrame(tick);
    }
    function tick(now) {
      autoRaf=0;
      if (!loop) {lastTime=0; return;}
      if (tween) {
        const t=Math.min(1,(now-tween.start)/tween.duration);
        const eased=1-Math.pow(1-t,3);
        write(tween.from+(tween.to-tween.from)*eased);
        if(t===1){tween=null;write(normalize(position));manualUntil=now+2200;}
        lastTime=now; schedule(); return;
      }
      if (!eligible()) { lastTime=0; return; }
      if(now<manualUntil) {lastTime=now;schedule();return;}
      const dt=lastTime ? Math.min(50,now-lastTime) : 0;
      lastTime=now;
      write(normalize(position+speed*dt/1000));
      schedule();
    }
    function moveGroup(direction) {
      if (!loop) {go(active+direction);return;}
      pauseManual();
      const from=normalize(view.scrollLeft);
      write(from);
      const to=from+direction*groupSize*step;
      if(reduced.matches) write(normalize(to));
      else {tween={from,to,start:performance.now(),duration:650};schedule();}
    }
    function finishNative() {
      if(!loop || tween || drag) return;
      write(normalize(view.scrollLeft));
      manualUntil=performance.now()+2200; schedule();
    }
    before.addEventListener('click',()=>moveGroup(-1));
    after.addEventListener('click',()=>moveGroup(1));
    view.addEventListener('scroll',()=>{
      if(loop) {
        if(Math.abs(view.scrollLeft-written)>1) {
          position=view.scrollLeft; written=position; tween=null; manualUntil=performance.now()+2200;
          clearTimeout(settleTimer);
          // Keep the native touch/trackpad momentum in the buffered copies until it settles.
          settleTimer=setTimeout(finishNative,160);
          if(!drag && (position<cycle*.35 || position>cycle*2.65)) write(normalize(position));
          schedule();
        }
      } else if(!raf) raf=requestAnimationFrame(()=>{raf=0;sync();});
    },{passive:true});
    view.addEventListener('keydown',e=>{
      if(e.target!==view) return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveGroup(e.key==='ArrowRight'?1:-1);return;}
      if(e.key!=='Home'&&e.key!=='End')return;
      e.preventDefault();
      if(loop){pauseManual();write(cycle+(e.key==='End'?(items.length-groupSize)*step:0));}
      else go(e.key==='End'?starts.length-1:0);
    });
    view.addEventListener('wheel',e=>{if(loop && (e.deltaX || e.shiftKey))pauseManual();},{passive:true});
    view.addEventListener('pointerdown',e=>{
      if(loop)pauseManual();
      if(e.pointerType!=='mouse'||e.button!==0)return;
      drag={x:e.clientX,scroll:view.scrollLeft,id:e.pointerId,moved:false}; squelch=false;
    });
    view.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const delta=e.clientX-drag.x;
      if(Math.abs(delta)>5&&!drag.moved){drag.moved=true;view.setPointerCapture(e.pointerId);view.classList.add('is-dragging');}
      if(drag.moved){e.preventDefault();if(loop)write(drag.scroll-delta);else view.scrollLeft=drag.scroll-delta;}
    });
    function end(){
      if(!drag){if(loop){manualUntil=performance.now()+2200;schedule();}return;}
      const moved=drag.moved; drag=null;
      if(moved){
        squelch=true;view.classList.remove('is-dragging');
        if(loop){write(normalize(view.scrollLeft));manualUntil=performance.now()+2200;schedule();}
        else {sync();go(active);}
        setTimeout(()=>squelch=false,350);
      }
    }
    view.addEventListener('pointerup',end);
    view.addEventListener('pointercancel',end);
    view.addEventListener('lostpointercapture',end);
    view.addEventListener('click',e=>{if(squelch){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
    view.addEventListener('dragstart',e=>e.preventDefault());
    const resize=new ResizeObserver(geometry);resize.observe(view);if(items[0])resize.observe(items[0]);
    view.querySelectorAll('img').forEach(im=>im.addEventListener('load',geometry,{once:true}));
    if(canLoop && toggle){
      const visibility=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;lastTime=0;schedule();},{threshold:.05});
      visibility.observe(view);
      wrapper.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;lastTime=0;}});
      wrapper.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;lastTime=0;schedule();}});
      wrapper.addEventListener('focusin',()=>{focused=true;lastTime=0;});
      wrapper.addEventListener('focusout',()=>queueMicrotask(()=>{focused=wrapper.contains(document.activeElement);lastTime=0;schedule();}));
      toggle.addEventListener('click',()=>{paused=!paused;lastTime=0;updateToggle();schedule();});
      reduced.addEventListener('change',()=>{if(reduced.matches){paused=true;tween=null;}updateToggle();schedule();});
      document.addEventListener('visibilitychange',()=>{lastTime=0;schedule();});
      desktopLoop.addEventListener('change',()=>setLoopMode(desktopLoop.matches));
      updateToggle();
      setLoopMode(desktopLoop.matches);
    }
    geometry();
  }
})();
