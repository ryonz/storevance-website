// Animated silhouettes sampled onto a field of tiny typeset blocks.
(() => {
  if (new URLSearchParams(location.search).get('kv') === 'city') {
    document.documentElement.classList.add('city-preview');
    const script=document.createElement('script');
    script.src='/js/cube-city.js?v=2';
    document.head.append(script);
    return;
  }
  const canvas=document.querySelector('.cube-scene'), ctx=canvas?.getContext('2d');
  if (!ctx) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math, tau=PI*2;
  const rand=i=>{const v=sin(i*23.417+39)*43587;return v-Math.floor(v)};
  const mask=document.createElement('canvas');
  mask.width=mask.height=64;
  const g=mask.getContext('2d',{willReadFrequently:true});
  const atlas=document.createElement('canvas'), ink=atlas.getContext('2d');
  const glyphs='  +:.01×/≡<>*#';
  atlas.width=32*glyphs.length; atlas.height=32*8;
  ['#1b2022','#333939','#525454','#717475','#999b99','#c6c7c5','#52786e','#9b9081'].forEach((color,row)=>{
    [...glyphs].forEach((glyph,i)=>{
      ink.save();ink.translate(i*32,row*32);
      ink.fillStyle=color;ink.fillRect(0,2,28,29);
      ink.fillStyle='#ffffff45';ink.fillRect(0,2,28,3);
      ink.fillStyle='#0003';ink.fillRect(25,5,3,26);
      ink.fillStyle='#ffffffc0';ink.font='19px monospace';ink.fillText(glyph,7,23);ink.restore();
    });
  });
  function path(d,shade=60,stroke=0){
    const p=new Path2D(d);
    g.fillStyle=g.strokeStyle='rgb('+[shade,shade,shade]+')';
    if(stroke){g.lineWidth=stroke;g.lineCap=g.lineJoin='round';g.stroke(p)}
    else g.fill(p);
  }
  function oval(x,y,a,b,tone,angle=0){
    g.beginPath();g.ellipse(x,y,a,b,angle,0,tau);g.fillStyle='rgb('+[tone,tone,tone]+')';g.fill();
  }
  let w,h,frame,active=false,elapsed=.55,last=0,copy,mobile,alpha;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function tile(x,y,size,tone,seed,opacity=1){
    if(x<-size||x>w||y<-size||y>h)return;
    const dx=Math.max(0,Math.abs(x-w/2)-copy.width*.42);
    const dy=Math.max(0,copy.top-y,y-copy.bottom);
    const k=clamp(Math.hypot(dx,dy)/(mobile?40:82));
    ctx.globalAlpha=alpha*opacity*(.025+.975*k*k*(3-2*k));
    ctx.drawImage(atlas,Math.floor(seed*glyphs.length)*32,tone*32,32,32,x,y,size,size);
  }
  function sample(draw){
    g.clearRect(0,0,64,64);draw();
    const pixels=g.getImageData(0,0,64,64).data,points=[];
    for(let i=0;i<4096;i++){
      const a=pixels[i*4+3]/255;
      if(a<.12)continue;
      const seed=rand(i);
      const row=seed<.035?6:seed>.975?7:Math.max(0,Math.min(5,Math.floor(pixels[i*4]/40+rand(i+143)*2-.7)));
      points.push([i%64-32,(i>>6)-32,row,seed,a]);
    }
    return points;
  }
  function stamp(points,x,y,unit,angle=0,opacity=1){
    const c=cos(angle)*unit,s=sin(angle)*unit;
    for(const [u,v,row,seed,a] of points)
      tile(x+u*c-v*s,y+u*s+v*c,unit,row,seed,a*opacity);
  }
  // A tractor moving across parallel rows. Wheels rotate by distance travelled.
  const tractor=sample(()=>{
    path('M7 35 H12 V14 H34 L39 32 H55 L58 44 H7Z',105);
    path('M9 12 H35 V16 H9Z M14 18 H22 V30 H14Z M25 18 H32 L35 30 H25Z M44 31 V20 H47 V31Z',23);
    path('M39 35 H55 V40 H39Z M4 32 H25 L31 40 H4Z',59);
    path('M6 44 L1 47 M43 20 H48',28,2);
    for(let i=41;i<54;i+=3)path('M'+i+' 36v3',181,1);
  });
  const wheel=sample(()=>{
    oval(32,32,25,25,18);
    for(let j=0;j<16;j++){
      g.save();g.translate(32,32);g.rotate(tau*j/16);
      path('M-4 -23 H4 V-28 H-4 Z',29);g.restore();
    }
    oval(32,32,15,15,178);oval(32,32,8,8,41);
    for(let j=0;j<6;j++)oval(32+11*cos(j*PI/3),32+11*sin(j*PI/3),2,2,64);
  });
  function farm(t,p){
    const u=Math.min(w/102,h/122,(h-copy.bottom)/57);
    const ground=h-9*u,x=w*(.17+.68*p);
    for(let j=0;j<5;j++){
      const y=ground+u*(j*3-6);
      for(let i=0;i<w/u;i++){
        const seed=rand(i+101*j);
        if(seed>.18)tile(i*u,y,u,3+j%3,seed,.52);
      }
    }
    // Freshly turned soil trails the plough, with stalks beyond the tractor.
    for(let i=0;i<w/u;i+=5){
      const pos=i*u;
      if(pos<x-35*u){
        for(let k=0;k<5;k++)tile(pos+k*u,ground-u*(1+rand(i+k)*2),u,7,rand(i+k),.75);
      }else if(pos>x+30*u){
        const n=8+Math.floor(rand(i)*6);
        for(let k=0;k<n;k++){
          const sway=sin(i+t*2)*k/n;
          tile(pos+sway*u,ground-k*u,u,3,rand(i+k),.75);
          if(k>n-6)tile(pos+(sway+(k%2?1:-1))*u,ground-k*u,u,6,rand(k),.65);
        }
      }
    }
    for(let i=0;i<13;i++)tile(x-(30+i)*u,ground-(8-.55*i)*u,1.5*u,2,rand(i));
    stamp(tractor,x,ground-(24+.22*sin(t*12))*u,u);
    for(const [offset,r] of [[-15,12],[17,8]]){
      stamp(wheel,x+offset*u,ground-r*u,r*u/28,x/(u*r));
    }
  }
  const trawler=sample(()=>{
    path('M3 41 H47 L61 37 L53 51 H9Z',30);
    path('M6 44 H56',180,1.8);
    path('M31 40 V25 H48 L51 40 Z',118);
    path('M29 25 H50 V22 H29Z M34 28 H39 V33 H34Z M41 28 H47 V33 H41Z',27);
    path('M38 22 V8 M33 13 H43 M14 41 L4 12 L36 40 M10 27 H20',41,1.6);
    path('M39 8 L48 10 L39 12Z',56);
    for(let i=11;i<31;i+=5)oval(i,38,2,2,80);
  });
  function fishing(t,p){
    const u=Math.min(w/123,h/119,(h-copy.bottom)/57);
    const sea=h-11*u,x=w*(mobile?.53+.22*p:.34+.45*p);
    const bob=.8*sin(t*2),y=sea+u*(bob-18);
    const lift=(1-cos(t*tau/7))*.5;
    // The two ropes converge at the boom and pull the mesh out of the water.
    const tip=x-28*u,top=y-20*u;
    const left=tip-(34-9*lift)*u,right=tip-2*u;
    const edge=sea-u*(4+20*lift);
    for(const end of [left,right]){
      for(let j=0;j<39;j++)tile(tip+(end-tip)*j/39,top+(edge-top)*j/39,u,2,rand(j));
    }
    for(let j=0;j<=16;j++){
      const f=j/16,sag=sin(f*PI);
      const a=left+(right-left)*f;
      tile(a,edge+sag*2*u,1.35*u,1,rand(j));
      for(let k=1;k<17;k++){
        if((j+k)%2&&j!==0&&j!==16)continue;
        const v=k/16;
        const px=a+(left+right-2*a)*v*.34;
        const py=edge+u*(sag*2+v*(12+sag*5));
        tile(px,py,u,2,rand(j*k),py>sea?.23:.76);
      }
    }
    stamp(trawler,x,y,u);
    waves(t,sea,u);
  }
  function skyline(t){
    const u=Math.min(w/96,h/106);
    for(let layer=0;layer<2;layer++){
      let x=-(layer?14:6)*t;
      for(let i=0;x<w;i++){
        const id=i+layer*83,cols=7+Math.floor(rand(id+12)*9);
        const rows=9+Math.floor(rand(id+9)* (mobile?14:layer?30:40));
        const base=h-u*(layer?4:8);
        const a=layer?.91:.33;
        if(x+cols*u>0){
          for(let j=0;j<cols;j++){
            const height=rows+(j>1&&j<cols-2&&id%3===0?3:0);
            for(let r=0;r<height;r++){
              const seed=rand(id*900+j*49+r);
              const window=j%3!==0&&r%2===0&&r>0&&r<rows-1;
              const tone=window?4+(seed>.45?1:0):j<cols*.29?1:2+id%2;
              tile(x+j*u,base-r*u,u,tone,seed,a);
            }
          }
          if(id%3===0)for(let j=3;j<9;j++)tile(x+Math.floor(cols/2)*u,base-(rows+j)*u,u,2,.24,a);
        }
        x+=(cols+1)*u;
      }
    }
  }
  const rocket=sample(()=>{
    path('M32 2 Q45 15 39 41 L24 41 Q19 16 32 2',112);
    path('M24 14 Q27 6 32 2 Q37 6 40 14 Z M24 27 L16 39 V47 L26 40 M39 27 L47 39 V47 L37 40 M26 42 H37 V45 H26Z',30);
    oval(32,22,5.8,5.8,20);oval(32,22,3.8,3.8,190);
    path('M31 31 H33 L34 43 H30 Z',47);
  });
  function launch(t,p){
    const u=mobile?Math.min(w/90,(h-copy.bottom)/53):Math.min(w/220,h/105);
    const x=mobile?w*(.24+.57*p):w*(.105+.135*p);
    const y=mobile?h-(h-copy.bottom)*(.3+.46*p):h*(.88-.95*p*p);
    const angle=mobile?1.1:.22;
    for(let i=0;i<190;i++){
      const d=(rand(i)+t*.96)%1,j=(rand(i+303)-.5)*(7+19*d);
      const tail=14+d*(mobile?36:74);
      tile(x+u*(j*cos(angle)-tail*sin(angle)),y+u*(j*sin(angle)+tail*cos(angle)),u*(1-d*.6),2+i%4,rand(i+55),1-d);
    }
    stamp(rocket,x,y,u,angle);
  }
  const ship=sample(()=>{
    path('M2 34 L18 34 L21 32 H48 L50 29 H62 L53 45 H10 Z',32);
    path('M7 33 V23 H48 V33 Z M15 23 V18 H42 V23 Z M39 17 V11 H41 V17 Z M20 17 V9 H26 V17Z',107);
    path('M20 9 H26 V12 H20 Z M10 40 H55',28,1.5);
    for(let i=10;i<47;i+=3)path('M'+i+' 26v2',15,1.4);
    for(let i=18;i<41;i+=3)path('M'+i+' 20h1',15,1.4);
    path('M39 10 V5 L48 7 L39 9',36,1.2);
  });
  function ocean(t,p){
    const u=Math.min(w/90,h/110);
    const sea=h-u*9;
    const x=w*(mobile?.16+.68*p:.1+.8*p);
    const y=sea-12*u+u*.75*sin(t*2.5);
    stamp(ship,x,y,u,.045*sin(2.5*t));
    for(let i=0;i<130;i++){
      const d=(t*.49+rand(i))%1;
      tile(x-u*(21+d*42),sea+u*(rand(i+143)-.6)*(3+8*d),u,3,rand(i+3),.75*(1-d));
    }
    waves(t,sea,u);
  }
  function waves(t,sea,u){
    for(let j=0;j<4;j++)for(let i=0;i<w/u;i++){
      const ph=i*.34+j*4+t*2.7;
      if(cos(ph*.7)>.38)continue;
      tile(i*u,sea+(2*j+sin(ph))*u,u,3,rand(i+j),.62-j*.13);
    }
  }
  function cog(teeth){
    return sample(()=>{
      oval(32,32,26,26,59);
      for(let i=0;i<teeth;i++){
        g.save();g.translate(32,32);g.rotate(i*tau/teeth);
        path('M-3 -25 L-2 -31 H2 L3 -25 Z',44);g.restore();
      }
      g.globalCompositeOperation='destination-out';oval(32,32,19,19,0);
      g.globalCompositeOperation='source-over';
      for(let i=0;i<6;i++){
        g.save();g.translate(32,32);g.rotate(i*PI/3);path('M0 0V-21',85,4);g.restore();
      }
      oval(32,32,9,9,48);g.globalCompositeOperation='destination-out';oval(32,32,4,4,0);
      g.globalCompositeOperation='source-over';
    });
  }
  const large=cog(16),small=cog(10);
  function gears(t){
    const r=mobile?Math.min(w*.22,(h-copy.bottom)*.38):Math.min(w*.108,h*.18);
    function pair(x,y,a,angle){
      stamp(large,x,y,r/28,a+angle);
      stamp(small,x+r*1.625*cos(angle),y+r*1.625*sin(angle),r*.625/28,-a*1.6+angle+PI/10,.83);
    }
    if(mobile){
      pair(w*.39,h-r*1.36,t*.43,-.32);
      stamp(small,w*.63,copy.top*.62+14,Math.min(r*.7,(copy.top-82)*.4)/28,-t*.6);
    }else{
      pair(w*.13,h*.57,t*.43,-1.13);
      pair(w*.87,h*.41,-t*.43,2.04);
    }
  }
  const scenes=[[farm,7],[fishing,7],[skyline,6],[launch,4],[ocean,7],[gears,6]];
  const duration=scenes.reduce((sum,[,seconds])=>sum+seconds,0);
  function render(time){
    ctx.clearRect(0,0,w,h);
    mobile=w<=900;
    let t=time%duration;
    for(const [draw,seconds] of scenes){
      if(t>=seconds){t-=seconds;continue}
      // Fade to empty paper first. Never paint two scenes on one frame.
      const k=clamp(Math.min(t,seconds-t)/.46);
      alpha=k*k*(3-2*k);
      draw(t,t/seconds);
      break;
    }
  }
  function tick(now){
    if(now-last>=33){
      elapsed+=Math.min(80,now-last)/1000;last=now;render(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  const content=canvas.parentElement.querySelector('.content');
  function resize(){
    cancelAnimationFrame(frame);
    if(!active||document.hidden)return;
    const bounds=canvas.getBoundingClientRect(),rect=content.getBoundingClientRect();
    copy={top:rect.top-bounds.top,bottom:rect.bottom-bounds.top,left:rect.left-bounds.left,width:rect.width};
    w=bounds.width;h=bounds.height;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    render(reduce.matches?1:elapsed);
    if(!reduce.matches)frame=requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(content);observer.observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;resize()}).observe(canvas);
  reduce.addEventListener('change',resize);
  document.addEventListener('visibilitychange',resize);
})();
