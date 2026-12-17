(() => {
  'use strict';
  const scenes = {
    'truck-night': {
      camera: 'A silver car partially hides a blue truck at night.',
      gt: 'The labeled scene contains an orange car and a red truck.',
      raylift: 'RayLift predicts a car in orange and a truck in red.',
      reference: 'The purple ray crosses the car in orange and the truck behind it in red.'
    },
    truck: {
      camera: 'A dark car partly hides a truck in traffic.',
      gt: 'An orange car and a red truck lie along the selected ray.',
      raylift: 'RayLift identifies the farther vehicle as a red truck.',
      reference: 'The truck rises above the car, but the marked pixel shows only the car.'
    },
    parked: {
      camera: 'The marked ray passes through vehicles parked along the curb.',
      gt: 'A red truck sits among several orange cars near the curb.',
      raylift: 'RayLift predicts a truck at the selected location.',
      reference: 'The red truck sits between two orange cars along the curb.'
    },
    motorcycle: {
      camera: 'A motorcycle is visible beyond the rear of a nearby car at night.',
      gt: 'The labeled occupancy contains a motorcycle farther along the ray.',
      raylift: 'RayLift distinguishes the pink motorcycle from the orange car.',
      reference: 'The motorcycle appears in pink just beyond the orange car.'
    }
  };
  const $ = selector => document.querySelector(selector);
  const teaser = $('.rl-teaser');
  let scene = 'truck-night';
  function refresh() {
    const data = scenes[scene];
    for (const [id,view] of [['camera','camera'], ['reference','gt'], ['output','raylift']]) {
      const image = $('#rl-'+id);
      const path = 'assets/images/ray-'+scene+'-'+view+'.webp';
      if (image.getAttribute('src') !== path) image.src = path;
      image.alt = data[view];
    }
    $('#rl-annotation').textContent = data.reference;
    for (const b of teaser.querySelectorAll('[data-scene]')) b.setAttribute('aria-pressed',String(b.dataset.scene === scene));
  }
  teaser.addEventListener('click',e => {
    const btn = e.target.closest('button');
    if (!btn || !btn.dataset.scene) return;
    scene = btn.dataset.scene;
    refresh();
  });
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
