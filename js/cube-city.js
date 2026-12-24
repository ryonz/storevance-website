// Orthographic voxel models. Each block has its own path through the transition.
(() => {
  const canvas = document.querySelector('.cube-scene');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const period = 3000, transition = 980;
  const noise = n => { const s = Math.sin(n * 78.133 + 4) * 43758.54; return s - Math.floor(s); };
  function model(build) {
    const blocks = new Map();
    function box(x,y,z,w,h,d,tone=70) {
      for (let i=x;i<x+w;i++) for(let j=y;j<y+h;j++) for(let k=z;k<z+d;k++)
        blocks.set([i,j,k].join(), {x:i,y:j,z:k,tone});
    }
    build(box);
    // Left, back and underside faces are hidden throughout the camera's orbit.
    const voxels = [...blocks.values()].filter(({x,y,z}) =>
      !blocks.has([x+1,y,z].join()) || !blocks.has([x,y+1,z].join()) || !blocks.has([x,y,z+1].join()));
    for (const key of ['x','y','z']) {
      const v=voxels.map(p=>p[key]);
      const mid=(Math.max(...v)+Math.min(...v))/2;
      voxels.forEach(p=>p[key]-=mid);
    }
    // A fine lattice on the visible shell, with parts peeling off into space.
    const particles=[];
    voxels.forEach(({x,y,z,tone},i)=>{
      for(let j=0;j<4;j++){
        const id=i*4+j;
        if(noise(id+47)<.26)continue;
        const drift=noise(id+293)**8;
        const scatter=drift*4;
        particles.push({
          x:x+(j%2-.5)*.5+scatter*(noise(id+35)-.5),
          y:y+(Math.floor(j/2)-.5)*.5+scatter*(noise(id+901)-.5),
          z:z+(noise(id+13)-.5)*(.45+scatter),
          tone:12+tone*.54+drift*114,
          weight:(.5+noise(id+11)*.52)*(1-drift*.64)
        });
      }
    });
    return particles.sort((a,b)=>a.y-b.y || a.x-b.x || a.z-b.z);
  }

  const forms = [
    model(b=>{ // Downtown
      b(-13,0,-7,27,1,16,166);
      for(const [x,z,w,d,h] of [[-11,-2,6,7,16],[-4,-5,8,8,26],[6,-5,6,8,18],[4,5,7,3,9],[-5,5,7,3,6]]){
        b(x,1,z,w,h,d,45);
        for(let y=3;y<h;y+=2){
          for(let i=1;i<w-1;i+=2) b(x+i,y,z+d-1,1,1,1,198);
          for(let i=1;i<d-1;i+=2) b(x+w-1,y,z+i,1,1,1,148);
        }
        b(x+1,h+1,z+1,w-2,1,d-2,118);
      }
      b(1,28,-1,1,4,1,35);
    }),
    model(b=>{ // Shop, striped awning and sidewalk
      b(-13,0,-6,27,1,17,160); b(-11,1,-5,23,15,12,104);
      b(-12,16,-6,25,2,14,33); b(-11,18,-5,23,1,12,148);
      b(-10,2,7,12,8,1,33); b(-5,2,8,1,8,1,210);
      b(4,1,7,6,10,1,32); b(5,4,8,4,6,1,141); b(8,3,8,1,1,1,215);
      for(let i=0;i<24;i+=2)for(let k=0;k<5;k++)b(i-12,13-Math.floor(k/2),7+k,2,k===4?2:1,1,i%4?204:26);
      b(-6,15,8,11,4,1,49); b(-4,16,9,7,1,1,217);
      for(const x of [-11,11]){b(x,1,9,2,3,2,50);b(x-1,4,8,4,2,3,92);b(x,6,9,2,1,1,61)}
    }),
    model(b=>{ // Sitting cat
      b(-6,0,-4,13,11,10,70); b(-5,10,-3,11,6,8,61);
      b(-8,14,-4,17,10,11,66);b(-7,13,-3,15,1,9,78);
      for(const x of [-8,4])for(let k=0;k<5;k++)b(x+(x<0?0:k),24+k,0,5-k,1,5-k,45);
      for(const x of [-5,3]){b(x,18,7,3,3,1,215);b(x+1,18,8,1,3,1,18);b(x,0,5,3,8,2,92);b(x-1,0,6,5,2,2,190)}
      b(-3,14,7,7,3,1,194); b(-1,16,8,3,1,1,18);b(-2,5,6,5,8,1,167);
      b(6,1,-2,8,3,3,45);b(12,3,-2,3,8,3,53);b(12,11,-2,3,2,3,175);
    }),
    model(b=>{ // Ocean liner
      for(let i=0;i<6;i++)b(-12-i,i,-4,25+i*2,1,9,i===4?171:33);
      b(-12,6,-3,24,4,7,183);b(-9,10,-3,17,3,7,155);
      for(let i=-11;i<11;i+=2)b(i,8,4,1,1,1,28);
      b(-8,11,4,15,1,1,41);
      for(let x of [-7,-1]){b(x,13,-1,4,4,4,70);b(x,17,-1,4,1,4,16)}
      b(8,10,0,1,11,1,54);b(9,19,0,4,2,1,26);
      for(let x=-18;x<16;x+=6)b(x,-2,5,4,1,1,150);
    }),
    model(b=>{ // Tree
      b(-2,0,-1,4,17,4,51);b(-5,0,-2,10,1,6,100);
      for(let i=0;i<7;i++){b(i,6+i,0,3,2,2,43);b(-i-2,9+i,0,3,2,2,50)}
      for(const [x,y,z,r,v] of [[0,22,0,8,70],[-7,17,1,6,97],[7,16,1,6,47],[0,17,5,6,121]])
        for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)
          if(i*i+j*j+k*k<r*r)b(i+x,j+y,k+z,1,1,1,v);
    }),
    model(b=>{ // Car
      b(-15,3,-6,31,6,13,119);b(-14,9,-5,27,1,11,157);
      for(let i=0;i<6;i++)b(-10+i,10+i,-5,21-2*i,1,11,i===5?173:34);
      b(0,10,6,1,5,1,170); b(16,4,-6,1,1,13,25);
      for(let z of [-5,3])b(16,7,z,1,2,3,212);
      for(let x of [-10,10])for(let z of [-7,5]){
        b(x-3,1,z,7,5,3,21);b(x-2,0,z,5,7,3,21);b(x-1,2,z+3,3,3,1,162);
      }
    }),
    model(b=>{ // Robot
      b(-8,14,-4,17,10,9,153);b(-7,16,5,15,6,1,23);
      for(let x of [-5,3])b(x,18,6,3,2,1,234);
      b(0,24,0,1,4,1,84);b(-1,28,-1,3,2,3,32);b(-3,12,-2,7,2,5,40);b(-6,5,-3,13,7,7,101);
      for(let x of [-5,2]){b(x,1,-2,4,4,5,35);b(x-1,0,-2,6,2,7,108)}
      for(let x of [-10,8]){b(x,16,-1,3,5,3,54);b(x,5,-1,3,6,4,66)}
      b(-2,7,4,5,3,1,35);b(-1,8,5,3,1,1,200);
    }),
    model(b=>{ // Rocket
      for(let y=0;y<24;y++){
        const r=Math.min(6,24-y);
        for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)
          if(x*x+z*z<=r*r)b(x,y,z,1,1,1,y>17||y<3?39:166);
      }
      for(let i=0;i<9;i++){b(-10+i,-2+i,-1,4,4,3,46);b(7-i,-2+i,-1,4,4,3,46)}
      b(-2,10,6,5,5,1,33);b(-1,11,7,3,3,1,114);
      for(let i=0;i<5;i++)b(-3+i,-4-i,0,7-i,1,1,120+i*20);
    })
  ];

  let width,height,dpr,compact,frame,start=0,last=0,active=false;
  // Rasterize the three lit faces once per shade to keep mobile rendering light.
  const sprites = new Map();
  function sprite(value) {
    const v=Math.round(value/8)*8;
    if(sprites.has(v))return sprites.get(v);
    const tile=document.createElement('canvas');tile.width=tile.height=72;
    const g=tile.getContext('2d');
    function face(light,points){
      g.fillStyle='rgb('+Array(3).fill(Math.max(10,Math.min(239,light))).join(',')+')';
      g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill();
    }
    face(v+52,[[2,15],[24,3],[70,12],[48,25]]);
    face(v,[[2,15],[48,25],[48,69],[2,59]]);
    face(v*.55,[[48,25],[70,12],[70,56],[48,69]]);
    sprites.set(v,tile);return tile;
  }
  function project(shape,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    const points=shape.map(({x,y,z,tone,weight})=>{
      const depth=x*s+z*c;
      return {x:x*c-z*s,y:depth*.32-y*.947,z:depth*.947+y*.32,tone,weight};
    });
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    return {points,cx:(Math.max(...xs)+Math.min(...xs))/2,cy:(Math.max(...ys)+Math.min(...ys))/2,
      span:Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))+2};
  }
  function drawShape(step,phase,x,y,size,time){
    const a=project(forms[step],.44+.085*Math.sin(time*.00135));
    const b=phase?project(forms[(step+1)%8],.44+.085*Math.sin(time*.00135)):a;
    const count=Math.max(a.points.length,b.points.length),list=[];
    for(let i=0;i<count;i++){
      const ia=Math.floor(i*a.points.length/count),ib=Math.floor(i*b.points.length/count);
      const u=a.points[ia],v=b.points[ib],seed=noise(i+2);
      const k=Math.min(1,Math.max(0,(phase-seed*.25)/.75));
      const t=k*k*(3-2*k),arc=4*t*(1-t);
      const sa=size/a.span,sb=size/b.span;
      const X=x+(u.x-a.cx)*sa*(1-t)+(v.x-b.cx)*sb*t+arc*size*(noise(i+101)-.5)*.48;
      const Y=y+(u.y-a.cy)*sa*(1-t)+(v.y-b.cy)*sb*t+arc*size*(noise(i+222)-.6)*.5;
      const scaleA=i&&ia===Math.floor((i-1)*a.points.length/count)?0:sa*u.weight;
      const scaleB=i&&ib===Math.floor((i-1)*b.points.length/count)?0:sb*v.weight;
      const side=(scaleA*(1-t)+scaleB*t)*.79*(1-.36*arc);
      if(side>.4)list.push({X,Y,side,z:u.z*(1-t)+v.z*t,value:u.tone*(1-t)+v.tone*t+seed*24-12+arc*42});
    }
    list.sort((p,q)=>p.z-q.z);
    for(const p of list)ctx.drawImage(sprite(p.value),p.X-p.side/2,p.Y-p.side/2,p.side,p.side);
  }
  function paint(time){
    const step=Math.floor(time/period)%8,phase=Math.max(0,1-(period-time%period)/transition);
    ctx.clearRect(0,0,width,height);
    const size=Math.min(width*(compact ? .73 : .263),height*.84);
    const wave=reduce.matches?0:Math.sin(time*.002)*size*.018;
    const center=height*.5;
    const positions=compact?[width/2]:[width*.137,width*.863];
    positions.forEach((x,i)=>{
      const y=center+(i?-wave:wave);
      ctx.save();ctx.translate(x,center+size*.51);ctx.scale(1,.102);
      const light=ctx.createRadialGradient(0,0,0,0,0,size*.48);
      light.addColorStop(0,'#0001');light.addColorStop(1,'#0000');
      ctx.fillStyle=light;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore();
      drawShape((step+i*3)%8,phase,x,y,size,time);
    });
  }
  function tick(now){
    if(!start)start=now;
    if(now-last>=32){paint(now-start);last=now}
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);
    if(!active||document.hidden)return;
    width=canvas.clientWidth;height=canvas.clientHeight;compact=width<=900;
    dpr=Math.min(devicePixelRatio,2);
    canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    if(reduce.matches)paint(0);else frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(update).observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;update()}).observe(canvas);
  reduce.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
})();
