(() => {
  'use strict';
  const figure = document.querySelector('.pv-figure');
  if (!figure) return;
  const get = selector => figure.querySelector(selector);
  const video = get('.pv-film'), stage = get('.pv-stage');
  const play = get('.pv-play'), full = get('.pv-full'), seek = get('.pv-seek');
  const time = get('.pv-time'), error = get('.pv-error');
  const mobile = matchMedia('(max-width:640px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const chapters = JSON.parse(figure.dataset.chapters);
  const initial = new URLSearchParams(location.search).get('overview');
  const slug = label => label.toLowerCase().replace(/\s+/g, '-');
  const entry = chapters.find((c,i) => initial === String(i+1) || initial === slug(c[2]));
  const clock = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  let destination = entry ? entry[0] : 0;
  let active = -1, visible = false, wanted = !reduced.matches, dragging = false, raf = 0;

  // Each chapter supplies a start time and a representative still for paused navigation.
  const controls = chapters.map(([start,still,label,title,description],i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.title = title;
    button.addEventListener('click', () => jump(video.paused ? still : start));
    get('.pv-chapters').append(button);
    const caption = i ? document.createElement('p') : get('#pv-caption p');
    if (i) {
      caption.textContent = description;
      get('#pv-caption').append(caption);
    }
    return {button,caption};
  });
  function duration() {
    return Number.isFinite(video.duration) ? video.duration : 24;
  }
  function update() {
    const t = destination ?? video.currentTime;
    const d = duration();
    if (!dragging) seek.value = t;
    seek.max = d;
    seek.style.setProperty('--pv-progress', 100*t/d+'%');
    const elapsed = clock(t), total = clock(d);
    if (time.textContent !== elapsed+' / '+total) {
      time.textContent = elapsed+' / '+total;
      seek.setAttribute('aria-valuetext',elapsed+' of '+total);
    }
    let i = chapters.length-1;
    while (i > 0 && t < chapters[i][0]) i--;
    if (active !== i) {
      active = i;
      controls.forEach(({button,caption},j) => {
        button.setAttribute('aria-pressed',String(i === j));
        caption.setAttribute('aria-hidden',String(i !== j));
      });
    }
  }
  function jump(seconds) {
    destination = Math.max(0,Math.min(seconds,duration()));
    if (video.readyState >= 1) {
      video.currentTime = destination;
      destination = null;
    }
    update();
  }
  function tick() {
    raf = 0;
    update();
    if (visible && !video.paused) raf = requestAnimationFrame(tick);
  }
  function status() {
    play.classList.toggle('pv-playing',!video.paused);
    play.title = video.paused ? 'Play overview' : 'Pause overview';
    play.setAttribute('aria-label',play.title);
    if (!raf) tick();
  }
  function sync() {
    if (wanted && visible && !document.hidden && !dragging) video.play().catch(status);
    else video.pause();
    status();
  }
  function toggle() {
    wanted = video.paused;
    if (video.ended) jump(0);
    sync();
  }
  video.addEventListener('play',status);
  video.addEventListener('pause',status);
  video.addEventListener('timeupdate',update);
  video.addEventListener('loadedmetadata',() => {
    if (destination !== null) jump(destination);
    else update();
  });
  video.addEventListener('ended',() => {wanted=false;status()});
  function failure() {
    if (!video.error) return;
    error.hidden = false;
    wanted = false;
    status();
  }
  video.addEventListener('error',failure);
  play.addEventListener('click',toggle);
  video.addEventListener('click',toggle);
  seek.addEventListener('input',() => {
    dragging = true;
    video.pause();
    jump(Number(seek.value));
  });
  function finish() {
    if (!dragging) return;
    dragging = false;
    sync();
  }
  for (const event of ['change','pointercancel','blur']) seek.addEventListener(event,finish);
  seek.addEventListener('keydown',e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    jump((destination ?? video.currentTime)+(e.key === 'ArrowLeft' ? -.5 : .5));
  });
  full.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  full.addEventListener('click',() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.fullscreenEnabled) stage.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen?.();
  });
  document.addEventListener('fullscreenchange',() => {
    full.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    full.setAttribute('aria-label',full.title);
  });

  // Keep the current chapter when rotating between the two compositions.
  function source(initialLoad) {
    const file = 'assets/video/overview-'+(mobile.matches ? 'mobile' : 'wide');
    video.poster = file+'.webp';
    get('.pv-error a').href = file+'.mp4';
    if (initialLoad) {
      if (video.readyState >= 1 && destination !== null) jump(destination);
    } else if (!video.currentSrc.endsWith(file+'.mp4')) {
      destination = destination ?? video.currentTime;
      video.pause();
      error.hidden = true;
      video.src = file+'.mp4';
      sync();
    }
  }
  let timer;
  mobile.addEventListener('change',() => {
    clearTimeout(timer);
    timer = setTimeout(() => source(false),200);
  });
  reduced.addEventListener('change',() => {
    video.loop = !reduced.matches;
    if (reduced.matches) wanted = false;
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  video.muted = true;
  video.loop = !reduced.matches;
  video.controls = false;
  get('.pv-controls').hidden = false;
  source(true);
  failure();
  update();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(stage);
  } else {
    visible = true;
    sync();
  }
})();
