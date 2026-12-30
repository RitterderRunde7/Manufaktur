// A little thief in the masthead. No sound and no storage: a new document is a fresh chance.
(() => {
  'use strict';
  // Preview mode. After approval, set this to .025 (2.5%).
  const RAT_CHANCE = 1;
  const home = document.querySelector('#recipe-sound-toggle');
  const mark = home?.querySelector(':scope > .chef-mark');
  const app = document.querySelector('#app');
  if (!home || !mark || !app || !window.matchMedia) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;
  let considered = false, timer = null, scene = null, cleanupTimer = null;
  let observer = null;

  // Original miniature character, drawn to read clearly at masthead size.
  const rat = `<svg class="chef-rat-body" viewBox="0 0 94 58" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="chef-rat-coat" x1="0" x2=".8" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#a7bacc"/><stop offset=".58" stop-color="#748da5"/><stop offset="1" stop-color="#4f677e"/></linearGradient>
      <linearGradient id="chef-rat-face" x1=".2" x2=".8" y1="0" y2="1"><stop stop-color="#b9c9d8"/><stop offset="1" stop-color="#7f99ae"/></linearGradient>
      <linearGradient id="chef-rat-ear" x1="0" x2="1" y1="0" y2=".8"><stop stop-color="#d8a8af"/><stop offset="1" stop-color="#b67e8d"/></linearGradient>
    </defs>
    <ellipse cx="46" cy="51" rx="33" ry="3" fill="#222b38" opacity=".16"/>
    <path class="chef-rat-tail" d="M66 39 C78 40 77 51 84 49 C93 46 92 32 89 30" fill="none" stroke="#b58596" stroke-width="3.1" stroke-linecap="round"/>
    <path class="chef-rat-foot chef-rat-back" d="M56 42 Q60 44 61 49 L66 50 Q67 53 60 53 L52 51 Q51 47 56 42Z" fill="#8b6677"/>
    <path class="chef-rat-foot chef-rat-front" d="M26 42 Q30 42 30 48 L23 50 Q18 53 17 51 Q14 49 19 47 L22 42Z" fill="#9d7585"/>
    <path d="M28 34 Q33 20 48 19 C64 18 73 29 71 40 Q68 50 53 49 C40 49 31 44 28 34Z" fill="url(#chef-rat-coat)" stroke="#4b6176" stroke-width=".8"/>
    <path d="M34 36 Q44 29 55 33 Q64 38 59 45 Q46 49 35 42Z" fill="#b9c8d3" opacity=".76"/>
    <g class="chef-rat-head">
      <path d="M28 18 C24 6 36 4 39 15 Q39 21 32 24Z" fill="#647b91" stroke="#4e657a" stroke-width=".9"/>
      <path d="M26 15 C21 8 15 10 14 17 Q14 22 21 25Z" fill="#91a8ba" stroke="#587086" stroke-width=".8"/>
      <path d="M30 18 C26 9 35 9 35 16 Q35 20 31 21Z" fill="url(#chef-rat-ear)"/>
      <path d="M20 17 C16 13 16 19 21 21Z" fill="#d6a5af"/>
      <path d="M15 22 Q24 17 35 23 C45 28 40 40 28 43 Q22 44 14 39 L5 32 Q4 30 12 27Z" fill="url(#chef-rat-face)" stroke="#536b81" stroke-width=".85"/>
      <path d="M6 31 Q13 31 19 35 Q21 39 27 40 L20 40 Q14 39 6 33Z" fill="#d4dfe8" opacity=".8"/>
      <circle cx="23" cy="28" r="4.65" fill="#eaf1f5" stroke="#688298" stroke-width=".65"/>
      <circle class="chef-rat-pupil" cx="21.4" cy="28.4" r="2.8" fill="#263642"/><circle cx="20.7" cy="27.15" r=".9" fill="#fff"/>
      <path d="M5 29 Q1 28 1 32 Q3.8 35 6.7 32.2Z" fill="#c98d9b"/>
      <path d="M8 36 Q11 38 15 37" stroke="#5b7689" stroke-width=".85" stroke-linecap="round" fill="none"/>
      <path d="M7.5 34 1 37 M9 35 2 41 M8 32 0 32" stroke="#526c7e" stroke-width=".55" stroke-linecap="round" fill="none" opacity=".9"/>
    </g>
    <path class="chef-rat-paw" d="M34 35 Q39 37 38 40 L29 46 Q25 46 25 43 L30 37Z" fill="#9e7887" stroke="#866677" stroke-width=".6"/>
  </svg>`;

  function clearScheduling() {
    clearTimeout(timer);
    timer = null;
    observer?.disconnect();
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('popstate', onNavigation);
  }

  function cancelForMotion() {
    if (!reduce.matches) return;
    considered = true;
    clearScheduling();
    clearTimeout(cleanupTimer);
    scene?.remove();
    scene = null;
    home.classList.remove('chef-heist-running', 'chef-heist-stolen');
    reduce.removeEventListener?.('change', cancelForMotion);
  }

  function finish() {
    if (!scene) return;
    clearTimeout(cleanupTimer);
    // Keep the entire original button (including its invisible hit area) alive.
    home.classList.add('chef-heist-stolen');
    home.classList.remove('chef-heist-running');
    scene.remove();
    scene = null;
  }

  function start() {
    if (considered || reduce.matches) return;
    const rect = home.getBoundingClientRect();
    // Never waste the one surprise offscreen or behind a modal.
    if (document.hidden || document.querySelector('dialog[open]') ||
        rect.bottom <= 0 || rect.top >= innerHeight || !rect.width) {
      arm(800);
      return;
    }
    considered = true;
    clearScheduling();
    if (Math.random() >= RAT_CHANCE) return;

    scene = document.createElement('span');
    scene.className = 'chef-heist-scene';
    scene.setAttribute('aria-hidden', 'true');
    const size = mark.getBoundingClientRect().width || 25;
    scene.style.setProperty('--chef-heist-size', `${size}px`);
    scene.style.setProperty('--chef-heist-away', `${-Math.ceil(rect.left + rect.width / 2 + 105)}px`);
    scene.innerHTML = rat;
    // The carried cap is an exact clone of the actual Home logo.
    const cap = mark.cloneNode(true);
    cap.setAttribute('class', 'chef-heist-cap');
    cap.setAttribute('aria-hidden', 'true');
    cap.style.color = getComputedStyle(mark).color;
    scene.append(cap);
    scene.addEventListener('animationend', event => {
      if (event.animationName === 'chef-rat-route') finish();
    });
    home.append(scene);
    home.classList.add('chef-heist-running');
    cleanupTimer = setTimeout(finish, 4500);
  }

  function arm(delay = 1200) {
    if (considered || reduce.matches) return;
    clearTimeout(timer);
    timer = setTimeout(start, delay);
  }
  function onNavigation() { arm(650); }
  function onVisible() { if (!document.hidden && !considered) arm(650); }

  // The app changes routes in place. Observe only top-level view replacement;
  // no ingredient/timer updates can trigger another heist.
  observer = new MutationObserver(onNavigation);
  observer.observe(app, {attributes:true, attributeFilter:['class'], childList:true});
  window.addEventListener('popstate', onNavigation);
  document.addEventListener('visibilitychange', onVisible);
  reduce.addEventListener?.('change', cancelForMotion);
  arm(1600);
})();
