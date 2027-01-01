/* Progressive enhancement: navigation, reveal on scroll, project filters. */
(() => {
  "use strict";
  const root=document.documentElement;
  root.classList.add("js-enabled");
  const menu=document.querySelector(".menu-toggle"),nav=document.getElementById("site-nav");
  function setMenu(open){
    menu.setAttribute("aria-expanded",String(open));
    menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
    nav.classList.toggle("open",open);
  }
  menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>setMenu(false)));
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){
      setMenu(false);menu.focus();
    }
  });
  document.addEventListener("click",event=>{
    if(menu.getAttribute("aria-expanded")==="true"&&!menu.contains(event.target)&&!nav.contains(event.target))setMenu(false);
  });
  const mobile=matchMedia("(max-width:760px)");
  const onViewport=()=>{if(!mobile.matches)setMenu(false);};
  if(mobile.addEventListener)mobile.addEventListener("change",onViewport);
  else if(mobile.addListener)mobile.addListener(onViewport);
  const cards=Array.from(document.querySelectorAll(".project-card"));
  const filters=Array.from(document.querySelectorAll(".filter"));
  const count=document.getElementById("filter-count");
  filters.forEach(button=>button.addEventListener("click",()=>{
    const wanted=button.dataset.filter;
    let visible=0;
    for(const card of cards){
      const show=wanted==="all"||card.dataset.category.split(/\s+/).includes(wanted);
      card.hidden=!show;
      if(show)visible++;
    }
    for(const control of filters){
      const selected=control===button;
      control.classList.toggle("active",selected);
      control.setAttribute("aria-pressed",String(selected));
    }
    count.textContent=visible+" project"+(visible===1?"":"s");
  }));
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const revealed=Array.from(document.querySelectorAll(".reveal"));
  if("IntersectionObserver" in window){
    // Reveal animations are never essential: users who prefer less motion
    // see all content immediately, and a keyboard focus makes a card visible.
    let observer;
    function motion(){
      if(observer)observer.disconnect();
      root.classList.remove("motion-ok");
      if(reduce.matches){revealed.forEach(el=>el.classList.add("visible"));return;}
      observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}
        });
      },{threshold:.06,rootMargin:"0px 0px 16px 0px"});
      // Hero should already be readable on first paint.
      revealed.filter(el=>el.getBoundingClientRect().top<innerHeight).forEach(el=>el.classList.add("visible"));
      for(const el of revealed)if(!el.classList.contains("visible"))observer.observe(el);
      root.classList.add("motion-ok");
    }
    motion();
    if(reduce.addEventListener)reduce.addEventListener("change",motion);
    else if(reduce.addListener)reduce.addListener(motion);
    const links=Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections=links.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
    const active=new IntersectionObserver(entries=>{
      const current=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(current)for(const a of links){
        if(a.hash==="#"+current.target.id)a.setAttribute("aria-current","location");
        else a.removeAttribute("aria-current");
      }
    },{rootMargin:"-20% 0px -55% 0px",threshold:0});
    sections.forEach(section=>active.observe(section));
  }
  document.getElementById("year").textContent=new Date().getFullYear();
})();
