// UI for John's recipe collection. Quantities, plan and recipe data live in app.js.
'use strict';
const shapes = {
  Rezepte:'M3 5.2c3.4-1.6 6.4-1.4 9 .6 2.6-2 5.6-2.2 9-.6v14c-3.4-1.6-6.4-1.4-9 .6-2.6-2-5.6-2.2-9-.6ZM12 6v13.5',
  Einkaufsliste:'M3 9h18l-1.9 10a2 2 0 0 1-2 1.5H6.9a2 2 0 0 1-2-1.5ZM7.4 9 11 3m5.6 6L13 3M9 13l.4 4m5.6-4-.4 4',
  Backplan:'M6 4.5h12a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3ZM3 10h18M8 3v4m8-4v4M8 14h.2m3.7 0h.2m3.7 0h.2M8 17.5h.2m3.7 0h.2',
  Tipps:'M9 17c0-3.1-3.8-4.1-3.8-8A6.8 6.8 0 0 1 18.8 9c0 3.9-3.8 4.9-3.8 8ZM10 20.5h4M9 9a3 3 0 0 1 3-3',
  Merkliste:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z',
  Alle:'M5 3h3.5A1.5 1.5 0 0 1 10 4.5v4A1.5 1.5 0 0 1 8.5 10h-4A1.5 1.5 0 0 1 3 8.5v-4A1.5 1.5 0 0 1 4.5 3ZM15.5 3h4Q21 3 21 4.5v4Q21 10 19.5 10h-4Q14 10 14 8.5v-4Q14 3 15.5 3ZM4.5 14h4Q10 14 10 15.5v4Q10 21 8.5 21h-4Q3 21 3 19.5v-4Q3 14 4.5 14ZM15.5 14h4Q21 14 21 15.5v4Q21 21 19.5 21h-4Q14 21 14 19.5v-4Q14 14 15.5 14Z',
  Liste:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  Pizza:'M2.8 20.1 7.6 4a1.6 1.6 0 0 1 2-1c6.3 1.6 10 5.6 11.6 11.6a1.6 1.6 0 0 1-1 2l-16 4.6q-1.8.5-1.4-1.1ZM7 6.4c5.3.8 9.9 5.3 10.7 10.7M9 15h.2m3.1-3.2h.1M6.7 9.9a2 2 0 0 1-1.3 4',
  Brot:'M2.5 15C2.5 10 8 5 15.2 5 19 5 22 8 21.5 11.8 20.7 18 15 19.4 9.4 19.4 5 19.4 2.5 18.4 2.5 15ZM6.5 8.5q2.2 0 3.4 3.5m.5-6q2.6.1 3.6 3.8m1-4.7q2 1.1 2.5 3.3',
  Brötchen:'M2 14c0-4.2 4.2-9 10-9s10 4.8 10 9c0 3.9-3.3 5-10 5S2 17.9 2 14ZM6 10c6.3 3.2 8.2-4 13-2M9 5.8q5.4 3.4 6 8.2M5.5 14.6h.1m3.5 1h.1m9-3.2h.1',
  Süßes:'M5.1 12.5 7 20a1.3 1.3 0 0 0 1.3 1h7.4a1.3 1.3 0 0 0 1.3-1l1.9-7.5M9.6 12.5l.8 5.4m4-5.4-.8 5.4M5 12.5a3 3 0 0 1 0-5.9c-.2-2.3 3.3-4.4 5.6-2.5 2-2.9 7-1.5 7.1 2 4.7-.5 5.8 6.4 1.3 6.4Z',
  Kuchen:'M3 19.5V10l12-5c3.6.2 6 2 6 5v9.5ZM3 10h18M3 15c3.3-3 5.8 2.7 9 0s5.8 2.7 9 0M14 5V2',
  Küche:'M2 11h20c-.7 5-4 8.5-10 8.5S2.7 16 2 11ZM8 21h8M7 7.6c-2-2 1.7-3 0-5M12 7.6c-2-2 1.7-3 0-5M17 7.6c-2-2 1.7-3 0-5',
  Wissen:'M4 18.7V6a3 3 0 0 1 3-3h12v18H6.4a2.3 2.3 0 0 1 0-4.6H19M8.5 7.5h6M8.5 11h4M17 16.4V21',
  Setup:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  Uhr:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6.7v5.6l3.8 2.2',
  Timer:'M20 13.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9.7 2h4.6M12 2v3.5m6.3 2.2 1.9-2.1M12 13.5l3-3.2',
  Suche:'M17.5 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.5 5.5',
  Mond:'M20.9 14.3A9.1 9.1 0 1 1 9.7 3.1a8.3 8.3 0 0 0 11.2 11.2Z',
  Sonne:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42',
  Weiter:'m9 5 7 7-7 7', Zurück:'m15 5-7 7 7 7', Pfeil:'M4 12h15m-6-6 6 6-6 6',
  Zu:'m6 6 12 12M6 18 18 6', Haken:'m4 12 5 5L20 6',
  Feuer:'M12 22c5 0 8.3-3.4 8.3-8 0-4-2.2-7.7-7.7-12 .5 5.5-3.3 6.7-4.3 10.8A6.3 6.3 0 0 1 6 8c-5.3 7.1-1.1 14 6 14Z',
  Zutaten:'M8 9V7a4 4 0 1 1 8 0v2m-11-2h14l1.2 12A2 2 0 0 1 18 21H6a2 2 0 0 1-2.2-2Z',
  Phasen:'M9.5 5.5H21M9.5 12H21M9.5 18.5H21M2 5l1.4 1.5 2.4-3M2 12l1.4 1.5 2.4-3M2 19l1.4 1.5 2.4-3',
  Zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
};
function ico(name) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="${shapes[name] || shapes.Brot}"/></svg>`;
}

// Shopping badge counts saved recipe variants, never the number of ingredient lines.
function shoppingMark() {
  return `<span class="shopping-mark" aria-hidden="true">${ico('Zutaten')}<span class="shopping-count" hidden></span></span>`;
}

function shoppingRecipeCount() {
  return savedRecipes.filter(({name}) => data.some(recipe =>
    recipe.name===name && recipe.ing.length && !['Wissen','Setup'].includes(recipe.cat))).length;
}

function updateShoppingBadge() {
  const count=shoppingRecipeCount();
  const button=document.querySelector('#open-shopping');
  if (!button) return;
  const label=count===1?'1 gespeichertes Rezept':count+' gespeicherte Rezepte';
  button.setAttribute('aria-label','Einkaufsliste, '+label);
  button.title='Einkaufsliste · '+label;
  document.querySelectorAll('.shopping-count').forEach(badge=>{
    const mark=badge.closest('.shopping-mark');
    if (mark?.classList.contains('shopping-removing') && mark.dataset.countTo===String(count)) return;
    badge.hidden=count===0;
    badge.textContent=String(count);
  });
}

// Small, monochrome food pictograms. Simple contours and a few strong details
// stay readable at the bag animation's actual 19 px size.
const shoppingFoodShapes={
  pizza:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14ZM9 8h.1M15 10h.1M10 15h.1M16 15h.1',
  calzone:'M2.5 17a9.5 9.5 0 0 1 19 0ZM5 14a7 7 0 0 1 14 0M5.5 10.5l1.7 1M9 7.5l.8 2m4.4-2 .8 2m3.3 2 1.7-1',
  bread:shapes.Brot,
  rolls:shapes.Brötchen,
  waffle:'M12 6C8 1 2.5 3.5 2.5 8.5c0 5 5.5 9.5 9.5 12 4-2.5 9.5-7 9.5-12C21.5 3.5 16 1 12 6ZM6.5 9h11M7.5 13h9M9 6.5v9M15 6.5v9',
  pancake:'M3 9c0-2.5 4-4.5 9-4.5s9 2 9 4.5-4 4.5-9 4.5S3 11.5 3 9ZM3 9v4c0 2.5 4 4.5 9 4.5s9-2 9-4.5V9M3 13v3.5C3 19 7 21 12 21s9-2 9-4.5V13M10 8l2-1.5L15 8l-2 1.5Z',
  crepe:'M3 5q8-2 18 2L8 21Z M3 5l8 13M21 7 6 16M5 7l13 0',
  muffin:'M5 12l2 9h10l2-9M9 13l1 5m5-5-1 5M5 12a3.3 3.3 0 0 1-1-6.3A4 4 0 0 1 10 4a4.5 4.5 0 0 1 7 1.5A3.5 3.5 0 0 1 19 12Z',
  berliner:'M3 12c0-5 3.8-9 9-9s9 4 9 9-4 9-9 9-9-4-9-9ZM3 12q9 3.2 18 0M7 7h.1m5-1h.1m5 2h.1',
  ganache:'M3 10h18c-.6 6-4 10-9 10s-8.4-4-9-10ZM3 10c0-2 4-3 9-3s9 1 9 3-4 3-9 3-9-1-9-3ZM8 10q4-2 8 0M14 7l5-4',
  cake:shapes.Kuchen,
  cheesecake:'M3 10 15 4q6 0 6 6v10H3ZM3 10h18M3 17h18',
  mandarin:'M3 10 15 4q6 0 6 6v10H3ZM3 10h18M3 17h18M10 7q2 3 4-1M15 6q2 3 4 1',
  zupf:'M3 10 15 4q6 0 6 6v10H3ZM3 10h18M3 17h18M8 13h.1M13 15h.1M17 12h.1',
  strawberry:'M3 10 15 4q6 0 6 6v10H3ZM3 10h18M3 17h18M11 7q-2-2 0-4l2 1 2-1q2 2 0 4l-2 2Z',
  bienenstich:'M3 7h18v13H3ZM3 12h18M3 16h18M6 4l2 1m3-2 2 1m4 0 2 1',
  lemoncake:'M3 9 9 5h10l2 4v11H3ZM3 9h18M3 12h18M14 6q3-5 6-2l-1 3',
  chocolatecake:'M3 9 15 4q6 0 6 5v11H3ZM3 9h18M3 13q3 2 6 0t6 0t6 0M3 17h18',
  marble:'M3 9 9 5h10l2 4v11H3ZM3 9h18M6 13q5-4 6 1t6 2M8 19q2-4 5-2',
  antipasti:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14ZM8 9q4-2 3 3t-3-3ZM14 13l3-3 1 4-4 2ZM8 15h.1',
  mincepan:'M3 10a8 7 0 1 0 14 7l5-3-1-2-5 2M3 10a8 7 0 0 1 15 0M7 11h.1m4 3h.1m3-5h.1M7 16q3-3 5-1',
  udon:'M3 12h18c-1 5-4 8-9 8s-8-3-9-8ZM6 12q-3-4 0-6t3 2 3 4M12 12q-2-3 1-5t3 5M17 10l5-7m-8 7 5-7',
  tzatziki:'M3 11h18c-1 5-4 9-9 9s-8-4-9-9ZM3 11c0-2.5 4-4 9-4s9 1.5 9 4-4 4-9 4-9-1.5-9-4ZM8 11q4-3 8 0M12 7q1-3 4-3',
  cucumber:'M3 12h18c-1 5-4 8-9 8s-8-3-9-8ZM7 7a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM13 5a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM8 10h.1m5-2h.1m5 4h.1',
  pesto:'M5 9h14l-1.5 12h-11ZM6 5h12v4H6ZM9 15q1-5 7-4-1 6-6 7m0 0 4-4'
};

function shoppingFoodIcon(recipe) {
  if (!recipe || ['Wissen','Setup'].includes(recipe.cat)) return null;
  if (recipe.calzone) return 'calzone';
  if (recipe.cat==='Pizza') return 'pizza';
  if (recipe.cat==='Brot') return 'bread';
  if (recipe.cat==='Brötchen') return 'rolls';
  const name=recipe.name;
  if (recipe.cat==='Süßes') {
    if (/Waffel/.test(name)) return 'waffle';
    if (/Crêpe/.test(name)) return 'crepe';
    if (/^Pfannkuchen/.test(name)) return 'pancake';
    if (/Muffin/.test(name)) return 'muffin';
    if (/^Berliner/.test(name)) return 'berliner';
    if (/Ganache/.test(name)) return 'ganache';
    return 'pancake';
  }
  if (recipe.cat==='Kuchen') {
    if (/Mandarinen/.test(name)) return 'mandarin';
    if (/Zupfkuchen/.test(name)) return 'zupf';
    if (/Erdbeer/.test(name)) return 'strawberry';
    if (/Bienenstich/.test(name)) return 'bienenstich';
    if (/Zitronen/.test(name)) return 'lemoncake';
    if (/Marmorkuchen/.test(name)) return 'marble';
    if (/Schokokuchen/.test(name)) return 'chocolatecake';
    if (/Käsekuchen/.test(name)) return 'cheesecake';
    return 'cake';
  }
  if (recipe.cat==='Küche') {
    if (/Antipasti/.test(name)) return 'antipasti';
    if (/Hackpfanne/.test(name)) return 'mincepan';
    if (/Udon/.test(name)) return 'udon';
    if (/Tzatziki/.test(name)) return 'tzatziki';
    if (/Gurkensalat/.test(name)) return 'cucumber';
    if (/Pesto/.test(name)) return 'pesto';
    return 'antipasti';
  }
  return null;
}

let shoppingAnimationTarget=null, shoppingAnimationTimer=0, shoppingAnimationFrame=0;
function clearShoppingAnimation() {
  if (shoppingAnimationFrame) cancelAnimationFrame(shoppingAnimationFrame);
  shoppingAnimationFrame=0;
  clearTimeout(shoppingAnimationTimer);
  const mark=shoppingAnimationTarget;
  if (mark) {
    mark.classList.remove('shopping-adding','shopping-removing','shopping-emptying');
    delete mark.dataset.countTo;
    mark.querySelector('.shopping-food')?.remove();
    mark.closest('.shopping-feedback')?.remove();
    updateShoppingBadge();
  }
  shoppingAnimationTarget=null;
}

function animateShoppingAdded(recipe) {
  clearShoppingAnimation();
  const icon=shoppingFoodIcon(recipe);
  if (!icon || !shoppingFoodShapes[icon] || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Wait until the recipe/bookmark dialog has closed before starting the effect.
  shoppingAnimationFrame=requestAnimationFrame(()=>{
    shoppingAnimationFrame=0;
    const mark=shoppingAnimationMark();
    if (!mark) return;
    const token=shoppingAnimationFood(recipe,icon);
    mark.append(token);
    shoppingAnimationTarget=mark;
    mark.classList.add('shopping-adding');
    shoppingAnimationTimer=setTimeout(clearShoppingAnimation,1050);
  });
}

// Keep both directions anchored to the same header bag. The temporary copy
// is needed on deeply scrolled recipe and saved-list views.
function shoppingAnimationMark(removing=false) {
  const button=document.querySelector('#open-shopping');
  if (!button) return null;
  const bounds=button.getBoundingClientRect();
  let mark=button.querySelector('.shopping-mark');
  if (!mark) return null;
  if (bounds.bottom <= 12 || bounds.top >= window.innerHeight || bounds.top < -8) {
    const feedback=document.createElement('div');
    feedback.className='shopping-feedback'+(removing?' shopping-feedback-removing':'');
    feedback.setAttribute('aria-hidden','true');
    feedback.style.left=Math.max(26,Math.min(window.innerWidth-26,bounds.left+bounds.width/2))+'px';
    feedback.innerHTML=shoppingMark();
    document.body.append(feedback);
    mark=feedback.querySelector('.shopping-mark');
    updateShoppingBadge();
  }
  return mark;
}

function shoppingAnimationFood(recipe,icon) {
  const token=document.createElement('span');
  token.className='shopping-food';
  token.dataset.category=recipe.cat;
  token.dataset.recipeIcon=icon;
  token.setAttribute('aria-hidden','true');
  token.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${shoppingFoodShapes[icon]}"/>${icon==='ganache'?'<ellipse cx="12" cy="10" rx="8" ry="2.2" fill="currentColor" stroke="none"/>':''}</svg>`;
  return token;
}

// A single drawing is divided into irregular, edge-matched vector fragments.
// Every fragment contains a literal clipped portion of the recipe outline.
// There is no separate cloud of generic dots and no duplicate fading icon.
let shoppingFragmentSequence=0;
function shoppingFragmentDrawing(icon) {
  const size=9,step=24/size;
  const prefix='bag-fragment-'+(++shoppingFragmentSequence);
  const noise=(x,y,k)=>{const n=Math.sin((x+1)*127.1+(y+1)*311.7+k*74.7)*43758.5453;return n-Math.floor(n)};
  const vertices=Array.from({length:size+1},(_,y)=>Array.from({length:size+1},(_,x)=>[
    x*step+(x===0||x===size?0:(noise(x,y,1)-.5)*1.5),
    y*step+(y===0||y===size?0:(noise(x,y,2)-.5)*1.5)
  ]));
  const clips=[],pieces=[];
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const [a,b,c,d]=[vertices[y][x],vertices[y][x+1],vertices[y+1][x+1],vertices[y+1][x]];
    // Vary the fragment geometry, but share all edges with its neighbours.
    const cells=noise(x,y,3)<.38?(noise(x,y,4)<.5?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]):[[a,b,c,d]];
    cells.forEach((cell,j)=>{
      const cx=cell.reduce((n,p)=>n+p[0],0)/cell.length;
      const cy=cell.reduce((n,p)=>n+p[1],0)/cell.length;
      const n=k=>noise(x,y,k+j*11);
      const id=prefix+'-'+x+'-'+y+'-'+j;
      // A subpixel overlap prevents hairline seams in the assembled drawing.
      const points=cell.map(([px,py])=>[(cx+(px-cx)*1.035).toFixed(3),(cy+(py-cy)*1.035).toFixed(3)].join(',')).join(' ');
      const delay=830+cx*11+cy*1.6+n(5)*110;
      const duration=690+n(6)*190;
      // Keep the fragment drift above the bag and away from the adjacent search.
      const dx=-3-n(7)*9;
      const dy=-2-n(8)*7;
      const turn=-85+n(9)*170;
      clips.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><polygon points="${points}"/></clipPath>`);
      pieces.push(`<g class="shopping-fragment" style="--fragment-origin:${cx/24*100}% ${cy/24*100}%;--fragment-delay:${delay.toFixed(0)}ms;--fragment-duration:${duration.toFixed(0)}ms;--fragment-x:${dx.toFixed(2)}px;--fragment-y:${dy.toFixed(2)}px;--fragment-curve-x:${(dx*.27).toFixed(2)}px;--fragment-curve-y:${(dy*.35-2).toFixed(2)}px;--fragment-turn:${turn.toFixed(0)}deg;--fragment-quarter-turn:${(turn*.25).toFixed(0)}deg"><g clip-path="url(#${id})"><use href="#${prefix}-shape" xlink:href="#${prefix}-shape"/></g></g>`);
    });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><defs><g id="${prefix}-shape"><path d="${shoppingFoodShapes[icon]}"/>${icon==='ganache'?'<ellipse cx="12" cy="10" rx="8" ry="2.2" fill="currentColor" stroke="none"/>':''}</g>${clips.join('')}</defs>${pieces.join('')}</svg>`;
}

function animateShoppingRemoved(recipe,previousCount) {
  clearShoppingAnimation();
  const count=shoppingRecipeCount();
  const icon=shoppingFoodIcon(recipe);
  if (count>=previousCount || !icon || !shoppingFoodShapes[icon] ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mark=shoppingAnimationMark(true);
  if (!mark) return;
  const token=shoppingAnimationFood(recipe,icon);
  const badge=mark.querySelector('.shopping-count');
  if (!badge) return;
  badge.hidden=false;
  // Both numbers occupy the same centered grid cell; the old one rolls down
  // and the new one arrives from above without changing the badge alignment.
  badge.innerHTML=`<span class="shopping-old-digit">${previousCount}</span><span class="shopping-new-digit">${count}</span>`;
  mark.dataset.countTo=String(count);
  // Eleven o'clock is thirty degrees left of vertical. Adapt the rise to
  // the available viewport space so the intact icon remains visible.
  const markBounds=mark.getBoundingClientRect();
  const viewportTop=window.visualViewport?.offsetTop||0;
  const rise=Math.max(9,Math.min(19,markBounds.top+markBounds.height/2-viewportTop-9));
  token.style.setProperty('--food-rise',rise.toFixed(2)+'px');
  token.style.setProperty('--food-left',(rise/Math.sqrt(3)).toFixed(2)+'px');
  token.innerHTML=shoppingFragmentDrawing(icon);
  mark.append(token);
  shoppingAnimationTarget=mark;
  mark.classList.add('shopping-removing');
  if (count===0) mark.classList.add('shopping-emptying');
  shoppingAnimationTimer=setTimeout(clearShoppingAnimation,2200);
}

function readPreference(key) {
  try { return localStorage.getItem('sandbox:' + key); } catch { return null; }
}
function setPreference(key, value) {
  try { localStorage.setItem('sandbox:' + key, value); } catch {}
}
function setTheme(dark) {
  const button = document.querySelector('#theme');
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#111113' : '#f5f5f7';
  button.innerHTML = ico(dark ? 'Sonne' : 'Mond');
  button.title = dark ? 'Helle Ansicht' : 'Dunkle Ansicht';
  button.innerHTML+=' '+button.title;
  button.setAttribute('aria-label', button.title);
  const footerTheme=document.querySelector('#footer-theme');
  if(footerTheme){
    footerTheme.innerHTML=ico(dark?'Mond':'Sonne');
    footerTheme.setAttribute('aria-pressed',String(dark));
    footerTheme.setAttribute('aria-label',dark?'Helle Ansicht':'Dunkle Ansicht');
  }
  setPreference('theme', document.documentElement.dataset.theme);
}

let toastTimeout;
function notifyUser(text) {
  const toast = document.querySelector('#toast');
  toast.textContent = text;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function newTimer() {
  if (hasTimerRoom()) chooseTimerDuration(10, 10);
  else notifyUser('Alle fünf Timer sind belegt.');
}

Object.assign(shapes, {
  Glocke: 'M5.5 10a6.5 6.5 0 0 1 13 0c0 3 1 5 2 6.2.6.7.1 1.8-1 1.8h-15c-1.1 0-1.6-1.1-1-1.8 1-1.2 2-3.2 2-6.2ZM10 21a3.5 3.5 0 0 0 4 0M12 2v1.5',
  Telefon: 'M7.5 2h9A2.5 2.5 0 0 1 19 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19.5v-15A2.5 2.5 0 0 1 7.5 2ZM10 5h4M10 19h4',
  Aufklappen: 'm4 16 8-8 8 8',
  Menü: 'M4 8h16M4 16h16',
  Unten: 'm4 8 8 8 8-8',
  Oben: 'm4 16 8-8 8 8',
  Play: 'M7 4.5 19 12 7 19.5Z',
  Pause: 'M6.5 4h3v16h-3ZM14.5 4h3v16h-3Z'
});
const labelOf = id => ({Start:'Startseite',Tipps:'Wissen',Setup:'iPhone-Kurzbefehle'})[id] || id;
const navButton = (id, label = labelOf(id)) => {
  const section = ['Start','Rezepte','Tipps','Backplan','Merkliste','Einkaufsliste'].includes(id);
  const mark = (section && mode===id && (id!=='Rezepte' || cat==='Alle')) || (!section && cat===id);
  return `<button data-section="${id}" ${mark?'aria-current="page"':''} onclick="go(${section?`'${id}'`:`'Rezepte','${id}'`})">${esc(label)}</button>`;
};
const menuPanel = document.querySelector('#global-menu');
const searchPanel = document.querySelector('#global-find');
function closeFlyouts() {
  if (menuPanel.open) menuPanel.close();
  if (searchPanel.open) searchPanel.close();
}
function navUI() {
  const sections = recipeCategories.filter(c=>!['Setup','Wissen'].includes(c));
  document.querySelector('#wide-nav').innerHTML = ['Rezepte',...sections,'Tipps','Backplan','Merkliste'].map(s=>navButton(s)).join('');
  document.querySelector('#menu-links').innerHTML =
    `<div>${navButton('Start')}${navButton('Rezepte','Alle Rezepte')}${sections.map(s=>navButton(s)).join('')}</div>
     <div>${['Merkliste','Einkaufsliste','Backplan','Tipps','Setup'].map(s=>navButton(s)).join('')}</div>`;
  document.body.dataset.mode = mode;
  if(!document.querySelector('.signature')) app.insertAdjacentHTML('afterend',credits());
  else document.querySelectorAll('.signature button[data-section]').forEach(button=>{
    const current=button.dataset.section===(cat==='Setup'?'Setup':mode);
    if(current)button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  document.title=(mode==='Start'?'':labelOf(mode)+' · ')+'Pizza, Brot & mehr · by John';
}
function showMenu() {
  menuPanel.showModal();
  menuPanel.scrollTop=0;
}
function focusSearch(){
  const input = searchPanel.querySelector('input');
  input.value = '';
  showSuggestions('');
  searchPanel.showModal();
  searchPanel.scrollTop=0;
  input.focus({preventScroll:true});
}
function showMatches(){
  const term=searchPanel.querySelector('input').value.trim();
  go('Rezepte','Alle',term);
}
function foldSearch(term) {
  return term.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss').trim();
}
function matchingRecipes(term,category='Alle') {
  const needle=foldSearch(term);
  return recipeTilesInOrder().filter(({d})=>
    (category==='Alle' ? (needle || d.ing.length) : d.cat===category)
      && foldSearch(d.name+' '+d.cat+(d.waffleVariants?' Waffeln mit Bananen':'' )).includes(needle));
}
function showSuggestions(term) {
  const list=document.querySelector('#suggestions');
  if (!term.trim()) {
    list.innerHTML=`<p>Direkt zu</p>${['Rezepte','Merkliste','Einkaufsliste','Backplan','Tipps','Setup']
      .map(s=>navButton(s,s==='Rezepte'?'Alle Rezepte':labelOf(s))).join('')}`;
    return;
  }
  const matches=matchingRecipes(term);
  list.innerHTML=matches.length ? `<p>${matches.length} Treffer</p>` + matches.slice(0,7).map(({d,i})=>
    `<button onclick="closeFlyouts();openFeature(${i})"><img src="${d.pic}" alt="">${esc(d.name)}</button>`).join('') +
    (matches.length>7 ? `<button class="more" onclick="showMatches()">Alle Treffer anzeigen ${ico('Weiter')}</button>` : '') :
    `<p role="status">Keine Treffer für „${esc(term)}“</p>${navButton('Rezepte','Alle Rezepte ansehen')}`;
}
document.querySelector('#timer-new').innerHTML = ico('Timer')+' Timer einstellen';
document.querySelector('#find-recipe').innerHTML = ico('Suche');
document.querySelector('#open-shopping').innerHTML = shoppingMark();
document.querySelector('#expand-menu').innerHTML = ico('Menü');
document.querySelector('.magnifier').innerHTML = ico('Suche');
document.querySelector('#picture button').innerHTML = ico('Zu');
for(const panel of [menuPanel,searchPanel]){
  panel.querySelector('.dismiss').innerHTML=ico('Zu');
  panel.addEventListener('click',e=>{if(e.target===panel)closeFlyouts()});
}
setTheme(document.documentElement.dataset.theme === 'dark');
document.addEventListener('keydown',event=>{
  if(event.key==='Escape') closeChapters();
  if (event.key!=='/' || event.ctrlKey || event.altKey || event.metaKey ||
      document.querySelector('dialog[open]') || event.target.closest('input,select,textarea,[contenteditable]')) return;
  event.preventDefault();
  focusSearch();
});


// Keep the stored recipe names intact and show times only once in the galleries.
function titleParts(recipe) {
  const match = recipe.name.match(/\s*(?:\((\d+(?:-\d+)?h(?:\d+m)?(?: & \d+h)?)\)| - (\d+h\d+m))$/);
  let title = match ? recipe.name.slice(0, match.index) : recipe.name;
  let time = match?.[1] || match?.[2];
  if (recipe.name === 'Paninis (Mini-Brötchen 3h)') {
    title = 'Paninis (Mini-Brötchen)';
    time = '3h';
  }
  if (time) time = time.replace('-', '–').replace(/h(\d+)m/g,' h $1 min').replace(/(\d)h/g,'$1 h');
  return {title, time};
}

function meta(item, details = false) {
  const {time} = titleParts(item);
  const items = [];
  if (time) items.push(['Uhr', time]);
  if (item.ing.length && (!time || details)) items.push(['Zutaten',ingredientCount(item)+' Zutaten']);
  if (item.steps.length && (details || !time)) {
    const n = item.steps.length - (hasRollStockgareChoice(item) ? 1 : 0);
    items.push(['Phasen',n+' Phasen']);
  }
  if (!items.length) items.push(['Wissen','Nachschlagen']);
  return items.map(([id,label])=>`<span>${ico(id)}${esc(label)}</span>`).join('');
}

// Category covers and defaults for the six slots on the home page.
const editions = [
  ['napoli','Pizza','Ein Stück Neapel. Frisch aus deinem Ofen.','Pizza Neapolitanisch (24-72h)','Alle Pizzen'],
  ['kruste','Sauerteigbrot','Kräftige Kruste. Luftige Krume.','Sauerteigbrot (15h)','Alle Brote'],
  ['buns','Brioche Buns','Goldbraun. Butterweich. Auch vegan.','Brioche Burger Buns (3h)','Alle Brötchen'],
  ['waffeln','Waffeln','Ein Herz für Buttermilch.','Waffeln mit Buttermilch','Alles Süße'],
  ['erdbeere','Erdbeerkuchen','Sommer. Stück für Stück.','Erdbeerkuchen mit klarem Tortenguss','Alle Kuchen'],
  ['basilikum','Pesto','Ein bisschen Genua für zu Hause.','Basilikum-Pesto Genovese Style','Zur Küche']
];
// Keep the collection's covers and category icons independent of the home picks.
const homePicks = {
  kruste: {name:'Sauerteigbrot (12-20h)'},
  buns: {
    name:'Rosinenbrötchen (2h)', heading:'Rosinenbrötchen', image:'start-rosinen',
    tagline:'Goldbraun. Butterweich. Ruckzuck weg.'
  },
  waffeln: {image:'start-herzwaffeln'},
  erdbeere: {
    name:'Mandarinen-Käsekuchen', heading:'Mandarinen-Käsekuchen', image:'start-mandarine',
    tagline:'Ein Stück Sonnenschein.'
  }
};
const preferredLayout = () => readPreference('layout') === 'list' ? 'list' : 'grid';
let galleryView = 'cards';
function openFeature(id) {
  openRecipe(id, undefined, null, true, true);
}
function credits() {
  return `<footer class="signature"><div class="frame"><div class="signature-top">
    <div class="signature-name"><strong>Pizza, Brot &amp; mehr</strong><span>by John</span></div>
    <button aria-label="Nach oben" onclick="window.scrollTo({top:0,behavior:reducedPanelMotion.matches?'instant':'smooth'})"><span>Nach oben</span> ${ico('Oben')}</button>
    </div><nav aria-label="Weitere Bereiche">${['Rezepte','Merkliste','Einkaufsliste','Backplan','Tipps','Setup'].map(s=>navButton(s)).join('')}
    <button onclick="newTimer()">Timer</button>
    <button id="footer-theme" type="button" aria-label="${document.documentElement.dataset.theme==='dark'?'Helle Ansicht':'Dunkle Ansicht'}" aria-pressed="${document.documentElement.dataset.theme==='dark'}" onclick="setTheme(document.documentElement.dataset.theme!=='dark')">${ico(document.documentElement.dataset.theme==='dark'?'Mond':'Sonne')}</button></nav></div></footer>`;
}
function frontPage(){
  const count=recipeTilesInOrder().filter(({d})=>d.ing.length).length;
  app.className='front';
  app.innerHTML=`<h1 class="sr">Pizza, Brot &amp; mehr von John</h1>
    <div class="ribbon">Pizza, Brot &amp; mehr von John. <button onclick="go('Rezepte')">Alle ${count} Rezepte ${ico('Weiter')}</button></div>
    <div class="campaigns">${editions.map(([art,title,caption,recipe,link],n)=>{
      const {heading=title,tagline=caption,name=recipe,image=art}=homePicks[art] || {};
      const index=data.findIndex(r=>r.name===name);
      if (index<0) return '';
      return `<section class="campaign ${art}" aria-labelledby="headline-${n}">
        <div class="campaign-copy">
          <h2 id="headline-${n}">${esc(heading)}</h2>
          <p>${esc(tagline)}</p>
          <div class="campaign-actions">
            <button type="button" class="pill" aria-label="Zum Rezept – ${esc(name)}" onclick="openFeature(${index})">Zum Rezept</button>
            <button type="button" class="pill outline" onclick="go('Rezepte','${data[index].cat}')">${esc(link)}</button>
          </div>
        </div>
        <button class="artwork" tabindex="-1" aria-label="Foto – ${esc(name)} öffnen" onclick="openFeature(${index})">
          ${artwork(image,n===0)}
        </button>${movieToggle(art)}
      </section>`;
    }).join('')}</div>`;
  connectMovies();
  connectFrontMotion();
}

// Observe the copy and the picture independently. Their positions stay fixed
// while the heading, caption and buttons appear in quick succession.
function connectFrontMotion(){
  if(reducedPanelMotion.matches || !window.IntersectionObserver) return;
  const targets=app.querySelectorAll(
    '.campaign:not(:first-child) :is(.campaign-copy,.artwork,.film-toggle)'
  );
  const observer=new IntersectionObserver(entries=>{
    for (const {target,isIntersecting,boundingClientRect:box} of entries) {
      if (!isIntersecting && box.top>=0) continue;
      observer.unobserve(target);
      target.classList.remove('awaiting-entry');
      // Jumping back from a recipe should restore an already visible section.
      if (box.top>window.innerHeight*.18 && !target.matches(':focus-within')) {
        target.classList.add('entering');
      }
    }
  },{rootMargin:'0px 0px -42px 0px'});
  targets.forEach(target=>{
    target.classList.add('awaiting-entry');
    observer.observe(target);
  });
  const stop=()=>{
    observer.disconnect();
    targets.forEach(target=>target.classList.remove('awaiting-entry','entering'));
    reducedPanelMotion.removeEventListener('change',stop);
  };
  reducedPanelMotion.addEventListener('change',stop);
  pageCleanups.push(stop);
}

function home(){
  stopRecipeTransition();
  // Keep the mounted category header, search field and layout controls intact.
  if(idx<0 && ['Rezepte','Tipps'].includes(mode) && app.querySelector('.discovery')){
    navUI();
    bakePlanner.refreshReminder();
    renderCollection();
    return;
  }
  disposeExperience();
  recipeReturn = null;
  idx = -1;
  syncScreenWakeLock();
  navUI();
  app.className='frame';
  if(mode!=='Backplan') bakePlanner.refreshReminder();
  if(mode==='Merkliste') return renderSavedRecipes();
  if(mode==='Einkaufsliste') return renderShoppingList();
  if(mode==='Backplan') return bakePlanner.render();
  if(mode==='Start') return frontPage();
  showCollection();
}
function updateSearch(input){
  q=input.value;
  shelfIndex=0;
  if(q.trim()&&galleryView==='cards')galleryView=preferredLayout();
  renderCollection();
  writeRecipeHistory();
}
function changeLayout(view) {
  if(view===galleryView)return;
  galleryView=view;
  if(view!=='cards')setPreference('layout',view);
  renderCollection();
  writeRecipeHistory();
}
function clearFilters() {
  go('Rezepte','Alle','',preferredLayout());
}
function tiles(entries){
  const target=document.querySelector('#tiles');
  target.classList.toggle('as-list',galleryView==='list');
  target.innerHTML=entries.map(({d,i},position)=>{
    const {title} = titleParts(d);
    return `<article class="tile" data-recipe-index="${i}">
      <button type="button" class="tile-open" onclick="openRecipe(${i})" aria-label="${esc(d.name)}">
        <span class="thumb"><img src="${d.pic}" loading="${position<4?'eager':'lazy'}" decoding="async" alt="${esc(d.alt||'')}"></span>
        <span class="label">
          ${cat==='Alle'?`<span class="tile-cat">${esc(d.cat)}</span>`:''}<strong>${esc(title)}</strong>
          <span class="facts">${meta(d)}</span>
        </span>
      </button>
    </article>`;
  }).join('') || `<div class="empty">${ico('Suche')}<h2>Keine Treffer</h2>
    <button class="primary" onclick="clearFilters()">Alle anzeigen</button></div>`;
}


function bookmarkMenu(i) {
  const d=data[i];
  const modal=document.querySelector('#bookmark-dialog');
  const settings = defaultRecipeSettings(d);
  if(isLoafBread(d)) settings.breadWeightSet=true;
  const variants = savedRecipes.map((entry,j)=>({entry,j})).filter(({entry})=>entry.name===d.name);
  modal.innerHTML=`<div class="dialog-photo">
      <img alt="" src="${d.pic}">
      <button class="close circle" aria-label="Schließen" onclick="this.closest('dialog').close()">${ico('Zu')}</button>
    </div>
    <div class="dialog-body">
      <p class="eyebrow">${ico('Merkliste')} Merkliste</p>
      <h2 id="bookmark-title">${esc(d.name)}</h2>
      <p class="muted">${esc(savedSummary(d,settings))}</p>
      <div class="save-actions">
        <button type="button" class="primary" data-save-default>Rezept merken</button>
        <button type="button" onclick="this.closest('dialog').close();openRecipe(${i});jumpToSection('options',false)">Anpassen</button>
      </div>
      ${variants.length ? `<h3>Deine Varianten</h3>${variants.map(({entry,j})=>`<button class="variant" onclick="this.closest('dialog').close();go('Merkliste');openSavedRecipe(${j})">${esc(savedSummary(d,entry.settings))}${ico('Weiter')}</button>`).join('')}` : ''}
    </div>`;
  modal.querySelector('[data-save-default]').onclick=()=>{
    const result = saveVariant(i,settings);
    modal.close();
    app.querySelector(`[data-recipe-index="${i}"] .quick`)?.setAttribute('data-saved','true');
    notifyUser(result);
  };
  modal.showModal();
}

function renderSavedRecipes() {
  app.innerHTML = `<h1>Merkliste</h1><div class="saved-grid">${savedRecipes.map((entry, index) => {
    const recipe = data.find(item => item.name === entry.name);
    const presentation=savedRecipePresentation(recipe,entry.settings);
    return `<article class="panel saved-recipe">
      <button class="saved-open" onclick="openSavedRecipe(${index})">
        <img src="${presentation.pic}" alt="" loading="lazy">
        <span><strong>${esc(presentation.name)}</strong>
        <small>${esc(savedSummary(recipe,entry.settings))}</small></span>
      </button>
      <button class="saved-remove circle" onclick="removeSavedRecipe(${index})" aria-label="${esc(entry.name)} aus Merkliste entfernen">${ico('Zu')}</button>
    </article>`;
  }).join('') || `<div class="empty">${ico('Merkliste')}<p>Hier findest du deine gespeicherten Rezeptvarianten.</p>
    <button class="primary" onclick="go('Rezepte')">Zu den Rezepten ${ico('Pfeil')}</button></div>`}</div>
    ${savedRecipes.length ? `<div class="next-links"><button onclick="go('Einkaufsliste')">${ico('Einkaufsliste')} Einkaufsliste</button><button onclick="go('Backplan')">${ico('Backplan')} Backplan</button></div>` : ''}`;
}

function fullPhoto(img) {
  const modal=document.querySelector('#picture');
  const big=modal.querySelector('img');
  big.src=img.src;
  big.alt=img.alt;
  modal.showModal();
  modal.focus({preventScroll:true});
}
document.querySelector('#picture').addEventListener('click',e=>e.currentTarget.close());
document.querySelector('#bookmark-dialog').addEventListener('click',e=>{
  if (e.target===e.currentTarget) e.target.close();
});
