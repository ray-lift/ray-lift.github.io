(() => {
  'use strict';
  const overview = document.querySelector('#overview');
  const scenes = Array.from(overview.querySelectorAll('.story'));
  const controls = overview.querySelector('.story-controls');
  const button = controls.querySelector('button');
  const progress = controls.querySelector('.progress i');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const durations = [5200, 6700, 7800, 8000, 6500];
  const duration = durations.reduce((sum,value) => sum + value, 0);
  let position = 0;
  let playing = !reduced.matches;
  let visible = true, last = null, request = 0;
  let current = -1;
  function render() {
    let local = position, active = 0;
    while (active < durations.length - 1 && local >= durations[active]) {
      local -= durations[active++];
    }
    if (current !== active) {
      current = active;
      scenes.forEach((scene,i) => {
        scene.classList.toggle('active', i === active);
        scene.setAttribute('aria-hidden', String(i !== active));
      });
    }
    progress.style.transform = 'scaleX(' + position / duration + ')';
  }
  function tick(time) {
    if (last !== null) position = (position + time - last) % duration;
    last = time;
    render();
    request = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = null;
    button.classList.toggle('paused', !playing);
    overview.classList.toggle('paused', !playing || !visible || document.hidden);
    button.title = playing ? 'Pause overview' : 'Play overview';
    button.setAttribute('aria-label', button.title);
    render();
    if (playing && visible && !document.hidden) request = requestAnimationFrame(tick);
  }
  button.addEventListener('click', () => { playing = !playing; sync(); });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',() => {playing = !reduced.matches;sync();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {visible = entry.isIntersecting;sync();}).observe(overview);
  }
  if (reduced.matches) position = durations[0] + durations[1];
  controls.hidden = false;
  sync();
})();
