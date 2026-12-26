(() => {
  const root = document.getElementById('rotation');
  const image = root?.querySelector('img');
  const controls = root?.querySelector('.controls');
  const slider = controls?.querySelector('#turn');
  const output = controls?.querySelector('output');
  if (!image || !slider || !output) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 800 330');
  svg.setAttribute('width', '800');
  svg.setAttribute('height', '330');
  svg.setAttribute('role', 'img');
  svg.innerHTML = `
    <defs>
      <linearGradient id="die-enamel" x2="0.15" y2="1">
        <stop stop-color="#449c91"/><stop offset="1" stop-color="#196d69"/>
      </linearGradient>
      <linearGradient id="die-top" x2="0.75" y2="1">
        <stop stop-color="#f3fbf9"/><stop offset="1" stop-color="#c0d5df"/>
      </linearGradient>
      <linearGradient id="die-dot" x2="0.25" y2="1">
        <stop stop-color="#c7dfdf"/><stop offset=".52" stop-color="#f5fbf9"/>
      </linearGradient>
      <filter id="die-shadow" x="-40%" y="-60%" width="180%" height="220%">
        <feGaussianBlur stdDeviation="10"/>
      </filter>
    </defs>
    <path d="M342 167 Q400 111 458 167 M437 165 L458 167 L454 147"
          fill="none" stroke="#39796f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="400" y="203" fill="#356a67" font-family="Georgia, serif" font-size="32"
          text-anchor="middle">Δθ</text>`;

  const rad = Math.PI / 180;
  const elevation = 25 * rad;
  const s = Math.sin(elevation);
  const c = Math.cos(elevation);
  const half = 80;
  const start = -32;

  // The top is 1. Opposing vertical faces add up to seven.
  const dots = {
    2: [[-40, -40], [40, 40]],
    3: [[-40, -40], [0, 0], [40, 40]],
    4: [[-40, -40], [40, -40], [-40, 40], [40, 40]]
  };
  dots[5] = [...dots[4], [0, 0]];
  function createDie(x) {
    const die = document.createElementNS(svg.namespaceURI, 'g');
    die.setAttribute('transform', `translate(${x} 155)`);
    die.innerHTML = `
      <g filter="url(#die-shadow)" opacity=".26" fill="#194a46">
        <rect x="-80" y="-80" width="160" height="160" rx="12"/>
      </g>
      ${[5, 4, 2, 3].map(n => `
        <g class="die-side">
          <rect x="-80" y="-80" width="160" height="160" fill="url(#die-enamel)"
                stroke="#265e5d" stroke-width="2" stroke-linejoin="round"/>
          <rect x="-80" y="-80" width="160" height="160" fill="#082d35"/>
          ${dots[n].map(([x, y]) => `
            <circle cx="${x}" cy="${y}" r="13" stroke="#153c40" stroke-opacity=".42"
                    stroke-width="2.2" fill="url(#die-dot)"/>`).join('')}
        </g>`).join('')}
      <g class="die-lid">
        <rect x="-80" y="-80" width="160" height="160" fill="url(#die-top)"
              stroke="#749295" stroke-width="2.4" stroke-linejoin="round"/>
        <circle r="18" fill="#195853" stroke="#fff" stroke-width="2.3"/>
      </g>`;
    svg.append(die);
    const sides = die.querySelectorAll('.die-side');
    const top = die.querySelector('.die-lid');
    const shadow = die.querySelector('rect');

    return degrees => {
      const yaw = (start + degrees) * rad;
      // Orthographic projection after yaw: screen x = X, screen y = Z sin(e) - Y cos(e).
      const u = Math.cos(yaw);
      const v = Math.sin(yaw);
      const plane = `${u} ${-v * s} ${v} ${u * s}`;
      top.setAttribute('transform', `matrix(${plane} 0 ${-half * c})`);
      shadow.setAttribute('transform', `matrix(${plane} 4 ${half * c + 5})`);
      sides.forEach((side, i) => {
        const a = yaw + i * Math.PI / 2;
        const nx = Math.sin(a);
        const nz = Math.cos(a);
        side.style.display = nz > 1e-8 ? '' : 'none';
        if (nz <= 1e-8) return;
        side.setAttribute('transform', `matrix(${nz} ${-nx * s} 0 ${c} ${half * nx} ${half * nz * s})`);
        side.children[1].setAttribute('opacity', 0.32 + 0.3 * nx);
      });
    };
  }

  createDie(198)(0);
  const rotate = createDie(602);
  function update() {
    const angle = slider.valueAsNumber;
    rotate(angle);
    output.value = angle + '°';
    slider.setAttribute('aria-valuetext', angle + ' degrees');
    svg.setAttribute('aria-label', `The same die before and after a ${angle}° rotation about its vertical axis.`);
  }

  const handle = document.createElementNS(svg.namespaceURI, 'rect');
  handle.setAttribute('x', '464');
  handle.setAttribute('width', '276');
  handle.setAttribute('height', '330');
  handle.setAttribute('fill', 'transparent');
  handle.style.cssText = 'cursor: grab; touch-action: pan-y; user-select: none';
  svg.append(handle);
  let drag;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    handle.style.cursor = 'grabbing';
    drag = { x: event.clientX, angle: slider.valueAsNumber, width: svg.getBoundingClientRect().width };
  });
  handle.addEventListener('pointermove', event => {
    if (!drag || !handle.hasPointerCapture(event.pointerId)) return;
    const delta = (event.clientX - drag.x) / drag.width;
    slider.value = Math.round(drag.angle + delta * 360);
    update();
  });
  handle.addEventListener('lostpointercapture', () => {
    handle.style.cursor = 'grab';
    drag = null;
  });
  slider.addEventListener('input', update);
  update();
  image.replaceWith(svg);
  controls.hidden = false;
})();
