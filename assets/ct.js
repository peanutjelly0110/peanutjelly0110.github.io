/* Interactive diagram. The scalar field is synthetic, with a pre-isolated foreground.
   It never reads an external image and does not accept medical data. */
(() => {
  const widget = document.getElementById('ct-experiment');
  if (!widget) return;
  const canvas = widget.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const side = 256, count = side*side;
  const values = new Uint8Array(count);
  const frame = ctx.createImageData(side,side);
  const choices = Array.from(widget.querySelectorAll('.ct-steps button'));
  const cutoff = widget.querySelector('#ct-cutoff');
  let stage = 3;
  // Elliptical test objects with different brightness, size and texture.
  let seed = 7941;
  function noise(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const {sin,cos,hypot,abs,round,max,min,atan2}=Math;
  for(let y=0;y<side;y++) for(let x=0;x<side;x++){
    const i=y*side+x, v=(y-127.5)/113, u=(x-127.5)/(94+3*v);
    const a=atan2(v,u), r=hypot(u,v)+.009*cos(4*a)+.004*sin(7*a);
    if (r>1.025) continue;
    const grain=5*(noise()+noise()+noise()-1.5);
    let level=60+grain;
    if(r>.99) level=50+grain;
    else if(r>.885) level=209+grain+10*sin(a*23);
    else if (r>.845) level=42+grain;
    else {
      const sx=abs(x-127.5),dy=y-128, ridge=r+.06*sin(18*a+9*r)+.025*cos(32*a);
      level=62+grain+6*sin(.1*x+.06*y)+5*cos(.16*y-.05*x);
      if(ridge>.688) level+=10;
      if(ridge>.44 && abs(sin(25*a+4*r+2*sin(9*a)))<.19) level-=15;
      if(sx<1.5+sin(y*.09))level=37+grain;
      if (hypot((sx-13-.23*dy)/8,(dy+5)/22)<1 ||
          hypot((sx-20)/13,(dy+22)/7)<1 ||
          hypot((sx-25)/12,(dy-19)/6)<1) level=32+grain;
      const dx=x-172,dy2=y-99;
      const spot=hypot((dx-.34*dy2)/13.5,dy2/19.5)+.06*cos(.55*dx)+.05*sin(.43*dy2);
      if(spot<1.1) level=151-57*spot+grain;
      if(hypot((x-80)/6.6,(y-158)/7)<1) level=127+grain;
      if((x>67&&x<74&&y>92&&y<99)||noise()<.002) level=155;
    }
    values[i]=min(255,max(0,round(level)));
  }
  // Separable 5 by 5 binary morphology on a zero-padded test object.
  function pass(input,expand) {
    const mid=new Uint8Array(count),end=new Uint8Array(count);
    for(let y=2;y<side-2;y++) for(let x=2;x<side-2;x++){
      const i=y*side+x;
      const sum=input[i-2]+input[i-1]+input[i]+input[i+1]+input[i+2];
      mid[i]=expand? +(sum>0) : +(sum===5);
    }
    for(let y=2;y<side-2;y++) for(let x=2;x<side-2;x++){
      const i=y*side+x;
      const sum=mid[i-2*side]+mid[i-side]+mid[i]+mid[i+side]+mid[i+2*side];
      end[i]=expand? +(sum>0) : +(sum===5);
    }
    return end;
  }
  function filterMask(mask) {
    const work=pass(pass(pass(pass(mask,false),true),true),false);
    const keep=new Uint8Array(count), queue=new Int32Array(count);
    const neighbors=[-side-1,-side,-side+1,-1,1,side-1,side,side+1];
    let area=0;
    for(let i=0;i<count;i++){
      if(!work[i]) continue;
      let n=1;
      queue[0]=i;
      work[i]=0;
      for(let j=0;j<n;j++){
        const p=queue[j];
        for(const d of neighbors){
          const q=p+d;
          if(work[q]){work[q]=0;queue[n++]=q;}
        }
      }
      if(n>50 && n<5000){
        area+=n;
        for(let j=0;j<n;j++) keep[queue[j]]=1;
      }
    }
    return {keep,area};
  }
  function draw(){
    const threshold=Number(cutoff.value);
    const bright=values.map(level=>+(level>threshold));
    const {keep,area}=filterMask(bright);
    const buf=frame.data;
    for(let i=0;i<count;i++){
      const shade=values[i],p=i*4;
      const active=(stage===1 && bright[i]) || (stage>=2 && keep[i]);
      const value=shade*(stage===1 || stage===2 ? .28:1.13);
      buf[p]=active?255:value*.93;
      buf[p+1]=active?174:value*1.02;
      buf[p+2]=active?67:value*1.14;
      buf[p+3]=shade?255:0;
    }
    ctx.putImageData(frame,0,0);
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
    widget.querySelector('#ct-value').value=String(threshold);
    const status=widget.querySelector('#ct-result');
    const marked=area>200;
    const tally=['Grayscale input',bright.reduce((s,v)=>s+v,0).toLocaleString('en-US')+' bright pixels',area+' pixels kept',area+' pixels kept'][stage];
    widget.querySelector('#ct-area').textContent=tally;
    status.textContent=stage<2?['Original','Before filtering'][stage]:(marked?'Flagged':'Below cutoff');
    status.classList.toggle('mark',stage>=2&&marked);
    canvas.setAttribute('aria-label','Synthetic example. '+choices[stage].textContent+'. '+tally+'. '+status.textContent+'.');
  }
  choices.forEach((b,i)=>b.addEventListener('click',()=>{stage=i;draw();}));
  cutoff.addEventListener('input',()=>{if(stage===0)stage=3;draw();});
  widget.querySelector('#ct-reset').addEventListener('click',()=>{stage=3;cutoff.value='100';draw();});
  draw();
  widget.hidden=false;
})();
