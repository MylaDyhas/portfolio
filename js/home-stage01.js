'use strict';
(() => {
  const root = document.documentElement;
  // Distinguish mouse/touch activation from true keyboard focus, without hiding keyboard outlines.
  document.addEventListener('keydown', event => { if (['Tab','ArrowDown','ArrowUp','Enter',' '].includes(event.key)) document.body.classList.add('home-keyboard-nav'); }, true);
  document.addEventListener('pointerdown', () => document.body.classList.remove('home-keyboard-nav'), true);
  const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
  const applyTheme = (choice, persist = true) => {
    const theme = choice === 'light' ? 'light' : 'dark';
    root.dataset.theme = theme;
    themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    if (persist) { try { localStorage.setItem('portfolio-theme', theme); } catch {} }
  };
  themeButtons.forEach(button => button.addEventListener('click', () => applyTheme(button.dataset.themeChoice)));
  applyTheme(root.dataset.theme, false);

  const button = document.querySelector('.burger-menu');
  const menu = document.getElementById('main-menu');
  const mobile = matchMedia('(max-width: 725px)');
  const main = document.querySelector('main');
  const footer = document.querySelector('footer');
  const isMobileMenu = () => mobile.matches && button.getAttribute('aria-expanded') === 'true';
  function syncMenu() {
    const open = isMobileMenu();
    document.body.classList.toggle('home-menu-open', open);
    main.inert = open; footer.inert = open;
  }
  new MutationObserver(syncMenu).observe(button, { attributes: true, attributeFilter:['aria-expanded'] });
  mobile.addEventListener('change', syncMenu);
  menu.addEventListener('click', event => {
    const link=event.target.closest('a');
    if(!link) return;
    syncMenu();
    if(link.hash && link.pathname===location.pathname) {
      const target=document.getElementById(link.hash.slice(1));
      if(target) { if(!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !isMobileMenu()) return;
    const items = [button, ...menu.querySelectorAll('a')];
    const current = items.indexOf(document.activeElement);
    const next = current < 0 ? 0 : (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    items[next].focus({ preventScroll:true }); event.preventDefault();
  });
  document.querySelector('.header__logo').addEventListener('click', () => {
    if (button.getAttribute('aria-expanded') === 'true') button.click();
  });

  // Equal physical speed: About is the user's preferred reference (40s per cycle).
  // Longer translations/cycles get a proportionally longer duration, not a faster strip.
  const marqueeCycles = [...document.querySelectorAll('.marquee__cycle')];
  const aboutCycle = document.querySelector('.about .marquee__cycle');
  const projectsCycle = document.querySelector('.projects .marquee__cycle');
  const syncMarqueeSpeed = () => {
    const aboutWidth = aboutCycle?.getBoundingClientRect().width;
    const projectWidth = projectsCycle?.getBoundingClientRect().width;
    if (!aboutWidth || !projectWidth) return;
    const seconds = 40 * projectWidth / aboutWidth;
    document.querySelector('.projects .marquee').style.setProperty('--marquee-duration', seconds.toFixed(3) + 's');
    document.querySelector('.about .marquee').style.setProperty('--marquee-duration', '40s');
  };
  if (aboutCycle && projectsCycle) {
    const marqueeObserver = new ResizeObserver(syncMarqueeSpeed);
    marqueeCycles.forEach(cycle => marqueeObserver.observe(cycle));
    document.fonts.ready.then(syncMarqueeSpeed);
    syncMarqueeSpeed();
  }

  // Independent, local text distortion: the real h1 remains accessible and unchanged at rest.
  const title = document.querySelector('.hero__title');
  const name = title.querySelector('.hero__name');
  const canvas = title.querySelector('.hero__particles');
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas');
  const bctx = base.getContext('2d', { willReadFrequently:true });
  const capable = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!ctx || !bctx) return;
  let points = [], width=0, height=0, dpr=1, ready=false, inside=false, strength=0;
  const padding = 64;
  let pointer={x:0,y:0}, tracked={x:0,y:0}, drift={x:0,y:0}, frame=0, ink='#fbfaf8', last=0;
  function stop() {
    inside=false; strength=0; last=0; drift={x:0,y:0};
    for (const pt of points) { pt.ox=0; pt.oy=0; pt.vx=0; pt.vy=0; pt.mix=0; }
    if (frame) cancelAnimationFrame(frame);
    frame=0; title.classList.remove('is-particle-active');
  }
  function prepare() {
    stop(); ready=false;
    if (!capable.matches || !title.getClientRects().length) return;
    const box = title.getBoundingClientRect();
    width=Math.round(box.width); height=Math.round(box.height);
    if (!width || !height) return;
    dpr=Math.min(window.devicePixelRatio || 1, 2);
    base.width=Math.ceil(width*dpr);
    base.height=Math.ceil(height*dpr);
    canvas.width=Math.ceil((width+2*padding)*dpr);
    canvas.height=Math.ceil((height+2*padding)*dpr);
    const style=getComputedStyle(title);
    ink=style.color;
    bctx.setTransform(dpr,0,0,dpr,0,0);
    bctx.clearRect(0,0,width,height);
    bctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    bctx.textAlign='left'; bctx.textBaseline='alphabetic'; bctx.fillStyle=ink;
    const word=name.textContent.toUpperCase();
    const m=bctx.measureText(word);
    const ascent=m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent;
    const descent=m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent;
    const baseline=(height-ascent-descent)/2+ascent;
    // Canvas uses a different optical-size default in some browsers. Match the measured DOM name width exactly.
    bctx.save();
    bctx.scale(width / Math.max(1,m.width),1);
    bctx.fillText(word,0,baseline);
    bctx.restore();
    const data=bctx.getImageData(0,0,base.width,base.height).data;
    points=[];
    const step=width>900?3:2.5;
    for(let y=step/2;y<height;y+=step) for(let x=step/2;x<width;x+=step) {
      const alpha=data[(Math.floor(y*dpr)*base.width+Math.floor(x*dpr))*4+3]/255;
      if(alpha>.3) {
        const sample = Math.sin(x*12.9898+y*78.233)*43758.5453;
        const seed = sample-Math.floor(sample);
        points.push({x,y,alpha,size:step-.18,seed,ox:0,oy:0,vx:0,vy:0,mix:0});
      }
    }
    ready=points.length>0;
  }
  // Organic, transparent grain scattering. Clear individual sampled letter cells,
  // not a circular hole. Local movement has inertia, a tangential drift and a
  // smooth falloff; the untouched wordmark remains sharp.
  function draw(now) {
    frame=0;
    const dt=last?Math.min(now-last,50):16; last=now;
    const blend=1-Math.exp(-dt/65);
    const previous={x:tracked.x,y:tracked.y};
    tracked.x+=(pointer.x-tracked.x)*blend;
    tracked.y+=(pointer.y-tracked.y)*blend;
    const velocityBlend=1-Math.exp(-dt/90);
    drift.x+=(Math.max(-18,Math.min(18,(tracked.x-previous.x)*.8))-drift.x)*velocityBlend;
    drift.y+=(Math.max(-18,Math.min(18,(tracked.y-previous.y)*.8))-drift.y)*velocityBlend;
    strength+=((inside?1:0)-strength)*(1-Math.exp(-dt/(inside?150:120)));

    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(base,Math.round(padding*dpr),Math.round(padding*dpr));
    ctx.setTransform(dpr,0,0,dpr,padding*dpr,padding*dpr);
    const radius=Math.min(112,Math.max(50,height*.78));
    const affected=[];
    const seconds=Math.min(dt,34)/1000;
    const steps=Math.max(1,Math.ceil(seconds/.012));
    const h=seconds/steps;
    for(const pt of points) {
      const dx=pt.x-tracked.x, dy=pt.y-tracked.y, distance=Math.hypot(dx,dy);
      const envelope=Math.max(0,1-distance/radius);
      const influence=Math.pow(envelope,.72)*strength;
      // A coherent, expanding wave bends neighbouring cells together.
      // The slight lift means released cubes settle down to their original grid.
      const theta=distance>1?Math.atan2(dy,dx):pt.seed*6.283;
      const wave=(.88+.12*Math.sin(pt.x*.085+pt.y*.07+now*.002));
      const push=(28+20*wave)*influence;
      const tx=(Math.cos(theta)*push+4*Math.sin(pt.y*.1)*influence+drift.x*.3*influence);
      const ty=(Math.sin(theta)*push*.58-22*influence+drift.y*.22*influence);
      const energized=influence>.012;
      const stiffness=energized?128:74;
      const damping=energized?19:15;
      for(let i=0;i<steps;i++) {
        pt.vx=(pt.vx+(tx-pt.ox)*stiffness*h)*Math.exp(-damping*h);
        pt.vy=(pt.vy+(ty-pt.oy)*stiffness*h)*Math.exp(-damping*h);
        pt.ox+=pt.vx*h; pt.oy+=pt.vy*h;
      }
      const distanceFromHome=Math.hypot(pt.ox,pt.oy);
      const targetMix=Math.min(1,Math.max(influence*3.1,distanceFromHome/10));
      pt.mix+=(targetMix-pt.mix)*(1-Math.exp(-dt/(energized?65:125)));
      if(pt.mix>.012 || distanceFromHome>.15 || Math.hypot(pt.vx,pt.vy)>.3) affected.push(pt);
    }

    // Only the affected grains dissolve; the transparent canvas has no
    // black fill, disk, cutout or backdrop over the surrounding letters.
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='#fff';
    for (const pt of affected) {
      ctx.globalAlpha=Math.min(1,pt.mix);
      const cell=pt.size+.8;
      ctx.fillRect(pt.x-cell/2,pt.y-cell/2,cell,cell);
    }
    ctx.globalCompositeOperation='source-over'; ctx.fillStyle=ink;
    for(const pt of affected) {
      ctx.globalAlpha=Math.min(1,pt.alpha*pt.mix*1.65);
      const size=pt.size*(.92+.08*pt.seed);
      ctx.fillRect(pt.x+pt.ox-size/2,pt.y+pt.oy-size/2,size,size);
    }
    ctx.globalAlpha=1;
    if(inside || strength>.012 || affected.length) frame=requestAnimationFrame(draw);
    else stop();
  }
  title.addEventListener('pointermove', event => {
    if(!capable.matches || !ready || event.pointerType!=='mouse') return;
    const r=title.getBoundingClientRect();
    pointer={x:event.clientX-r.left,y:event.clientY-r.top};
    if(!inside) { tracked={...pointer}; inside=true; title.classList.add('is-particle-active'); }
    if(!frame) frame=requestAnimationFrame(draw);
  }, {passive:true});
  title.addEventListener('pointerleave',()=>{inside=false;}, {passive:true});
  title.addEventListener('pointercancel',stop,{passive:true});
  capable.addEventListener('change',prepare);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('blur',stop);
  new ResizeObserver(prepare).observe(title);
  new MutationObserver(prepare).observe(root,{attributes:true,attributeFilter:['data-theme']});
  document.fonts.ready.then(prepare);
})();
