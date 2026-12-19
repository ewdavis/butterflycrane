// A pixel landscape for the Pixel Studio cover. Draw the shore once per
// layout and animate only the light, stars and reflections.
(() => {
  const canvas = document.querySelector('#harbor');
  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 680px)');
  const still = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const art = still.getContext('2d');
  const { round, sin, cos, max, min, sqrt, abs } = Math;
  const ink = '#061224', white = '#fff7d6', gold = '#ffd369';
  let w, h, tide, moon, tower, ledge, lamp, stars, waves;
  let seed;

  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function box(x, y, width, height, color, c = art) {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), round(width), round(height));
  }
  function disk(x, y, r, color, c = art) {
    for (let dy = -r; dy <= r; dy++) {
      const dx = round(sqrt(r*r - dy*dy));
      box(x-dx, y+dy, 2*dx+1, 1, color, c);
    }
  }
  function glow(x, y, r, color, c = art) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    box(x-r, y-r, 2*r, 2*r, light, c);
  }
  function sky() {
    const y = small.matches ? tide - 90 : round(tide*.39);
    const wash = art.createLinearGradient(0, y-36, 0, tide);
    ['#07172f','#0e2951','#194578','#346795','#7691a6','#ffc67f'].forEach((c,i) =>
      wash.addColorStop([0,.46,.67,.86,.96,1][i], c));
    box(0,0,w,h,wash);
    glow(moon,y,86,'#4f84be80');
    stars = [];
    for (let i=0; i<w*h/255; i++) {
      const x = random()*w, sy = random()*(tide-26);
      if (small.matches ? sy < tide-116 && x < w*.86 : x < w*.51) continue;
      if (Math.hypot(x-moon,sy-y) < 28 || (abs(x-tower)<12 && sy > ledge-76)) continue;
      box(x,sy,1,1,['#6488a9','#416293','#6987ae','#d5dce0'][i%4]);
      if (i%13 === 0) stars.push([x,sy]);
    }
    glow(moon,y,46,'#f9ca7780');
    disk(moon,y,20,'#fac273');
    disk(moon,y-1,19,'#ffe4a2');
    disk(moon-1,y-2,17,white);
    for (const [dx,dy,r] of [[-12,-7,2],[-8,-9,3],[9,-8,2],[11,-4,2],[5,8,4],[-8,3,2],[-4,6,1],[2,11,2]]) {
      disk(moon+dx,y+dy,r,'#f7dfa2');
    }
    // Broken banks of cloud at different depths.
    for (let i=0; i<17; i++) {
      const x = w*(.39+random()*.65), cy = tide-16-random()*min(63, (tide-y)*.58);
      const width = 15+random()*55;
      for (let j=0; j<width; j++) {
        const height = max(1, sin(j/width*Math.PI)*(3+2*sin(j*.32)+random()*2));
        box(x+j,cy-height,1,height,'#11315b80');
        if (random()>.47) box(x+j,cy-height,1,1,'#98bbd451');
      }
    }
    for (const [dx,dy,len] of [[-44,11,36],[-28,14,23],[6,16,39],[24,14,14],[15,20,52]]) {
      box(moon+dx,y+dy,len,2,'#365280');
      box(moon+dx+6,y+dy-1,len*.6,1,'#88a2ba');
    }
    // Keep the lettering over open sky.
    const shade = art.createLinearGradient(0,0,small.matches ? 0 : w*.67,small.matches ? tide-100 : 0);
    shade.addColorStop(0,'#06152cf5');
    shade.addColorStop(.56,'#071932cf');
    shade.addColorStop(1,'#081c3600');
    box(0,0,w,tide,shade);
  }
  function water() {
    const gradient = art.createLinearGradient(0,tide,0,h);
    gradient.addColorStop(0,'#4a8fa9');
    gradient.addColorStop(.28,'#185885');
    gradient.addColorStop(1,'#081d3c');
    box(0,tide,w,h-tide,gradient);
    waves = [];
    for (let i=0; i<3*w; i++) {
      const y = random()*(h-tide);
      const x = i%4 ? random()*w : moon+(random()-.5)*(28+y);
      const lit = abs(x-moon)<(9+y*.64)*random();
      const color = lit ? (i%2 ? gold : white) : ['#081e40','#10365d','#437da4','#76b7c9'][i%4];
      waves.push([x,tide+y,1+random()*(3+y*.23),color,random()*7]);
    }
  }
  function hills() {
    for (let j=0; j<3; j++) {
      let rough = 0;
      for (let x=0; x<w; x++) {
        rough = rough*.9 + random()*2-1;
        const u = x/w;
        const ridge = 14+7*sin(u*23+j)+5*cos(u*47-j)+3*sin(u*79+j)+rough;
        const depth = max(0, min(1, abs(u-moon/w)*5));
        const height = max(0,round((ridge-4*j)*depth*(u < .5 ? .57 : 1)));
        box(x,tide-height,1,height,['#385e83','#1a4166','#102b50'][j]);
        if (j===2 && height>2 && random()>.76) box(x,tide-2-random()*2,1,1,gold);
      }
    }
  }
  function pine(x,y,n) {
    box(x,y-n,1,n,ink);
    for (let j=3; j<n-1; j++) {
      const r = round(j*(.09+random()*.12));
      box(x-r,y-n+j,2*r+1,2,ink);
      if (j%3===0) box(x-r,y-n+j,1,1,'#235270');
    }
  }
  function cliff(start, end, level, height, flip) {
    let rough = 0;
    for (let i=0; i<end-start; i++) {
      const x = flip ? end-i : start+i;
      const slope = min(1,i/50);
      rough = rough*.75+random()*2-1;
      let y = level - round(slope*(height+2*cos(i*.22)+2*sin(i*.41)+rough));
      if (!flip) {
        // Cut a level shelf into the headland under the entire village.
        const edge = max(0, tower-26-x, x-tower-35);
        const blend = min(1, edge/19);
        y = round(ledge + (y-ledge)*blend);
      }
      const n = level-y;
      box(x,y,1,n,ink);
      if (n<2) continue;
      const top = max(1,round((.24+.11*sin(i*.53)+rough*.09)*n));
      box(x,y,1,top,'#123052');
      box(x,y,1,top*.55,'#24466a');
      box(x,y,1,1,i%4 ? '#52809a' : '#94a3a9');
      if (i%8<4) box(x,y+top+2,1,top*.36,'#193453');
      if (i%5!==0) box(x,level,1,1,'#71bacc');
      if (i>81 && random()>.68) pine(x,y+1,9+random()*min(48,i-68));
    }
  }
  function lighthouse() {
    const x = tower, base = ledge;
    // The stone foundation overlaps the rock face and the building footings.
    box(x-26,base,62,4,ink);
    box(x-26,base,62,1,'#b09870');
    for (let i=-25; i<35; i+=4) box(x+i,base+1,3,2,i%3 ? '#3c5362' : '#526880');
    for (const dx of [-17,15,26]) {
      const u=x+dx, v=base;
      box(u-6,v-8,13,10,ink);
      box(u-5,v-7,5,8,'#ae7856');
      for(let j=0; j<7; j++) box(u-j-1,v-14+j,2*j+3,1,j<2?'#ffa566':'#a73e35');
      box(u-3,v-5,2,3,gold);
      box(u+2,v-5,2,2,gold);
      glow(u-2,v-4,7,'#ffaa474d');
    }
    lamp = base-54;
    for (let j=0; j<49; j++) {
      const r = 5+round(j*.092);
      const stripe = j>5 && j<15 || j>29 && j<39;
      const y = lamp+6+j;
      box(x-r-1,y,2*r+3,1,ink);
      box(x-r,y,2*r,1,stripe?'#762b39':'#617798');
      box(x-r,y,r+3,1,stripe?'#cc493a':'#d8d5ca');
      box(x-r,y,r-1,1,stripe?'#ff7946':white);
      if (j%13<4 && j>4) box(x-2,y,2,1,ink);
    }
    box(x-2,base-7,5,8,ink);
    box(x-1,base-6,2,6,gold);
    box(x-9,lamp+4,19,3,ink);
    box(x-6,lamp-6,13,11,ink);
    box(x-4,lamp-4,9,8,gold);
    for (let i=-9; i<=9; i+=3) box(x+i,lamp+1,1,4,ink);
    box(x-9,lamp+1,19,1,ink);
    box(x,lamp-17,1,11,ink);
    box(x,lamp-17,1,1,gold);
    for (let j=0; j<8; j++) {
      box(x-j,lamp-13+j,2*j+1,1,'#762b39');
      box(x-j,lamp-13+j,j+2,1,'#de5a38');
    }
  }
  function paint(t) {
    ctx.drawImage(still,0,0);
    for (const [x,y,len,color,phase] of waves) {
      if (y<tide+5 && (x>tower-50 || x<55)) continue;
      ctx.globalAlpha = .46 + .41*sin(phase+t);
      box(x+sin(phase+t*.6)*2,y,len,1,color,ctx);
    }
    for (const [x,y] of stars) {
      ctx.globalAlpha = .54+.44*cos(x+t*1.3);
      box(x-1,y,3,1,white,ctx);
      box(x,y-1,1,3,white,ctx);
    }
    const pulse = .5+.5*sin(t*1.6);
    ctx.globalAlpha = .58+pulse*.42;
    glow(tower,lamp,14+pulse*12,'#ffab30',ctx);
    disk(tower,lamp,2,white,ctx);
    ctx.globalAlpha = 1;
  }

  let elapsed = 0, timer;
  let playing = !reduced.matches;
  let visible = true;
  function layout() {
    seed = 405;
    const {width,height} = canvas.getBoundingClientRect();
    w = small.matches ? max(214, round(width/1.72)) : 480;
    h = round(w*height/width);
    canvas.width = still.width = w;
    canvas.height = still.height = h;
    tide = h - (small.matches ? 33 : round(h*.195));
    ledge = tide-27;
    moon = round(w*(small.matches ? .41 : .66));
    tower = round(w*(small.matches ? .73 : .844));
    sky();
    water();
    hills();
    cliff(tower-52,w,tide+4,31,false);
    cliff(0,55,tide+4,12,true);
    lighthouse();
    paint(elapsed);
  }
  function update() {
    clearInterval(timer);
    motion.classList.toggle('paused', !playing);
    motion.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' harbor animation');
    if (playing && visible) timer = setInterval(() => paint(elapsed += .1),100);
  }
  motion.hidden = false;
  motion.onclick = () => { playing = !playing; update(); };
  reduced.onchange = () => { playing = !reduced.matches; update(); };
  new ResizeObserver(layout).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  layout();
  update();
})();
