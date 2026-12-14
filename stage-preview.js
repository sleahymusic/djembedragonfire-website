(() => {
  const root=document.documentElement, $=(q)=>document.querySelector(q);
  document.body.classList.add('ready');
  const header=$('.artist-header'), toggle=$('.artist-menu-toggle'), menu=$('#artistMenu');
  const isSmall=matchMedia('(max-width: 930px)');
  const isMenuOpen=()=>toggle.getAttribute('aria-expanded')==='true';
  const closeMenu=(returnFocus=false)=>{
    if(!isMenuOpen()) return;
    toggle.setAttribute('aria-expanded','false');
    if(returnFocus) toggle.focus();
  };
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(!isMenuOpen())));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
  document.addEventListener('click',e=>{if(!header.contains(e.target))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isMenuOpen()){e.preventDefault();closeMenu(true);}});
  isSmall.addEventListener('change',()=>closeMenu());
  const showLink=menu.querySelector('a[href$="#shows"]');
  function setActiveShow(){
    const onShows=location.hash==='#shows' && (location.pathname==='/' || location.pathname.endsWith('/index.html'));
    if(onShows){showLink.setAttribute('aria-current','location');header.querySelector('.artist-brand').removeAttribute('aria-current');}
    else{showLink.removeAttribute('aria-current');if(location.pathname==='/' || location.pathname.endsWith('/index.html'))header.querySelector('.artist-brand').setAttribute('aria-current','page');}
  }
  window.addEventListener('hashchange',setActiveShow);
  setActiveShow();
  const flakes=$('.preview-snow'), frag=document.createDocumentFragment();
  for(let j=0;j<48;j++){
    const i=document.createElement('i'), crystal=j%3===0;
    const duration=crystal ? 12+(j*7)%13 : 9+(j*7)%10;
    if(crystal) i.className='snow-crystal';
    i.style.cssText=[
      '--left:'+((j*37+5)%100)+'%',
      '--size:'+(crystal ? 10+(j*5)%10 : 2+j%4)+'px',
      '--opacity:'+(crystal ? .39+(j%7)*.065 : .17+(j%7)*.076),
      '--duration:'+duration+'s',
      '--delay:-'+(duration*((j*71+19)%97)/97).toFixed(2)+'s',
      '--drift:'+((j*31)%92-46)+'px',
      '--tilt:'+((j*57)%120-60)+'deg',
      '--spin:'+(j%2===0 ? 95+j*3 : -90-j*3)+'deg'
    ].join(';');
    frag.appendChild(i);
  }
  flakes.appendChild(frag);
  document.addEventListener('click',ev=>{
    if(!(ev.target instanceof Element))return;
    const trigger=ev.target.closest('button[data-embed]');
    if(!trigger)return;
    const iframe=document.createElement('iframe'), src=new URL(trigger.dataset.embed, location.href);iframe.title=trigger.getAttribute('aria-label')||'Media player';
    if(src.hostname.endsWith('youtube-nocookie.com')||src.hostname==='www.youtube.com')src.searchParams.set('autoplay','1');
    iframe.className=src.hostname==='calendar.google.com'?'preview-embed calendar-embed':'preview-embed';iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;iframe.src=src.href;trigger.replaceWith(iframe);iframe.focus();
  });
  const nextListing=$('#previewNextListing');
  if(nextListing){
    if (Date.parse(nextListing.dataset.start) < Date.now()) nextListing.textContent='See the full calendar for the next performance.';
    fetch('https://calendar.djembedragonfire.com/next',{signal:AbortSignal.timeout(4500)}).then(r=>{if(!r.ok)throw Error('calendar');return r.json()}).then(d=>{
      if(!d.ok||!d.title||!d.dateLabel||!d.timeLabel||!(Date.parse(d.start)>Date.now()))return;
      const strong=document.createElement('b');strong.textContent=d.title;nextListing.replaceChildren(strong,' · '+d.dateLabel+' · '+d.timeLabel);
    }).catch(()=>{});
  }
  const status=$('#previewStreamStatus'), source=$('#liveAudio');
  if(status) fetch('https://stream.djembedragonfire.com/status',{signal:AbortSignal.timeout(4800),cache:'no-store'}).then(r=>{if(!r.ok)throw Error('status');return r.json()}).then(d=>{status.textContent=d.live?'Live now':'Not live right now';if(d.live){status.parentElement.classList.add('live');const link=$('#showstripAction');link.href='#watch-live';link.textContent='Watch or listen';const primary=$('#heroMainAction');primary.href='#watch-live';primary.textContent='Watch live';}const pill=$('#streamLivePill');if(pill)pill.textContent=d.live?'Live now':'Stream offline';}).catch(()=>{status.textContent='Live status unavailable';const pill=$('#streamLivePill');if(pill)pill.textContent='Try the player or check the live site';});
  source?.addEventListener('play',()=>root.classList.add('preview-audio-on'));
  source?.addEventListener('pause',()=>root.classList.remove('preview-audio-on'));
  source?.addEventListener('ended',()=>root.classList.remove('preview-audio-on'));
  const live=$('#previewLiveButton'), vid=$('#previewVrcdnVideo'), notice=$('#previewLiveStatus');
  let player, library;
  function loadPlayer(){if(window.mpegts)return Promise.resolve();if(!library){library=new Promise((ok,fail)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mpegts.js@1.8.0/dist/mpegts.min.js';s.onload=ok;s.onerror=fail;document.head.append(s);}).catch(err=>{library=null;throw err});}return library;}
  live?.addEventListener('click',async()=>{
    if(!vid.paused){vid.pause();live.textContent='Resume live video';return;}
    const mp4=live.dataset.mp4;live.disabled=true;notice.textContent='Connecting to live video…';vid.hidden=false;
    try{
      if(!player&&!vid.src){try{await loadPlayer();}catch{} if(window.mpegts?.getFeatureList().mseLivePlayback){player=window.mpegts.createPlayer({type:'mpegts',isLive:true,url:live.dataset.hls});player.attachMediaElement(vid);player.on(window.mpegts.Events.ERROR,()=>{notice.textContent='Video is offline or unavailable; try the direct player.';try{player.destroy()}catch{}player=null;vid.removeAttribute('src');vid.load();live.textContent='Retry live video';live.disabled=false;});player.load();}else vid.src=mp4;}
      await vid.play();live.textContent='Pause live video';notice.textContent='Live player connected.';
    }catch{notice.textContent='Video is offline or unavailable; try the direct player.';live.textContent='Retry live video';}
    finally{live.disabled=false;}
  });
  // Booking/contact form is wired to the production endpoint by contact.html directly.
})();
