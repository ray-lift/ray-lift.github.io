(() => {
  'use strict';
  const root = document.querySelector('.rld');
  if (!root) return;
  const input = root.querySelector('input');
  const charts = [...root.querySelectorAll('.rld-plots svg')];
  const labels = [...root.querySelectorAll('.rld-adjust b')];
  const cells = [...root.querySelectorAll('tbody td')];
  // Reuse the film's example affinities and two-dimensional feature heads.
  const scores = [[2.8, -1], [.65, .4], [-1.8, 2.3]];
  const unit = deg => [Math.cos(deg * Math.PI/180), Math.sin(deg * Math.PI/180)];
  const heads = [75, 43, 9].map(unit);
  const feature = unit(39);

  function route(mass) {
    // Eqs. B.9–B.13, with fixed affinities and temperature 1.
    const eps = 1e-6;
    const lse = values => {
      const high = Math.max(...values);
      return high + Math.log(values.reduce((sum,v) => sum + Math.exp(v-high), 0));
    };
    let a = scores.map(() => 0), b;
    for (let i=0; i<5; i++) {
      b = mass.map((m,d) => Math.log(m + eps) - lse(scores.map((s,g) => s[d] + a[g])));
      a = scores.map(s => Math.log(1/heads.length + eps) - lse(s.map((z,d) => z + b[d])));
    }
    return mass.map((_,d) => {
      const col = scores.map((s,g) => Math.exp(s[d] + a[g] + b[d]));
      const total = col.reduce((sum,z) => sum + z, eps);
      return col.map(z => z / total);
    });
  }

  function lifted(mass, weights) {
    return weights.map((w,d) => feature.map((_,j) =>
      mass[d] * heads.reduce((sum,h,g) => sum + h[j] * w[g],0)));
  }

  const axes = '<path d="M66 7V118 M104 7V118 M142 7V118 M28 80H163 M28 42H163" fill="none" stroke="#e9edf3"/>' +
    '<path d="M28 5V118H165" fill="none" stroke="#a7b2bf" stroke-width="1.25"/>' +
    '<g fill="#556476" font-size="13" text-anchor="middle"><text x="14" y="14">c₂</text><text x="176" y="123">c₁</text></g>';

  function arrow(v, near, wide) {
    const length = 190 * Math.hypot(...v);
    const deg = -Math.atan2(v[1],v[0]) * 180/Math.PI;
    const color = near ? 'var(--rld-near)' : 'var(--rld-far)';
    const thickness = wide ? 7.5 : 3.8;
    const tip = wide ? 14 : 10;
    const shaft = 'M0 0H' + (length - tip * .8);
    const cap = 'M' + length + ' 0l-' + tip + ' ' + tip*.52 + 'v-' + tip*1.04 + 'z';
    return '<g transform="translate(28 118) rotate(' + deg + ')">' +
      '<path d="' + shaft + '" stroke="white" stroke-width="' + (thickness+1.45) + '" fill="none"/>' +
      '<path d="' + shaft + '" stroke="' + color + '" stroke-width="' + thickness +
      '" fill="none"' + (near ? '' : ' stroke-dasharray="7 3"') + '/>' +
      '<path d="' + cap + '" fill="' + color + '" stroke="white" stroke-width=".8"/></g>';
  }

  function draw(svg, pair, scalar) {
    const order = scalar && pair[0][0] < pair[1][0] ? [1,0] : [0,1];
    svg.innerHTML = axes + order.map((i,j) => arrow(pair[i],i===0,scalar && j===0)).join('') +
      '<circle cx="28" cy="118" r="3.1" fill="#263444"/>';
  }

  function update() {
    const near = Number(input.value);
    const mass = [near / 100, (100-near)/100];
    const distribution = route(mass);
    const scalar = mass.map(m => feature.map(x => m*x));
    const routed = lifted(mass,distribution);
    labels[0].textContent = near + '%';
    labels[1].textContent = (100-near) + '%';
    root.querySelector('.rld-plots').setAttribute('aria-label',
      'Two lifted vectors in feature space. Scalar lifting yields rank one with ' +
      (near === 50 ? 'identical' : 'collinear') +
      ' vectors. RayLift yields two distinct directions and rank two in this example.');
    input.setAttribute('aria-valuetext',near + '% near, ' + (100-near) + '% far');
    distribution.flat().forEach((p,i) => {
      cells[i].textContent = (100*p).toFixed(1) + '%';
      cells[i].style.setProperty('--amount', (p * 100) + '%');
    });
    draw(charts[0], scalar, true);
    draw(charts[1], routed, false);
  }
  update();
  input.addEventListener('input', update);
  root.classList.add('rld-live');
  for (const block of root.querySelectorAll('[hidden]')) block.hidden = false;
})();
