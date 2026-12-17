(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  // Each dataset retains the last scene the reader selected.
  const selector = $('.datasets');
  const datasets = [...selector.querySelectorAll('button')];
  function display(active) {
    for (const button of datasets) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.hidden = button !== active;
      button.setAttribute('aria-pressed',String(button === active));
    }
  }
  datasets.forEach(button => button.addEventListener('click',() => display(button)));
  display(datasets[0]);
  selector.hidden = false;

  for (const panel of document.querySelectorAll('.scene-films')) {
    const video = panel.querySelector('video');
    const dataset = datasets.find(b => b.getAttribute('aria-controls') === panel.id).textContent;
    const choices = panel.querySelectorAll('[data-src]');
    const controls = panel.querySelector('.film-controls');
    const toggle = controls.querySelector('button');
    const seek = controls.querySelector('input');
    const time = controls.querySelector('.film-time');
    const link = controls.querySelector('a');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches;
    let visible = !('IntersectionObserver' in window);
    const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
    function update() {
      toggle.classList.toggle('playing', !video.paused);
      toggle.title = video.paused ? 'Play scene' : 'Pause scene';
      toggle.setAttribute('aria-label',toggle.title);
      if (Number.isFinite(video.duration)) seek.max = video.duration;
      seek.value = video.currentTime;
      time.textContent = clock(video.currentTime) + ' / ' + clock(Math.ceil(Number(seek.max)));
    }
    function sync() {
      if (playing && visible && !panel.hidden && !document.hidden) {
        video.play().catch(err => {
          if (err.name !== 'AbortError') { playing = false; update(); }
        });
      } else video.pause();
      update();
    }
    function togglePlay() {
      playing = video.paused;
      if (playing) visible = true;
      sync();
    }
    for (const event of ['play','pause','timeupdate','loadedmetadata','emptied']) {
      video.addEventListener(event, update);
    }
    toggle.addEventListener('click',togglePlay);
    video.addEventListener('click',togglePlay);
    seek.addEventListener('input',() => {
      if (!video.readyState) video.preload = 'auto';
      video.currentTime = Number(seek.value);
    });
    for (const choice of choices) choice.addEventListener('click',() => {
      if (choice.getAttribute('aria-pressed') === 'true') return;
      for (const item of choices) item.setAttribute('aria-pressed',String(item === choice));
      video.setAttribute('aria-label',dataset + ' ' + choice.textContent.toLowerCase());
      video.poster = choice.dataset.src.replace(/\.mp4$/,'.webp');
      video.src = link.href = choice.dataset.src;
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(video);
    }
    datasets.forEach(button => button.addEventListener('click',sync));
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',() => { playing = !reduced.matches; sync(); });
    video.controls = false;
    controls.hidden = false;
    sync();
  }

  for (const panel of document.querySelectorAll('.panorama')) {
    const picture = panel.querySelector('img');
    const trigger = panel.querySelector('.rl-zoom');
    const buttons = panel.querySelectorAll('[data-src]');
    for (const choice of buttons) choice.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed',String(item === choice));
      picture.src = choice.dataset.src;
      picture.alt = choice.dataset.alt + '. Three camera views above ground truth and RayLift occupancy.';
      trigger.setAttribute('aria-label', 'Enlarge ' + panel.getAttribute('aria-label').split(' ')[0] + ' ' + choice.textContent.toLowerCase());
    });
  }
  const modal = $('.rl-lightbox');
  for (const b of document.querySelectorAll('.rl-zoom')) b.addEventListener('click', () => {
    const img = b.querySelector('img').cloneNode();
    img.removeAttribute('id');
    img.loading = 'eager';
    $('#full-image').href = img.src;
    $('#rl-dialog-label').textContent = b.getAttribute('aria-label').replace(/^Enlarge (the )?/, '').replace(/^./, s=>s.toUpperCase());
    $('#rl-large').replaceChildren(img);
    if (typeof modal.showModal !== 'function') {
      window.open(img.src, '_blank', 'noopener');
      return;
    }
    modal.showModal();
  });
  modal.addEventListener('click',e => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close',() => $('#rl-large').replaceChildren());
})();

(() => {
  var copy = document.getElementById("copy-bibtex");
  var citation = document.getElementById("citation");
  var copyStatus = document.getElementById("copy-status");
  var resetCopyIcon;
  if (copy && citation && copyStatus) copy.addEventListener("click", function () {
    clearTimeout(resetCopyIcon);
    copy.classList.remove("is-copied");
    copyStatus.textContent = "";
    function selectCitation() {
      var range = document.createRange();
      range.selectNodeContents(citation);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.classList.remove("visually-hidden");
      copyStatus.textContent = "Citation selected. Use your device’s Copy command.";
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) { selectCitation(); return; }
    navigator.clipboard.writeText(citation.textContent).then(function () {
      copy.classList.add("is-copied");
      copyStatus.classList.add("visually-hidden");
      copyStatus.textContent = "BibTeX copied.";
      resetCopyIcon = setTimeout(function () { copy.classList.remove("is-copied"); }, 1800);
    }).catch(selectCitation);
  });
})();
