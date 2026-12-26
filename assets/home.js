// CZII TS_89_8, a 46 × 46 × 22 voxel crop. All panels use a shared camera.
// Coordinates: JackBo04/TomoDETR site/assets/volume/scene.json. Each face of
// stages/surface.json is stored as [minX, minY, minZ, signed normal axis]
// relative to the crop center. Only the camera moves, never the predictions.
function plotComparison(canvas, sample, degrees) {
  const ctx = canvas.getContext('2d');
  const yaw = degrees * Math.PI / 180;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const tilt = 0.84, a = Math.cos(tilt), b = Math.sin(tilt);
  const scale = 4.62;
  ctx.setTransform(canvas.width / 800, 0, 0, canvas.height / 384, 0, 0);
  ctx.fillStyle = '#f2f5fc';
  ctx.fillRect(0, 0, 800, 384);
  ctx.lineJoin = ctx.lineCap = 'round';
  const project = ([x, y, z]) => [
    scale * (c*x - s*y),
    -scale * (a*(s*x + c*y) + b*z),
    -b*(s*x + c*y) + a*z
  ];
  const path = (pts, stroke, width, fill) => {
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
  };
  const circle = (x, y, r, fill, stroke, width = 1) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2*Math.PI);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  };
  const [w,h,d] = sample.shape.map(x=>x/2);
  const plane = z => [[-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z]].map(project);
  const top = plane(d), bottom = plane(-d);
  function volume() {
    path(bottom, '#91a3c5', 1.45, '#e4ebfa');
    for (let i=1; i<6; i++) {
      const x=w*(i/3-1), y=h*(i/3-1);
      path([project([x,-h,-d]),project([x,h,-d])], '#c7d4ec', 1);
      path([project([-w,y,-d]),project([w,y,-d])], '#c7d4ec', 1);
    }
    for (let i=0; i<4; i++) path([top[i],bottom[i]], '#9cadd0', 1.35);
    path([...top,top[0]], '#9cadd0', 1.45);
  }
  function foreground() {
    const normals = [-b*s, -b*c, a];
    const visible = [];
    for (const [x,y,z,side] of sample.mesh) {
      const axis = Math.abs(side)-1;
      if (normals[axis] * side <= 0) continue;
      const v=[x,y,z], u=v.slice(), t=v.slice();
      u[(axis+1)%3]++; t[(axis+2)%3]++;
      const q=u.slice(); q[(axis+2)%3]++;
      const corners=[v,u,q,t].map(project);
      const depth=(corners[0][2]+corners[2][2])*.5;
      const shade = Math.round(50 + [1, -10, 15][axis] + depth*.44 + z*.68);
      visible.push({corners, depth, shade});
    }
    visible.sort((p,q)=>p.depth-q.depth);
    for (const f of visible) {
      const color='hsl(31, 66%, '+f.shade+'%)';
      path(f.corners, color, .82, color);
    }
  }
  function picks(points, matched) {
    for (const p of points) {
      const [x,y] = project(p);
      if (matched) {
        const base = project([p[0],p[1],-d]);
        path([base,[x,y]], '#7598e9', 1.7);
        circle(...base.slice(0,2), 5, '#95aef1');
      }
    }
    for (const p of sample.reference) {
      const [x,y] = project(p);
      circle(x,y,16,null,'#ffffff',5);
      circle(x,y,16,null,'#273456',2.4);
    }
    for (const p of points) {
      const [x,y] = project(p);
      if (matched) {
        const gradient=ctx.createRadialGradient(x-3,y-4,1,x,y,10);
        gradient.addColorStop(0,'#7397ff'); gradient.addColorStop(1,'#123dce');
        circle(x,y,10,gradient,'#fff',1.8);
      } else {
        for (const [stroke,width] of [['#fff',8], ['#b13826',4.3]]) {
          for (const k of [1,-1]) path([[x-7,y-7*k],[x+7,y+7*k]],stroke,width);
        }
      }
    }
  }
  for (const direct of [false,true]) {
    ctx.save();
    ctx.translate(direct ? 591 : 209, 152);
    volume();
    if (!direct) foreground();
    picks(direct ? sample.direct : sample.native, direct);
    ctx.textAlign='center';
    ctx.font='600 27px Helvetica, Arial, sans-serif';
    ctx.fillStyle=direct ? '#1946c3' : '#83481e';
    ctx.fillText(direct ? 'TomoDETR' : 'DeepFinder',0,326-152);
    ctx.font='22px Helvetica, Arial, sans-serif';
    ctx.fillStyle='#3b4761';
    ctx.fillText(direct ? '4 of 4 localized' : '0 of 4 localized',0,356-152);
    ctx.restore();
  }
}

if (typeof module !== 'undefined') module.exports = plotComparison;

if (typeof document !== 'undefined') {
  const figure = document.getElementById('tomodetr');
  if (figure) setupViewer(figure).catch(() => {
    // Leave the rendered comparison visible when data is unavailable.
  });
}

async function setupViewer(figure) {
  const response = await fetch(figure.dataset.sample);
  if (!response.ok) return;
  const sample = await response.json();
  const poster = figure.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.width = 1600; canvas.height = 768;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',poster.alt);
  const button = figure.querySelector('button');
  const angle = figure.querySelector('input');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduce.matches, visible = false, tick = 0, last = 0;
  let yaw = +angle.value, drag = null;

  function draw() {
    plotComparison(canvas, sample, yaw);
    angle.value = Math.round(yaw);
    angle.setAttribute('aria-valuetext', Math.round(yaw) + ' degrees');
  }
  function frame(time) {
    if (time - last >= 42) {
      yaw = (yaw + Math.min(90, time - last) * .010) % 360;
      draw();
      last = time;
    }
    tick = requestAnimationFrame(frame);
  }
  function update() {
    cancelAnimationFrame(tick);
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', button.textContent + ' 3D rotation');
    if (playing && visible && !document.hidden) tick = requestAnimationFrame(frame);
  }
  draw();
  poster.replaceWith(canvas);
  figure.querySelector('.controls').hidden = false;
  button.addEventListener('click', () => { playing = !playing; update(); });
  angle.addEventListener('input', () => { playing = false; yaw = +angle.value; update(); draw(); });
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x:e.clientX, yaw };
    playing = false; update();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    yaw = ((drag.yaw+(e.clientX-drag.x)*.8)%360+360)%360;
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  reduce.addEventListener('change', () => { if (reduce.matches) { playing = false; update(); } });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(figure);
  update();
}
