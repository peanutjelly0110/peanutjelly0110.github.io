// Inverse kinematics for a planar two-link illustration. Lengths are SVG units.
// Bearing is measured from screen-left toward screen-up. The wrist stays vertical.
(() => {
  const diagram = document.getElementById('arm');
  const player = document.getElementById('motion');
  if (!diagram || !player) return;
  const find = id => diagram.querySelector('#' + id);
  const path = find('trajectory');
  const distance = path.getTotalLength();
  const a = 256, b = 240;
  const degrees = rad => rad * 180 / Math.PI;
  const label = x => Math.round(x).toString().replace('-', '−') + '°';
  const place = (id,x,y,rotate=0) => {
    find(id).setAttribute('transform', 'translate('+x+' '+y+') rotate('+rotate+')');
  };
  function pose(u) {
    const {x,y} = path.getPointAtLength(distance * u);
    // Offsets for the shoulder, elbow housings and the vertical tool.
    const dx = 465 + 34 - 30 - x, dz = 332 + 144 - y;
    const c = (dx*dx + dz*dz - a*a - b*b) / (2*a*b);
    const q2 = -Math.acos(Math.max(-1,Math.min(1,c)));
    const q1 = Math.atan2(dz,dx) - Math.atan2(b*Math.sin(q2),a+b*Math.cos(q2));
    const ex = 465 - a*Math.cos(q1) + 34;
    const ey = 332 - a*Math.sin(q1) + 13;
    place('upper',465,332,degrees(q1) - 180);
    place('lower',ex,ey,degrees(q1 + q2) - 180);
    place('elbow',ex,ey);
    place('wrist',x + 30,y - 131);
    place('tool',x,y);
    place('tracking',x,y);
    const left = ex > 468, side = left ? -1 : 1;
    const tx = ex + 59*side, ty = Math.max(36,ey - 68);
    const px = ex + 26*side, py = ey - 35;
    find('leader').setAttribute('d','M'+px+' '+py+'L'+tx+' '+ty+'h'+(67*side));
    find('pin').setAttribute('cx',px);
    find('pin').setAttribute('cy',py);
    const text = find('elbow-angle');
    text.setAttribute('x',left ? tx - 67 : tx);
    text.setAttribute('y',ty - 9);
    text.textContent = 'q₂ ' + label(degrees(q2));
    find('shoulder-angle').textContent = 'q₁ ' + label(degrees(q1));
  }

  const btn = player.querySelector('button'), range = player.querySelector('input');
  let frame = 0, phase = 0;
  function stop(){
    cancelAnimationFrame(frame);
    frame = 0;
    btn.querySelector('span').textContent = 'Play path';
    player.classList.remove('playing');
  }
  function play(){
    if (frame) { stop(); return; }
    const start = performance.now() - phase * 5500;
    player.classList.add('playing');
    btn.querySelector('span').textContent = 'Pause';
    function render(now){
      phase = Math.max(0,Math.min(1,(now-start) / 5500));
      const u = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
      pose(u);
      range.value = Math.round(100 * u);
      if (phase === 1) { phase = 0; stop(); }
      else frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
  }
  btn.addEventListener('click',play);
  range.addEventListener('input',()=>{
    stop();
    const u = Number(range.value) / 100;
    phase = Math.acos(1 - 2*u) / (2*Math.PI);
    pose(u);
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop(); });
  pose(0);
  player.hidden = false;
})();
