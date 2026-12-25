(() => {
  const group = document.getElementById('figure-options');
  if (!group) return;
  const descriptions = [
    'The six plots share the same 120-point path. Select a plot for a closer look, or open the image at full size.',
    'The shaft slides through the entry point. Insertion varies from about 14.5 to 16.1 mm along this simulated path.',
    'Yaw and pitch describe the direction of the shaft. The two rotations change the approach angle while the shaft continues to pass through the pivot.',
    'The two I2RIS bend angles steer the distal tip. The first angle changes sharply around path index 40.',
    'The largest tracking error occurs near path index 46. It falls back close to zero by index 55.',
    'Each line shows the magnitude of a pair of angles. This compares how the shaft and tip move, without assigning a percentage of tip displacement to either one.',
    'The distance from the shaft axis to the fixed entry point stays near zero throughout the simulation, including the short rise in tip error.'
  ];
  const buttons = [...group.querySelectorAll('button')];
  const box = document.getElementById('figure-crop');
  const message = document.getElementById('figure-note');
  const img=box.querySelector('img');
  const allText=img.alt;
  function choose(k) {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
    box.classList.toggle('single-plot', k>0);
    if(k>0){
      const row=Math.floor((k-1)/2),col=(k-1)%2;
      const edges=[0,273,549,825];
      box.style.aspectRatio='704.5 / '+(edges[row+1]-edges[row]);
      box.style.setProperty('--pan-x',col?'-50%':'0%');
      box.style.setProperty('--pan-y',(-100*edges[row]/825)+'%');
      img.alt=buttons[k].textContent+' by path index. '+descriptions[k];
    } else {box.style.removeProperty('aspect-ratio');img.alt=allText;}
    message.textContent=descriptions[k];
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  group.hidden=false;
  choose(0);
})();
