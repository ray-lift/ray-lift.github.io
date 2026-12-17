(() => {
  'use strict';
  const overview = document.querySelector('#overview');
  const scenes = Array.from(overview.querySelectorAll('.story'));
  const controls = overview.querySelector('.story-controls');
  const button = controls.querySelector('button');
  const seek = controls.querySelector('input');
  const timeLabel = controls.querySelector('.story-time');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const durations = [5200, 6700, 7800, 8000, 6500];
  const duration = durations.reduce((sum,value) => sum + value, 0);
  const clock = ms => Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0');
  let position = reduced.matches ? durations[0] + durations[1] : 0;
  let playing = !reduced.matches;
  let visible = true, last = null, request = 0;
  let current = -1, pointer = null, animations = [];
  seek.max = duration / 1000;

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
      // Use the same clock for the diagram reveals and the timeline, including reverse seeks.
      animations = scenes[active].getAnimations?.({subtree:true}) || [];
      animations.forEach(animation => animation.pause());
    }
    for (const animation of animations) {
      const frame = Math.min(local, animation.effect.getComputedTiming().endTime);
      if (animation.currentTime !== frame) animation.currentTime = frame;
    }
    seek.value = position / 1000;
    seek.style.setProperty('--played', 100 * position / duration + '%');
    const elapsed = clock(position), total = clock(duration);
    if (timeLabel.textContent !== elapsed+' / '+total || !seek.hasAttribute('aria-valuetext')) {
      timeLabel.textContent = elapsed+' / '+total;
      seek.setAttribute('aria-valuetext', elapsed+' of '+total);
    }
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
    button.title = playing ? 'Pause overview' : 'Play overview';
    button.setAttribute('aria-label', button.title);
    render();
    if (playing && pointer === null && visible && !document.hidden) request = requestAnimationFrame(tick);
  }
  function jump(seconds) {
    position = Math.max(0, Math.min(duration, seconds * 1000));
    last = null;
    render();
  }
  // Stop the clock while scrubbing without changing the reader's play/pause choice.
  seek.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    sync();
  });
  function release(e) {
    if (pointer === null || (e.pointerId !== undefined && e.pointerId !== pointer)) return;
    pointer = null;
    sync();
  }
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  window.addEventListener('blur', release);
  seek.addEventListener('input', () => jump(seek.valueAsNumber));
  seek.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    jump(seek.valueAsNumber + (e.key === 'ArrowLeft' ? -.5 : .5));
  });
  button.addEventListener('click', () => { playing = !playing; sync(); });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',() => { current = -1; playing = !reduced.matches; sync(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {visible = entry.isIntersecting;sync();}).observe(overview);
  }
  controls.hidden = false;
  sync();
})();
