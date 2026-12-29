'use strict';
(() => {
  const page = document.querySelector('.page-case');
  if (!page) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // The mobile composition places the vertical flow before the hypothesis.
  // Keep the DOM reading order aligned with the visual order on resize.
  const strategy = page.querySelector('#concept');
  const strategyHeading = strategy?.querySelector('.case-concept-heading');
  const flowIntro = strategy?.querySelector('.case-flow-intro');
  const flowDiagram = strategy?.querySelector('.case-flow');
  if (strategyHeading && flowIntro && flowDiagram) {
    const mobileStrategy = matchMedia('(width < 48rem)');
    const syncStrategyOrder = () => {
      if (mobileStrategy.matches) {
        strategyHeading.before(flowIntro, flowDiagram);
      } else {
        strategy.append(flowIntro, flowDiagram);
      }
    };
    syncStrategyOrder();
    mobileStrategy.addEventListener('change', syncStrategyOrder);
  }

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
  for (const group of page.querySelectorAll('.case-accordion')) {
    const items=[...group.querySelectorAll('.case-accordion__trigger')].map(button=>({button,panel:document.getElementById(button.getAttribute('aria-controls'))})).filter(item=>item.panel);
    function setAccordion(item,open){
      item.button.setAttribute('aria-expanded',String(open));
      item.panel.classList.toggle('is-open',open);
      item.panel.inert=!open;
    }
    for (const item of items) item.button.addEventListener('click',()=>{
      const open=item.button.getAttribute('aria-expanded')!=='true';
      if(open) for(const other of items) if(other!==item)setAccordion(other,false);
      setAccordion(item,open);
    });
  }
  for(const wrapper of page.querySelectorAll('[data-carousel]')){
    const view=wrapper.querySelector('.case-carousel__viewport'),dots=wrapper.querySelector('.case-carousel__dots');
    const before=wrapper.querySelector('.case-carousel__arrow--prev'),after=wrapper.querySelector('.case-carousel__arrow--next');
    const items=[...view.children];
    let starts=[],groupIndices=[],active=0,raf=0,drag=null,squelch=false,settleTimer=0;
    const positionNumber=wrapper.querySelector('[data-gallery-position]');
    const motion=()=>reduced.matches?'instant':'smooth';
    let sizing=null;
    function geometry(){
      // Fit the real content container, not the device breakpoint. The
      // visible width and card width interpolate independently, with 8px
      // between the original images at every size.
      const screens=wrapper.classList.contains('case-carousel--screens');
      const style=getComputedStyle(wrapper);
      let step=Math.max(1,Number(style.getPropertyValue('--carousel-step'))||3);
      let saved=null;
      if(screens){
        const w=wrapper.clientWidth, arrow=parseFloat(getComputedStyle(before).width)||44;
        const available=Math.max(1,w-arrow), ratio=788/1712, gap=8;
        const natural=Math.min(available,360,.19*innerWidth+174,Math.max(160,(window.innerHeight-172)*ratio+Math.max(0,(w-400)*.5)));
        const t=Math.max(0,Math.min(1,(w-730)/110))*Math.max(0,Math.min(1,(innerWidth-1050)/150));
        const full=(available-2*gap)/3;
        const card=natural+(full-natural)*t;
        const viewport=Math.min(available,card+Math.max(0,w-410)*1.3);
        step=t>=1?3:1;
        const next=[w,viewport,card,step];
        if(!sizing||next.some((value,i)=>Math.abs(value-sizing[i])>.1)){
          if(sizing&&starts.length)saved={index:groupIndices[active]||0,end:active===starts.length-1};
          sizing=next;
          wrapper.style.setProperty('--gallery-width',viewport+'px');
          wrapper.style.setProperty('--gallery-screen-width',card+'px');
        }
      }
      const maximum=Math.max(0,view.scrollWidth-view.clientWidth);
      const first=items[0]?.offsetLeft||0;
      const candidates=Array.from({length:Math.ceil(items.length/step)},(_,i)=>Math.min(i*step,items.length-1));
      starts=[];groupIndices=[];
      for(const i of candidates){
        const x=Math.min(maximum,Math.max(0,items[i].offsetLeft-first));
        if(starts.length&&Math.abs(x-starts.at(-1))<1){groupIndices[groupIndices.length-1]=i;continue;}
        starts.push(x);groupIndices.push(i);
      }
      if(maximum>0&&Math.abs(starts.at(-1)-maximum)>1){starts.push(maximum);groupIndices.push(items.length-1);}
      items.forEach((item,i)=>item.classList.toggle('is-group-start',candidates.includes(i)));
      const media=items[0]?.querySelector('.case-screen__img')||items[0];
      if(media){
        const m=(screens?items[0]:media).getBoundingClientRect(),frame=wrapper.getBoundingClientRect();
        const track=view.getBoundingClientRect();
        const insetStart=Math.max(0,track.left-frame.left), insetEnd=Math.max(0,frame.right-track.right);
        wrapper.style.setProperty('--arrow-y',(m.top-frame.top+m.height/2)+'px');
        wrapper.style.setProperty('--arrow-inset-start',insetStart+'px');
        wrapper.style.setProperty('--arrow-inset-end',insetEnd+'px');
      }
      if(saved&&starts.length){
        let target=saved.end?starts.length-1:0;
        if(!saved.end)for(let i=1;i<groupIndices.length;i++)if(Math.abs(groupIndices[i]-saved.index)<Math.abs(groupIndices[target]-saved.index))target=i;
        view.scrollTo({left:starts[target],behavior:'instant'});
      }
      sync();
    }
    function sync(){
      const x=view.scrollLeft,max=view.scrollWidth-view.clientWidth;
      let best=0;
      for(let i=1;i<starts.length;i++) if(Math.abs(x-starts[i])<Math.abs(x-starts[best]))best=i;
      active=best;before.disabled=x<2;after.disabled=x>=max-2;
      if(positionNumber){
        const atEnd=max>2&&(x>=max-2||(active===starts.length-1&&Math.abs(x-starts[active])<=2));
        const index=atEnd?items.length:(groupIndices[active]||0)+1;
        const text=String(index).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
        if(positionNumber.textContent!==text)positionNumber.textContent=text;
      }
    }
    function go(i,instant=false){const target=Math.max(0,Math.min(starts.length-1,i));view.scrollTo({left:starts[target]||0,behavior:instant?'instant':motion()});if(instant)sync();}
    before.addEventListener('click',()=>go(active-1));after.addEventListener('click',()=>go(active+1));
    function settle(){if(drag||!starts.length)return;sync();if(Math.abs(view.scrollLeft-starts[active])>2)go(active);}
    view.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync();});clearTimeout(settleTimer);settleTimer=setTimeout(settle,180);},{passive:true});
    view.addEventListener('scrollend',settle,{passive:true});
    view.addEventListener('keydown',e=>{if(e.target!==view)return;let to;if(e.key==='ArrowRight')to=active+1;else if(e.key==='ArrowLeft')to=active-1;else if(e.key==='Home')to=0;else if(e.key==='End')to=starts.length-1;else return;e.preventDefault();go(to,e.key==='Home'||e.key==='End');});
    view.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,scroll:view.scrollLeft,id:e.pointerId,moved:false};squelch=false;});
    view.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const delta=e.clientX-drag.x;if(Math.abs(delta)>5&&!drag.moved){drag.moved=true;view.setPointerCapture(e.pointerId);view.classList.add('is-dragging');}if(drag.moved){e.preventDefault();view.scrollLeft=drag.scroll-delta;}});
    function end(e){if(!drag)return;const moved=drag.moved;drag=null;if(moved){squelch=true;view.classList.remove('is-dragging');sync();go(active);setTimeout(()=>squelch=false,350);}}
    view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('lostpointercapture',end);
    view.addEventListener('click',e=>{if(squelch){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
    view.addEventListener('dragstart',e=>e.preventDefault());
    const resize=new ResizeObserver(geometry);resize.observe(wrapper);resize.observe(view);if(items[0])resize.observe(items[0]);
    view.querySelectorAll('img').forEach(im=>im.addEventListener('load',geometry,{once:true}));
    addEventListener('resize',geometry,{passive:true});
    geometry();
  }



  // Responsive persona tabs, without duplicate persona content.
  const personas=page.querySelector('.case-personas');
  if(personas){
    const small=matchMedia('(width < 768px)'),tabs=[...personas.querySelectorAll('[role=tab]')],panels=[...personas.querySelectorAll('.case-persona')];
    const tablist=personas.querySelector('[role=tablist]');let chosen=0;
    function select(i,focusTab=false){
      chosen=i;tabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(j===i));tab.tabIndex=j===i?0:-1;});
      panels.forEach((panel,j)=>{panel.hidden=small.matches&&i!==j;panel.inert=panel.hidden;if(small.matches){panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tabs[j].id);}else{panel.removeAttribute('role');panel.removeAttribute('aria-labelledby');}});
      tablist.hidden=!small.matches;if(focusTab)tabs[i].focus();
    }
    tabs.forEach((tab,i)=>{
      tab.addEventListener('click',()=>select(i));
      tab.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();select(j,true);});
    });
    small.addEventListener('change',()=>select(chosen));select(0);
  }

  // Research Methods overflow marquee, sharing the portfolio's native scroll
  // and compact Hugeicons pause control. Clone only to cover a true overflow.
  const methods=page.querySelector('.case-methods');
  if(methods){
    const track=methods.querySelector('.case-methods__track'),control=methods.querySelector('.case-methods__motion');
    const originals=[...track.children],labels=control.querySelectorAll('.visually-hidden');
    let clones=[],cycle=0,position=0,expected=0,overflow=false,paused=false,visible=false,hover=false,focus=false,drag=null,frame=0,last=0,holdUntil=0,settleTimer=0;
    const mod=(a,n)=>((a%n)+n)%n;
    function write(x){position=x;track.scrollLeft=x;expected=track.scrollLeft;}
    function normalized(x){return cycle?cycle+mod(x-cycle,cycle):x;}
    function clone(node){const c=node.cloneNode(true);c.setAttribute('aria-hidden','true');c.inert=true;c.dataset.marqueeClone='';c.removeAttribute('id');return c;}
    function toggleState(){control.hidden=!overflow||reduced.matches;control.dataset.paused=String(paused);labels[0].hidden=paused;labels[1].hidden=!paused;}
    function geometry(){
      const gap=parseFloat(getComputedStyle(track).columnGap)||8,needed=originals.reduce((sum,c)=>sum+c.getBoundingClientRect().width,0)+(originals.length-1)*gap;
      const next=needed>track.clientWidth+1,repeat=next&&!reduced.matches;
      const phase=cycle?mod(track.scrollLeft-cycle,cycle)/cycle:0;
      overflow=next;methods.dataset.overflow=String(next);track.tabIndex=next?0:-1;
      clones.forEach(c=>c.remove());clones=[];cycle=0;
      if(repeat){
        const leading=originals.map(clone),trailing=originals.map(clone);
        clones=[...leading,...trailing];track.prepend(...leading);track.append(...trailing);
        cycle=originals[0].offsetLeft-leading[0].offsetLeft;
        if(cycle>0)write(cycle+phase*cycle);
      }else write(0);
      toggleState();last=0;schedule();
    }
    function eligible(){return overflow&&cycle>0&&!paused&&!reduced.matches&&visible&&!document.hidden&&!hover&&!focus&&!drag;}
    function schedule(){if(!frame&&eligible())frame=requestAnimationFrame(tick);}
    function tick(now){
      frame=0;if(!eligible()){last=0;return;}
      const dt=last?Math.min(50,now-last):0;last=now;
      if(now>=holdUntil)write(normalized(position+24*dt/1000));
      schedule();
    }
    function manual(){last=0;position=track.scrollLeft;expected=position;holdUntil=performance.now()+1500;schedule();}
    function togglePause(){paused=!paused;last=0;toggleState();schedule();}
    control.addEventListener('click',togglePause);
    track.addEventListener('keydown',e=>{if(overflow&&!reduced.matches&&[' ','Enter'].includes(e.key)){e.preventDefault();togglePause();}});
    methods.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;last=0;}});
    methods.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;last=0;schedule();}});
    methods.addEventListener('focusin',e=>{focus=e.target.matches(':focus-visible');last=0;});
    methods.addEventListener('focusout',()=>queueMicrotask(()=>{focus=methods.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');last=0;schedule();}));
    track.addEventListener('scroll',()=>{if(Math.abs(track.scrollLeft-expected)>1){manual();clearTimeout(settleTimer);settleTimer=setTimeout(()=>{if(cycle&&!drag)write(normalized(track.scrollLeft));manual();},160);}},{passive:true});
    track.addEventListener('wheel',e=>{if(e.deltaX||e.shiftKey)manual();},{passive:true});
    track.addEventListener('pointerdown',e=>{manual();drag={id:e.pointerId,x:e.clientX,scroll:track.scrollLeft,mouse:e.pointerType==='mouse',moved:false};});
    track.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!drag.mouse)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5&&!drag.moved){drag.moved=true;track.setPointerCapture(e.pointerId);track.classList.add('is-dragging');}if(drag.moved){e.preventDefault();track.scrollLeft=drag.scroll-dx;}});
    function end(e){if(!drag||drag.id!==e.pointerId)return;const tapped=e.type==='pointerup'&&Math.abs(e.clientX-drag.x)<5&&Math.abs(track.scrollLeft-drag.scroll)<3;drag=null;track.classList.remove('is-dragging');manual();if(tapped&&overflow&&!reduced.matches&&e.pointerType!=='mouse')togglePause();}
    track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);track.addEventListener('lostpointercapture',end);
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;schedule();},{threshold:.05}).observe(methods);
    const resize=new ResizeObserver(geometry);resize.observe(methods);originals.forEach(c=>resize.observe(c));
    const language=new MutationObserver(geometry);originals.forEach(c=>language.observe(c,{childList:true,characterData:true,subtree:true}));
    document.fonts.ready.then(geometry);reduced.addEventListener('change',geometry);document.addEventListener('visibilitychange',()=>{last=0;schedule();});geometry();
  }
  // A single closed sequence of real project cards. Calculate every projected edge
  // before laying out its neighbour; the same screen-space gap survives perspective.
  const orbit=page.querySelector('[data-ellipse-carousel]');
  if(orbit){
    const stage=orbit.querySelector('.case-more__stage');
    const toggle=page.querySelector('.case-more__motion');
    const cards=[...stage.querySelectorAll(':scope > .project-card')];
    const desktop=matchMedia('(min-width:75rem)');
    const mobile=matchMedia('(width < 768px)');
    const manualPreview=new URLSearchParams(location.search).get('more')==='manual';
    const count=cards.length, mod=(x,n)=>((x%n)+n)%n;
    let active=false,anchor=0,anchorX=0,width=0,cardWidth=0,perspective=1,gap=12,frame=0,last=0;
    let paused=false,visible=false,hover=false,focus=false,drag=null,squelch=false,holdUntil=0,tween=null;
    let positions=new Map();
    const speed=34; // CSS pixels per second.
    const labels=toggle.querySelectorAll('.visually-hidden');
    function updateToggle(){
      toggle.hidden=!active;toggle.dataset.paused=String(paused);
      labels[0].hidden=paused;labels[1].hidden=!paused;
    }
    function poseAt(x){
      // Front faces are flat at the centre, outer edges approach the viewer:
      // mirrored, gently concave arc as in the visual reference.
      const intensity=mobile.matches ? .38 : desktop.matches ? 1 : .75;
      const a=Math.asin(Math.max(-.84,Math.min(.84,x/(width*.90))));
      const z=width*.48*intensity*(1-Math.cos(a)),turn=-a*.52*intensity;
      // x is the desired projected centre, not the pre-perspective translation.
      const worldX=x*(perspective-z)/perspective;
      const half=cardWidth/2,c=Math.cos(turn),s=Math.sin(turn);
      const project=u=>(worldX+u*c)*perspective/(perspective-z+u*s);
      const l=project(-half),r=project(half);
      return {x,worldX,z,turn,left:Math.min(l,r),right:Math.max(l,r)};
    }
    function solve(edge,target){
      // Strictly monotone projected edge: bounded bisection does not measure DOM
      // or depend on a CSS gap after transforms. Error < 0.02 CSS px.
      let lo=target-cardWidth*2-gap,hi=target+cardWidth*2+gap;
      for(let i=0;i<20;i++){const m=(lo+hi)/2;if(poseAt(m)[edge]<target)lo=m;else hi=m;}
      return poseAt((lo+hi)/2);
    }
    function normalise(){
      for(let i=0;i<64;i++){
        const a=poseAt(anchorX),next=solve('left',a.right+gap),prev=solve('right',a.left-gap);
        if(Math.abs(next.x)+.01<Math.abs(anchorX)){anchor=mod(anchor+1,count);anchorX=next.x;}
        else if(Math.abs(prev.x)+.01<Math.abs(anchorX)){anchor=mod(anchor-1,count);anchorX=prev.x;}
        else break;
      }
    }
    function render(recenter=true){
      if(!active||!width||!cardWidth)return;
      if(recenter)normalise();
      const poses=new Map([[anchor,poseAt(anchorX)]]);
      let prev=poses.get(anchor),next=prev;
      for(let i=1;i<=Math.floor((count-1)/2);i++){prev=solve('right',prev.left-gap);poses.set(mod(anchor-i,count),prev);}
      for(let i=1;i<=Math.floor(count/2);i++){next=solve('left',next.right+gap);poses.set(mod(anchor+i,count),next);}
      positions=poses;
      cards.forEach((card,i)=>{
        const q=poses.get(i),outside=q.right<-width/2||q.left>width/2;
        // Real CSS perspective handles scale and mirrored tilt. Image, title and
        // tags are one card and share this exact transform.
        card.style.transform='translate3d(calc(-50% + '+q.worldX.toFixed(3)+'px),var(--orbit-y, -50%),'+q.z.toFixed(3)+'px) rotateY('+q.turn.toFixed(6)+'rad)';
        card.style.opacity=outside?'0':'1';card.dataset.orbitHidden=String(outside);
      });
    }
    function geometry(){
      if(!active)return;
      const w=orbit.clientWidth;if(!w)return;
      if(width)anchorX*=w/width;width=w;
      const size=mobile.matches?Math.min(320,w*.76):desktop.matches?Math.min(600,w*.30):Math.min(420,w*.39);
      stage.style.setProperty('--orbit-card-width',size+'px');
      perspective=Math.max(1000,w*1.65);
      stage.style.setProperty('--orbit-perspective',perspective+'px');
      cardWidth=parseFloat(getComputedStyle(cards[0]).width)||cards[0].offsetWidth;
      gap=parseFloat(getComputedStyle(stage).columnGap)||12;
      const height=Math.max(...cards.map(c=>c.offsetHeight));
      const image=cards[0].querySelector('.project-card__visual');
      const mediaCenter=image.offsetTop+image.offsetHeight/2;
      stage.style.setProperty('--orbit-y',(-mediaCenter)+'px');
      stage.style.setProperty('--orbit-height',Math.ceil(height+64)+'px');
      stage.style.setProperty('--orbit-center',(mediaCenter+32)+'px');render();
    }
    function eligible(){return active&&visible&&!document.hidden&&!paused&&!hover&&!focus&&!drag;}
    function schedule(){if(!frame&&active&&(tween||eligible()))frame=requestAnimationFrame(tick);}
    function tick(now){
      frame=0;if(!active){last=0;return;}
      if(tween){
        const t=Math.min(1,(now-tween.start)/420),eased=1-Math.pow(1-t,3);
        anchorX=tween.from*(1-eased);render(false);
        if(t===1){tween=null;render();}last=now;schedule();return;
      }
      if(!eligible()){last=0;return;}
      const dt=last?Math.min(50,now-last):0;last=now;
      if(now>=holdUntil){anchorX-=speed*dt/1000;render();}schedule();
    }
    function stopForManual(){tween=null;last=0;holdUntil=performance.now()+1200;}
    function advance(dx){anchorX+=Math.max(-width*2,Math.min(width*2,dx));render();}
    function center(index,smooth=false){
      stopForManual();const q=positions.get(index);
      anchor=index;
      if(smooth&&q&&Math.abs(q.x)<width*.65){anchorX=q.x;tween={from:anchorX,start:performance.now()};schedule();}
      else {anchorX=0;render();}
    }
    function mode(){
      const next=!reduced.matches&&!manualPreview;
      if(next===active){updateToggle();return;}
      active=next;tween=null;last=0;drag=null;stage.classList.remove('is-dragging');
      if(active){stage.scrollLeft=0;orbit.dataset.ellipse='active';geometry();}
      else{
        delete orbit.dataset.ellipse;
        ['--orbit-card-width','--orbit-height','--orbit-perspective','--orbit-y','--orbit-center'].forEach(key=>stage.style.removeProperty(key));
        cards.forEach(c=>{c.style.removeProperty('transform');c.style.removeProperty('opacity');delete c.dataset.orbitHidden;});
      }
      updateToggle();schedule();
    }
    toggle.addEventListener('click',()=>{paused=!paused;last=0;updateToggle();schedule();});
    orbit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;last=0;}});
    orbit.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;last=0;schedule();}});
    const section=orbit.closest('.case-more');
    section.addEventListener('focusin',e=>{
      focus=e.target.matches(':focus-visible');last=0;const card=e.target.closest('.project-card');
      if(active&&card&&e.target.matches(':focus-visible'))center(cards.indexOf(card));
    });
    section.addEventListener('focusout',()=>queueMicrotask(()=>{focus=section.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');last=0;schedule();}));
    stage.addEventListener('keydown',e=>{
      if(e.target!==stage||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();focus=true;
      if(active){
        if(e.key==='Home')center(0);
        else if(e.key==='End')center(count-1);
        else center(mod(anchor+(e.key==='ArrowRight'?1:-1),count),true);
      }else{
        const left=e.key==='Home'?0:e.key==='End'?stage.scrollWidth:stage.scrollLeft+(e.key==='ArrowRight'?1:-1)*(cards[0].offsetWidth+(parseFloat(getComputedStyle(stage).columnGap)||12));
        stage.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});
      }
    });
    stage.addEventListener('wheel',e=>{
      if(!active||(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return;
      e.preventDefault();stopForManual();advance(-(e.deltaX||e.deltaY));schedule();
    },{passive:false});
    stage.addEventListener('pointerdown',e=>{
      if((!active&&e.pointerType!=='mouse')||e.button!==0)return;stopForManual();squelch=false;
      drag={x:e.clientX,lastX:e.clientX,y:e.clientY,id:e.pointerId,scroll:stage.scrollLeft,moved:false};
    });
    stage.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved){
        if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return;
        drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');
      }
      e.preventDefault();
      if(active){advance(e.clientX-drag.lastX);drag.lastX=e.clientX;}
      else stage.scrollLeft=drag.scroll-dx;
    });
    function end(e){
      if(!drag||(e&&drag.id!==e.pointerId))return;const moved=drag.moved;drag=null;stage.classList.remove('is-dragging');
      if(moved){squelch=true;setTimeout(()=>squelch=false,350);}
      holdUntil=performance.now()+1200;last=0;schedule();
    }
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',end);
    stage.addEventListener('click',e=>{if(squelch){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
    stage.addEventListener('dragstart',e=>e.preventDefault());
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;schedule();},{threshold:.05}).observe(orbit);
    const resize=new ResizeObserver(geometry);resize.observe(orbit);cards.forEach(c=>resize.observe(c));
    desktop.addEventListener('change',geometry);mobile.addEventListener('change',geometry);reduced.addEventListener('change',mode);
    document.addEventListener('visibilitychange',()=>{last=0;schedule();});
    mode();
  }
})();
