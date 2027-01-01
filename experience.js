// Recipe browsing and cooking views. All calculations and saved settings stay in app.js.
'use strict';
Object.assign(shapes, {
  Oben:'M5 11l7-7 7 7M12 4v16',
  Karten:'M7 3.5h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1ZM2 6.5v11m20-11v11',
  Plus:'M5 12h14M12 5v14', Minus:'M5 12h14', Stift:'M14 5l5 5M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20Z',
  Foto:'M3 9a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  Rezept:'M5 3.5h14V21l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6m-6 4h6',
  Tropfen:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12Zm-3.5 12a3.5 3.5 0 0 0 3.5 3.5',
  Maß:'M3 8h18v8H3ZM7 8v3m5-3v4m5-4v3',
  Auswahl:'m8 9 4-4 4 4m-8 6 4 4 4-4'
});
const familyNames={Pizza:'Pizzen',Brot:'Brote',Brötchen:'Brötchen',Süßes:'Süßes',Kuchen:'Kuchen',Küche:'Küche',Wissen:'Wissen',Setup:'Setup'};
const familyLink=c=>({Süßes:'Alles Süße',Küche:'Zur Küche',Wissen:'Zum Wissen',Setup:'Zum Setup'})[c]||'Alle '+familyNames[c];
const motion=()=>reducedPanelMotion.matches?'instant':'smooth';
let pageCleanups=[], shelfIndex=0, activePanel='options';
function disposeExperience(){
  pageCleanups.splice(0).forEach(stop=>stop());
  document.querySelector('#choices')?.close?.();
}
function observeInView(node,cb,threshold=.2,cleanups=pageCleanups){
  if (!window.IntersectionObserver) { cb(true);return; }
  const obs = new IntersectionObserver(([entry])=>cb(entry.isIntersecting&&entry.intersectionRatio>=threshold),{threshold});
  obs.observe(node);
  cleanups.push(()=>obs.disconnect());
}
// Only the landing page uses the studio images and films.
function artwork(art,priority=false){
  const pizza=art==='napoli',waffle=art==='start-herzwaffeln';
  const poster=waffle?'waffel-stibitzen-start':art;
  const version=pizza?'?v=6.10':waffle?'?v=6.14':'';
  return `<span class="product"><img src="assets/${poster}.webp${version}" width="${pizza||waffle?930:1706}" height="${pizza||waffle?512:922}" alt="" fetchpriority="${priority?'high':'low'}">${art==='kruste'?
    '<video muted loop playsinline preload="none" poster="assets/kruste.webp" aria-hidden="true" data-movie="assets/kruste.mp4"></video>':''}</span>`;
}
const movieToggle=art=>art==='kruste'?`<button class="film-toggle circle play" aria-label="Brotfilm abspielen">${ico('Play')}</button>`:'';

// Play once per mounted homepage, including after returning from a recipe.
function playPizzaIntro(){
  if (reducedPanelMotion.matches || navigator.connection?.saveData) return;
  const product=app.querySelector('.napoli .product');
  if (!product || product.querySelector('.pizza-intro')) return;

  // The final frame stays underneath and determines the layout throughout.
  const layer=document.createElement('span');
  layer.className='pizza-intro';
  layer.setAttribute('aria-hidden','true');
  const video=document.createElement('video');
  video.muted=true;
  video.playsInline=true;
  video.disablePictureInPicture=true;
  layer.append(video);
  product.append(layer);

  let timer,frame,started=false,finished=false;
  function releaseVideo(){
    video.onplaying=video.onended=video.onerror=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  function remove(){
    finished=true;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',start);
    reducedPanelMotion.removeEventListener('change',remove);
    layer.remove();
    if (video.parentNode) releaseVideo();
    const index=pageCleanups.indexOf(remove);
    if (index>=0) pageCleanups.splice(index,1);
  }
  function finish(){
    if (finished) return;
    finished=true;
    layer.classList.add('finished');
    clearTimeout(timer);
    timer=setTimeout(remove,230);
  }
  // Some mobile browsers block even silent inline playback in low power mode.
  function fallback(){
    if (finished || !video.parentNode) return;
    if (started) return finish();
    const image=new Image();
    image.alt='';
    image.onerror=finish;
    image.onload=()=>{
      if (finished) return;
      clearTimeout(timer);
      timer=setTimeout(finish,5042);
    };
    video.replaceWith(image);
    releaseVideo();
    image.src='assets/napoli-lift.webp?v=6.10';
  }
  function start(){
    if (document.hidden || finished || !product.isConnected) return;
    document.removeEventListener('visibilitychange',start);
    timer=setTimeout(finish,10000);
    video.onplaying=()=>{
      started=true;
      video.classList.add('rolling');
      clearTimeout(timer);
      timer=setTimeout(finish,7000);
    };
    video.onended=finish;
    video.onerror=fallback;
    video.src='assets/napoli-lift.mp4?v=6.10';
    video.play().catch(fallback);
  }
  pageCleanups.push(remove);
  reducedPanelMotion.addEventListener('change',remove);
  // History restoration can briefly mount the front page before a recipe.
  // Wait a frame so navigation can dispose it before the video starts.
  frame=requestAnimationFrame(()=>{
    if (finished || !product.isConnected) return;
    if (document.hidden) document.addEventListener('visibilitychange',start);
    else start();
  });
}
// The waffle only starts once per homepage visit, when its picture enters view.
function playWaffleIntro(){
  const product=app.querySelector('.waffeln .product');
  const poster=product?.querySelector('img');
  if (!poster || reducedPanelMotion.matches || navigator.connection?.saveData) return;
  const endSrc='assets/waffel-stibitzen-ende.webp?v=6.14';
  let inView=false,started=false,finished=false,disposed=false,ready=false,hasPlayed=false,layer,video,timer,frame,paint;
  // Decode the final still BEFORE playback. Never reload the visible start image
  // at the end: Safari can briefly paint the old image or reset the movie surface.
  const endImage=new Image();
  endImage.alt=poster.alt;
  endImage.width=poster.width;
  endImage.height=poster.height;
  endImage.decoding='async';
  function installEnd(){
    if (poster.parentNode===product) poster.replaceWith(endImage);
  }
  function releaseVideo(){
    if (!video) return;
    if (frame!=null && video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frame);
    video.onplaying=video.onended=video.onerror=video.ontimeupdate=null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video=null;
  }
  function stop(){
    disposed=true;
    clearTimeout(timer);
    cancelAnimationFrame(paint);
    document.removeEventListener('visibilitychange',maybeStart);
    reducedPanelMotion.removeEventListener('change',finish);
    layer?.remove();
    releaseVideo();
  }
  function finish(keepFrame=false){
    if (disposed || finished || !started || !ready) return;
    finished=true;
    clearTimeout(timer);
    cancelAnimationFrame(paint);
    // Put the already-decoded still underneath, ready if the movie surface
    // ever becomes unavailable. Never bring the original start image back.
    installEnd();
    // Normal playback ends by pausing the actual decoded video frame.
    // Switching from video to a WebP changes Safari's colour rendering,
    // creating a visible brightness jump even though both show the same food.
    if (keepFrame===true && video && !video.ended && video.currentTime>0) {
      if (frame!=null && video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frame);
      video.onplaying=video.onended=video.onerror=video.ontimeupdate=null;
      video.pause();
      return; // Keep the opaque video surface; release only on navigation.
    }
    // If playback cannot finish normally, the preloaded still is the fallback.
    if (layer) layer.style.visibility='hidden';
    video?.pause();
    paint=requestAnimationFrame(()=>{
      paint=requestAnimationFrame(()=>{
        layer?.remove();
        releaseVideo();
      });
    });
  }
  function nearEnd(time){
    return Number.isFinite(video?.duration) && time>=video.duration-.20;
  }
  function watchFrame(_,meta){
    if (disposed || finished || !video) return;
    // The supplied clip is already motionless here. Freeze just before EOF
    // so the iOS video compositor cannot expose the first frame on teardown.
    if (nearEnd(meta.mediaTime)) return finish(true);
    frame=video.requestVideoFrameCallback(watchFrame);
  }
  function fallback(){
    if (disposed || finished || !video?.parentNode) return;
    if (hasPlayed) return finish();
    cancelAnimationFrame(paint);
    const image=new Image();
    image.alt='';
    image.onerror=finish;
    image.onload=()=>{
      if(disposed||finished) return;
      installEnd();
      clearTimeout(timer);
      timer=setTimeout(finish,4040);
    };
    video.replaceWith(image);
    releaseVideo();
    image.src='assets/waffel-stibitzen.webp?v=6.14';
  }
  function maybeStart(){
    if (disposed || started || !ready || !inView || document.hidden || !product.isConnected ||
        reducedPanelMotion.matches) return;
    started=true;
    document.removeEventListener('visibilitychange',maybeStart);
    layer=document.createElement('span');
    layer.className='waffle-intro';
    layer.setAttribute('aria-hidden','true');
    video=document.createElement('video');
    video.muted=true;
    video.playsInline=true;
    video.disablePictureInPicture=true;
    layer.append(video);
    product.append(layer);
    video.onplaying=()=>{
      if (finished || disposed) return;
      hasPlayed=true;
      video.classList.add('rolling');
      // Once the first movie frame is painted, replace the underlay with the
      // final still. The start image is no longer present when the clip ends.
      paint=requestAnimationFrame(()=>{
        paint=requestAnimationFrame(()=>{if(!disposed&&!finished) installEnd()});
      });
      clearTimeout(timer);
      timer=setTimeout(finish,7000);
      if (video.requestVideoFrameCallback && frame==null)
        frame=video.requestVideoFrameCallback(watchFrame);
    };
    video.ontimeupdate=()=>{if (nearEnd(video.currentTime)) finish(true)};
    video.onended=finish;
    video.onerror=fallback;
    timer=setTimeout(finish,10000);
    video.src='assets/waffel-stibitzen.mp4?v=6.14';
    video.play().catch(fallback);
  }
  function decoded(){
    if(disposed||ready) return;
    ready=true;
    maybeStart();
  }
  pageCleanups.push(stop);
  document.addEventListener('visibilitychange',maybeStart);
  reducedPanelMotion.addEventListener('change',finish);
  observeInView(product,visible=>{inView=visible;maybeStart()},.35);
  endImage.src=endSrc;
  if (typeof endImage.decode==='function') endImage.decode().then(decoded,()=>{});
  else if (endImage.complete && endImage.naturalWidth) decoded();
  else endImage.onload=decoded;
}
function connectMovies(){
  playPizzaIntro();
  playWaffleIntro();
  app.querySelectorAll('.campaign video[data-movie]').forEach(video=>{
    const button=video.closest('.campaign').querySelector('.film-toggle');
    let hold=reducedPanelMotion.matches || navigator.connection?.saveData, visible=false;
    const label=()=>{
      button.innerHTML=ico(video.paused?'Play':'Pause');
      button.setAttribute('aria-label',video.paused?'Brotfilm abspielen':'Brotfilm anhalten');
    };
    const sync=()=>{
      if (!visible || hold || document.hidden) { video.pause();return; }
      if (!video.src) {video.muted=true;video.src=video.dataset.movie;}
      video.play().catch(label);
    };
    video.onplaying=()=>{video.classList.add('rolling');label()};
    video.onpause=label;
    video.onerror=()=>{button.hidden=true;video.hidden=true};
    button.onclick=()=>{hold=!video.paused;visible=true;sync()};
    observeInView(video,v=>{visible=v;sync()});
    document.addEventListener('visibilitychange',sync);
    pageCleanups.push(()=>{video.pause();document.removeEventListener('visibilitychange',sync)});
  });
}

// Native scroll snapping works with a finger, keyboard, trackpad or the controls.
function deckMarkup(items,name,kind){
  return `<div class="deck ${kind}" role="region" aria-label="${esc(name)}" aria-roledescription="Karussell">
    <div class="rail" tabindex="0">${items.join('')}</div>
    ${items.length>1?`<div class="reel-controls">
      <button type="button" class="circle prev" aria-label="Zurückblättern">${ico('Zurück')}</button>
      <div class="dots">${items.map((_,n)=>`<button type="button" aria-pressed="${n===0}" aria-label="Karte ${n+1} von ${items.length}"></button>`).join('')}</div>
      <button class="circle next" aria-label="Weiterblättern">${ico('Weiter')}</button>
      <button class="circle play" aria-label="Diashow starten">${ico('Play')}</button>
    </div>`:''}</div>`;
}
function bindDeck(deck,index=0,changed=()=>{},cleanups=pageCleanups){
  if (!deck) return;
  const rail=deck.querySelector('.rail'), slides=[...rail.children],dots=[...deck.querySelectorAll('.dots button')];
  let current=Math.min(index,slides.length-1),auto=0,visible=false,playing=false;
  const pos=i=>slides[i].offsetLeft-slides[0].offsetLeft;
  const mark=i=>{
    current=i;
    dots.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    slides.forEach((s,j)=>s.classList.toggle('here',j===i));
    if(dots.length>9){
      const bar=dots[i].parentElement;
      bar.scrollLeft=dots[i].offsetLeft-bar.offsetLeft-(bar.clientWidth-dots[i].offsetWidth)/2;
    }
    changed(i);
  };
  if(slides.length<2){if(slides.length)mark(0);return}
  const move=(i,instant=false)=>{
    const dest=(i+slides.length)%slides.length;
    rail.scrollTo({left:pos(dest),behavior:instant?'instant':motion()});
    if (instant)mark(dest);
  };
  const button=deck.querySelector('.play');
  const play=on=>{
    playing=on;
    clearInterval(auto);
    if(playing&&visible&&!document.hidden)auto=setInterval(()=>move(current+1),5400);
    button.innerHTML=ico(playing?'Pause':'Play');
    button.setAttribute('aria-label',playing?'Diashow anhalten':'Diashow starten');
  };
  const sync=()=>play(playing);
  observeInView(rail,v=>{visible=v;sync()},.2,cleanups);
  button.onclick=()=>play(!playing);
  const choose=i=>{play(false);move(i)};
  deck.querySelector('.prev').onclick=()=>choose(current-1);
  deck.querySelector('.next').onclick=()=>choose(current+1);
  dots.forEach((b,j)=>b.onclick=()=>choose(j));
  rail.addEventListener('pointerdown',()=>play(false),{passive:true});
  if(deck.classList.contains('showroom')) {
    // The mouse follows the pointer while held; touch and trackpad keep native scrolling.
    let drag=null,suppressClick=false;
    const finishDrag=(e,cancelled=false)=>{
      if(!drag||drag.id!==e.pointerId)return;
      const {x,startIndex,active}=drag;
      drag=null;
      if(!active)return;
      suppressClick=true;
      const nearest=Math.round(rail.scrollLeft/pos(1));
      const delta=e.clientX-x;
      const step=Math.abs(delta)>=Math.min(65,rail.clientWidth*.12)?Math.sign(-delta):0;
      const destination=cancelled?nearest:(step>0?Math.max(nearest,startIndex+1):
        step<0?Math.min(nearest,startIndex-1):nearest);
      rail.classList.remove('is-mouse-dragging');
      if(rail.hasPointerCapture(e.pointerId))rail.releasePointerCapture(e.pointerId);
      move(Math.max(0,Math.min(slides.length-1,destination)));
    };
    rail.addEventListener('pointerdown',e=>{
      suppressClick=false;
      if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,startLeft:rail.scrollLeft,
        startIndex:current,active:false};
    });
    rail.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!(e.buttons&1)){finishDrag(e,true);return;}
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.active){
        if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
        if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return;
        drag.active=true;
        rail.classList.add('is-mouse-dragging');
        rail.setPointerCapture(e.pointerId);
      }
      e.preventDefault();
      rail.scrollLeft=drag.startLeft-dx;
    });
    rail.addEventListener('pointerup',e=>finishDrag(e));
    rail.addEventListener('pointercancel',e=>finishDrag(e,true));
    rail.addEventListener('lostpointercapture',e=>finishDrag(e,true));
    rail.addEventListener('pointerleave',e=>{if(drag&&!drag.active)drag=null});
    rail.addEventListener('dragstart',e=>e.preventDefault());
    rail.addEventListener('click',e=>{
      if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false;}
    },true);
  }
  rail.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1));
    rail.focus({preventScroll:true});
  });
  rail.addEventListener('scroll',()=>{
    const i=Math.round(rail.scrollLeft/pos(1));
    if(i!==current&&slides[i]) mark(i);
  },{passive:true});
  const align=()=>move(current,true);
  align();
  let w=rail.clientWidth;
  const resize=()=>{if(w!==rail.clientWidth){w=rail.clientWidth;align()}};
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',resize);
  cleanups.push(()=>{clearInterval(auto);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync)});
}
function galleryCards(entries,family){
  const items=family?recipeCategories.map((c,n)=> {
    const feature=editions[n], d=data.find(r=>feature?r.name===feature[3]:r.cat===c);
    return {d,i:data.indexOf(d),caption:feature?.[2] || (c==='Wissen'?'Rund ums Backen.':'Einkauf und Timer.')};
  }):entries;
  const cards=items.map(({d,i,caption},position)=>{
    const c=d.cat, title=family?familyNames[c]:titleParts(d).title;
    const goRecipe=`openFeature(${i})`,quantity=matchingRecipes('',c).length;
    if (!family) return `<article class="feature-card recipe-feature editorial" data-recipe-index="${i}" onclick="if(!event.target.closest('button'))${goRecipe}">
      <div class="feature-copy"><h2>${esc(title)}</h2><p>${esc(shortFacts(d))}</p></div>
      <button type="button" class="feature-image" aria-label="${esc(title)} öffnen" onclick="${goRecipe}">
        <img src="${d.pic}" loading="${Math.abs(position-shelfIndex)<=1?'eager':'lazy'}" alt="">
      </button></article>`;
    return `<article class="feature-card editorial">
      <div class="feature-copy"><h2>${esc(title)}</h2><p>${esc(caption)}</p>
      <div class="campaign-actions">
        <button type="button" class="pill outline" onclick="${goRecipe}">${d.ing.length?'Zum Rezept':'Lesen'}</button>
        <button type="button" class="pill" onclick="selectFamily('${c}')">${d.ing.length?'Alle '+quantity+' Rezepte':familyLink(c)}</button>
      </div></div>
      <button type="button" class="feature-image" tabindex="-1" aria-label="${esc(title)} öffnen" onclick="selectFamily('${c}')">
        <img src="${d.pic}" loading="${Math.abs(position-shelfIndex)<=1?'eager':'lazy'}" alt="">
      </button></article>`;
  });
  return deckMarkup(cards,family?'Kategorien':cat==='Alle'?'Rezepte':cat,'showroom');
}
function showCollection(){
  const thumbnails=[...editions.map(e=>e[0]),'wissen','setup'];
  app.className='gallery';
  app.innerHTML=`<section class="collection discovery" aria-labelledby="gallery-title">
      <div class="frame discovery-title"><h1 id="gallery-title">Rezepte</h1>
        <button class="text-btn" onclick="allEntries()">Alle ${matchingRecipes('').length} ${ico('Weiter')}</button>
      </div>
      <div class="family-nav frame">
        <button class="rail-back" aria-label="Vorherige Kategorien">${ico('Zurück')}</button>
        <nav class="categories" aria-label="Kategorien">
          ${recipeCategories.map((c,n)=>`<button type="button" data-category="${c}" aria-pressed="${c===cat}" onclick="selectFamily('${c}')">
            <img class="mini-art" src="assets/kategorie-${thumbnails[n]}.webp${['buns','waffeln','erdbeere'].includes(thumbnails[n])?'?v=5.7':''}" alt="">
            ${c}</button>`).join('')}
        </nav>
        <button class="rail-next" aria-label="Weitere Kategorien">${ico('Weiter')}</button>
      </div>
      <div class="frame collection-top">
        <div class="find">${ico('Suche')}
          <input type="search" class="home-search" aria-label="Auswahl durchsuchen" autocomplete="off" placeholder="Suchen" value="${esc(q)}" oninput="updateSearch(this)" enterkeyhint="search">
        </div>
        <div class="switch" role="group" aria-label="Darstellung">
          ${[['cards','Karten','Kartenansicht'],['grid','Alle','Rasteransicht'],['list','Liste','Listenansicht']].map(([value,icon,label])=>
            `<button type="button" aria-label="${label}" title="${label}" data-view="${value}" onclick="changeLayout('${value}')">${ico(icon)}</button>`).join('')}
        </div>
      </div>
      <div id="match-count" class="sr" role="status"></div>
      <div id="results"></div>
  </section>`;
  renderCollection();
  bindGlider(app.querySelector('.switch'));
  pageCleanups.push(clearResults);
  const rail=app.querySelector('.categories'), previous=app.querySelector('.rail-back'), next=app.querySelector('.rail-next');
  const update=()=>{
    previous.disabled=rail.scrollLeft<=1;
    next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
  };
  const shift=by=>rail.scrollBy({left:by*rail.clientWidth*.8,behavior:motion()});
  previous.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);
  rail.addEventListener('scroll',update,{passive:true});
  const active=rail.querySelector('[aria-pressed=true]');
  if (active)rail.scrollLeft=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2;
  update();
  window.addEventListener('resize',update);
  pageCleanups.push(()=>window.removeEventListener('resize',update));
}
// Mount only one representation. Leave the search field and view switch in place.
const resultCleanups=[];
function clearResults(){
  resultCleanups.splice(0).forEach(stop=>stop());
}
function renderCollection(){
  clearResults();
  const target=app.querySelector('#results');
  const entries=matchingRecipes(q,cat);
  const all=cat==='Alle'&&!q.trim(), overview=all&&galleryView==='cards';
  const title=app.querySelector('#gallery-title'), label=all&&!overview?'Alle Rezepte':'Rezepte';
  if(title.textContent!==label)title.textContent=label;
  const search=app.querySelector('.home-search');
  if(search.value!==q)search.value=q;
  app.querySelectorAll('.categories button').forEach(button=>{
    const pressed=String(button.dataset.category===cat);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  });
  app.querySelector('.discovery-title button').hidden=all&&!overview;
  app.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===galleryView)));
  app.querySelector('#match-count').textContent=overview?recipeCategories.length+' Kategorien':entries.length+' Treffer';
  if(galleryView==='cards'&&entries.length){
    target.innerHTML=galleryCards(entries,overview);
    bindDeck(target.querySelector('.showroom'),shelfIndex,i=>{shelfIndex=i},resultCleanups);
    return;
  }
  target.innerHTML='<div class="frame grid" id="tiles"></div>';
  tiles(entries);
  if(window.IntersectionObserver && !reducedPanelMotion.matches && !q.trim()){
    const show=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.add('arrived');
        show.unobserve(entry.target);
      }
    });
    target.querySelectorAll('.tile').forEach(tile=>show.observe(tile));
    resultCleanups.push(()=>show.disconnect());
  }
}
function allEntries(){
  if(cat==='Alle'&&!q.trim())changeLayout(preferredLayout());
  else go('Rezepte','Alle','',preferredLayout());
}
function selectFamily(category){
  if(cat===category&&!q.trim())app.querySelector('.collection-top').scrollIntoView({behavior:motion()});
  else go(category==='Wissen'?'Tipps':'Rezepte',category,'',galleryView);
}
function ingredientCount(d){return scaledIngredients(d,defaultRecipeSettings(d)).length}
function shortFacts(d){
  return [titleParts(d).time, d.ing.length?ingredientCount(d)+' Zutaten':'Nachschlagen',
    d.steps.length?(d.steps.length-(hasRollStockgareChoice(d)?1:0))+' Phasen':''].filter(Boolean).join(' · ');
}


// The title and recipe name stay separate, as in the catalog.
const headlines={
  'lasagne-traditionell-john':'Schicht für Schicht. Drei Varianten.', 'bechamelsauce-entwurf':'Mild und cremig.', 'creme-fraiche-entwurf':'Sämig und fein säuerlich.',
  'pizza-neapolitanisch':'Ein Stück Neapel.', 'pizza-schnell':'Heute noch Pizza.', 'pizza-biga':'Mit Vorteig.', 'pan-pizza':'Aus der Pfanne.',
  'sauerteigbrot-12-20':'Zeit für Kruste.', 'sauerteigbrot-15':'Kräftige Kruste. Luftige Krume.', 'brot':'Frisch aus dem Ofen.', 'vollkornbrot':'Halbe Sache. Volles Korn.',
  grillbrote:'Direkt vom Rost.', paninis:'Ganz klein. Ganz frisch.', 'broetchen-2':'Heute noch warm.', 'broetchen-9-16':'Zwei Wege zum Frühstück.',
  'broetchen-12':'Über Nacht.', rosinenbroetchen:'Mit deiner Lieblingsfüllung.',ganache:'Schokolade pur.',muffins:'Kleine Kuchen.',
  'berliner-ofen':'Ofenfrisch.', 'berliner-pfannkuchen':'Einmal gezuckert.',pfannkuchen:'Wie bei Mama.',crepe:'Hauchdünn.',
  'waffeln-buttermilch':'Ein Herz für Buttermilch.', 'waffeln-banane':'Banane trifft Waffel.', antipasti:'Zum Auftakt.', udon:'Frisch gebraten.',
  tzatziki:'Schön kühl.', 'paprika-hackpfanne':'Alles in einer Pfanne.', gurkensalat:'Wie bei Mama.', 'russischer-zupfkuchen':'Dunkel trifft hell.',
  erdbeerkuchen:'Stück für Stück Sommer.', 'mandarinen-kaesekuchen':'Frucht trifft Creme.', marmorkuchen:'Hell. Dunkel. Beides.',
  schokokuchen:'Schokolade auf Schokolade.', bienenstich:'Knusprig trifft cremig.',zitronenkuchen:'Zitrone bis zum Guss.',
  calzone:'Alles drin.',pesto:'Ein bisschen Genua.',kaesekuchen:'Wie bei Mama.', 'brioche-buns':'Goldbraun. Butterweich.', 'brioche-traditionell-john-schraeg':'Luftig. Butterweich.', 'muffins-ganache-john-schraeg':'Kleine Kuchen.'
};
const recipePanels=d=>[
  ...(d.ing.length?[['options','Anpassen','Setup'],['supply','Zutaten','Zutaten']]:[]),
  ...(d.steps.length?[['route','Fahrplan','Uhr']]:[]),
  ['method',d.ing.length?'Anleitung':d.cat==='Wissen'?'Notizen':'Anleitung','Rezepte']
];
function coverMarkup(d,readOnly){
  const photo=recipePhoto(d);
  const title=esc(titleParts(d.waffleVariants ? photo : d).title);
  const line=headlines[(d.waffleVariants ? photo : d).pic.split('/').pop().split('.')[0]];
  const sections=recipePanels(d), [first]=sections[0];
  const direct=key=>`jumpToSection('${key}')`;
  return `<nav class="crumbs" aria-label="Zurück zur Auswahl">
      <button onclick="closeRecipe()">${ico('Zurück')} Zurück</button>
      <button onclick="go('Rezepte','${d.cat}')">${esc(familyLink(d.cat))} ${ico('Weiter')}</button>
    </nav>
    <div class="hero editorial">
      <div class="hero-title">
        <h1 tabindex="-1">${title}</h1>${line?`<p>${esc(line)}</p>`:''}
      </div>
      ${recipePhotoMarkup(d,"hero")}
    </div>
    <div class="dock-origin"></div>
    <nav class="sections" aria-label="Im Rezept">
      <div class="section-bar">
        <button class="return" aria-label="Zurück zur Auswahl" onclick="closeRecipe()">${ico('Zurück')}</button>
        <button class="disclose" aria-label="Rezeptmenü" aria-expanded="false" aria-controls="chapter-links" onclick="toggleChapters()">
          <span class="live-facts">${readOnly?esc(d.cat):'<b data-live="time"></b><span data-live="qty"></span>'}</span>
          <span class="mini-title">${title}</span>${ico('Unten')}
        </button>
        <div id="chapter-links">
          <button onclick="backToOverview()">Überblick</button>
          ${sections.map(([key,label])=>`<button data-jump="${key}" onclick="${direct(key)}">${label}</button>`).join('')}
          <button class="aux" onclick="go('Merkliste')">Merkliste</button>
          <button class="aux" onclick="go('Backplan')">Backplan</button>
          <button class="aux" onclick="closeChapters();newTimer()">Timer einstellen</button>
        </div>
        ${readOnly?'':`<button class="pill outline save-recipe" onclick="saveRecipe()" aria-label="Merken" aria-describedby="saveHint">${ico('Merkliste')}<span>Merken</span></button>
          <span class="sr" id="saveHint">Speichert das Rezept mit deinen aktuellen Mengen und Einstellungen in der Merkliste.</span>
          <span class="sr" id="saveFeedback" role="status"></span>`}
        <button class="pill advance" data-to="${first}" onclick="jumpToSection(this.dataset.to)">${readOnly?'Lesen':'Anpassen'}</button>
      </div>
    </nav>`;
}
function backToOverview(){
  closeChapters();
  window.scrollTo({top:0,behavior:motion()});

}
function toggleChapters(){
  const button=app.querySelector('.disclose');
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
}
function closeChapters(){app.querySelector('.disclose')?.setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(!e.target.closest('.sections'))closeChapters()});
// A saved baked Calzone only changes its own detail view, never the catalogue.
function recipePhoto(d){
  if(d.lasagneVariants) return lasagnePhotoPresentation(d,lasagneVariant);
  if(d.briocheVariants && briocheVariant==='vegan') return {...d,pic:'assets/brioche-vegan-john.jpg',alt:'Veganes Brioche-Bun, mit blauer Lebensmittelfarbe eingefärbt und mit Sesam bestreut',colorNotice:'Mit blauer Lebensmittelfarbe eingefärbt'};
  if(d.briocheVariants) return {...d,colorNotice:'Grünlich durch Lebensmittelfarbe'};
  if (d.berlinerVariants) return berlinerVariantData(d,berlinerVariant);
  if (d.waffleVariants) return waffleVariantData(d,waffleVariant);
  return d.calzone && calzoneMethod==='baked'
    ? {pic:'assets/calzone-gebacken-john.jpg',alt:'Gebackene Calzone mit Tomatensauce, Käse, Salami und roten Zwiebeln auf einem Teller'}
    : d;
}
function recipePhotoNotice(photo){return photo.colorNotice?`<span class="recipe-photo-notice">${esc(photo.colorNotice)}</span>`:'';}
let recipePhotoIndex=0;
const muffinOverheadPhoto={pic:'assets/muffins-ganache-john-oben.jpg',alt:'Zwölf Muffins mit glänzender Ganache und Schokostreuseln in der roten Coox-Muffinform, von oben aufgenommen'};
function recipePhotos(d){
  const first=recipePhoto(d);
  if(d.briocheVariants && briocheVariant!=='vegan') return [first,{...first,pic:'assets/brioche-traditionell-john-oben.jpg',alt:'Drei grünlich eingefärbte traditionelle Brioche-Burgerbrötchen mit Sesam, von oben aufgenommen'}];
  if(isMuffin(d)) return [first,{pic:'assets/muffins-ganache-john-schraeg.jpg',alt:'Zwölf Muffins mit glänzender Ganache und Schokostreuseln in der roten Coox-Muffinform, schräg aufgenommen'},muffinOverheadPhoto];
  if(d.ganache) return [first,muffinOverheadPhoto];
  return [first];
}
function recipePhotoMarkup(d,kind){
  const photos=recipePhotos(d), photo=photos[recipePhotoIndex]||photos[0], hero=kind==='hero';
  const style=hero?'hero-art':'side-photo editorial';
  const image=`<img src="${photo.pic}" ${hero?'fetchpriority="high"':'loading="lazy"'} alt="${esc(photo.alt||d.name)}" draggable="false">`;
  const zoom=hero?'':`<span class="zoom">${ico('Zoom')}</span>`;
  if(photos.length===1) return `<button class="${style}" type="button" aria-label="Originalfoto ${hero?'vergrößern':'ansehen'}" onclick="showOriginal()">${image}${recipePhotoNotice(photo)}${zoom}</button>`;
  const track=`<span class="recipe-photo-track">${[-1,0,1].map(offset=>{
    const item=photos[(recipePhotoIndex+offset+photos.length)%photos.length];
    return `<img class="recipe-photo-slide" style="left:${offset*100}%" src="${item.pic}" ${offset===0?('alt="'+esc(item.alt||d.name)+'"'):'alt="" aria-hidden="true"'} draggable="false">`;
  }).join('')}</span>`;
  const dots=photos.map((_,i)=>`<button type="button" class="photo-dot" data-photo-select="${i}" aria-label="Foto ${i+1} von ${photos.length}" aria-pressed="${i===recipePhotoIndex}"><span></span></button>`).join('');
  return `<div class="${style} recipe-photo-gallery" data-photo-gallery="${kind}" role="group" aria-label="Rezeptfotos">
    <button class="recipe-photo-open" type="button" aria-label="Originalfoto vergrößern" onclick="showOriginal()">${track}${zoom}</button>${recipePhotoNotice(photo)}
    <div class="recipe-photo-navigation" role="group" aria-label="Fotos wechseln">
      <button type="button" class="photo-arrow" data-photo-move="-1" aria-label="Vorheriges Foto"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      ${dots}<button type="button" class="photo-arrow" data-photo-move="1" aria-label="Nächstes Foto"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div><span class="sr" data-photo-status role="status">Foto ${recipePhotoIndex+1} von ${photos.length}</span></div>`;
}
// Three live slides move as one strip; the arriving image stays in place when the strip resets.
function setRecipePhoto(index,direction){
  if(idx<0) return;
  const photos=recipePhotos(data[idx]), next=(index+photos.length)%photos.length;
  if(photos.length<2||next===recipePhotoIndex)return;
  const previous=recipePhotoIndex;
  const step=direction||((next-previous+photos.length)%photos.length<=photos.length/2?1:-1);
  recipePhotoIndex=next;
  app.querySelectorAll('[data-photo-gallery]').forEach(gallery=>{
    gallery.photoStrip?.slideTo(previous,next,step);
    const photo=photos[next];
    gallery.querySelector('.recipe-photo-notice')?.remove();
    if(photo.colorNotice)gallery.insertAdjacentHTML('beforeend',recipePhotoNotice(photo));
    gallery.querySelectorAll('[data-photo-select]').forEach(dot=>dot.setAttribute('aria-pressed',String(Number(dot.dataset.photoSelect)===next)));
    gallery.querySelector('[data-photo-status]').textContent='Foto '+(next+1)+' von '+photos.length;
  });
}
function bindRecipePhotoGalleries(){
  if(idx<0)return;
  const photos=recipePhotos(data[idx]);
  if(photos.length<2)return;
  photos.forEach(photo=>{const preload=new Image();preload.src=photo.pic;});
  app.querySelectorAll('[data-photo-gallery]').forEach(gallery=>{
    if(gallery.dataset.bound==='true')return;
    gallery.dataset.bound='true';
    gallery.querySelectorAll('[data-photo-select]').forEach(dot=>dot.addEventListener('click',()=>setRecipePhoto(Number(dot.dataset.photoSelect))));
    gallery.querySelectorAll('[data-photo-move]').forEach(button=>button.addEventListener('click',()=>{const step=Number(button.dataset.photoMove);setRecipePhoto(recipePhotoIndex+step,step);}));
    gallery.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();const step=event.key==='ArrowRight'?1:-1;setRecipePhoto(recipePhotoIndex+step,step);
    });
    const target=gallery.querySelector('.recipe-photo-open'),track=target.querySelector('.recipe-photo-track');
    let slots=Array.from(track.querySelectorAll('img')), displayed=recipePhotoIndex, offset=0, motion=null, finishMotion=null;
    const photoAt=i=>photos[(i+photos.length)%photos.length];
    const transform=x=>'translate3d('+x+'px,0,0)';
    function move(x){offset=x;track.style.transform=transform(x);}
    function arrange(index){
      displayed=index;
      slots.forEach((img,i)=>{
        const photo=photoAt(index+i-1);
        img.style.left=(i-1)*100+'%';
        if(img.getAttribute('src')!==photo.pic)img.src=photo.pic;
        img.alt=i===1?(photo.alt||data[idx].name):'';
        if(i===1)img.removeAttribute('aria-hidden');else img.setAttribute('aria-hidden','true');
      });
      move(0);
    }
    function settle(){
      if(finishMotion)finishMotion();
    }
    function glide(x,done){
      if(!canAnimateRecipe()||typeof track.animate!=='function'||Math.abs(x-offset)<1){move(x);done();return;}
      const animation=track.animate([{transform:transform(offset)},{transform:transform(x)}],{duration:280,easing:'cubic-bezier(.22,.75,.22,1)',fill:'forwards'});
      motion=animation;
      finishMotion=()=>{
        if(motion!==animation)return;
        animation.onfinish=null;
        motion=null;finishMotion=null;
        // Update the underlying track before cancelling the filled animation.
        move(x);done();animation.cancel();
      };
      animation.onfinish=finishMotion;
    }
    gallery.photoStrip={
      slideTo(previous,next,step){
        settle();
        if(displayed!==previous)arrange(previous);
        const entering=step>0?slots[2]:slots[0], photo=photos[next];
        if(entering.getAttribute('src')!==photo.pic)entering.src=photo.pic;
        glide(-step*target.clientWidth,()=>{
          slots=step>0?[slots[1],slots[2],slots[0]]:[slots[2],slots[0],slots[1]];
          arrange(next);
        });
      }
    };
    let gesture=null,suppressUntil=0;
    function drag(event){
      if(!gesture||gesture.id!==event.pointerId)return;
      const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
      if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=5){
        gesture.axis=Math.abs(dx)>Math.abs(dy)*1.15?'x':Math.abs(dy)>Math.abs(dx)?'y':null;
        if(gesture.axis==='x')target.classList.add('is-dragging');
      }
      if(gesture.axis==='x'){
        const width=target.clientWidth;
        move(Math.max(-width,Math.min(width,dx)));
      }
    }
    function end(event,cancelled=false){
      if(!gesture||gesture.id!==event.pointerId)return;
      if(!cancelled)drag(event);
      const g=gesture;gesture=null;
      target.classList.remove('is-dragging');
      if(g.axis){
        suppressUntil=performance.now()+500;
      }
      if(g.axis!=='x')return;
      const threshold=target.clientWidth*0.1;
      if(!cancelled&&Math.abs(offset)>=threshold){
        const step=offset<0?1:-1;setRecipePhoto(recipePhotoIndex+step,step);
      }else{
        glide(0,()=>move(0));
      }
    }
    target.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return;
      settle();if(displayed!==recipePhotoIndex)arrange(recipePhotoIndex);
      gesture={id:event.pointerId,x:event.clientX,y:event.clientY,axis:null};
      suppressUntil=0;
      if(event.pointerType==='mouse')target.setPointerCapture?.(event.pointerId);
    });
    target.addEventListener('pointermove',drag);
    target.addEventListener('pointerup',event=>end(event));
    target.addEventListener('pointercancel',event=>end(event,true));
    target.addEventListener('lostpointercapture',event=>end(event,true));
    target.addEventListener('dragstart',event=>event.preventDefault());
    target.addEventListener('click',event=>{
      if(performance.now()<suppressUntil){event.preventDefault();event.stopImmediatePropagation();suppressUntil=0;}
    },true);
  });
}
function updateBriochePhoto(){
  recipePhotoIndex=0;
  app.querySelectorAll('.hero-art,.side-photo').forEach(element=>{
    const kind=element.classList.contains('hero-art')?'hero':'side';
    element.outerHTML=recipePhotoMarkup(data[idx],kind);
  });
  bindRecipePhotoGalleries();
}
function showOriginal(){
  const item=recipePhotos(data[idx])[recipePhotoIndex]||recipePhoto(data[idx]);
  fullPhoto({src:item.pic,alt:item.alt||item.name});
}
function workStart(d,readOnly){
  const photo=recipePhoto(d);
  if(readOnly)return '<div id="work" class="frame reading-inner" tabindex="-1">';
  return `<div id="work" class="frame" tabindex="-1">
    <div class="work-art">
      ${recipePhotoMarkup(d,"side")}
      <h2>${esc(titleParts(d.waffleVariants ? photo : d).title)}</h2><p data-live="summary"></p>
    </div>
    <div class="work-body">
      <div class="task-switch" role="group" aria-label="Rezeptbereiche">
        ${recipePanels(d).map(([id,label,icon])=>`<button data-panel="${id}" aria-controls="${id}" onclick="jumpToSection('${id}')">${ico(icon)}${label}</button>`).join('')}
      </div>`;
}
function workEnd(d,readOnly){
  if(readOnly)return '</div>';
  return '<div id="next-panel"></div></div></div>';
}
function choosePanel(key,animate=true){
  const panels=recipePanels(data[idx]);
  if(!panels.some(([id])=>id===key)) key=panels[0][0];
  const changed=activePanel!==key;
  activePanel=key;
  for(const [id] of panels) {
    const section=document.getElementById(id);
    section.hidden=key!==id;
    app.querySelector(`[data-panel="${id}"]`)?.setAttribute('aria-pressed',String(key===id));
    const jump=app.querySelector(`[data-jump="${id}"]`);
    if(key===id)jump.setAttribute('aria-current','location');
    else jump.removeAttribute('aria-current');
  }
  if(changed&&animate&&canAnimateRecipe())document.getElementById(key).animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,.75,.19,1)'});
  const next=app.querySelector('#next-panel');
  if(!next)return;
  const actions={options:['supply','Zutaten ansehen'],supply:data[idx].steps.length?['route','Zum Fahrplan']:['method','Zur Anleitung'],route:['method','Zur Anleitung'],method:['options','Mengen anpassen']};
  const [id,label]=actions[key];
  next.innerHTML=`<button class="pill" onclick="jumpToSection('${id}')">${label} ${ico('Weiter')}</button>`;
  if(key==='route')syncSteps();
  updateBar();
}
function jumpToSection(id,animate=true){
  closeChapters();
  const work=app.querySelector('#work');
  work.dataset.started='yes';
  choosePanel(id,animate);
  work.scrollIntoView({block:'start',behavior:animate?motion():'instant'});
  if(!work.querySelector('.task-switch')?.contains(document.activeElement))document.getElementById(activePanel).focus({preventScroll:true});
  writeRecipeHistory();
}
function updateBar(){
  const bar=app.querySelector('.sections');
  if(!bar)return;
  const pinned=app.querySelector('.dock-origin').getBoundingClientRect().top<=12;
  bar.classList.toggle('pinned',pinned);
  if(!data[idx].ing.length) return;
  const work=app.querySelector('#work');
  // Keep the intended next step stable while the viewport scrolls or a control receives focus.
  if(work.getBoundingClientRect().top<180)work.dataset.started='yes';
  const within=work.dataset.started==='yes';
  const next=within?({options:'supply',supply:data[idx].steps.length?'route':'method',route:'method',method:'options'})[activePanel]:'options';
  const b=bar.querySelector('.advance');
  if(b.dataset.to===next)return;
  b.dataset.to=next;
  b.textContent=recipePanels(data[idx]).find(([id])=>id===next)[1];

}
function connectScroll(){
  let queued=false;
  const schedule=()=>{
    if(window.scrollY<=1)app.querySelector('#work')?.removeAttribute('data-started');
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;if(idx>=0)updateBar()});
  };
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  pageCleanups.push(()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)});
  updateBar();schedule();
  if (!reducedPanelMotion.matches && window.IntersectionObserver) {
    const observer=new IntersectionObserver(entries=>{
      for (const e of entries) if(e.isIntersecting){
        e.target.classList.add('arrived');
        observer.unobserve(e.target);
      }
    },{rootMargin:'0px 0px -3% 0px'});
    observer.observe(app.querySelector('#work'));
    pageCleanups.push(()=>observer.disconnect());
  }
}


// The original input elements remain the source of truth. Every selection goes through
// their existing change handlers, including the special cases for glass pans and glazes.
function dispatchChoice(control,value){
  control.value=String(value);
  control.dispatchEvent(new Event('change',{bubbles:true}));
}
const choiceSheet=document.querySelector('#choices');
choiceSheet.addEventListener('click',e=>{if(e.target===choiceSheet)choiceSheet.close()});
// iOS shrinks the visual viewport when the keyboard appears.
function syncWeightViewport(){
  const v=window.visualViewport;
  const w=v?.width||window.innerWidth, h=v?.height||window.innerHeight;
  const s=choiceSheet.style;
  s.setProperty('--weight-vv-width',w+'px');
  s.setProperty('--weight-vv-height',h+'px');
  s.setProperty('--weight-vv-x',((v?.offsetLeft||0)+w/2)+'px');
  s.setProperty('--weight-vv-y',((v?.offsetTop||0)+h/2)+'px');
}
function updateWeightViewport(){
  if(choiceSheet.open&&choiceSheet.classList.contains('weight-choice'))syncWeightViewport();
}
window.visualViewport?.addEventListener('resize',updateWeightViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',updateWeightViewport,{passive:true});
window.addEventListener('resize',updateWeightViewport,{passive:true});
function displaySheet(title,content,weight=false){
  choiceSheet.classList.toggle('weight-choice',weight);
  if(weight)syncWeightViewport();
  choiceSheet.innerHTML=`<div class="choice-sheet">
    <button class="circle close" aria-label="Schließen" onclick="this.closest('dialog').close()">${ico('Zu')}</button>
    <h2 id="choices-title">${esc(title)}</h2>${content}</div>`;
  choiceSheet.showModal();
  choiceSheet.scrollTop=0;
}
function chooseFrom(select,title){
  displaySheet(title,`<div class="choice-grid">${Array.from(select.options,(o,i)=>`<button type="button" aria-pressed="${o.selected}" data-index="${i}">${esc(o.text)}</button>`).join('')}</div>`);
  choiceSheet.querySelectorAll('[data-index]').forEach(button=>button.onclick=()=>{
    choiceSheet.close();
    dispatchChoice(select,select.options[+button.dataset.index].value);
  });
  const selected=choiceSheet.querySelector('[aria-pressed=true]');
  selected?.focus({preventScroll:true});
  if(selected&&selected.offsetTop+selected.offsetHeight>choiceSheet.clientHeight)choiceSheet.scrollTop=selected.offsetTop-choiceSheet.clientHeight/2;
}
function editWeight(field,title,unit){
  const round=field.getAttribute('step')==='1';
  displaySheet(title,`<form id="weight-form">
    <label class="mass-edit"><input type="text" inputmode="${round?'numeric':'decimal'}" aria-label="${esc(title)}" required autofocus autocomplete="off" enterkeyhint="done" value="${esc(field.value.replace('.',','))}"><span>${unit}</span></label>
    <p class="muted" role="alert"></p>
    <button class="pill" type="submit">Übernehmen</button></form>`,true);
  const control=choiceSheet.querySelector('input');
  control.focus({preventScroll:true});control.select();
  updateWeightViewport();
  choiceSheet.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const value=Number(control.value.trim().replace(',','.'));
    if(!Number.isFinite(value)||value<1){
      choiceSheet.querySelector('[role=alert]').textContent='Gib mindestens 1 '+unit+' ein.';
      return;
    }
    choiceSheet.close();
    dispatchChoice(field,value);
  };
}
// One moving highlight per control. A drag only previews a choice. On release the
// existing button remains the single entry point for calculations and navigation.
function bindGlider(group){
  const buttons=[...group.querySelectorAll(':scope > button[aria-pressed]')];
  if(buttons.length<2)return;
  const vertical=group.classList.contains('stacked');
  const axis=vertical?'clientY':'clientX', cross=vertical?'clientX':'clientY';
  const start=vertical?'top':'left', size=vertical?'height':'width';
  let touch=null, suppressClick=false;
  group.classList.add('glider');
  function position(rect,origin){
    const s=group.style;
    s.setProperty('--thumb-x',(rect.left-origin.left)+'px');
    s.setProperty('--thumb-y',(rect.top-origin.top)+'px');
    s.setProperty('--thumb-w',rect.width+'px');
    s.setProperty('--thumb-h',rect.height+'px');
  }
  function sync(){
    if(touch?.moving)return;
    const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
    const origin=group.getBoundingClientRect();
    if(!origin.width)return;
    if(active)position(active.getBoundingClientRect(),origin);
    group.classList.toggle('has-choice',!!active);
  }
  sync();
  const selection=new MutationObserver(sync);
  selection.observe(group,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  const resize=new ResizeObserver(sync);
  buttons.forEach(b=>resize.observe(b));
  pageCleanups.push(()=>{selection.disconnect();resize.disconnect()});

  group.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const i=buttons.indexOf(e.target);
    if(i===-1)return;
    const prev=vertical?'ArrowUp':'ArrowLeft', next=vertical?'ArrowDown':'ArrowRight';
    const target=({[prev]:i-1,[next]:i+1,Home:0,End:buttons.length-1})[e.key];
    if(!Number.isInteger(target))return;
    e.preventDefault();
    const button=buttons[(target+buttons.length)%buttons.length];
    button.focus({preventScroll:true});
    button.click();
  });

  group.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||touch)return;
    suppressClick=false;
    const button=e.target.closest('button');
    if(!buttons.includes(button)||button.disabled)return;
    const rects=buttons.map(b=>b.getBoundingClientRect());
    const from=rects[buttons.indexOf(button)];
    // Keep the grab point under the finger even when the labels differ in width.
    const grip=Math.max(.12,Math.min(.88,(e[axis]-from[start])/from[size]));
    touch={id:e.pointerId,x:e[axis],y:e[cross],moving:false,origin:group.getBoundingClientRect(),
      rects,anchors:rects.map(r=>r[start]+grip*r[size])};
    if(button.hasPointerCapture?.(e.pointerId)===false && e.isTrusted)button.setPointerCapture(e.pointerId);
  });
  function track(e){
    if(!touch||touch.id!==e.pointerId)return;
    const x=e[axis], d=Math.abs(x-touch.x), across=Math.abs(e[cross]-touch.y);
    if(!touch.moving){
      if(Math.max(d,across)<5)return;
      if(across>d){touch=null;suppressClick=true;return}
      touch.moving=true;
      group.classList.add('dragging','has-choice');
    }
    const {anchors,rects,origin}=touch;
    let i=0;
    while(i<anchors.length-2&&x>anchors[i+1])i++;
    const t=Math.max(0,Math.min(1,(x-anchors[i])/(anchors[i+1]-anchors[i])));
    const rect={};
    for(const k of ['left','top','width','height'])rect[k]=rects[i][k]+t*(rects[i+1][k]-rects[i][k]);
    position(rect,origin);
    const target=buttons[t<.5?i:i+1];
    if(touch.target!==target){
      touch.target?.classList.remove('preview');
      touch.target=target;
      target.classList.add('preview');
    }
  }
  function finish(e){
    if(!touch||touch.id!==e.pointerId)return;
    const drag=touch;
    touch=null;
    if(!drag.moving)return;
    suppressClick=true;
    group.classList.remove('dragging');
    drag.target?.classList.remove('preview');
    if(e.type==='pointerup'&&drag.target?.getAttribute('aria-pressed')!=='true'){
      drag.target.focus({preventScroll:true});
      drag.target.click();
    }
    sync();
  }
  group.addEventListener('pointermove',track);
  group.addEventListener('pointerup',e=>{track(e);finish(e)});
  group.addEventListener('pointercancel',finish);
  group.addEventListener('lostpointercapture',finish);
  // Safari can send a follow-up click to the button that captured the pointer.
  group.addEventListener('click',e=>{
    if(!suppressClick||e.detail===0)return;
    suppressClick=false;
    e.preventDefault();
    e.stopImmediatePropagation();
  },true);
}


function enhanceSelect(select){
  const label=select.closest('label');
  const title=label.firstChild.textContent.trim().replace(' (in %)','').replace(' (g)','');
  const group=document.createElement('div');
  group.className='preference';
  const labels=Array.from(select.options,o=>o.text);
  const compact=labels.length<=3;
  const long=labels.some(text=>text.length>17);
  if(compact){
    group.innerHTML=`<h3>${esc(title)}</h3><div role="group" aria-label="${esc(title)}" class="segments ${long?'stacked':''}">
      ${labels.map((n,i)=>`<button type="button" data-option="${i}">${select.hasAttribute('data-muffin-filling')&&select.options[i].value==='chocolate'?`<span>${esc(n)}<small style="display:block;font-size:12px;font-weight:400;margin-top:3px;color:var(--muted)">backfeste Schokolade</small></span>`:esc(n)}${long?ico('Haken'):''}</button>`).join('')}</div>`;
    group.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{
      const option=select.options[+b.dataset.option];
      if(!option.selected)dispatchChoice(select,option.value);
    });
  }else{
    group.innerHTML=`<button type="button" class="open-choices" aria-haspopup="dialog">
      ${title.includes('Hydration')?ico('Tropfen'):''}<span>${esc(title)}</span><strong></strong>${ico('Auswahl')}</button>`;
    group.querySelector('button').onclick=()=>chooseFrom(select,title);
  }
  label.hidden=true;
  label.after(group);
  group.syncValue=()=>{
    if(compact)group.querySelectorAll('[data-option]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)));
    else group.querySelector('strong').textContent=select.selectedOptions[0]?.text||'';
  };
}
function enhanceMass(field){
  const label=field.closest('label'), title=label.firstChild.textContent.trim().replace(/\s*\((g|ml)\)/,'');
  const unit=label.textContent.includes('(ml)')?'ml':'g';
  const button=document.createElement('button');
  button.className='mass-button';
  button.type='button';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=`<span>${esc(title.replace('Wunschgewicht pro','Gewicht pro'))}</span><strong></strong>${ico('Stift')}`;
  button.onclick=()=>editWeight(field,title,unit);
  button.syncValue=()=>{button.querySelector('strong').textContent=fmt(Number(field.value))+' '+unit};
  label.hidden=true;
  label.after(button);
}
function adjustQuantity(by){
  const d=data[idx];
  const next=by>0?(qty<1?1:qty+1):(qty===1&&hasPortionPresets(d) ? 0.5 : qty-1);
  if(next>0&&next<=Number.MAX_SAFE_INTEGER)setQuantity(next,app.querySelector('.quantity-picker'));
}
function qtyButton(by){
  return `<button type="button" class="circle amount-step" aria-label="${by<0?'Menge verringern':'Menge erhöhen'}" data-by="${by}" onclick="adjustQuantity(${by})">${ico(by<0?'Minus':'Plus')}</button>`;
}
function presetTitle(group){
  const title=group.getAttribute('aria-label')||'';
  return title.replace(' auswählen','').replace('Pesto zubereiten','Zubereitung').replace('Calzone zubereiten','Zubereitung');
}
function muffinPanIcon(pan){
  return pan==='paper' ? `<svg xmlns="http://www.w3.org/2000/svg" class="ico" aria-hidden="true" viewBox="65 67 270 265" fill="none" stroke="#000" style="stroke-width:6;stroke:#000" stroke-linecap="round" stroke-linejoin="round">
<g transform="translate(200 184) scale(1.25)" stroke-width="4.8">
  <path d="M-100 -7 C-100 -18 -93 -26 -87 -31 C-82 -46 -71 -56 -57 -60 C-47 -74 -30 -81 -14 -79 C1 -88 24 -85 36 -77 C52 -77 69 -68 75 -54 C89 -47 94 -34 94 -25 C104 -14 101 1 92 9 C79 22 42 36 0 36 C-44 36 -77 24 -93 11 Q-100 4 -100 -7 Z"/>
  <path d="M-86 15 L-68 78 Q-66 90 -54 93 Q-49 101 -36 102 Q-30 108 -18 107 Q-10 112 0 110 Q10 112 18 107 Q30 108 36 102 Q49 101 54 93 Q66 90 68 78 L86 14"/>
  <path d="M-66 26 L-54 93 M-45 32 L-36 102 M-23 35.4 L-18 107"/>
  <path d="M66 26 L54 93 M45 32 L36 102 M23 35.4 L18 107"/>
  <path d="M0 36 V110"/>
  <path d="M-60 -25 Q-53 -38 -39 -40 M-21 -56 l6 -2 M-18 -14 Q-10 -22 1 -21 L10 -32 L24 -33 M1 -21 l8 6 M42 -49 Q51 -46 55 -40 M45 -5 l6 -2 M-36 4 l4 1"/>
</g>
</svg>` : `<svg xmlns="http://www.w3.org/2000/svg" class="ico" aria-hidden="true" viewBox="8 67 386 264" fill="none" stroke="#000" style="stroke-width:6;stroke:#000" stroke-linecap="round" stroke-linejoin="round">
<g transform="translate(4 23)">
  <path d="M12 207 C12 223 73 239 122 252 Q234 282 252 265 Q313 199 380 113 Q387 101 364 91 C330 78 229 58 193 57 Q171 56 156 70 L22 187 Q12 196 12 207 Z"/>
  <path d="M12 207 V219 C12 235 73 251 122 264 Q234 294 252 277 Q313 211 380 125 Q382 122 382 108"/>
  <path d="M45 241 L48 251 C53 266 86 269 97 257 M119 263 L123 274 C130 289 165 294 177 277 M197 282 L200 290 C211 305 251 302 257 287 L264 264 M281 245 C296 249 312 242 314 232 L319 201 M330 187 C343 185 356 179 357 169 L360 151"/>
  <g>
    <path d="M220.1 92.17 C220.1 89.3 218.27 87.21 216.71 85.91 C215.4 81.99 212.53 79.38 208.88 78.34 C206.27 74.69 201.83 72.86 197.65 73.38 C193.74 71.03 187.74 71.81 184.6 73.9 C180.43 73.9 175.99 76.25 174.43 79.91 C170.77 81.73 169.47 85.13 169.47 87.47 C166.86 90.35 167.64 94.26 169.99 96.35 C173.38 99.74 183.04 103.4 194 103.4 C205.48 103.4 214.1 100.26 218.27 96.87 Q220.1 95.04 220.1 92.17 Z M182.78 89.3 q3 -5 8 -6"/>
    <path d="M232 105.11 C232 102.14 233.89 99.98 235.51 98.63 C236.86 94.58 239.83 91.88 243.61 90.8 C246.31 87.02 250.9 85.13 255.22 85.67 C259.27 83.24 265.48 84.05 268.72 86.21 C273.04 86.21 277.63 88.64 279.25 92.42 C283.03 94.31 284.38 97.82 284.38 100.25 C287.08 103.22 286.27 107.27 283.84 109.43 C280.33 112.94 270.34 116.72 259 116.72 C247.12 116.72 238.21 113.48 233.89 109.97 Q232 108.08 232 105.11 Z M270.61 102.14 q-3 -5 -9 -6"/>
    <path d="M300.1 120.05 C300.1 116.98 302.05 114.75 303.73 113.35 C305.12 109.17 308.19 106.38 312.1 105.26 C314.89 101.35 319.63 99.4 324.09 99.96 C328.28 97.45 334.7 98.28 338.04 100.52 C342.51 100.52 347.25 103.03 348.93 106.93 C352.83 108.89 354.23 112.51 354.23 115.03 C357.02 118.09 356.18 122.28 353.67 124.51 C350.04 128.14 339.72 132.04 328 132.04 C315.72 132.04 306.52 128.7 302.05 125.07 Q300.1 123.12 300.1 120.05 Z M316 116.98 q3 -5 10 -6"/>
  </g>
  <g>
    <path d="M185.45 127.08 C185.45 124.06 183.53 121.86 181.88 120.49 C180.51 116.37 177.49 113.63 173.65 112.53 C170.9 108.69 166.24 106.77 161.84 107.31 C157.73 104.84 151.41 105.67 148.12 107.86 C143.73 107.86 139.06 110.33 137.41 114.18 C133.57 116.1 132.2 119.67 132.2 122.14 C129.45 125.16 130.28 129.27 132.75 131.47 C136.31 135.04 146.47 138.88 158 138.88 C170.08 138.88 179.14 135.59 183.53 132.02 Q185.45 130.1 185.45 127.08 Z M169.8 124.06 q-3 -5 -11 -6"/>
    <path d="M198.1 142.05 C198.1 138.98 200.05 136.75 201.73 135.35 C203.12 131.17 206.19 128.38 210.1 127.26 C212.89 123.35 217.63 121.4 222.09 121.96 C226.28 119.45 232.7 120.28 236.04 122.52 C240.51 122.52 245.25 125.03 246.93 128.93 C250.83 130.89 252.23 134.51 252.23 137.03 C255.02 140.09 254.18 144.28 251.67 146.51 C248.04 150.14 237.72 154.04 226 154.04 C213.72 154.04 204.52 150.7 200.05 147.07 Q198.1 145.12 198.1 142.05 Z M214 138.98 q3 -5 8 -6"/>
    <path d="M266.2 156.98 C266.2 153.82 268.22 151.51 269.94 150.07 C271.38 145.75 274.55 142.87 278.58 141.72 C281.46 137.69 286.36 135.67 290.97 136.25 C295.29 133.66 301.91 134.52 305.37 136.82 C309.98 136.82 314.87 139.42 316.6 143.45 C320.63 145.46 322.07 149.21 322.07 151.8 C324.95 154.97 324.09 159.29 321.5 161.59 C317.75 165.34 307.1 169.37 295 169.37 C282.33 169.37 272.82 165.91 268.22 162.17 Q266.2 160.15 266.2 156.98 Z M282.62 153.82 q3 -5 9 -6"/>
  </g>
  <g>
    <path d="M147.8 162.98 C147.8 159.82 145.78 157.51 144.06 156.07 C142.62 151.75 139.45 148.87 135.42 147.72 C132.54 143.69 127.64 141.67 123.03 142.25 C118.71 139.66 112.09 140.52 108.63 142.82 C104.02 142.82 99.13 145.42 97.4 149.45 C93.37 151.46 91.93 155.21 91.93 157.8 C89.05 160.97 89.91 165.29 92.5 167.59 C96.25 171.34 106.9 175.37 119 175.37 C131.67 175.37 141.18 171.91 145.78 168.17 Q147.8 166.15 147.8 162.98 Z M106.62 159.82 q3 -5 10 -6"/>
    <path d="M159.3 178.92 C159.3 175.65 161.38 173.28 163.16 171.79 C164.65 167.34 167.91 164.37 172.07 163.18 C175.04 159.02 180.09 156.94 184.84 157.54 C189.3 154.86 196.13 155.75 199.69 158.13 C204.44 158.13 209.49 160.8 211.28 164.96 C215.43 167.04 216.92 170.9 216.92 173.57 C219.89 176.84 219 181.3 216.32 183.67 C212.46 187.53 201.47 191.69 189 191.69 C175.93 191.69 166.13 188.13 161.38 184.27 Q159.3 182.19 159.3 178.92 Z M201.77 175.65 q-3 -5 -11 -6"/>
    <path d="M231.4 194.86 C231.4 191.49 233.54 189.04 235.38 187.51 C236.91 182.92 240.27 179.86 244.56 178.64 C247.62 174.36 252.82 172.21 257.72 172.83 C262.31 170.07 269.34 170.99 273.02 173.44 C277.91 173.44 283.11 176.19 284.95 180.48 C289.23 182.62 290.76 186.6 290.76 189.35 C293.82 192.72 292.91 197.31 290.15 199.75 C286.17 203.73 274.85 208.02 262 208.02 C248.54 208.02 238.44 204.34 233.54 200.37 Q231.4 198.22 231.4 194.86 Z M275.16 191.49 q-3 -5 -8 -6"/>
  </g>
  <g>
    <path d="M105.6 201.86 C105.6 198.49 103.46 196.04 101.62 194.51 C100.09 189.92 96.73 186.86 92.44 185.64 C89.38 181.36 84.18 179.21 79.28 179.83 C74.69 177.07 67.66 177.99 63.98 180.44 C59.09 180.44 53.89 183.19 52.05 187.48 C47.77 189.62 46.24 193.6 46.24 196.35 C43.18 199.72 44.09 204.31 46.85 206.75 C50.83 210.73 62.15 215.02 75 215.02 C88.46 215.02 98.56 211.34 103.46 207.37 Q105.6 205.22 105.6 201.86 Z M61.84 198.49 q3 -5 9 -6"/>
    <path d="M117.5 220.79 C117.5 217.33 119.7 214.81 121.59 213.24 C123.17 208.51 126.64 205.36 131.05 204.1 C134.19 199.69 139.55 197.49 144.59 198.12 C149.31 195.28 156.56 196.22 160.34 198.75 C165.38 198.75 170.74 201.58 172.63 205.99 C177.03 208.19 178.61 212.29 178.61 215.13 C181.76 218.59 180.81 223.31 177.98 225.84 C173.88 229.93 162.23 234.34 149 234.34 C135.14 234.34 124.75 230.56 119.7 226.47 Q117.5 224.26 117.5 220.79 Z M135.46 217.33 q3 -5 10 -6"/>
    <path d="M193.6 238.73 C193.6 235.17 195.87 232.58 197.81 230.96 C199.43 226.1 203 222.86 207.53 221.56 C210.77 217.02 216.28 214.76 221.46 215.4 C226.32 212.49 233.78 213.46 237.66 216.05 C242.85 216.05 248.36 218.97 250.3 223.5 C254.84 225.77 256.46 229.98 256.46 232.9 C259.7 236.46 258.72 241.32 255.81 243.92 C251.6 248.13 239.61 252.66 226 252.66 C211.74 252.66 201.05 248.78 195.87 244.56 Q193.6 242.3 193.6 238.73 Z M239.93 235.17 q-3 -5 -11 -6"/>
  </g>
</g>
</svg>`;
}
function enhanceOptions(){
  const controls=app.querySelector('#options');
  const field=controls.querySelector('.quantity-field');
  if(field){
    const picker=field.querySelector('details');
    const stepper=document.createElement('div');
    stepper.className='stepper';
    picker.before(stepper);
    stepper.innerHTML=qtyButton(-1)+qtyButton(1);
    stepper.lastElementChild.before(picker);
    picker.querySelector('summary').insertAdjacentHTML('beforeend',ico('Auswahl'));
  }
  controls.querySelectorAll('input[type=number]').forEach(enhanceMass);
  controls.querySelectorAll('select').forEach(enhanceSelect);
  controls.querySelectorAll('.cake-presets').forEach(group=>{
    const title=presetTitle(group);
    if(title&&!group.closest('fieldset'))group.insertAdjacentHTML('beforebegin',`<h3 class="preset-label">${esc(title)}</h3>`);
    if(!group.querySelector('small')){
      group.classList.add('segments');
      return;
    }
    group.classList.add('sizes');
    const d=data[idx];
    group.querySelectorAll('button').forEach((b,i)=>{
      const symbol=d.bakeTimes?'Kuchen':isLoafBread(d)?'Brot':d.cat==='Pizza'?'Pizza':d.cat==='Küche'?'Küche':'Maß';
      const pan=b.dataset.muffinPan;
      b.insertAdjacentHTML('afterbegin',pan ? muffinPanIcon(pan) : ico(symbol));
      b.style.setProperty('--icon-size',pan ? (pan==='coox'?'49px':'34px') : (22+i*4)+'px');
      // Keep original labels and units intact, even on a narrow phone.
      const label=b.querySelector('strong');
      label.innerHTML=label.innerHTML.replace(' · ','<br>');
    });
  });
}
function refreshBiga(){
  const d=data[idx];
  const before=app.querySelector('.biga');
  const dateFocus=before.contains(document.activeElement);
  before.outerHTML=bigaPanel();
  enhanceSelect(app.querySelector('.biga select'));
  app.querySelector('#steps').innerHTML=recipeStepMarkup(d);
  if(dateFocus)app.querySelector('.biga input').focus({preventScroll:true});
}
function liveText(key,value){
  app.querySelectorAll(`[data-live="${key}"]`).forEach(el=>{
    const next=String(value);
    if(el.textContent!==next)el.textContent=next;
  });
}
function updateLive(){
  const d=data[idx];
  if(!d?.ing.length)return;
  app.querySelectorAll('.preference,.mass-button').forEach(el=>el.syncValue?.());
  app.querySelectorAll('.amount-step').forEach(b=>{
    b.disabled=b.dataset.by==='-1'?qty<=(hasPortionPresets(d) ? 0.5 : 1):qty>=Number.MAX_SAFE_INTEGER;
  });
  const lines=app.querySelectorAll('#ingredients .row');
  const ingredients=lines.length+' Zutaten';
  const howLong=d.lasagneVariants?lasagneVariantData(d,lasagneVariant).time:hasRollStockgareChoice(d)?(rollStockgareCold?'16 h':'9 h'):titleParts(berlinerVariantData(d,berlinerVariant)||d).time;
  const unit=hasPortionPresets(d)||d.salad||d.udon||d.pesto?(qty===1?'Portion':'Portionen'):d.cat==='Pizza'&&!d.calzone?(qty===1?'Pizza':'Pizzen'):isLoafBread(d)?(qty===1?'Brot':'Brote'):d.bakeTimes?'Kuchen':d.briocheVariants?(qty===1?'Bun':'Buns'):'Stück';
  const onlyWeight=d.ganache||(d.baseMass&&!d.tzatziki);
  const single=isPanini(d)?fmt(qty)+(qty>1?' Bleche':' Blech'):onlyWeight?fmt(weight)+(d.ganache?' ml':' g'):fmt(qty)+' '+unit;
  const mass=app.querySelector('.mass-button strong')?.textContent;
  const total=d.lasagneVariants?'ca. '+lasagneForms[lasagneForm].portions:single+(mass&&!onlyWeight?' à '+mass:'');
  liveText('time',howLong||ingredients);
  liveText('qty',total);
  liveText('summary',savedSummary(d,currentRecipeSettings()));
  updateGathered();
}
function updateGathered(){
  const checked=app.querySelectorAll('#ingredients input:checked').length,total=app.querySelectorAll('#ingredients input').length;
  const out=app.querySelector('#gathered');
  if(!out)return;
  out.style.setProperty('--ratio',100*checked/total+'%');
  out.textContent=checked+' von '+total;
  out.setAttribute('aria-label',checked+' von '+total+' Zutaten abgehakt');
}


function phaseMarkup(name,duration,note,i,tools=''){
  const done=checks.has(i);
  return `<article class="step" data-step="${i}">
    <div class="phase-top"><span class="phase-number"></span>
      <label class="phase-done"><input type="checkbox" ${done?'checked':''} onchange="toggle(${i},this.checked)" aria-label="${esc(bakingStepLabel(name))}"><span>Erledigt</span></label>
    </div>
    <div class="recipe-step-copy"><h3>${bakingHelpMarkup(bakingStepLabel(name))}${tools}</h3>
      ${duration?`<strong class="phase-duration">${esc(duration.replace(/(\d)(min|h|std)/gi,'$1 $2'))}</strong>`:''}
      ${note?`<p>${bakingHelpMarkup(note,name)}</p>`:''}</div>
    ${duration?`<button class="step-timer pill" onclick="startFrom('${esc(duration)}')">${ico('Timer')} Timer</button>`:''}
  </article>`;
}
function syncSteps(){
  const items=app.querySelectorAll('#steps .step');
  items.forEach((card,i)=>{card.querySelector('.phase-number').textContent='Schritt '+(i+1)+' von '+items.length});
}
function bindDetailView(){
  const d=data[idx];
  document.title=titleParts(d.waffleVariants ? recipePhoto(d) : d).title+' · Pizza, Brot & mehr';
  if(d.ing.length){
    enhanceOptions();
    const temp=app.querySelector('.biga select');
    if(temp)enhanceSelect(temp);
    syncSteps();
    updateLive();
    const changed=new MutationObserver(records=>{
      if(!app.querySelector('#work'))return;
      if(records.some(r=>r.target.id==='steps'))syncSteps();
      updateLive();
      // Never replace the collection's history entry during initial recipe rendering.
      if(history.state?.manufaktur?.index===idx)writeRecipeHistory();
    });
    app.querySelectorAll('#ingredients,#steps,#quantity-value').forEach(el=>changed.observe(el,{childList:true}));
    app.querySelectorAll('#options .cake-presets').forEach(el=>changed.observe(el,{subtree:true,attributes:true,attributeFilter:['aria-pressed']}));
    pageCleanups.push(()=>changed.disconnect());
    app.querySelector('#ingredients').addEventListener('change',updateGathered);
    app.querySelector('#ingredients').addEventListener('click',e=>{
      if(e.target.closest('label,input,button'))return;
      e.target.closest('.row')?.querySelector('input').click();
    });
  }
  choosePanel(activePanel,false);
  bindRecipePhotoGalleries();
  app.querySelectorAll('.task-switch,.segments,.sizes').forEach(bindGlider);
  connectScroll();
  if(d.ing.length) designNotes();
  app.querySelector('#method').addEventListener('click',e=>{
    if(e.target.matches('img')&&!e.target.closest('a,button'))fullPhoto(e.target);
  });
}

// Make long technical notes easy to scan while retaining every original paragraph.
function designNotes(){
  const method=app.querySelector('#method');
  const notes=[...method.querySelectorAll('p.note')];
  for(const p of notes){
    const text=p.textContent.trim();
    if(/^(?:->|>)\s/.test(text))p.classList.add('note-point');
    if((text.length<96&&text.endsWith(':'))||/^Caputo |^Vorteig$/.test(text))p.classList.add('note-topic');
  }
  const divider=notes.find(p=>p.textContent.trim()==='Caputo Pizzamehlsorten');
  if(!divider)return;
  const guide=document.createElement('details');
  guide.className='flour-tips';
  const heading=document.createElement('summary');
  heading.textContent=divider.textContent;
  guide.append(heading);
  const rest=notes.slice(notes.indexOf(divider)+1);
  guide.append(...rest);
  divider.replaceWith(guide);
}
