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

  // Custom ink-line character with transparent interiors; only the cloned chef cap has colour.
  const rat = `<svg class="chef-rat-body" viewBox="0 0 94 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">
    <g class="chef-rat-figure">
      <path class="chef-rat-tail" d="M50 62 C63 66 75 68 84 60 C93 53 89 43 82 44 C76 45 77 51 81 51"/>
      <g class="chef-rat-foot chef-rat-back" transform-origin="45px 60px">
        <path d="M42 59 Q46 65 51 69 Q57 70 56 73 Q55 75 44 74 Q40 73 38 66"/>
        <path d="M50 71 L52 73"/>
      </g>
      <g class="chef-rat-foot chef-rat-front" transform-origin="33px 60px">
        <path d="M35 61 Q31 67 25 70 Q19 70 17 73 Q18 75 31 74 Q36 72 39 65"/>
        <path d="M25 71 L24 74 M29 71 L28 74"/>
      </g>
      <path d="M33 37 Q28 43 27 51 C25 62 32 66 40 65 Q54 65 54 54 Q52 44 42 38"/>
      <path d="M34 44 Q30 54 34 61"/>
      <g class="chef-rat-head">
        <path d="M35 20 C31 9 40 3 47 8 C55 14 49 24 41 24"/>
        <path d="M38 17 C38 12 43 10 46 14 Q48 17 43 20" stroke-width="1.45"/>
        <path d="M25 18 C24 9 16 6 11 11 C6 17 12 23 20 23"/>
        <path d="M17 14 C13 12 11 17 16 19" stroke-width="1.45"/>
        <path d="M19 22 Q26 16 36 21 C45 25 46 34 39 40 Q34 44 26 41 Q20 38 15 37 Q10 35 6 32 L2 30 Q1 26 7 26 Q13 26 19 22Z"/>
        <path d="M8 32 Q14 39 22 36 Q25 35 27 31" stroke-width="1.75"/>
        <path d="M9 29 6 30" stroke-width="2.7"/>
        <path d="M17 23 Q21 19 25 23" stroke-width="1.65"/>
        <ellipse cx="22" cy="27.5" rx="4.65" ry="5.6" stroke-width="1.6"/>
        <path class="chef-rat-pupil" d="M20.7 26.4 V29.8" stroke-width="2.8"/>
        <path d="M30 24 Q35 22 37 27 Q39 31 35 33" stroke-width="1.6"/>
        <path d="M31.8 28.5 31.7 31.5" stroke-width="2.3"/>
        <path d="M12 32 3 35 M13 33 8 39" stroke-width="1.3"/>
      </g>
      <g class="chef-rat-paw">
        <path d="M33 43 Q22 45 18 51 Q16 55 21 55 Q25 53 31 51"/>
        <path d="M18 51 15 51 M18 53 15 54 M20 55 17 57" stroke-width="1.4"/>
      </g>
      <path d="M46 46 Q51 50 49 53 Q46 57 42 54" stroke-width="1.8"/>
    </g>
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
    home.style.removeProperty('--chef-heist-steal-delay');
    reduce.removeEventListener?.('change', cancelForMotion);
  }

  function finish() {
    if (!scene) return;
    clearTimeout(cleanupTimer);
    // Keep the entire original button (including its invisible hit area) alive.
    home.classList.add('chef-heist-stolen');
    home.classList.remove('chef-heist-running');
    home.style.removeProperty('--chef-heist-steal-delay');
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
    const center = rect.left + rect.width / 2;
    const entry = Math.ceil(innerWidth - center + 40);
    const away = Math.ceil(center + 85);
    const entryMs = Math.max(1300, Math.round(entry / .40));
    const pauseMs = 1550;
    const exitMs = Math.max(650, Math.round(away / .55));
    const inSteps = Math.max(4, Math.round(entryMs / 245));
    const outSteps = Math.max(3, Math.round(exitMs / 180));
    scene.style.setProperty('--chef-heist-size', `${size}px`);
    scene.style.setProperty('--chef-heist-entry', `${entry}px`);
    scene.style.setProperty('--chef-heist-away', `${-away}px`);
    scene.style.setProperty('--chef-heist-entry-time', `${entryMs}ms`);
    scene.style.setProperty('--chef-heist-pause-time', `${pauseMs}ms`);
    scene.style.setProperty('--chef-heist-steal-delay', `${entryMs + 560}ms`);
    scene.style.setProperty('--chef-heist-exit-delay', `${entryMs + pauseMs}ms`);
    scene.style.setProperty('--chef-heist-exit-time', `${exitMs}ms`);
    scene.style.setProperty('--chef-heist-in-steps', inSteps);
    scene.style.setProperty('--chef-heist-out-steps', outSteps);
    scene.style.setProperty('--chef-heist-in-step', `${entryMs / inSteps}ms`);
    scene.style.setProperty('--chef-heist-out-step', `${exitMs / outSteps}ms`);
    home.style.setProperty('--chef-heist-steal-delay', `${entryMs + 560}ms`);
    scene.innerHTML = rat;
    // The carried cap is an exact clone of the actual Home logo.
    const cap = mark.cloneNode(true);
    cap.setAttribute('class', 'chef-heist-cap');
    cap.setAttribute('aria-hidden', 'true');
    cap.style.color = getComputedStyle(mark).color;
    scene.append(cap);
    scene.addEventListener('animationend', event => {
      if (event.animationName === 'chef-rat-exit') finish();
    });
    home.append(scene);
    home.classList.add('chef-heist-running');
    cleanupTimer = setTimeout(finish, entryMs + pauseMs + exitMs + 550);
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
