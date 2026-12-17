/* Phase 39 — accessible homepage hero carousel controls */
(() => {
  "use strict";

  function initHeroCarousel(){
    const root=document.getElementById("hero");
    if(!root || root.style.display==="none" || root.getAttribute("aria-hidden")==="true") return;

    const slides=Array.from(root.querySelectorAll(".hero-slide"));
    const dotsWrap=root.querySelector("#heroDots");
    const previous=root.querySelector("#heroPrev");
    const next=root.querySelector("#heroNext");
    const pauseButton=root.querySelector("#heroPause");
    const sceneLabel=root.querySelector("#heroSceneLabel");
    const counter=root.querySelector("#heroCounter");
    if(slides.length<2 || !dotsWrap || !previous || !next || !pauseButton) return;

    const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const delay=8200;
    let activeIndex=Math.max(0,slides.findIndex(slide=>slide.classList.contains("is-active")));
    let timer=null;
    let manuallyPaused=reducedMotion;
    let pointerInside=false;
    let focusInside=false;
    let inView=true;
    let touchStart=null;

    function buildDots(){
      const existing=Array.from(dotsWrap.querySelectorAll("button"));
      while(existing.length>slides.length) existing.pop().remove();
      for(let i=existing.length;i<slides.length;i++){
        const dot=document.createElement("button");
        dot.className="hero-dot";
        dot.type="button";
        dotsWrap.append(dot);
      }
      Array.from(dotsWrap.querySelectorAll("button")).forEach((dot,index)=>{
        dot.type="button";
        dot.classList.toggle("is-active",index===activeIndex);
        dot.setAttribute("aria-label","Show slide "+(index+1));
        dot.setAttribute("aria-current",index===activeIndex?"true":"false");
      });
    }

    function render(index){
      activeIndex=(index+slides.length)%slides.length;
      slides.forEach((slide,i)=>{
        const active=i===activeIndex;
        slide.classList.toggle("is-active",active);
        slide.setAttribute("aria-hidden",active?"false":"true");
        slide.setAttribute("aria-label",(i+1)+" of "+slides.length);
      });
      Array.from(dotsWrap.querySelectorAll("button")).forEach((dot,i)=>{
        const active=i===activeIndex;
        dot.classList.toggle("is-active",active);
        dot.setAttribute("aria-current",active?"true":"false");
      });
      const slide=slides[activeIndex];
      if(sceneLabel) sceneLabel.textContent=slide.dataset.label || ("WINTER DESTINATION "+String(activeIndex+1).padStart(2,"0"));
      if(counter) counter.textContent=String(activeIndex+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
      root.dataset.activeSlide=String(activeIndex+1);
      schedule();
    }

    function stop(){
      if(timer!==null){
        window.clearTimeout(timer);
        timer=null;
      }
    }

    function canAutoplay(){
      return !reducedMotion && !manuallyPaused && !pointerInside && !focusInside &&
        document.visibilityState==="visible" && inView;
    }

    function schedule(){
      stop();
      if(!canAutoplay()) return;
      timer=window.setTimeout(()=>render(activeIndex+1),delay);
    }

    function setManualPause(paused){
      if(reducedMotion){
        manuallyPaused=true;
        pauseButton.textContent="Motion off";
        pauseButton.disabled=true;
        pauseButton.setAttribute("aria-pressed","true");
        pauseButton.setAttribute("aria-label","Automatic slides disabled by reduced-motion preference");
        stop();
        return;
      }
      manuallyPaused=!!paused;
      pauseButton.disabled=false;
      pauseButton.textContent=manuallyPaused?"Play":"Pause";
      pauseButton.setAttribute("aria-pressed",manuallyPaused?"true":"false");
      pauseButton.setAttribute("aria-label",manuallyPaused?"Play automatic slides":"Pause automatic slides");
      schedule();
    }

    buildDots();
    render(activeIndex);
    setManualPause(manuallyPaused);

    previous.addEventListener("click",()=>render(activeIndex-1));
    next.addEventListener("click",()=>render(activeIndex+1));
    pauseButton.addEventListener("click",()=>setManualPause(!manuallyPaused));
    dotsWrap.addEventListener("click",event=>{
      const dot=event.target.closest("button");
      if(!dot)return;
      const index=Array.from(dotsWrap.querySelectorAll("button")).indexOf(dot);
      if(index>=0)render(index);
    });

    root.addEventListener("keydown",event=>{
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      if(event.target.closest("input,select,textarea"))return;
      if(event.key==="ArrowLeft"){event.preventDefault();render(activeIndex-1);}
      else if(event.key==="ArrowRight"){event.preventDefault();render(activeIndex+1);}
    });

    root.addEventListener("mouseenter",()=>{pointerInside=true;stop();});
    root.addEventListener("mouseleave",()=>{pointerInside=false;schedule();});
    root.addEventListener("focusin",()=>{focusInside=true;stop();});
    root.addEventListener("focusout",event=>{
      if(!root.contains(event.relatedTarget)){focusInside=false;schedule();}
    });
    root.addEventListener("touchstart",event=>{
      const touch=event.changedTouches?.[0];
      if(touch)touchStart={x:touch.clientX,y:touch.clientY};
    },{passive:true});
    root.addEventListener("touchend",event=>{
      const touch=event.changedTouches?.[0];
      if(!touch || !touchStart)return;
      const dx=touch.clientX-touchStart.x;
      const dy=touch.clientY-touchStart.y;
      touchStart=null;
      if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.2) render(activeIndex+(dx<0?1:-1));
    },{passive:true});

    document.addEventListener("visibilitychange",schedule);
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        const entry=entries[0];
        inView=!!entry?.isIntersecting;
        if(inView)schedule();else stop();
      },{threshold:.08});
      observer.observe(root);
    }
    window.addEventListener("pagehide",stop,{once:true});
    window.addEventListener("pageshow",schedule);
  }

  function initCardLightTracking(){
    const homeTools=document.getElementById("home-tools");
    if(!homeTools || homeTools.style.display==="none" || homeTools.getAttribute("aria-hidden")==="true") return;
    if(window.matchMedia?.("(hover: none), (pointer: coarse)").matches ||
       window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    homeTools.querySelectorAll(".home-tool-card").forEach(card=>{
      card.addEventListener("pointermove",event=>{
        const rect=card.getBoundingClientRect();
        card.style.setProperty("--phase39-pointer-x",(event.clientX-rect.left)+"px");
        card.style.setProperty("--phase39-pointer-y",(event.clientY-rect.top)+"px");
      },{passive:true});
      card.addEventListener("pointerleave",()=>{
        card.style.removeProperty("--phase39-pointer-x");
        card.style.removeProperty("--phase39-pointer-y");
      },{passive:true});
    });
  }

  function init(){
    initHeroCarousel();
    initCardLightTracking();
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
