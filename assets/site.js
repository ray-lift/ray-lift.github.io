(() => {
  'use strict';
  const scenes = {
    'truck-night': {
      camera: 'A silver car partially hides a blue truck at night.',
      alocc: 'ALOcc labels both vehicles as cars.',
      gt: 'The labeled scene contains an orange car and a red truck.',
      raylift: 'RayLift predicts a car in orange and a truck in red.',
      caption: 'The marked ray crosses a car and a truck behind it. ALOcc labels both as cars. RayLift identifies the truck.',
      reference: 'The labels show a car in orange and a truck in red. RayLift identifies both classes along the marked ray.'
    },
    truck: {
      camera: 'A dark car sits in front of a truck under an overpass.',
      alocc: 'ALOcc extends the car label to the farther truck.',
      gt: 'An orange car and a red truck lie along the selected ray.',
      raylift: 'RayLift identifies the farther vehicle as a red truck.',
      caption: 'A car blocks the view of a truck beneath the overpass. ALOcc repeats the car label at the farther depth. RayLift predicts a truck there.',
      reference: 'The purple line intersects two vehicle classes. RayLift recovers the truck label at the far end of the ray.'
    },
    parked: {
      camera: 'The marked ray passes through vehicles parked along the curb.',
      alocc: 'ALOcc recognizes part of a truck but labels the point along the selected ray as a car.',
      gt: 'A red truck sits among several orange cars near the curb.',
      raylift: 'RayLift predicts a truck at the selected location.',
      caption: 'ALOcc detects part of the truck but labels it as a car where the ray intersects it. RayLift identifies the truck at that location.',
      reference: 'The red truck sits between parked cars. RayLift gives the truck its own class along the marked ray.'
    },
    motorcycle: {
      camera: 'A motorcycle is visible beyond the rear of a nearby car at night.',
      alocc: 'ALOcc labels the farther motorcycle as a car.',
      gt: 'The labeled occupancy contains a motorcycle farther along the ray.',
      raylift: 'RayLift distinguishes the pink motorcycle from the orange car.',
      caption: 'The motorcycle is visible in the photo but overlaps the car in the voxel grid. RayLift distinguishes the motorcycle farther along the ray.',
      reference: 'The pink voxels mark a motorcycle. RayLift recovers the motorcycle class, although the predicted shape differs from the reference.'
    }
  };
  const $ = selector => document.querySelector(selector);
  const teaser = $('.rl-teaser');
  let scene = 'truck-night', method = 'alocc';
  function refresh() {
    const data = scenes[scene];
    for (const [id,view] of [['camera','camera'], ['baseline',method], ['output','raylift']]) {
      const image = $('#rl-'+id);
      const path = 'assets/images/ray-'+scene+'-'+view+'.webp';
      if (image.getAttribute('src') !== path) image.src = path;
      image.alt = data[view];
    }
    $('#rl-base-zoom').setAttribute('aria-label', method === 'gt' ? 'Enlarge ground truth' : 'Enlarge ALOcc prediction');
    $('#rl-annotation').textContent = method === 'gt' ? data.reference : data.caption;
    for (const b of teaser.querySelectorAll('[data-scene]')) b.setAttribute('aria-pressed',String(b.dataset.scene === scene));
    for (const b of teaser.querySelectorAll('[data-method]')) b.setAttribute('aria-pressed',String(b.dataset.method === method));
  }
  teaser.addEventListener('click',e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.scene) scene = btn.dataset.scene;
    else if (btn.dataset.method) method = btn.dataset.method;
    else return;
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
